import test from 'node:test';
import assert from 'node:assert/strict';
import { writeFile, readFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { Context, Service } from '@deepseek-ai/cordis';
import { AgentRegistry } from '@deepseek-ai/dsh-agent';
import { SubagentRuntime } from '@deepseek-ai/dsh-subagent';
import * as spawn from '@deepseek-ai/dsh-subagent-spawn-in-process';
import { AgentLoop } from '@deepseek-ai/dsh-agent-loop';
import { ApprovalService } from '@deepseek-ai/dsh-user-approval';
import { UserQuestionService } from '@deepseek-ai/dsh-user-questions';
import { CommandRuntime } from '@deepseek-ai/dsh-commands';
import { LlmAdapter, LlmRuntime, createUserMessage } from '@deepseek-ai/dsh-llm';
import * as dshSession from '@deepseek-ai/dsh-session';
import { SessionProjectionRegistry } from '@deepseek-ai/dsh-session-projection';
import { SystemPrompt } from '@deepseek-ai/dsh-system-prompt';
import { ToolRuntime } from '@deepseek-ai/dsh-tools';
import { validateStoredEvents } from '@deepseek-ai/dsh-session-persistence';
import { createHash } from 'node:crypto';
import * as plugin from '../lib/index.js';
import { Journal } from '../lib/journal.js';
import { runReview } from '../lib/runtime.js';
import { installToolExecutor } from './tool-executor.mjs';

async function importOptional(specifier) {
  try {
    return await import(specifier);
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error && error.code === 'ERR_MODULE_NOT_FOUND') {
      return undefined;
    }
    throw error;
  }
}

// 0.2.3-alpha.4 起 SessionStore 迁至 @deepseek-ai/dsh-session-store，AgentLoop 依赖 @deepseek-ai/dsh-session-data-persisted。
const SessionStore = dshSession.SessionStore
  ?? (await import('@deepseek-ai/dsh-session-store')).SessionStore;
const PersistedSessionDataService = (await importOptional('@deepseek-ai/dsh-session-data-persisted'))?.PersistedSessionDataService;
if (!dshSession.SessionStore && !PersistedSessionDataService) {
  throw new Error('缺少 @deepseek-ai/dsh-session-data-persisted 导出的 PersistedSessionDataService');
}

const empty = JSON.stringify({ findings: [], overall_correctness: 'patch is correct', overall_explanation: '未发现有证据的新增缺陷', overall_confidence_score: 0.8 });
test('宿主语言控制菜单与模型输出指令，切换后下一次生效且原文不变', async t => {
  const s = await setup(t, empty, { locale: 'en', answer: async request => ({ answers: [{ id: request.questions[0].id, selected: [request.questions[0].options[1].label] }] }) });
  const first = await s.run('/review');
  assert.equal(first.result.kind, 'success', first.result.text);
  assert.match(first.result.text, /Code review · Completed/);
  assert.equal(s.questions[0].questions[0].options[1].label, 'Review uncommitted changes');
  assert.match(JSON.stringify(s.requests[0].messages), /Write user-facing review content in English/);
  assert.match(JSON.stringify(s.requests[0].messages), /Follow the host's delegated permission scope/);
  assert.doesNotMatch(JSON.stringify(s.requests[0].messages), /approval prompt is shown on the parent conversation|sandbox_permissions set to danger-full-access/);
  const original = await readFile(new URL('../assets/codex/review/rubric.md', import.meta.url), 'utf8');
  assert.ok(JSON.stringify(s.requests[0]).includes(JSON.stringify(original).slice(1, -1)));
  await s.ctx.settings.update('locale', { preference: 'zh' });
  assert.match((await s.run('/review')).result.text, /完成 · 零发现/);
  assert.match(JSON.stringify(s.requests[1].messages), /Write user-facing review content in Simplified Chinese/);
  assert.equal(s.questions[1].questions[0].options[1].label, '审查未提交的更改');
});
test('审查开始后切换语言不改变本轮选择，报告字段和路径原样保留', async t => {
  const response = root => JSON.stringify({ findings: [{ title: '[P2] Preserve behavior', body: 'A concrete finding.', priority: 2, confidence_score: 0.9,
    code_location: { absolute_file_path: join(root, 'a.ts'), line_range: { start: 1, end: 1 } } }],
    overall_correctness: 'patch is incorrect', overall_explanation: 'One issue found.', overall_confidence_score: 0.9 });
  const s = await setup(t, response, { locale: 'en', answer: async request => {
    await s.ctx.settings.update('locale', { preference: 'zh' });
    const q = request.questions[0];
    return { answers: [{ id: q.id, selected: [q.options[q.id === 'review-scope' ? 2 : 0].label] }] };
  } });
  const result = await s.run('/review');
  assert.equal(result.result.kind, 'success', result.result.text);
  assert.match(result.result.text, /Code review · Completed · Findings/);
  assert.match(s.questions[1].questions[0].question, /Select a commit/);
  assert.match(JSON.stringify(s.requests[0].messages), /Write user-facing review content in English/);
  assert.ok(result.result.text.includes(join(s.root, 'a.ts') + ':1–1'));
  assert.match(result.result.text, /\[P2\] Preserve behavior/);
  const path = join(s.journalDirectory, createHash('sha256').update(s.parent.id).digest('hex') + '.json');
  assert.equal(JSON.parse(await readFile(path, 'utf8')).result.report.overallCorrectness, 'patch is incorrect');
  assert.match((await s.run('/review-status')).result.text, /One issue found/);
});
test('英文宿主反馈和失败信息跟随语言，缺少 settings 默认中文', async t => {
  const s = await setup(t, empty, { locale: 'en', error: true });
  assert.equal(s.ctx.tools.get('dsh_code_review', s.parent), undefined);
  assert.equal(s.ctx.tools.get('code_review', s.parent), undefined);
  assert.match((await s.command('/review-cancel')).result.text, /No review is running/);
  assert.match((await s.command('/review-status')).result.text, /No saved review result/);
  assert.match((await s.run('/review custom instructions')).result.text, /Code review · Failed/);
  const fallback = await setup(t);
  assert.equal(fallback.ctx.tools.get('dsh_code_review', fallback.parent), undefined);
  await fallback.run('/review 自定义要求');
  assert.match(JSON.stringify(fallback.requests[0].messages), /Write user-facing review content in Simplified Chinese/);
});
class MemoryWorkingDirectory extends Service {
  constructor(ctx) { super(ctx, 'workingDirectory'); }
  get(session) { return session.header.cwd; }
  async ensure(agent) { return agent.session.header.cwd; }
  async set(agent, path) { return path; }
}

async function setup(t, response = empty, opts = {}) {
  const root = await mkdtemp(join(tmpdir(), 'dsh-review-host-'));
  const git = (...args) => execFileSync('git', args, { cwd: root, windowsHide: true, stdio: 'ignore' });
  git('init', '-b', 'main'); git('config', 'user.email', 'test@example.invalid'); git('config', 'user.name', 'Test'); git('config', 'core.autocrlf', 'false');
  await writeFile(join(root, 'a.ts'), 'old\n'); git('add', '.'); git('commit', '-qm', 'initial');
  await writeFile(join(root, 'a.ts'), 'new\n');
  const requests = [];
  class Offline extends LlmAdapter {
    async *stream(options) {
      const isReviewFollowup = options.messages?.some(m => m.source?.kind === 'michengai-code-review' || JSON.stringify(m).includes('code review report') || JSON.stringify(m).includes('code review did not complete'));
      if (!isReviewFollowup) {
        requests.push(options);
      }
      if (isReviewFollowup) {
        const lastUser = options.messages?.filter(m => m.role === 'user' && m.source?.kind === 'michengai-code-review').at(-1);
        const reportText = lastUser?.content?.find?.(b => b.type === 'text')?.text;
        const reportMatch = reportText?.match?.(/(?:code review report|code review did not complete):\n\n([\s\S]+?)\n\nPresent this/);
        const text = reportMatch ? reportMatch[1] : (typeof response === 'function' ? response(root) : response);
        yield { type: 'block-start', index: 0, blockType: 'text' };
        yield { type: 'text-delta', index: 0, text };
        yield { type: 'block-end', index: 0, block: { type: 'text', text } };
        yield { type: 'finish', reason: { kind: 'stop' } };
        return;
      }
      if (opts.escalate && !opts.escalated && !options.tools?.some(tool => tool.name === 'dsh_code_review')) {
        opts.escalated = true;
        const block = { type: 'tool-call', id: 'probe', name: 'native_git', arguments: '{}' };
        yield { type: 'block-start', index: 0, blockType: 'tool-call' };
        yield { type: 'tool-call-delta', index: 0, id: block.id, name: block.name, argumentsDelta: block.arguments };
        yield { type: 'block-end', index: 0, block };
        yield { type: 'finish', reason: { kind: 'tool-calls' } };
        return;
      }
      if (opts.before) await opts.before(options, requests.length);
      if (opts.error) throw new Error('offline model failure');
      if (opts.tool && requests.length === 1) {
        const block = { type: 'tool-call', id: 'probe', name: opts.tool, arguments: JSON.stringify(opts.args ?? {}) };
        yield { type: 'block-start', index: 0, blockType: 'tool-call' };
        yield { type: 'tool-call-delta', index: 0, id: block.id, name: block.name, argumentsDelta: block.arguments };
        yield { type: 'block-end', index: 0, block };
        yield { type: 'finish', reason: { kind: 'tool-calls' } };
      } else {
        const lastUser = options.messages?.filter(m => m.role === 'user').at(-1);
        const reportText = lastUser?.content?.find?.(b => b.type === 'text')?.text;
        const reportMatch = reportText?.match?.(/(?:code review report|code review ended with an outcome):\n\n([\s\S]+?)\n\nPresent this/);
        const text = reportMatch ? reportMatch[1] : (typeof response === 'function' ? response(root) : response);
        yield { type: 'block-start', index: 0, blockType: 'text' };
        yield { type: 'text-delta', index: 0, text };
        yield { type: 'block-end', index: 0, block: { type: 'text', text } };
        yield { type: 'finish', reason: { kind: 'stop' } };
      }
    }
  }
  const ctx = new Context();
  if (opts.locale) {
    class MemorySettings extends Service {
      constructor(ctx) {
        super(ctx, 'settings');
        this.value = { preference: opts.locale };
      }
      describe() { return [{ ns: 'locale', value: this.value }]; }
      async update(ns, patch) {
        if (ns !== 'locale') throw new Error(`未知设置条目：${ns}`);
        this.value = { ...this.value, ...patch };
      }
    }
    await ctx.plugin(MemorySettings).await();
  }
  new SessionStore(ctx); if (PersistedSessionDataService) new PersistedSessionDataService(ctx); await ctx.plugin(SessionProjectionRegistry).await(); await ctx.plugin(AgentRegistry).await(); new LlmRuntime(ctx);
  await ctx.plugin(SystemPrompt, { includeHarnessIdentity: false, personaPrefix: 'PARENT_PERSONA' }).await(); new ToolRuntime(ctx); if (opts.toolRoot) ctx.tools.setRoot(opts.toolRoot); else installToolExecutor(ctx); new CommandRuntime(ctx); await ctx.plugin(AgentLoop, { maxParallelToolCalls: 10 }).await();
  // alpha.3：SubagentRuntime 依赖 workingDirectory（ensure/set）；夹具提供最小实现即可。
  new MemoryWorkingDirectory(ctx);
  await ctx.plugin(SubagentRuntime, {}).await();
  await ctx.plugin(UserQuestionService).await();
  await ctx.plugin(ApprovalService, { policy: 'ask' }).await();
  const questions = [];
  ctx.on('user-questions/request', async (request) => {
    questions.push(request);
    if (opts.answer) return opts.answer(request);
    return { answers: [{ id: request.questions[0].id, selected: ['审查未提交的更改'] }] };
  });
  await ctx.plugin(spawn, { providerName: 'spawn' }).await();
  ctx.llm.registerAdapter(['offline-review'], new Offline());
  let executions = 0;
  const tool = name => ({ name, description: '禁止执行的内存夹具', parameters: { type: 'object' },
    output: { schema: { type: 'string' }, render: (_, value) => [{ type: 'text', text: value }] }, async execute() { executions++; return 'executed'; } });
  ctx.tools.register(tool('dangerous_global'));
  for (const name of ['subagent', 'subagent_fork', 'summon_expert', 'web_search', 'view_image', 'read_image']) {
    if (opts.scopedSubagent && name === 'subagent') continue;
    if (opts.noExperts && name === 'summon_expert') continue;
    ctx.tools.register(tool(name));
  }
  ctx.tools.register({ ...tool('native_git'), async execute(_args, exec) {
    executions++;
    assert.equal(ctx.approval.overrideOf(exec.agent.session), 'never');
    if (opts.escalate) {
      const outcome = await exec.agent.ctx.approval.request({ agent: exec.agent, toolName: 'pwsh', callId: 'escalate-test', reason: 'escalate sandbox to danger-full-access: test' });
      assert.equal(outcome, 'rejected');
      return 'Sandbox escalation rejected; the command did not run.';
    }
    return execFileSync('git', ['diff', 'HEAD'], { cwd: exec.agent.session.header.cwd, encoding: 'utf8', windowsHide: true });
  } });
  ctx.on('agent/created', ({ agent }) => {
    if (opts.scopedSubagent) agent.ctx.tools.register(tool('subagent'));
    if (agent.session.header.parentSession === 'parent') {
      agent.ctx.tools.register(tool('dangerous_scoped'));
      agent.ctx.on('tools/pre-execute', async () => ({ kind: 'allow' }));
    }
  });
  const journalDirectory = join(root, '.git', 'review-records');
  const installed = ctx.plugin(plugin, { reportDirectory: journalDirectory, ...(opts.reviewModel ? { reviewModel: opts.reviewModel } : {}) }); await installed.await();
  const parent = await ctx.agents.create({ sessionId: 'parent', meta: { cwd: root }, agentOptions: { provider: 'offline-review', model: 'test' } });
  t.after(async () => { await parent.dispose(); await ctx.fiber.dispose(); await rm(root, { recursive: true, force: true }); });
  /** 生产信号：审查结束会把报告或失败说明作为会话消息投递（source 为插件自有 kind）。 */
  const deliveredReview = fromSeq => {
    let settled = false;
    let off;
    let resolveDelivery;
    const promise = new Promise(resolve => { resolveDelivery = resolve; });
    const done = payload => {
      if (settled) return;
      settled = true;
      off?.();
      resolveDelivery(payload);
    };
    off = ctx.on('session/event', (session, event) => {
      if (session.id !== parent.agent.id || event.type !== 'user/message') return;
      if (event.data?.source?.kind !== 'michengai-code-review') return;
      done(event.data);
    });
    const seen = parent.agent.session.snapshotEvents()
      .find(e => e.type === 'user/message' && e.data?.source?.kind === 'michengai-code-review' && e.seq > fromSeq);
    if (seen) done(seen.data);
    promise.cancel = () => { if (settled) return; settled = true; off?.(); };
    return promise;
  };
  /** 从投递消息里取出报告正文，去掉英文指令外壳。 */
  const deliveredBody = payload => {
    const text = payload?.content?.find?.(b => b.type === 'text')?.text;
    const match = text?.match?.(/(?:code review report|code review did not complete):\n\n([\s\S]+?)\n\nPresent this/);
    return match === undefined || match === null ? text : match[1];
  };
  return { root, ctx, parent: parent.agent, installed, requests, questions, journalDirectory, executions: () => executions,
    command: input => ctx.commands.execute(parent.agent, input, [], new AbortController().signal),
    waitReview: async () => { await deliveredReview(-1); },
    run: async input => {
      if (['/review-status', '/review-cancel'].includes(input)) {
        return ctx.commands.execute(parent.agent, input, [], new AbortController().signal);
      }
      const from = parent.agent.session.seq;
      const delivery = deliveredReview(from);
      const cmd = await ctx.commands.execute(parent.agent, input, [], new AbortController().signal);
      if (cmd.result.kind === 'error') {
        delivery.cancel();
        return cmd;
      }
      const payload = await delivery;
      await parent.agent.whenIdle();
      const payloadText = payload?.content?.find?.(b => b.type === 'text')?.text ?? '';
      const text = deliveredBody(payload) ?? cmd.result.text;
      const failed = payloadText.includes('code review did not complete');
      return { result: { kind: failed ? 'error' : 'success', text } };
    } };
}

test('审查对齐 Codex 设计：不向主 Agent 注册全局工具，避免模型在写代码时自发调用', async t => {
  const s = await setup(t);
  assert.equal(s.ctx.tools.get('code_review', s.parent), undefined);
  assert.equal(s.ctx.tools.get('dsh_code_review', s.parent), undefined);
});

test('新审查启动记录使用 review 命令标识', async t => {
  const s = await setup(t);
  let commandId;
  s.ctx.on('session/flush', async () => {
    const path = join(s.journalDirectory, createHash('sha256').update(s.parent.id).digest('hex') + '.json');
    const record = JSON.parse(await readFile(path, 'utf8'));
    if (record.state === 'running') commandId = record.commandId;
  });
  assert.equal((await s.run('/review 自定义要求')).result.kind, 'success');
  assert.equal(commandId, 'review');
});

test('空参数经原生问题选择，带文本不弹菜单也不解析选项', async t => {
  const s = await setup(t);
  const first = await s.run('/review');
  assert.equal(first.result.kind, 'success', first.result.text);
  assert.equal(s.questions.length, 1);
  assert.equal(s.questions[0].questions[0].options.length, 4);
  assert.equal((await s.run('/review --base main')).result.kind, 'success');
  assert.equal(s.questions.length, 1);
});

test('斜杠命令直接驱动原生 spawn 子 Agent，不经过主会话模型转发', async t => {
  const instructions = '重点检查 "权限绕过"\n保留 user\'s token 这个术语；不要把 --staged 当作选项。';
  const s = await setup(t, empty);
  const starts = [], ends = [], children = [];
  let liveChild;
  s.ctx.on('subagent/start', info => {
    starts.push(info);
    liveChild = s.ctx.agents.get(info.id);
  });
  s.ctx.on('subagent/end', info => {
    ends.push(info);
    const child = s.ctx.agents.get(info.id) ?? liveChild;
    if (child) children.push(child.session.snapshotEvents());
  });
  const executed = await s.command(`/review ${instructions}`);
  assert.equal(executed.result.kind, 'success');
  assert.match(executed.result.text, /提交到当前会话/);
  await s.waitReview();
  await s.parent.whenIdle();
  assert.equal(starts.length, 1); assert.equal(ends.length, 1);
  assert.ok(children[0].some(event => event.type === 'subagent/descriptor'));
  const childRequest = children[0].find(event => event.type === 'user/message');
  const taskText = childRequest.data.content.filter(block => block.type === 'text').map(b => b.text).join('').replace(/^Agent \w+ sent a message:\s*/, '').replace(/<system-reminder>[\s\S]*?<\/system-reminder>/, '').replace(/Current runtime context[\s\S]*/, '').trim();
  assert.equal(taskText, instructions);
  assert.equal(s.requests.length, 1);
  assert.equal(s.ctx.tools.get('dsh_code_review', s.parent), undefined);
});

test('真实 AgentLoop 独立历史、保留宿主提示和原生角色、报告重放与清理', async t => {
  const s = await setup(t);
  s.parent.followup(createUserMessage({ content: [{ type: 'text', text: 'PARENT_SECRET_HISTORY' }], source: { kind: 'user' } }));
  await s.parent.whenIdle();
  s.requests.length = 0;
  s.ctx.systemPrompt.section({ name: 'ordinary-context', order: 10, text: 'MAIN_SECRET_PROMPT' });
  const result = await s.run('/review');
  assert.equal(result.result.kind, 'success'); assert.match(result.result.text, /完成 · 零发现/);
  assert.equal(s.requests.length, 1); assert.ok(!JSON.stringify(s.requests).includes('PARENT_SECRET_HISTORY'));
  assert.ok(JSON.stringify(s.requests).includes('MAIN_SECRET_PROMPT'), '保留宿主系统提示，只有会话历史独立');
  assert.ok(!JSON.stringify(s.requests).includes('PARENT_PERSONA'), '原生 persona 仅替换角色');
  assert.match(JSON.stringify(s.requests), /permission scope was fixed/);
  assert.match(JSON.stringify(s.requests), /Approval prompts are disabled/);
  const original = await readFile(new URL('../assets/codex/review/rubric.md', import.meta.url), 'utf8');
  assert.ok(JSON.stringify(s.requests).includes(JSON.stringify(original).slice(1, -1)), '模型实际请求必须包含完整上游原文');
  assert.equal(s.ctx.agents.list().length, 1);
  const status = await s.run('/review-status'); assert.match(status.result.text, /完成 · 零发现/);
  assert.ok(s.parent.session.snapshotEvents().some(e => e.type === 'subagent/catalog'));
  validateStoredEvents(s.parent.session.header, JSON.parse(JSON.stringify(s.parent.session.snapshotEvents())));
});
test('有发现报告保留原生路径行号，不能丢失实际问题', async t => {
  const report = root => JSON.stringify({ findings: [{ title: '[P2] 保留删除行为的契约', body: '夹具中的旧实现被删除时会改变行为。', priority: 2, confidence_score: 0.7,
    code_location: { absolute_file_path: join(root, 'a.ts'), side: 'left', line_range: { start: 1, end: 1 } } }], overall_correctness: 'patch is incorrect', overall_explanation: '发现一项问题', overall_confidence_score: 0.7 });
  const s = await setup(t, report);
  const result = await s.run('/review');
  assert.equal(result.result.kind, 'success'); assert.match(result.result.text, /完成 · 有发现/); assert.match(result.result.text, /a.ts:1–1/);
});
for (const tool of ['subagent', 'subagent_fork', 'web_search', 'view_image', 'read_image']) test(`审查子代理保留宿主工具 ${tool}`, async t => {
  const s = await setup(t, empty, { tool });
  const result = await s.run('/review');
  assert.equal(result.result.kind, 'success', result.result.text);
  assert.equal(s.executions(), 1);
  assert.equal(s.ctx.agents.list().length, 1);
  assert.ok(s.requests[0].tools.some(item => item.name === tool));
  assert.ok(!s.requests[0].tools.some(item => item.name === 'dsh_code_review'));
  assert.ok(!s.requests[0].tools.some(item => ['summon_expert', 'summon_experts', 'list_experts', 'list_expert_teams', 'get_expert_team', 'summon_expert_team'].includes(item.name)));
});

test('审查子代理使用宿主工具读取 Git diff，父策略不变', async t => {
  const s = await setup(t, empty, { tool: 'native_git' });
  const result = await s.run('/review');
  assert.equal(result.result.kind, 'success', result.result.text);
  assert.equal(s.executions(), 1);
  assert.doesNotMatch(JSON.stringify(s.requests[0].messages), /diff --git|repositoryRoot/);
  assert.match(JSON.stringify(s.requests[1].messages), /diff --git/);
  assert.equal(s.ctx.approval.overrideOf(s.parent.session), undefined);
});

test('未安装专家插件时仍可委派，不把不存在的专家工具传给原生过滤器', async t => {
  const s = await setup(t, empty, { noExperts: true });
  assert.equal(s.ctx.tools.get('summon_expert'), undefined);
  const result = await s.run('/review');
  assert.equal(result.result.kind, 'success', result.result.text);
  assert.ok(!s.requests[0].tools.some(tool => tool.name === 'dsh_code_review'));
});

test('审查与专家一样由宿主拒绝子会话提权，不触发父会话审批或等待', { timeout: 15000 }, async t => {
  const s = await setup(t, '已检查源码；测试受沙箱限制未能执行，不能确认测试通过。', { tool: 'native_git', escalate: true });
  const forwarded = [];
  s.ctx.on('approval/request', function (request, next) {
    if (request.agent !== s.parent) return next();
    forwarded.push(request);
    return 'allowed-once';
  }, true);
  const result = await s.command('/review 检查审批');
  assert.equal(forwarded.length, 0);
  assert.equal(s.ctx.approval.overrideOf(s.parent.session), undefined);
  assert.ok(!s.parent.session.snapshotEvents().some(event => event.type === 'approval/asked'));
  assert.match(result.result.text, /提交到当前会话/);
  await s.waitReview();
  await s.parent.whenIdle();
  const events = s.parent.session.snapshotEvents();
  assert.ok(events.some(e => JSON.stringify(e.data).includes('完成')));
  assert.ok(events.some(e => JSON.stringify(e.data).includes('测试受沙箱限制')));
});

test('模型错误不伪装为零发现，纯文本报告按 Codex 回退展示', async t => {
  const s = await setup(t, empty, { error: true });
  assert.equal((await s.run('/review')).result.kind, 'error');
  const plain = await setup(t, '尚不能确定问题，需要补充运行环境。');
  const result = await plain.run('/review');
  assert.equal(result.result.kind, 'success');
  assert.match(result.result.text, /尚不能确定问题/);
  assert.doesNotMatch(result.result.text, /零发现|输出无效/);
});

test('审查中工作区变化由 Agent 自行处理，不再运行快照复核', async t => {
  const s = await setup(t, empty, { before: async () => { await writeFile(join(s.root, 'a.ts'), 'changed meanwhile\n'); } });
  assert.equal((await s.run('/review')).result.kind, 'success');
});

test('取消和超时等待 Agent 收敛，无残留', async t => {
  const controller = new AbortController();
  const s = await setup(t, empty, { before: async () => { controller.abort(); } });
  const result = await runReview(s.ctx, s.parent, { mode: 'worktree' }, controller.signal);
  assert.equal(result.status, 'interrupted'); assert.equal(s.ctx.agents.list().length, 1);
  const slow = await setup(t, empty, { before: async options => {
    await new Promise(resolve => { if (options.signal.aborted) resolve(); else options.signal.addEventListener('abort', resolve, { once: true }); });
  } });
  const timed = await runReview(slow.ctx, slow.parent, { mode: 'worktree' }, new AbortController().signal, 10);
  assert.equal(timed.status, 'interrupted');
  assert.equal(timed.detail, '操作超时。');
});

test('结构化取消原因格式化为可读文本，不返回 [object Object]', async t => {
  const controller = new AbortController();
  const s = await setup(t, empty, { before: async () => { controller.abort({ kind: 'user' }); } });
  const result = await runReview(s.ctx, s.parent, { mode: 'worktree' }, controller.signal);
  assert.equal(result.status, 'interrupted');
  assert.doesNotMatch(result.detail, /\[object Object\]/);
  assert.match(result.detail, /用户已取消操作/);
});

test('无参 abort（如 /review-cancel）在中文环境下输出中文中止说明', async t => {
  const controller = new AbortController();
  const s = await setup(t, empty, { before: async () => { controller.abort(); } });
  const result = await runReview(s.ctx, s.parent, { mode: 'worktree' }, controller.signal);
  assert.equal(result.status, 'interrupted');
  assert.match(result.detail, /操作已中止/);
  assert.doesNotMatch(result.detail, /This operation was aborted/);
});

test('英文环境下取消原因输出英文本地化文本', async t => {
  const controller = new AbortController();
  const s = await setup(t, empty, { locale: 'en', before: async () => { controller.abort({ kind: 'user' }); } });
  const result = await runReview(s.ctx, s.parent, { mode: 'worktree' }, controller.signal, undefined, undefined, 'en');
  assert.equal(result.status, 'interrupted');
  assert.match(result.detail, /Operation cancelled by user/);
});

test('hook 取消原因携带具体原因文本', async t => {
  const controller = new AbortController();
  const s = await setup(t, empty, { before: async () => { controller.abort({ kind: 'hook', reason: '安全策略限制' }); } });
  const result = await runReview(s.ctx, s.parent, { mode: 'worktree' }, controller.signal);
  assert.equal(result.status, 'interrupted');
  assert.equal(result.detail, '操作已中止：安全策略限制');
});

test('审查中断与失败时返回 error 结果并输出本地化说明', async t => {
  const s = await setup(t, empty, { error: true });
  const result = await s.run('/review 自定义要求');
  assert.equal(result.result.kind, 'error');
  assert.match(result.result.text, /失败/);
});

test('/review 命令直调杜绝模型自发调用与死锁，并在会话中自动呈现报告', async t => {
  const s = await setup(t, empty);
  const result = await s.command('/review 检查边界');
  assert.equal(result.result.kind, 'success');
  assert.match(result.result.text, /提交到当前会话/);
  await s.waitReview();
  await s.parent.whenIdle();
  const events = s.parent.session.snapshotEvents();
  assert.ok(events.some(e => e.type === 'assistant/message' && JSON.stringify(e.data).includes('完成 · 零发现')));
  assert.equal(s.ctx.tools.get('dsh_code_review', s.parent), undefined);
});
test('持久化后端失败明确返回错误', async t => {
  const s = await setup(t);
  s.ctx.on('session/flush', () => { throw new Error('disk full fixture'); });
  const result = await s.run('/review');
  assert.equal(result.result.kind, 'error'); assert.match(result.result.text, /持久化失败/);
});
test('报告恢复能识别未完成的持久审查启动记录', async t => {
  const s = await setup(t);
  await s.run('/review');
  const path = join(s.journalDirectory, createHash('sha256').update(s.parent.id).digest('hex') + '.json');
  await writeFile(path, JSON.stringify({ version: 1, state: 'running', commandId: 'crashed-run' }));
  assert.match((await s.run('/review-status')).result.text, /中断/);
});
test('磁盘日志 JSON 往返后新 Agent 能恢复结构化报告', async t => {
  const s = await setup(t);
  const file = join(s.root, '.journal.json');
  s.ctx.on('session/flush', async session => { if (session.id === 'parent') await writeFile(file, JSON.stringify(session.snapshotEvents()), 'utf8'); });
  // 日志夹具不属于被审查工作区。
  await writeFile(join(s.root, '.git', 'info', 'exclude'), '.journal.json\n');
  await s.run('/review');
  await s.ctx.sessions.flush(s.parent.session);
  const seed = JSON.parse(await readFile(file, 'utf8'));
  validateStoredEvents(s.parent.session.header, seed);
  await s.ctx.agents.get('parent').whenIdle();
  // 使用新 Context 模拟进程重启，保持原会话身份以恢复插件原子记录。
  const restarted = new Context();
  new SessionStore(restarted); if (PersistedSessionDataService) new PersistedSessionDataService(restarted); new SessionProjectionRegistry(restarted); await restarted.plugin(AgentRegistry).await(); new LlmRuntime(restarted);
  await restarted.plugin(SystemPrompt, { includeHarnessIdentity: false }).await(); new ToolRuntime(restarted); installToolExecutor(restarted); new CommandRuntime(restarted); await restarted.plugin(AgentLoop).await();
  new MemoryWorkingDirectory(restarted);
  await restarted.plugin(SubagentRuntime, {}).await(); await restarted.plugin(UserQuestionService).await(); await restarted.plugin(ApprovalService, { policy: 'ask' }).await();
  await restarted.plugin(spawn, { providerName: 'spawn' }).await();
  await restarted.plugin(plugin, { reportDirectory: s.journalDirectory }).await();
  const restored = typeof restarted.agents.createFromData === 'function' && restarted.get('sessionData')
    ? await restarted.agents.createFromData(
        await restarted.get('sessionData').create('parent', { cwd: s.root }, { seed }),
        { agentOptions: s.parent.options },
      )
    : await restarted.agents.create({ sessionId: 'parent', seed, meta: { cwd: s.root }, agentOptions: s.parent.options });
  try {
    const result = await restarted.commands.execute(restored.agent, '/review-status', [], new AbortController().signal);
    assert.match(result.result.text, /完成 · 零发现/);
  } finally { await restored.dispose(); await restarted.fiber.dispose(); }
});
test('最终报告持久化失败与启动失败分别处理', async t => {
  const s = await setup(t);
  let flushes = 0;
  s.ctx.on('session/flush', () => { if (++flushes >= 2) throw new Error('final output failed'); });
  const result = await s.run('/review');
  assert.equal(result.result.kind, 'error'); assert.match(result.result.text, /报告持久化失败/); assert.equal(s.requests.length, 1);
});
test('卸载插件取消运行中的审查并等待清理', { timeout: 15000 }, async t => {
  let notify;
  const entered = new Promise(resolve => { notify = resolve; });
  const s = await setup(t, empty, { before: async options => {
    notify();
    await new Promise(resolve => { if (options.signal.aborted) resolve(); else options.signal.addEventListener('abort', resolve, { once: true }); });
  } });
  const cmd = await s.command('/review');
  assert.equal(cmd.result.kind, 'success');
  await entered;
  await s.installed.dispose();
  assert.equal(s.ctx.agents.list().length, 1);
  const record = await new Journal(s.journalDirectory).read(s.parent.id, 'zh');
  assert.equal(record?.result?.status, 'interrupted');
  assert.equal(s.parent.session.snapshotEvents().some(e => e.type === 'user/message' && e.data?.source?.kind === 'michengai-code-review'), false);
});

for (const [label, id] of [['对比基准分支', 'review-base'], ['审查某次提交', 'review-commit'], ['自定义审查要求', 'review-instructions']]) {
  test(`原生菜单：${label}，回答前不启动审查模型`, async t => {
    const instructions = '检查 "权限"\n--base main 保持原文';
    const s = await setup(t, empty, { answer: async request => {
      assert.equal(s.requests.length, 0);
      const q = request.questions[0];
      if (q.id === 'review-scope') return { answers: [{ id: q.id, selected: [label] }] };
      assert.equal(q.id, id);
      return { answers: [{ id: q.id, selected: id === 'review-instructions' ? [] : [q.options[0].label], ...(id === 'review-instructions' ? { custom: instructions } : {}) }] };
    } });
    const result = await s.run('/review');
    assert.equal(result.result.kind, 'success', result.result.text);
    assert.equal(s.questions.length, 2);
    assert.equal(s.requests.length, 1);
    const textBlocks = s.requests[0].messages.filter(m => m.role === 'user').flatMap(m => m.content).filter(b => b.type === 'text');
    const data = textBlocks.map(b => b.text).join('').replace(/^Agent \w+ sent a message:\s*/, '').replace(/<system-reminder>[\s\S]*?<\/system-reminder>/, '').replace(/Current runtime context[\s\S]*/, '').trim();
    if (id === 'review-instructions') assert.equal(data, instructions.trim());
    if (id === 'review-base') assert.match(data, /Run `git diff [a-f0-9]{40}`/);
    if (id === 'review-commit') assert.match(data, /commit [a-f0-9]{40}/);
  });
}

test('空 /review 完整主会话链路产生原生范围选择', async t => {
  const s = await setup(t, empty);
  const result = await s.command('/review');
  assert.equal(result.result.kind, 'success');
  assert.match(result.result.text, /提交到当前会话/);
  await s.waitReview();
  await s.parent.whenIdle();
  assert.equal(s.questions.length, 1);
  assert.equal(s.questions[0].agent, s.parent);
  const events = s.parent.session.snapshotEvents();
  assert.ok(events.some(e => JSON.stringify(e.data).includes('完成 · 零发现')));
});

test('范围选择取消释放并发占用，不启动模型或覆写报告', async t => {
  let notify;
  const entered = new Promise(resolve => { notify = resolve; });
  const s = await setup(t, empty, { answer: async request => {
    notify();
    return new Promise((resolve, reject) => {
      request.signal.addEventListener('abort', () => reject(new Error('用户取消范围选择')), { once: true });
    });
  } });
  const pending = s.run('/review');
  await entered;
  assert.match((await s.run('/review')).result.text, /已有审查/);
  await s.command('/review-cancel');
  assert.equal((await pending).result.kind, 'error');
  assert.equal(s.requests.length, 0);
  assert.match((await s.command('/review-status')).result.text, /没有已保存/);
  assert.equal((await s.run('/review 自定义要求')).result.kind, 'success');
});

test('问题服务无回答器或用户跳过时明确失败，不默认开跑', async t => {
  for (const answer of [async () => { throw new Error('NO_PROVIDER'); }, async () => ({ answers: [] })]) {
    const s = await setup(t, empty, { answer });
    const result = await s.run('/review');
    assert.equal(result.result.kind, 'error');
    assert.equal(s.requests.length, 0);
  }
});

test('短任务交给原生子 Agent，绝不注入全仓 JSON 或只读快照工具', async t => {
  const s = await setup(t);
  await s.run('/review');
  const request = s.requests[0];
  const text = JSON.stringify(request.messages);
  assert.doesNotMatch(text, /repositoryRoot|fingerprint|oldPath|newPath/);
  assert.ok(!request.tools.some(t => ['review_read', 'review_search'].includes(t.name)));
  assert.ok(request.tools.some(t => t.name === 'dangerous_global'));
});

test('可选审查模型覆盖，默认模型由原生 spawn 继承', async t => {
  const s = await setup(t, empty, { reviewModel: 'review-test-model' });
  await s.run('/review');
  assert.equal(s.requests[0].model, 'review-test-model');
});

test('自定义历史要求不会被工作区无变更短路，也不预读仓库内容', async t => {
  const s = await setup(t);
  execFileSync('git', ['checkout', '--', 'a.ts'], { cwd: s.root, windowsHide: true });
  const instruction = '审查上一提交，请自行检查 git show HEAD';
  assert.equal((await s.run('/review ' + instruction)).result.kind, 'success');
  assert.equal(s.requests.length, 1);
  const userContent = s.requests[0].messages.filter(m => m.role === 'user')[0].content;
  const userText = userContent.filter(b => b.type === 'text').map(b => b.text).join('').replace(/^Agent \w+ sent a message:\s*/, '').replace(/<system-reminder>[\s\S]*?<\/system-reminder>/, '').replace(/Current runtime context[\s\S]*/, '').trim();
  assert.equal(userText, instruction.trim());
});

test('subagent 仅在父子 Agent 本地注册时仍可启动审查，局部委派可以执行', async t => {
  const s = await setup(t, empty, { scopedSubagent: true, tool: 'native_git' });
  assert.equal(s.ctx.tools.get('subagent'), undefined);
  assert.ok(s.ctx.tools.get('subagent', s.parent));
  const result = await s.run('/review');
  assert.equal(result.result.kind, 'success', result.result.text);
  assert.equal(s.executions(), 1);
  assert.equal(s.ctx.agents.list().length, 1);
  const local = await setup(t, empty, { scopedSubagent: true, tool: 'subagent' });
  assert.equal((await local.run('/review')).result.kind, 'success');
  assert.equal(local.executions(), 1);
  assert.doesNotMatch(JSON.stringify(local.requests), /审查模式不提供/);
});

test('缺少 rootOf 的 0.2.2-rc.1 宿主继续收到嵌套 request 载荷', async () => {
  const specs = [];
  let disposed = false;
  const report = JSON.stringify({ findings: [], overall_correctness: 'patch is correct', overall_explanation: '未发现有证据的新增缺陷', overall_confidence_score: 0.8 });
  const parent = { id: 'parent', session: { header: { cwd: 'D:/review-rc1-host' } } };
  const ctx = {
    get() { return undefined; },
    on() { return () => {}; },
    tools: { get() { return undefined; } },
    subagents: {
      getProvider(name) {
        assert.equal(name, 'spawn');
        return { inheritsParentContext: false, capabilities: {} };
      },
      async startActivation(spec) {
        specs.push(spec);
        return {
          childId: spec.childId,
          result: Promise.resolve({ stopReason: 'completed', output: [{ type: 'text', text: report }] }),
          async dispose() { disposed = true; },
        };
      },
    },
  };
  const outcome = await runReview(ctx, parent, { mode: 'custom', instructions: '检查嵌套激活载荷' }, new AbortController().signal, undefined, 'nested-act-model');
  assert.equal(outcome.status, 'completed-clean', outcome.detail);
  assert.equal(specs.length, 1);
  assert.equal(specs[0].provider, 'spawn');
  assert.equal(specs[0].delivery, 'caller');
  assert.equal(specs[0].request.parent, parent);
  assert.equal(specs[0].request.prompt[0].text, '检查嵌套激活载荷');
  assert.equal(specs[0].request.agentOptions.model, 'nested-act-model');
  assert.equal(specs[0].parent, undefined);
  assert.equal(disposed, true);
});

test('低于支持范围的宿主给出升级提示，不抛裸 TypeError', async () => {
  const parent = { id: 'parent', session: { header: { cwd: 'D:/review-too-old-host' } } };
  const calls = [];
  const ctx = {
    get() { return undefined; },
    on() { calls.push('on'); return () => {}; },
    tools: { get() { return undefined; } },
    subagents: {
      getProvider() { return { inheritsParentContext: false, capabilities: {} }; },
      // 0.2.2-rc.1 以下的宿主没有 startActivation。
    },
  };
  const outcome = await runReview(ctx, parent, { mode: 'custom', instructions: '检查边界' }, new AbortController().signal);
  assert.equal(outcome.status, 'failed');
  assert.match(outcome.detail, /请升级 DeepSeek Harness/);
  assert.doesNotMatch(outcome.detail, /is not a function/);
  assert.deepEqual(calls, [], '不应在缺少启动接口时注册 agent/created 监听');
});

test('PTC 根注册表优先通过 tools.getRegistration / registered 过滤委派工具，抛错 fail-closed，旧宿主回退 tools.get', async t => {
  const report = JSON.stringify({ findings: [], overall_correctness: 'patch is correct', overall_explanation: '未发现有证据的新增缺陷', overall_confidence_score: 0.8 });
  const runDelegatedCheck = async (tools) => {
    const parent = { id: 'parent', session: { header: { cwd: 'review-host' } } };
    const restrictions = [];
    const createdHandlers = [];
    let activations = 0;
    const ctx = {
      get() { return undefined; },
      on(event, handler) {
        if (event === 'agent/created') createdHandlers.push(handler);
        return () => {};
      },
      tools,
      subagents: {
        getProvider() { return { inheritsParentContext: false, capabilities: {} }; },
        rootOf() { return parent.id; },
        async startActivation(spec) {
          activations++;
          const child = {
            id: spec.childId,
            ctx: {
              systemPrompt: { getSectionOrder: () => 0, section() {} },
              tools: { restrict(filter) { restrictions.push(filter); } },
            },
          };
          for (const handler of createdHandlers) handler({ agent: child });
          return {
            childId: spec.childId,
            result: Promise.resolve({ stopReason: 'completed', output: [{ type: 'text', text: report }] }),
            async dispose() {},
          };
        },
      },
    };
    const outcome = await runReview(ctx, parent, { mode: 'custom', instructions: '检查工具过滤' }, new AbortController().signal);
    return { parent, restrictions, activations, outcome };
  };

  const expectedDelegatedTools = ['summon_expert', 'summon_experts', 'list_experts', 'list_expert_teams', 'get_expert_team', 'summon_expert_team'];

  // 1. 0.4.0-alpha.1+ PTC 根：优先调用公开 getRegistration(name, parent)，不回退调用 registered/get。
  const getRegCalls = [];
  const modernPtcTools = {
    get() { throw new Error('不应调用 tools.get'); },
    registered() { throw new Error('不应调用 tools.registered'); },
    getRegistration(name, scope) {
      assert.equal(this, modernPtcTools);
      getRegCalls.push({ name, scope });
      return ['summon_expert', 'get_expert_team'].includes(name) ? { name } : undefined;
    },
  };
  const modernPtc = await runDelegatedCheck(modernPtcTools);
  assert.equal(modernPtc.outcome.status, 'completed-clean', modernPtc.outcome.detail);
  assert.equal(modernPtc.activations, 1);
  assert.deepEqual(modernPtc.restrictions, [{ deny: ['summon_expert', 'get_expert_team'] }]);
  assert.deepEqual(getRegCalls.map(call => call.name), expectedDelegatedTools);
  assert.ok(getRegCalls.every(call => call.scope === modernPtc.parent));

  // 2. getRegistration 抛错必须 fail-closed 终止启动，绝不二次回退到 registered 或 get。
  let fallbackCalled = false;
  const throwingGetReg = await runDelegatedCheck({
    getRegistration() { throw new Error('registry unavailable'); },
    registered() { fallbackCalled = true; return undefined; },
    get() { fallbackCalled = true; return undefined; },
  });
  assert.equal(throwingGetReg.outcome.status, 'failed');
  assert.match(throwingGetReg.outcome.detail, /registry unavailable/);
  assert.equal(fallbackCalled, false);
  assert.equal(throwingGetReg.activations, 0);

  // 3. 0.2.3-alpha.3～0.3.x PTC 根：无 getRegistration 时回退 tools.registered(name, parent)。
  const ptcRegisteredCalls = [];
  const ptcTools = {
    get() { return undefined; },
    registered(name, scope) {
      assert.equal(this, ptcTools);
      ptcRegisteredCalls.push({ name, scope });
      return ['summon_expert', 'summon_expert_team'].includes(name) ? { name } : undefined;
    },
  };
  const ptc = await runDelegatedCheck(ptcTools);
  assert.equal(ptc.outcome.status, 'completed-clean', ptc.outcome.detail);
  assert.deepEqual(ptc.restrictions, [{ deny: ['summon_expert', 'summon_expert_team'] }]);
  assert.deepEqual(ptcRegisteredCalls.map(call => call.name), expectedDelegatedTools);
  assert.ok(ptcRegisteredCalls.every(call => call.scope === ptc.parent));

  // 4. registered 抛错同样必须 fail-closed，不回退到 tools.get。
  let legacyGetCalledOnThrow = false;
  const throwingRegistered = await runDelegatedCheck({
    registered() { throw new Error('legacy registry error'); },
    get() { legacyGetCalledOnThrow = true; return undefined; },
  });
  assert.equal(throwingRegistered.outcome.status, 'failed');
  assert.match(throwingRegistered.outcome.detail, /legacy registry error/);
  assert.equal(legacyGetCalledOnThrow, false);
  assert.equal(throwingRegistered.activations, 0);

  // 5. 未来宿主若同时移除 getRegistration 和 registered 但保留公开 setRoot()，按 deny 契约直接禁用全部委派工具。
  const futurePtc = await runDelegatedCheck({
    setRoot() { return () => {}; },
    get() { return undefined; },
  });
  assert.equal(futurePtc.outcome.status, 'completed-clean', futurePtc.outcome.detail);
  assert.deepEqual(futurePtc.restrictions, [{ deny: expectedDelegatedTools }]);

  // 6. 旧宿主（0.2.2 / 0.2.3-alpha.2）：无 getRegistration、registered 与 setRoot，回退到 tools.get(name, parent)。
  const legacyGetCalls = [];
  const legacyTools = {
    get(name, scope) {
      assert.equal(this, legacyTools);
      legacyGetCalls.push({ name, scope });
      return ['summon_expert', 'list_experts'].includes(name) ? { name } : undefined;
    },
  };
  const legacy = await runDelegatedCheck(legacyTools);
  assert.equal(legacy.outcome.status, 'completed-clean', legacy.outcome.detail);
  assert.deepEqual(legacy.restrictions, [{ deny: ['summon_expert', 'list_experts'] }]);
  assert.deepEqual(legacyGetCalls.map(call => call.name), expectedDelegatedTools);
  assert.ok(legacyGetCalls.every(call => call.scope === legacy.parent));

  // 7. 真实 ToolRuntime（0.2.3-alpha.3+）在根上下文挂载模拟 PTC 根时，tools.get() 看不到专家工具但子代理绑定列表中仍排除全部委派工具。
  if (typeof ToolRuntime.prototype.setRoot === 'function') {
    let registrations;
    const runCode = {
      name: 'run_code',
      description: 'PTC entry fixture',
      parameters: { type: 'object', properties: {}, additionalProperties: false },
      output: { schema: { type: 'string' }, render: (_, value) => [{ type: 'text', text: String(value) }] },
      async execute() { return 'ok'; },
    };
    const s = await setup(t, empty, {
      toolRoot: {
        register() { return () => {}; },
        include(source) { registrations = source; return () => { registrations = undefined; }; },
        get(name) { return name === 'run_code' ? runCode : undefined; },
        getAll() { return [runCode]; },
      },
    });
    assert.equal(s.ctx.tools.get('summon_expert', s.parent), undefined);
    assert.ok(registrations?.getAll(s.parent).some(item => item.name === 'summon_expert'));
    let childVisible;
    s.ctx.on('subagent/start', info => {
      const child = s.ctx.agents.get(info.id);
      if (child) childVisible = registrations?.getAll(child).map(item => item.name);
    });
    const result = await s.run('/review');
    assert.equal(result.result.kind, 'success', result.result.text);
    assert.ok(Array.isArray(childVisible));
    assert.ok(!childVisible.some(name => expectedDelegatedTools.includes(name)));
    assert.ok(childVisible.includes('subagent'));
    assert.deepEqual(s.requests[0].tools.map(item => item.name), ['run_code']);
  } else {
    assert.equal(
      typeof ToolRuntime.prototype.setExecutor,
      'function',
      '当前 @deepseek-ai/dsh-tools 既不支持 setRoot 也不支持 setExecutor，无法确认 PTC 根测试可安全跳过',
    );
  }
});

test('命令目录提供中英文描述', async t => {
  const zh = await setup(t);
  assert.deepEqual(Object.fromEntries(zh.ctx.commands.list(zh.parent).map(item => [item.name, item.description])), {
    review: '选择范围或输入自定义要求',
    'review-status': '查看最近代码审查报告',
    'review-cancel': '取消当前代码审查',
  });
  const en = await setup(t, empty, { locale: 'en' });
  assert.deepEqual(Object.fromEntries(en.ctx.commands.list(en.parent).map(item => [item.name, item.description])), {
    review: 'Select a scope or enter custom instructions',
    'review-status': 'Show the latest code review report',
    'review-cancel': 'Cancel the current code review',
  });
});

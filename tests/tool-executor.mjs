import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
let pipelineMod = null;
let projectToolSchema = null;

try {
  pipelineMod = require('@deepseek-ai/dsh-tools/pipeline');
} catch {}

try {
  const toolsMod = require('@deepseek-ai/dsh-tools');
  projectToolSchema = toolsMod.projectToolSchema;
} catch {}

/** 兼容 0.2.3-alpha.3+ 原生工具根注册（setRoot）与早期版本的 setExecutor 夹具。 */
export function installToolExecutor(ctx) {
  if (typeof ctx.tools?.setRoot === 'function' && pipelineMod?.NativeToolRegistry) {
    return ctx.tools.setRoot(new pipelineMod.NativeToolRegistry());
  }
  if (typeof ctx.tools?.setExecutor === 'function' && pipelineMod) {
    const { ToolExecutionPipeline, executeToolBatch } = pipelineMod;
    const pipeline = new ToolExecutionPipeline(ctx);
    ctx.tools.setExecutor({
      describe: (tools) => ({ schemas: projectToolSchema ? tools.map(t => projectToolSchema(t, false)) : [] }),
      execute: async (input) => {
        const isSingleCall = !input.calls && input.name;
        const batchInput = isSingleCall
          ? { ...input, calls: [{ id: input.callId, name: input.name, arguments: JSON.stringify(input.arguments ?? {}) }] }
          : input;
        const outcome = await executeToolBatch(batchInput, pipeline, () => 10);
        return isSingleCall ? (outcome.results[0]?.result ?? outcome) : outcome;
      },
    });
    return;
  }
  throw new Error('无法安装测试工具执行器：当前 @deepseek-ai/dsh-tools 既不支持 setRoot(NativeToolRegistry) 也不支持 setExecutor。');
}

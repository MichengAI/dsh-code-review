# Changelog

## 1.0.27 — 2026-12-29

## 简体中文

- 验证基线升级到 DeepSeek Harness `0.4.0-rc.2`：`/review`、`/review-status`、`/review-cancel` 三个命令、斜杠命令图标与多语言标题、原生范围选择和独立子 Agent 审查链路在该宿主上均正常工作；兼容范围保持 `0.2.2-rc.1` 起、止于 `0.5.0` 代之前。
- 同步兼容性验证矩阵与多语言说明文档，覆盖 `0.2.2-rc.1`、`0.2.2-rc.5`、`0.3.0-rc.1`、`0.3.0-rc.2`、`0.3.0-rc.3`、`0.3.0-rc.4`、`0.3.0-rc.5`、`0.4.0-alpha.1`、`0.4.0-alpha.2`、`0.4.0-rc.1` 与 `0.4.0-rc.2`。

## English

- Verification baseline moved to DeepSeek Harness `0.4.0-rc.2`: the `/review`, `/review-status`, and `/review-cancel` commands, slash command icons and localized labels, native scope picker, and independent subagent review flow all work on that host; the supported host range remains `0.2.2-rc.1` up to, but not including, `0.5.0`.
- Updated the compatibility matrix and multi-language README documentation to cover `0.2.2-rc.1`, `0.2.2-rc.5`, `0.3.0-rc.1`, `0.3.0-rc.2`, `0.3.0-rc.3`, `0.3.0-rc.4`, `0.3.0-rc.5`, `0.4.0-alpha.1`, `0.4.0-alpha.2`, `0.4.0-rc.1`, and `0.4.0-rc.2`.

## 1.0.26 — 2026-12-27

## 简体中文

- 验证基线升级到 DeepSeek Harness `0.4.0-rc.1`：`/review`、`/review-status`、`/review-cancel` 三个命令、斜杠命令图标与多语言标题、原生范围选择和独立子 Agent 审查链路在该宿主上均正常工作；兼容范围保持 `0.2.2-rc.1` 起、止于 `0.5.0` 代之前。
- 适配新版宿主的类型声明边界，避免与其他插件同时加载时产生消息来源类型冲突，保持各受支持代际宿主兼容。
- 同步兼容性验证矩阵与多语言说明文档，覆盖 `0.2.2-rc.1`、`0.2.2-rc.5`、`0.3.0-rc.1`、`0.3.0-rc.2`、`0.3.0-rc.3`、`0.3.0-rc.4`、`0.3.0-rc.5`、`0.4.0-alpha.1`、`0.4.0-alpha.2` 与 `0.4.0-rc.1`。

## English

- Verification baseline moved to DeepSeek Harness `0.4.0-rc.1`: the `/review`, `/review-status`, and `/review-cancel` commands, slash command icons and localized labels, native scope picker, and independent subagent review flow all work on that host; the supported host range remains `0.2.2-rc.1` up to, but not including, `0.5.0`.
- Updated host type integration for the new release so message source declarations do not conflict when loaded alongside other plugins, while keeping compatibility across supported host generations.
- Updated the compatibility matrix and multi-language README documentation to cover `0.2.2-rc.1`, `0.2.2-rc.5`, `0.3.0-rc.1`, `0.3.0-rc.2`, `0.3.0-rc.3`, `0.3.0-rc.4`, `0.3.0-rc.5`, `0.4.0-alpha.1`, `0.4.0-alpha.2`, and `0.4.0-rc.1`.

## 1.0.25 — 2026-12-26

## 简体中文

- 验证基线升级到 DeepSeek Harness `0.4.0-alpha.2`：`/review`、`/review-status`、`/review-cancel` 三个命令、斜杠命令图标与中文标题、原生范围选择和独立子 Agent 审查链路在该宿主上均正常工作；兼容范围保持 `0.2.2-rc.1` 起、止于 `0.5.0` 代之前。
- 同步兼容性验证矩阵与多语言说明文档，覆盖 `0.2.2-rc.1`、`0.2.2-rc.5`、`0.3.0-rc.1`、`0.3.0-rc.2`、`0.3.0-rc.3`、`0.3.0-rc.4`、`0.3.0-rc.5`、`0.4.0-alpha.1` 与 `0.4.0-alpha.2`。

## English

- Verification baseline moved to DeepSeek Harness `0.4.0-alpha.2`: the `/review`, `/review-status`, and `/review-cancel` commands, slash command icons and localized labels, native scope picker, and independent subagent review flow all work on that host; the supported host range remains `0.2.2-rc.1` up to, but not including, `0.5.0`.
- Updated the compatibility matrix and multi-language README documentation to cover `0.2.2-rc.1`, `0.2.2-rc.5`, `0.3.0-rc.1`, `0.3.0-rc.2`, `0.3.0-rc.3`, `0.3.0-rc.4`, `0.3.0-rc.5`, `0.4.0-alpha.1`, and `0.4.0-alpha.2`.

## 1.0.24 — 2026-12-24

## 简体中文

- 新增对 DeepSeek Harness `0.4.x` 的支持（兼容范围扩展至 `0.2.2-rc.1` 起、止于 `0.5.0` 代之前），并在 `0.3.0-rc.5` 与 `0.4.0-alpha.1` 上完成验证；`/review`、`/review-status`、`/review-cancel` 三个命令、原生范围选择与图标菜单均可正常使用。
- 适配新版宿主的子代理工具可见性查询方式：当宿主无法确认已注册的工具列表时直接报错停止，避免在权限边界不明的情况下继续发起审查。
- 同步兼容性验证矩阵与多语言说明文档，覆盖 `0.2.2-rc.1`、`0.2.2-rc.5`、`0.3.0-rc.1`、`0.3.0-rc.2`、`0.3.0-rc.3`、`0.3.0-rc.4`、`0.3.0-rc.5` 与 `0.4.0-alpha.1`。

## English

- Added support for DeepSeek Harness `0.4.x` (supported range expanded to `0.2.2-rc.1` up to, but not including, `0.5.0`), verified on `0.3.0-rc.5` and `0.4.0-alpha.1`; the `/review`, `/review-status`, and `/review-cancel` commands, native scope picker, and icon menu all work as expected.
- Updated delegated tool visibility checks for the new host generation: if the host cannot confirm registered tools, the review stops with an error instead of weakening tool restrictions.
- Updated the compatibility matrix and multi-language README documentation to cover `0.2.2-rc.1`, `0.2.2-rc.5`, `0.3.0-rc.1`, `0.3.0-rc.2`, `0.3.0-rc.3`, `0.3.0-rc.4`, `0.3.0-rc.5`, and `0.4.0-alpha.1`.

## 1.0.23 — 2026-12-17

## 简体中文

- 验证基线升级到 DeepSeek Harness `0.3.0-rc.4`：`/review`、`/review-status`、`/review-cancel` 三个命令、原生范围选择与图标菜单在该宿主上均正常；宿主支持范围不变（`0.2.2-rc.1` 起，止于 `0.4.0` 代之前）。
- 同步支持矩阵与文档：兼容性验证矩阵更新为 `0.2.2-rc.1`、`0.2.2-rc.5`、`0.3.0-rc.1`、`0.3.0-rc.2`、`0.3.0-rc.3` 与 `0.3.0-rc.4`，并同步更新多语言说明文档。

## English

- Verification baseline moved to DeepSeek Harness `0.3.0-rc.4`: the `/review`, `/review-status`, and `/review-cancel` commands, the native scope picker, and the icon menu all work on that host; the supported host range is unchanged (`0.2.2-rc.1` upward, ending just before the `0.4.0` generation).
- Support matrix and documentation updated: compatibility verification covers `0.2.2-rc.1`, `0.2.2-rc.5`, `0.3.0-rc.1`, `0.3.0-rc.2`, `0.3.0-rc.3`, and `0.3.0-rc.4`, with multi-language README compatibility notes updated to match.

## 1.0.22 — 2026-12-16

## 简体中文

- 验证基线升级到 DeepSeek Harness `0.3.0-rc.3`：`/review`、`/review-status`、`/review-cancel` 三个命令、原生范围选择与图标菜单在该宿主上均正常；宿主支持范围不变（`0.2.2-rc.1` 起，止于 `0.4.0` 代之前）。
- 同步支持矩阵与文档：兼容性验证矩阵更新为 `0.2.2-rc.1`、`0.2.2-rc.5`、`0.3.0-rc.1`、`0.3.0-rc.2` 与 `0.3.0-rc.3`，并同步更新多语言说明文档。

## English

- Verification baseline moved to DeepSeek Harness `0.3.0-rc.3`: the `/review`, `/review-status`, and `/review-cancel` commands, the native scope picker, and the icon menu all work on that host; the supported host range is unchanged (`0.2.2-rc.1` upward, ending just before the `0.4.0` generation).
- Support matrix and documentation updated: compatibility verification covers `0.2.2-rc.1`, `0.2.2-rc.5`, `0.3.0-rc.1`, `0.3.0-rc.2`, and `0.3.0-rc.3`, with multi-language README compatibility notes updated to match.

## 1.0.21 — 2026-12-15

## 简体中文

- 验证基线升级到 DeepSeek Harness `0.3.0-rc.2`：`/review`、`/review-status`、`/review-cancel` 三个命令、原生范围选择与图标菜单在该宿主上均正常；宿主支持范围不变（`0.2.2-rc.1` 起，止于 `0.4.0` 代之前）。
- 精简支持矩阵与文档：兼容性验证矩阵更新为 `0.2.2-rc.1`、`0.2.2-rc.5`、`0.3.0-rc.1` 与 `0.3.0-rc.2`，移除中间 alpha 版本，并同步更新多语言说明文档。

## English

- Verification baseline moved to DeepSeek Harness `0.3.0-rc.2`: the `/review`, `/review-status`, and `/review-cancel` commands, the native scope picker, and the icon menu all work on that host; the supported host range is unchanged (`0.2.2-rc.1` upward, ending just before the `0.4.0` generation).
- Support matrix streamlined: compatibility is now verified on `0.2.2-rc.1`, `0.2.2-rc.5`, `0.3.0-rc.1`, and `0.3.0-rc.2`, dropping intermediate alpha releases, with multi-language README compatibility notes updated to match.

## 1.0.20 — 2026-12-13

## 简体中文

- 验证基线升级到 DeepSeek Harness `0.3.0-rc.1`：`/review`、`/review-status`、`/review-cancel` 三个命令、原生范围选择与图标菜单在该宿主上均正常；宿主支持范围不变（`0.2.2-rc.1` 起，止于 `0.4.0` 代之前）。
- 兼容性验证收敛到里程碑宿主：`0.2.2-rc.1`、`0.2.2-rc.5`、`0.2.3-alpha.4` 与 `0.3.0-rc.1`，其间的中间 alpha 版本不再单独验证。

## English

- Verification baseline moved to DeepSeek Harness `0.3.0-rc.1`: the `/review`, `/review-status`, and `/review-cancel` commands, the native scope picker, and the icon menu all work on that host; the supported host range is unchanged (`0.2.2-rc.1` upward, ending just before the `0.4.0` generation).
- Compatibility is now verified on the milestone hosts `0.2.2-rc.1`, `0.2.2-rc.5`, `0.2.3-alpha.4`, and `0.3.0-rc.1`; the intermediate alpha releases in between are no longer verified separately.

## 1.0.19 — 2026-12-12

## 简体中文

- 支持最新的 DeepSeek Harness `0.3.0-alpha.1` 宿主：`/review`、`/review-status`、`/review-cancel` 三个命令、原生范围选择与图标菜单在新宿主上正常工作。
- 宿主支持范围扩大到 `0.2.2-rc.1` 至 `0.3.x`，并在 `0.2.2-rc.1`、`0.2.2-rc.5`、`0.2.3-alpha.4`、`0.3.0-alpha.1` 上逐档验证通过；更早的宿主与后续 `0.4.0` 代际仍会被版本提示拦下，并提示先升级 DeepSeek Harness。

## English

- Support the latest DeepSeek Harness `0.3.0-alpha.1` host: the `/review`, `/review-status`, and `/review-cancel` commands, the native scope picker, and the icon menu all keep working on it.
- Host support now spans `0.2.2-rc.1` through `0.3.x`, verified on `0.2.2-rc.1`, `0.2.2-rc.5`, `0.2.3-alpha.4`, and `0.3.0-alpha.1`; older hosts and the `0.4.0` generation are still refused with a hint to upgrade DeepSeek Harness first.

## 1.0.18 — 2026-12-07

## 简体中文

- 支持 DeepSeek Harness `0.2.3-alpha.4` 最新宿主环境，保持 `/review`、`/review-status` 与 `/review-cancel` 斜杠命令、原生范围选择与图标菜单在最新宿主下正常运行。
- 保持对 DeepSeek Harness `0.2.2-rc.1` 及同代后续版本的兼容支持。

## English

- Support the latest DeepSeek Harness `0.2.3-alpha.4` host environment, keeping the `/review`, `/review-status`, and `/review-cancel` slash commands, native scope picker, and icon menu working smoothly.
- Maintain compatibility with DeepSeek Harness `0.2.2-rc.1` and subsequent releases in the same generation.

## 1.0.17 — 2026-11-30

## 简体中文

- 修复在 DeepSeek Harness `0.2.3-alpha.3` PTC 模式下运行 `/review` 时，审查子 Agent 仍可使用专家召唤工具的问题，保持代码审查独立执行。

## English

- Fix an issue where `/review` subagents could still access expert delegation tools in DeepSeek Harness `0.2.3-alpha.3` PTC mode, keeping code reviews isolated.

## 1.0.16 — 2026-11-29

## 简体中文

- 支持 DeepSeek Harness `0.2.3-alpha.3` 最新宿主环境，保持 `/review`、`/review-status` 与 `/review-cancel` 斜杠命令及图标面板在最新宿主下正常运行。
- 保持对 DeepSeek Harness `0.2.2-rc.1` 及同代后续版本的兼容支持。

## English

- Support the latest DeepSeek Harness `0.2.3-alpha.3` host environment, keeping the `/review`, `/review-status`, and `/review-cancel` slash commands and icon menu working smoothly.
- Maintain compatibility with DeepSeek Harness `0.2.2-rc.1` and subsequent releases in the same generation.

## 1.0.15 — 2026-11-24

## 简体中文

- 支持 DeepSeek Harness `0.2.3-alpha.2` 最新宿主环境。
- 适配客户端多语言服务新增的快照读取机制，保障在各类宿主界面下中文与多语言本地化文案稳定呈现。
- 规范客户端扩展生命周期清理，完善卸载与热重载注销逻辑。

## English

- Support the latest DeepSeek Harness `0.2.3-alpha.2` host environment.
- Adapt to the client locale service snapshot mechanism to ensure consistent localization across host UI surfaces.
- Normalize client extension lifecycle cleanup for clean unmount and hot reload behavior.

## 1.0.14 — 2026-11-19

## 简体中文

- 支持范围调整为 DeepSeek Harness `0.2.2-rc.1` 及后续 `0.2.x` 版本。`0.2.0`、`0.2.1` 系列不再被接受：升级插件前请先升级宿主；仍停留在旧宿主时请继续使用 1.0.13。
- 已验证兼容 `0.2.2-rc.1`、`0.2.2-rc.2`、`0.2.2-rc.3`、`0.2.2-rc.4`、`0.2.2-rc.5`，之后同代新版本无需等待插件跟版。
- 宿主版本过低时，审查结果直接提示「请升级 DeepSeek Harness 后重试」，不再出现看不懂的英文底层报错。

## English

- Support now starts at DeepSeek Harness `0.2.2-rc.1` and covers later `0.2.x` releases. The `0.2.0` and `0.2.1` lines are no longer accepted: upgrade the host before upgrading the plugin, and stay on 1.0.13 while the host is older.
- Verified with `0.2.2-rc.1`, `0.2.2-rc.2`, `0.2.2-rc.3`, `0.2.2-rc.4`, and `0.2.2-rc.5`; later releases on the same line need no plugin follow-up.
- On a host that is too old, a review now says to upgrade DeepSeek Harness and try again instead of surfacing a raw English error.

## 1.0.13 — 2026-11-14

## 简体中文

- 新增 DSH 宿主版本矩阵，覆盖 `0.2.1-rc.1` 至 `0.2.2-rc.3` 的全部 RC 版本。

## English

- Added a DSH host version matrix covering every RC from `0.2.1-rc.1` through `0.2.2-rc.3`.

## 1.0.12 — 2026-11-14

## 简体中文

- 完成 DeepSeek Harness `0.2.2-rc.3` 兼容验证，支持范围涵盖 `0.2.0-rc.1` 至 `0.2.2-rc.3` 及后续同代预发布版本。
- 对齐开发依赖至官方 `0.2.2-rc.3`，并同步更新多语言说明文档中的版本徽章与兼容验证列表。

## English

- Verified full compatibility with DeepSeek Harness `0.2.2-rc.3`, covering `0.2.0-rc.1` through `0.2.2-rc.3` and subsequent `0.2.x` pre-releases.
- Align development dependencies with official `0.2.2-rc.3`, and update compatibility badges and verified host lists across all README manuals.

## 1.0.11 — 2026-11-12

## 简体中文

- 完成 DeepSeek Harness `0.2.2-rc.2` 全量兼容验证，支持范围涵盖 `0.2.0-rc.1` 至 `0.2.2-rc.2` 及后续同代预发布版本。
- 适配新版宿主子 Agent 启动入参扁平化变更，保持对历史宿主激活接口的向下兼容。
- 对齐开发依赖至官方 `0.2.2-rc.2`、Cordis `4.1.0` 与 Schemastery `3.19.0`，并同步更新多语言说明文档中的版本徽章与兼容验证列表。

## English

- Verified full compatibility with DeepSeek Harness `0.2.2-rc.2`, covering `0.2.0-rc.1` through `0.2.2-rc.2` and subsequent `0.2.x` pre-releases.
- Adapt to flattened subagent activation spec parameter structure in newer hosts while preserving backward compatibility for legacy hosts.
- Align development dependencies with official `0.2.2-rc.2`, Cordis `4.1.0`, and Schemastery `3.19.0`, and update compatibility badges and verified host lists across all README manuals.

## 1.0.10 — 2026-11-10

## 简体中文

- 彻底对齐 OpenAI Codex 设计哲学，将审查作为用户发起的独立质量门禁，移除向主 Agent 注入的全局审查工具，杜绝模型在日常写代码与修 bug 期间自动自发触发审查。
- 优化 `/review` 斜杠命令交互体验，命令提交后立即释放输入框，审查期间保持输入框可正常打字，支持随时通过 `/review-cancel` 取消审查或通过 `/review-status` 查看进展。
- 审查完成后自动在当前会话中呈现对应宿主语言的完整 Markdown 审查报告。

## English

- Align with OpenAI Codex design philosophy by treating review as a user-initiated quality gate; remove the global review tool from the main agent to prevent autonomous model triggers during normal coding and bug-fixing.
- Improve `/review` slash command interactivity: the command releases the composer immediately upon submission, allowing users to type freely, cancel via `/review-cancel`, or check status via `/review-status`.
- Automatically deliver complete Markdown review reports matching the host language into the active conversation upon completion.

## 1.0.9 — 2026-11-09

## 简体中文

- 全面支持 DSH 官方全部 8 门语言（`zh`, `en`, `ja`, `es`, `fr`, `de`, `ru`, `pt`），词条字典与斜杠命令菜单动态本地化覆盖。
- 审查子 Agent 根据宿主语言偏好输出对应语言的 GitHub Flavored Markdown 审查报告。
- 补充插件清单元数据，规范 author、keywords、`exports./icon` 导出与 `dsh.manifestVersion: 1`。
- 提供全套 8 门语言独立本地化 README 文档与顶部互通导航，各语言元数据 `meta.detail` 准确指向对应文档。
- 代码审查工具描述、参数说明及关键运行错误提示全面支持宿主语言本地化。
- 非官方语言环境下界面文案与报告回退使用英文，与宿主表现保持一致。

## English

- Full support for all 8 official DSH host languages (`zh`, `en`, `ja`, `es`, `fr`, `de`, `ru`, `pt`), with faithful localization for dictionaries and client slash command menus.
- Instruct review subagents to output GitHub Flavored Markdown reports matching the host language preference.
- Enrich plugin manifest metadata: declare author, keywords, `exports./icon`, and `dsh.manifestVersion: 1`.
- Provide dedicated native README documentation with unified top-level navigation across all 8 languages, with `meta.detail` pointing to each localized file.
- Localize review tool/parameter descriptions and key runtime error messages to match the host language.
- Fallback to English for interface copy and review reports when running under unsupported non-official languages, matching the host behavior.

## 1.0.8 — 2026-11-04

## 简体中文

- 对齐官方最新发布宿主 `0.2.2-rc.1`，更新开发依赖至 `0.2.2-rc.1`。
- 优化宿主兼容支持矩阵，移除过时的阿尔法版本，支持全部 `0.2.x` RC 宿主环境（`0.2.0-rc.1`～`0.2.2-rc.1`）。
- 更新文档支持矩阵与徽章说明。

## English

- Align with official DSH `0.2.2-rc.1` release; upgrade development dependencies to `0.2.2-rc.1`.
- Clean up obsolete alpha versions from the host compatibility matrix; support all `0.2.x` RC hosts (`0.2.0-rc.1` through `0.2.2-rc.1`).
- Update documentation badges and verified build ranges.

## 1.0.7 — 2026-11-03

## 简体中文

- 扩展宿主兼容支持：全面验证 DSH 最新预发布版本 `0.2.2-alpha.3` 与全系 RC（覆盖至 `0.2.1-rc.5`），确保代码审查子代理与命令流程平稳运行。

## English

- Extend host compatibility support: verified compatibility across DSH latest prerelease `0.2.2-alpha.3` and all RCs up to `0.2.1-rc.5`, ensuring seamless review subagent execution.

## 1.0.5 — 2026-10-29

## 简体中文

- 修复取消与中断场景下暴露 `[object Object]` 或未翻译英文的问题，支持结构化取消原因与 `/review-cancel` 的完整本地化。
- 修复大语言模型在审查中断或失败时自主决策重试、导致同轮无弹窗卡死的问题，改为直接向用户展示最终结论。

## English

- Fix `[object Object]` and untranslated English details during review cancellation/interruption, with full localization support for structured cancel reasons and `/review-cancel`.
- Prevent models from autonomously retrying `dsh_code_review` upon interruption or failure, which caused silent deadlocks in turns without prompt windows, presenting the final outcome directly to the user.

## 1.0.4 — 2026-10-27

## 简体中文

- 升级插件图标：采用透明矢量 SVG 图标（`assets/icon.svg`），增强在不同宿主主题与高分辨率屏幕下的显示清晰度。

## English

- Upgrade plugin icon: Adopt transparent vector SVG icon (`assets/icon.svg`) to enhance display clarity across various host themes and high-DPI screens.

## 1.0.3 — 2026-10-24

## 简体中文

- 宿主准入机制全面升级：声明 `engines.dsh: ">=0.2.0-rc.1 <0.3.0-0"`，全面开放对 DeepSeek Harness 整个 `0.2.x` 系列的支持（包含已支持的 `0.2.0-rc.1` 起及后续全部 alpha/rc/正式版），非破坏性宿主升级无需再重复发版。
- 解除 peerDependencies 逐版本锁定：所有 `@deepseek-ai/dsh-*` peer 依赖统一放宽至 `0.2.x` 代际范围。
- 升级编译期开发依赖：将全部 `@deepseek-ai/dsh-*` 开发依赖对齐升级至最新 `0.2.1-rc.3`。

## English

- Upgrade host admission policy: Declare `engines.dsh: ">=0.2.0-rc.1 <0.3.0-0"` to support the entire DeepSeek Harness `0.2.x` line (including `0.2.0-rc.1` onwards, future alphas, RCs, and stable releases) without requiring routine plugin version bumps.
- Decouple peerDependencies locks: Broaden all `@deepseek-ai/dsh-*` peer dependencies to the `0.2.x` generation range.
- Upgrade build-time development dependencies: Synchronize all `@deepseek-ai/dsh-*` devDependencies to latest `0.2.1-rc.3`.

## 1.0.2 — 2026-10-24

## 简体中文

- 支持最新官方 DSH `0.2.1-rc.3`：将 peer 支持版本矩阵扩展至 `0.2.1-rc.3`。

## English

- Support latest official DSH `0.2.1-rc.3`: extend the peer matrix to include `0.2.1-rc.3`.

## 1.0.1 — 2026-10-17

## 简体中文

- 支持最新官方 DSH `0.2.1-rc.2`：将 peer 支持版本矩阵扩展至 `0.2.1-rc.2`，开发依赖与官方 DSH `0.2.1-rc.2` 完全对齐。

## English

- Support latest official DSH `0.2.1-rc.2`: extend the peer matrix to include `0.2.1-rc.2` and align development dependencies with official DSH `0.2.1-rc.2`.

## 1.0.0 — 2026-10-17

## 简体中文

- 版本号升级至 1.0.0，支持版本矩阵聚焦 DSH 0.2.0 及后续正式 RC 版本（`0.2.0-rc.1`、`0.2.0-rc.2`、`0.2.1-rc.1`）。
- 移除已废弃的 0.1.x 和中间 alpha 版本声明，清理老版本兼容分支（包括早期动态导入和过时的语言偏好探测）。
- 开发依赖对齐官方最新 DSH `0.2.1-rc.1`（含 Cordis `4.0.5` 与 Schemastery `3.18.5`）。

## English

- Bump version to 1.0.0 and focus the supported host matrix on DSH 0.2.0 and later release candidates (`0.2.0-rc.1`, `0.2.0-rc.2`, `0.2.1-rc.1`).
- Drop legacy 0.1.x peers and intermediate alpha declarations; remove outdated compatibility fallbacks.
- Align development dependencies with official DSH `0.2.1-rc.1` (including Cordis `4.0.5` and Schemastery `3.18.5`).

## 0.1.16 — 2026-10-15

## 简体中文

- 在仍受支持的旧版 DSH 上，代码审查可以再次启动，不再因为宿主接口差异而失败。

## English

- Code review starts again on supported older DSH versions instead of failing on a host interface difference.

## 0.1.15 — 2026-10-15

## 简体中文

- 支持 DSH `0.2.1-alpha.3`：所有 `@deepseek-ai/dsh*` peer 列表追加该版本；开发依赖对齐宿主 `0.2.1-alpha.3`（含 Cordis `4.0.5-alpha.2`、Schemastery `3.18.5-alpha.2`）。
- 适配子 Agent 破坏性变更：`ctx.subagents.start` / 启动期 `persona` / `toolFilter` 已移除，改为 `startActivation`（`delivery: 'caller'`）；审查角色与委派工具过滤在子 Agent `agent/created` 时以 scoped persona 与 `tools.restrict` 恢复。
- 命令、工具名与阻塞式 `ask` 选择路径不变。

## English

- Support DSH `0.2.1-alpha.3`: append that version to every `@deepseek-ai/dsh*` peer list and pin development dependencies to host `0.2.1-alpha.3` (including Cordis `4.0.5-alpha.2` and Schemastery `3.18.5-alpha.2`).
- Adapt the subagent breaking change: `ctx.subagents.start` and start-time `persona` / `toolFilter` are gone; use `startActivation` with `delivery: 'caller'`, and restore the review persona plus delegated-tool denylist on the child's `agent/created` via a scoped persona section and `tools.restrict`.
- Commands, tool names, and the blocking `ask` selection path are unchanged.

## 0.1.14 — 2026-10-13

## 简体中文

- 审查工具更名为 `dsh_code_review`，用户命令 `/review`、`/review-status` 和 `/review-cancel` 保持不变。

## English

- Rename the review tool to `dsh_code_review`; `/review`, `/review-status`, and `/review-cancel` remain unchanged.

## 0.1.13 — 2026-10-12

## 简体中文

- 支持 DSH `0.2.1-alpha.2`，放宽 Cordis 依赖为 ^4.0.1。

## English

- Support DSH `0.2.1-alpha.2` and allow Cordis ^4.0.1.

## 0.1.12 — 2026-10-07

## 简体中文

- 审查报告改为 Markdown，直接显示状态、发现和带行号的文件链接。
- 审查可以使用宿主的网页和看图工具。权限不够时说明缺口并结束，不再弹出审批，也不要求提权。

## English

- Review reports are Markdown, showing the status, findings, and file links with line numbers.
- Reviews can use the host's web and image tools. If access is limited, the report explains the gap and finishes, without an approval prompt or a request to raise permissions.

## 0.1.11 — 2026-10-06

## 简体中文

- 已安装插件列表显示「Code Review」和中文简介，不再只用包名。显示名来自 `locale/zh.json` 和 `locale/en.json` 的 `meta.title`、`meta.description`。
- 从 GitHub 安装时已包含编译后的运行文件，不必再手动构建。

## English

- The installed-plugin list shows “Code Review” and a localized description instead of the package name. Titles and descriptions come from `meta.title` and `meta.description` in `locale/zh.json` and `locale/en.json`.
- Installing from GitHub now includes the compiled runtime, so no manual build is required.

## 0.1.10 — 2026-09-30

## 简体中文

- 斜杠菜单的标题、说明和输入提示跟随宿主语言，不再沿用注册表里的中文。

## English

- Slash-menu titles, descriptions, and input hints follow the host language instead of the Chinese registry strings.

## 0.1.9 — 2026-09-30

## 简体中文

- 将 DSH peer 的确切版本列表加入 `0.2.0-rc.2`。当前准入版本为 `0.1.2-rc.1`、`0.1.5-rc.1`、`0.1.5-rc.2`、`0.1.5-rc.3`、`0.1.7-rc.1`、`0.1.7-rc.2`、`0.2.0-rc.1`、`0.2.0-rc.2`。不写版本范围，也不包含 alpha、`0.0.1` RC，以及 `0.1.0` / `0.1.1` RC。
- 开发依赖对齐当前宿主 `0.2.0-rc.2`。官方说明没有插件 API 破坏性变更；插件直接使用的类型除 `userQuestions` 新增可选的限时问答外没有变化，审查仍走原来的阻塞式 `ask`。
- 离线回归 51 项和隔离 profile 端到端 33 项已在 `dsh 0.2.0-rc.2` 上通过。

## English

- Add `0.2.0-rc.2` to the exact DSH peer list. Admitted hosts are `0.1.2-rc.1`, `0.1.5-rc.1`, `0.1.5-rc.2`, `0.1.5-rc.3`, `0.1.7-rc.1`, `0.1.7-rc.2`, `0.2.0-rc.1`, and `0.2.0-rc.2`. Ranges, alphas, `0.0.1` release candidates, and `0.1.0` / `0.1.1` release candidates are excluded.
- Pin development dependencies to the current host, `0.2.0-rc.2`. The official notes do not describe a plugin API break. Direct types used by this plugin are unchanged aside from optional timed questions on `userQuestions`; reviews still use the existing blocking `ask`.
- Offline regression (51) and isolated-profile end-to-end tests (33) passed on `dsh 0.2.0-rc.2`.

## 0.1.8 — 2026-09-28

## 简体中文

- DSH peer 改为确切版本列表，覆盖 npm 上已发布的全部 `0.1` 与 `0.2` RC：`0.1.0-rc.2`、`0.1.0-rc.3`、`0.1.0-rc.6`、`0.1.0-rc.7`、`0.1.0-rc.8`、`0.1.1-rc.1`、`0.1.1-rc.2`、`0.1.2-rc.1`、`0.1.5-rc.1`、`0.1.5-rc.2`、`0.1.5-rc.3`、`0.1.7-rc.1`、`0.1.7-rc.2`、`0.2.0-rc.1`。不写版本范围，也不包含 alpha 或 `0.0.1` RC。
- 开发依赖对齐当前宿主 `0.2.0-rc.1`。DSH peer 标为 optional，避免 npm 在多版本列表里解析到旧 RC。离线回归 51 项和隔离 profile 端到端 33 项已在 `dsh 0.2.0-rc.1` 上通过。
- `0.1.7-rc.1` 与 `0.1.7-rc.2` 此前已做过隔离安装和宿主测试。其余列入的 RC 只保证能通过 peer 准入，尚未逐个验收。

## English

- Declare DSH peers as every published `0.1` and `0.2` release candidate: `0.1.0-rc.2`, `0.1.0-rc.3`, `0.1.0-rc.6`, `0.1.0-rc.7`, `0.1.0-rc.8`, `0.1.1-rc.1`, `0.1.1-rc.2`, `0.1.2-rc.1`, `0.1.5-rc.1`, `0.1.5-rc.2`, `0.1.5-rc.3`, `0.1.7-rc.1`, `0.1.7-rc.2`, and `0.2.0-rc.1`. Ranges, alphas, and `0.0.1` release candidates are excluded.
- Pin development dependencies to the current host, `0.2.0-rc.1`. Mark DSH peers optional so npm does not resolve an older release candidate from the multi-version list. Offline regression (51) and isolated-profile end-to-end tests (33) passed on `dsh 0.2.0-rc.1`.
- `0.1.7-rc.1` and `0.1.7-rc.2` already had isolated installation and host tests. The other listed release candidates are admitted by peers and have not been validated individually.

## 0.1.7 — 2026-09-25

## 简体中文

- 支持范围放宽为 DSH `0.1.7-rc.1` 起、`0.2.0` 之前的所有版本（含各 RC 与正式版），宿主再发新 RC 无需插件跟版；`0.2.0` 起需要重新验证。
- 已在 `0.1.7-rc.1` 与 `0.1.7-rc.2` 两个宿主上分别完成隔离安装、peer 检查与打包后宿主测试。

## English

- Widen the supported range to DSH `0.1.7-rc.1` up to, but excluding, `0.2.0` — every RC and release on that line — so new host RCs no longer require a plugin release; `0.2.0` and later need revalidation.
- Verified on both `0.1.7-rc.1` and `0.1.7-rc.2` with isolated installation, peer checks, and packaged host tests.

## 0.1.6 — 2026-09-25

## 简体中文

- 将 peer 与开发依赖对齐官方 DSH `0.1.7-rc.2`，只支持该宿主；已在该宿主上完成离线回归与安装包端到端验证。

## English

- Align peer and development dependencies with official DSH `0.1.7-rc.2` and support that host only; offline regression and packaged host integration were verified on it.

## 0.1.5 — 2026-09-24

## 简体中文

- 只支持 DSH `0.1.7-rc.1`。
- `/review` 的菜单说明改为「选择范围或输入自定义要求」。
- 审查结果直接给出结论和发现，不再把 JSON 贴进会话。看不清改动时，不会把补丁说成正确。

## English

- Support only DSH `0.1.7-rc.1`.
- The `/review` menu description is now “Select a scope or enter custom instructions”.
- Reviews state the verdict and findings directly, without pasting JSON into the conversation. A review that cannot inspect the diff will not call the patch correct.

## 0.1.4 — 2026-09-18

## 简体中文

- `/` 菜单为 `/review`、`/review-status`、`/review-cancel` 补上图标和中文标题，描述继续跟随宿主语言。
- 将 npm 包描述改为与 GitHub 仓库一致的中英双语。

## English

- Add slash-menu icons and localized titles for `/review`, `/review-status`, and `/review-cancel`; descriptions still follow the host locale.
- Make the npm package description bilingual to match the GitHub About text.

## 0.1.3 — 2026-09-18

## 简体中文

- 将 peer 与开发依赖对齐官方 DSH `0.1.6-alpha.2`，并适配 `SubagentRuntime` 构造函数；已在该宿主上完成离线回归与安装包端到端验证。

## English

- Align peer and development dependencies with official DSH `0.1.6-alpha.2`, update the `SubagentRuntime` constructor, and verify offline regression plus packaged host integration on that host.

## 0.1.2 — 2026-09-16

## 简体中文

- 将 peer 与开发依赖对齐官方 DSH `0.1.6-alpha.1`，并在该宿主上完成离线回归与安装包端到端验证。

## English

- Align peer and development dependencies with official DSH `0.1.6-alpha.1`, and verify offline regression plus packaged host integration on that host.

## 0.1.1 — 2026-09-15

## 简体中文

- 增加 GitHub Actions：推送正式版本标签后，通过 npm Trusted Publishing 发布，并同步中英 GitHub Release 说明。

## English

- Add GitHub Actions so a version tag publishes via npm Trusted Publishing and syncs bilingual GitHub Release notes.

## 0.1.0 — 2026-09-13

## 简体中文

- 在主会话使用 `/review` 发起原生独立 Agent 审查，支持基准分支、未提交更改、指定提交及自定义要求；报告返回当前会话，可查看最近结果或取消运行。
- 保留固定版本的 Codex 英文审查规范，报告语言跟随宿主中英文偏好，并提供双语使用说明。
- 支持 DSH `0.1.5-rc.2`，需要 Node.js ≥ `22.19.0`、Git、原生 spawn 与问题回答器。未保存语言偏好时默认中文；审查范围覆盖、发现准确性和输出语言仍取决于模型表现。

## English

- Start a native independent-agent review with `/review` in the main conversation. Choose a base branch, uncommitted changes, a commit, or custom instructions; receive the report in the same conversation, recover the latest result, or cancel a run.
- Preserve the original English Codex rubric from a fixed source version, follow the host's Chinese or English preference for reports, and provide bilingual documentation.
- Supports DSH `0.1.5-rc.2` and requires Node.js ≥ `22.19.0`, Git, native spawn, and a question answerer. Chinese is the default without a saved locale preference; review coverage, finding accuracy, and output language still depend on model behavior.

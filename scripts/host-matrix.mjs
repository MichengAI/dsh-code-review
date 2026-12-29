// 把开发依赖对齐到指定宿主版本，供 CI 矩阵在隔离版本上跑同一份源码。
// CI 工作区用完即弃，因此直接改写 package.json，不需要还原。
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const version = process.argv[2];
if (!/^0\.(?:2|3|4)\.[0-9]+-(?:rc|alpha)\.[0-9]+$/.test(version ?? '')) {
  throw new Error(`需要精确的宿主版本（例如 0.2.2-rc.5、0.3.0-rc.5 或 0.4.0-alpha.1），实际收到：${version}`);
}

/** 比较 `major.minor.patch[-tag.num]` 预发布语义版本，只用于判断拆包阈值。 */
function comparePreVersion(a, b) {
  const parse = (value) => {
    const [core, pre = ''] = value.split('-');
    const [major, minor, patch] = core.split('.').map(Number);
    const [tag = '', num = Number.MAX_SAFE_INTEGER] = pre ? pre.split('.') : [];
    const rank = tag === '' ? 3 : tag === 'rc' ? 2 : 1;
    return [major, minor, patch, rank, Number(num)];
  };
  const left = parse(a);
  const right = parse(b);
  for (let i = 0; i < left.length; i++) {
    if (left[i] !== right[i]) return left[i] - right[i];
  }
  return 0;
}

const root = fileURLToPath(new URL('..', import.meta.url));
const manifestPath = join(root, 'package.json');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));

// DSH 宿主配套的 Cordis 与 Schemastery 工具链版本；保留里程碑代际映射并显式声明 0.3.0 RC 与 0.4.0 alpha。
const TOOLCHAIN_BY_VERSION = {
  '0.3.0-rc.1': { cordis: '4.2.0', schemastery: '3.20.0' },
  '0.3.0-rc.2': { cordis: '4.2.0', schemastery: '3.20.0' },
  '0.3.0-rc.3': { cordis: '4.2.1', schemastery: '3.20.1' },
  '0.3.0-rc.4': { cordis: '4.2.1', schemastery: '3.20.1' },
  '0.3.0-rc.5': { cordis: '4.2.1', schemastery: '3.20.1' },
  '0.4.0-alpha.1': { cordis: '4.2.2-alpha.3', schemastery: '3.20.2-alpha.3' },
  '0.4.0-alpha.2': { cordis: '4.2.2-alpha.4', schemastery: '3.20.2-alpha.4' },
  '0.4.0-rc.1': { cordis: '4.3.0', schemastery: '3.21.0' },
  '0.4.0-rc.2': { cordis: '4.3.0', schemastery: '3.21.0' },
};
const toolchain = version.startsWith('0.2.2-')
  ? { cordis: '4.1.0', schemastery: '3.19.0' }
  : TOOLCHAIN_BY_VERSION[version];
if (!toolchain) {
  // 矩阵只保留里程碑宿主，中间 alpha/rc 不再回跑；报错直接说明这一点，别让人误判成脚本缺陷。
  throw new Error(
    `宿主 ${version} 不在版本矩阵的里程碑清单内：当前只覆盖 0.2.2-rc.1 / 0.2.2-rc.5 / 0.3.0-rc.1 / 0.3.0-rc.2 / 0.3.0-rc.3 / 0.3.0-rc.4 / 0.3.0-rc.5 / 0.4.0-alpha.1 / 0.4.0-alpha.2 / 0.4.0-rc.1 / 0.4.0-rc.2，`
    + `中间 alpha/rc 不再回跑。确需补测该档时，请在 scripts/host-matrix.mjs 的 TOOLCHAIN_BY_VERSION 中补上它对应的 Cordis / Schemastery 版本`,
  );
}

// dsh-error 自 0.2.2-rc.2 才发布，0.2.2-rc.1 移除以免拉入新代际。
const errorAvailable = comparePreVersion(version, '0.2.2-rc.2') >= 0;
// session-store / session-data* 自 0.2.3-alpha.4 才发布，更早宿主测试时必须移除以免拉入新代际。
const sessionDataPackages = new Set([
  '@deepseek-ai/dsh-session-data',
  '@deepseek-ai/dsh-session-data-persisted',
  '@deepseek-ai/dsh-session-store',
]);
const sessionDataAvailable = comparePreVersion(version, '0.2.3-alpha.4') >= 0;

const dev = manifest.devDependencies ?? {};
const aligned = [];
for (const name of Object.keys(dev)) {
  if (!name.startsWith('@deepseek-ai/dsh')) continue;
  if (name === '@deepseek-ai/dsh-error' && !errorAvailable) {
    delete dev[name];
    continue;
  }
  if (sessionDataPackages.has(name) && !sessionDataAvailable) {
    delete dev[name];
    continue;
  }
  dev[name] = version;
  aligned.push(name);
}
if (aligned.length === 0) throw new Error('package.json 里没有 @deepseek-ai/dsh* 开发依赖可对齐');
if ('@deepseek-ai/cordis' in dev) dev['@deepseek-ai/cordis'] = toolchain.cordis;
if ('@deepseek-ai/schemastery' in dev) dev['@deepseek-ai/schemastery'] = toolchain.schemastery;

// overrides 里钉住的工具链版本必须一起对齐，否则安装会以 EOVERRIDE 拒绝。
if (manifest.overrides) {
  if ('@deepseek-ai/cordis' in manifest.overrides) manifest.overrides['@deepseek-ai/cordis'] = toolchain.cordis;
  if ('@deepseek-ai/schemastery' in manifest.overrides) manifest.overrides['@deepseek-ai/schemastery'] = toolchain.schemastery;
}

manifest.devDependencies = dev;
writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(
  `已对齐 ${aligned.length} 个开发依赖到 DSH ${version}（Cordis ${toolchain.cordis} / Schemastery ${toolchain.schemastery}）`,
);

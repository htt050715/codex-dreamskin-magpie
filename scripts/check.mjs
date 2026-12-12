import { readdir, readFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { spawnSync } from 'node:child_process';

const root = resolve(import.meta.dirname, '..');
const manifest = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
for (const file of [manifest.main, manifest.magpie.page.file]) await readFile(join(root, file));
const files = ['index.mjs'];
for (const directory of ['src', 'web', 'page']) {
  for (const file of await readdir(join(root, directory))) {
    if (/\.(mjs|js)$/.test(file)) files.push(join(directory, file));
  }
}
for (const file of files) {
  const result = spawnSync(process.execPath, ['--check', join(root, file)], { encoding: 'utf8' });
  if (result.status !== 0) throw new Error(`${file}\n${result.stderr}`);
}
console.log(`语法检查通过，共 ${files.length} 个 JavaScript 文件，插件入口与页面文件存在。`);

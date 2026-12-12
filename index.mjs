import { writeFile, readFile, rename, unlink } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { startServer } from './src/server.mjs';

const connection = fileURLToPath(new URL('./page/connection.js', import.meta.url));
const defaultPort = 47823;
let instance;

async function publish(app) {
  const temporary = `${connection}.${randomUUID()}.tmp`;
  try {
    await writeFile(temporary, `window.dreamSkinConnection = ${JSON.stringify(app.url)};\n`, { flag: 'wx', mode: 0o600 });
    await rename(temporary, connection);
  } finally {
    await unlink(temporary).catch(error => { if (error.code !== 'ENOENT') throw error; });
  }
}

async function existingConnection(port) {
  try {
    const source = await readFile(connection, 'utf8');
    const match = /^window\.dreamSkinConnection = ("[^"\r\n]*");\n$/.exec(source);
    if (!match) return false;
    const url = JSON.parse(match[1]);
    const base = `http://127.0.0.1:${port}/_dreamskin/`;
    if (!url.startsWith(base) || !/^[a-f0-9]{64}\/$/.test(url.slice(base.length))) return false;
    const result = await fetch(new URL('api/identity', url), { signal: AbortSignal.timeout(1000), redirect: 'error' });
    return result.ok && (await result.json()).product === 'codex-dreamskin';
  } catch { return false; }
}

async function savedAccessKey(port) {
  try {
    const source = await readFile(connection, 'utf8');
    const match = /^window\.dreamSkinConnection = ("[^"\r\n]*");\n$/.exec(source);
    if (!match) return undefined;
    const url = new URL(JSON.parse(match[1]));
    const key = /^\/_dreamskin\/([a-f0-9]{64})\/$/.exec(url.pathname)?.[1];
    return url.origin === `http://127.0.0.1:${port}` ? key : undefined;
  } catch (error) {
    if (error.code === 'ENOENT' || error instanceof SyntaxError || error instanceof TypeError) return undefined;
    throw error;
  }
}

export default async function CodexDreamSkin(_input = {}, options = {}) {
  if (instance) return instance;
  instance = (async () => {
    const port = options.port ?? defaultPort;
    let checking = false;
    let app;
    async function connect() {
      if (app || checking) return;
      checking = true;
      try {
        try { app = await startServer({ port, accessKey: await savedAccessKey(port) }); }
        catch (error) {
          if (error.code === 'EADDRINUSE' && await existingConnection(port)) return;
          throw error;
        }
        try { await publish(app); }
        catch (error) {
          await app.close();
          app = undefined;
          throw error;
        }
      } finally { checking = false; }
    }
    await connect();
    if (!app) {
      const timer = setInterval(() => {
        connect().then(() => { if (app) clearInterval(timer); }).catch(error => console.error(`Codex DreamSkin: ${error.message}`));
      }, 2000);
      timer.unref?.();
    }
    return {};
  })();
  try { return await instance; }
  catch (error) { instance = undefined; throw error; }
}

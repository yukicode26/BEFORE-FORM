import { resolve } from 'node:path';
import process, { cwd, exit } from 'node:process';
import { readConfig } from './config.ts';
import { FileLedger, Ledger } from './ledger.ts';
import { createApp } from './http.ts';
const config = readConfig();
const file = new FileLedger(resolve(cwd(), '.before-form/usage.json'));
try {
  const ledger = new Ledger(file, config);
  const server = createApp(config, ledger);
  server.requestTimeout = config.timeoutMs + 2000;
  server.headersTimeout = 10000;
  server.keepAliveTimeout = 5000;
  server.on('error', () => { file.close(); console.error('Local AI server could not start. Check the port and usage storage.'); exit(1); });
  server.listen(config.port, '127.0.0.1', () => console.info(`BEFORE FORM AI: http://127.0.0.1:${config.port} · Mock default · Live ${config.ready ? 'available by explicit selection' : 'disabled'}`));
  const stop = () => { server.close(() => { file.close(); exit(0); }); server.closeAllConnections(); };
  process.once('SIGINT', stop); process.once('SIGTERM', stop);
} catch { file.close(); console.error('Local AI server could not read usage storage. Preserve the file and inspect it before restarting.'); exit(1); }

#!/usr/bin/env node
/*
 * Boots the app via `npm run start` (plain `nest start`, no --watch — the
 * watcher isn't needed for a one-shot check and chokidar can hit the OS's
 * inotify limit), waits for it to report it's listening, then shuts it down.
 * Used as a pre-commit smoke test so a commit that doesn't even start (bad
 * env, broken DI graph, DB/Redis/RabbitMQ unreachable, etc.) never lands.
 */
const { spawn } = require('child_process');

const TIMEOUT_MS = Number(process.env.BOOT_CHECK_TIMEOUT_MS) || 60000;
const READY_PATTERN = /Server is listening on port/;
const FAILURE_PATTERNS = [
  /\bError\b/,
  /ECONNREFUSED/,
  /UnhandledPromiseRejection/,
  /MongooseServerSelectionError/,
  /Cannot find module/,
];

console.log('[verify-server-boot] starting `npm run start` to check the server boots...');

const child = spawn('npm', ['run', 'start'], {
  detached: true,
  stdio: ['ignore', 'pipe', 'pipe'],
});

let output = '';
let settled = false;
let timer;

function shutdownAndExit(success, reason) {
  if (settled) return;
  settled = true;
  clearTimeout(timer);

  try {
    process.kill(-child.pid, 'SIGTERM');
  } catch {
    // already dead
  }

  setTimeout(() => {
    try {
      process.kill(-child.pid, 'SIGKILL');
    } catch {
      // already dead
    }

    if (success) {
      console.log('[verify-server-boot] server booted successfully, shutting it down.');
      process.exit(0);
    } else {
      console.error(`[verify-server-boot] server failed to boot: ${reason}`);
      console.error('--- last output ---');
      console.error(output.slice(-4000));
      process.exit(1);
    }
  }, 1500);
}

function onData(data) {
  const text = data.toString();
  output += text;
  process.stdout.write(text);

  if (READY_PATTERN.test(text)) {
    shutdownAndExit(true, 'ready');
    return;
  }

  const failure = FAILURE_PATTERNS.find((pattern) => pattern.test(text));
  if (failure) {
    shutdownAndExit(false, `matched failure pattern ${failure}`);
  }
}

child.stdout.on('data', onData);
child.stderr.on('data', onData);

child.on('exit', (code) => {
  if (!settled) shutdownAndExit(false, `process exited early with code ${code}`);
});

timer = setTimeout(() => shutdownAndExit(false, `timed out after ${TIMEOUT_MS}ms without becoming ready`), TIMEOUT_MS);

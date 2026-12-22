import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const scriptPath = resolve(rootDir, 'scripts/capture_screenshots.py');

const candidates = [
  process.env.PYTHON,
  resolve(rootDir, '.venv/bin/python'),
  resolve(rootDir, '.venv/Scripts/python.exe'),
  'python3',
  'python',
].filter(Boolean);

const pythonBin = candidates.find((cmd) => {
  if (cmd.includes('/') || cmd.includes('\\')) {
    return existsSync(cmd);
  }
  const probe = spawnSync(cmd, ['-c', 'import playwright'], { stdio: 'ignore' });
  return probe.status === 0;
});

if (!pythonBin) {
  console.error(
    'Python with Playwright not found. Install dependencies with: pip install -r tests/requirements.txt'
  );
  process.exit(1);
}

const result = spawnSync(pythonBin, [scriptPath], {
  cwd: rootDir,
  stdio: 'inherit',
});

process.exit(result.status ?? 1);

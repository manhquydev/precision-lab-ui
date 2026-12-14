import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// npm links executable bins on POSIX; invoking an imported module must stay inert.
export function isMainModule(moduleUrl, entry = process.argv[1]) {
  if (!entry || !moduleUrl.startsWith('file:')) return false;
  try {
    return realpathSync(fileURLToPath(moduleUrl)) === realpathSync(entry);
  } catch {
    return false;
  }
}

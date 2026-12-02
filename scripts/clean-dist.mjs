import { rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

// tsup runs its configs in parallel; a per-config `clean` could wipe another
// config's freshly written output. dist/ is cleared exactly once, up front.
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
await rm(path.join(root, 'dist'), { recursive: true, force: true });

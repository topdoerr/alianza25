// This script sets import.meta.dirname for compatibility with ESM modules in Node.js
import { fileURLToPath } from 'url';
import path from 'path';

// @ts-ignore
if (typeof import.meta.dirname === 'undefined') {
  // @ts-ignore
  import.meta.dirname = path.dirname(fileURLToPath(import.meta.url));
}

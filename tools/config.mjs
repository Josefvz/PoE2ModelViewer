// Shared settings for the dev tools. Override with environment variables.
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const PAGE = path.join(ROOT, 'index.html');
export const OUT = path.join(ROOT, 'tools', 'out');

/** Path of Exile 2 install folder (the one containing Bundles2). */
export const POE2_DIR = process.env.POE2_DIR || 'C:\\Program Files (x86)\\Steam\\steamapps\\common\\Path of Exile 2';
export const BUNDLES2 = path.join(POE2_DIR, 'Bundles2');

/** A local Chrome or Edge executable for puppeteer-core. */
export const CHROME_PATH = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

export const PORT = +(process.env.PORT || 8765);
/** URL that opens the viewer in "?src=" mode, reading bundles over HTTP from tools/serve.mjs. */
export const SERVED_URL = `http://127.0.0.1:${PORT}/?src=http://127.0.0.1:${PORT}/b/`;
export const FILE_URL = 'file:///' + PAGE.replace(/\\/g, '/');

export const GPU_ARGS = ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'];

// Writes the app's JS, CSS and fonts from src/app.generated.js to .assets/_app/, which wrangler.toml serves as Workers Static
// Assets: those requests never run the Worker, so they do not count against its daily request limit. Run before `wrangler deploy`.
// The Worker (src/app-page.js appAsset) still answers old hashes during a deploy.
import {mkdirSync, writeFileSync, rmSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {APP_JS, APP_CSS, APP_JS_PATH, APP_CSS_PATH, APP_FONTS} from '../src/app.generated.js';

const out = join(dirname(fileURLToPath(import.meta.url)), '..', '.assets');
rmSync(out, {recursive: true, force: true});
mkdirSync(join(out, '_app'), {recursive: true});
writeFileSync(join(out, APP_JS_PATH), APP_JS);
writeFileSync(join(out, APP_CSS_PATH), APP_CSS);
for (const [path, b64] of Object.entries(APP_FONTS)) writeFileSync(join(out, path), Buffer.from(b64, 'base64'));
writeFileSync(join(out, '_headers'), '/_app/*\n  Cache-Control: public, max-age=31536000, immutable\n  X-Content-Type-Options: nosniff\n');
console.log('assets:', 2 + Object.keys(APP_FONTS).length, 'files in .assets/_app');

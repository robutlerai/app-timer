// Repository check. Runs in CI and locally (`npm run check`), no dependencies.
// Timer is a platform app: the portal owns its catalog entry (name, description, size, icon, listing), and a release
// takes only the files in app/. This guards what a release must never lose: a parseable manifest and app
// declaration (a raw apostrophe in the single-quoted robutler:widget meta drops the whole declaration with no error),
// a served folder that holds only what should be served, a manifest that sets no catalog key, and the platform copy
// rules for user-facing text.
import fs from 'node:fs';

const fail = [];
const read = (p) => fs.readFileSync(p, 'utf8');
const must = (cond, msg) => { if (!cond) fail.push(msg); };

const rj = JSON.parse(read('robutler.json'));
must(rj.widgetType === 'timer', 'robutler.json must name widgetType timer (the type is the app; it never changes)');
must(rj.sourcePath === 'app' && rj.build === null, 'robutler.json must name sourcePath app and no build');

const manifest = JSON.parse(read('app/widget.json'));
must(manifest._meta && manifest._meta.ui && manifest._meta.ui.resourceUri === './index.html', 'app/widget.json must name ./index.html as its entry');
must(/^\d+\.\d+\.\d+$/.test(manifest.version ?? ''), 'app/widget.json needs a semver version');
// Keys only the portal writes on the catalog row. A release never reads them from here; carrying one is a mistake.
const CATALOG_ONLY = ['widgetType', 'kind', 'itemType', 'size', 'minSize', 'maxSize', 'iframeEntry', 'projection', 'interface', 'declarative', 'permissions', 'kvKeys', 'csp', 'author', 'icon', 'thumbnailUrl', 'signIn', 'collabTypes', 'dedicatedAgentId', 'internal', 'handEdited', 'bundle', 'ownershipTransfer', 'private'];
for (const k of CATALOG_ONLY) must(!(k in manifest), `app/widget.json sets "${k}" at its top level; the portal owns that key`);
for (const f of fs.readdirSync('app')) must(['index.html', 'widget.json'].includes(f), `app/${f} would be served; Timer serves index.html and widget.json only`);

const html = read('app/index.html');
const meta = html.match(/name="robutler:widget" content='([^']*)'/);
must(!!meta, 'robutler:widget meta not found');
if (meta) {
  const decl = JSON.parse(meta[1]);
  must(decl.title === 'Timer', 'the app declaration needs the title Timer');
  must(decl.version === manifest.version, `the declaration's version (${decl.version}) and widget.json's (${manifest.version}) differ`);
}
// The portal injects its SDK; a served page must not hard-link the dev copy.
must(!/sdk\.v\d+\.js/.test(html), 'index.html links an sdk.vN.js; the portal injects it');

// User-facing copy: index.html text and README. No "widget" outside code identifiers, no em-dash, no emoji.
const visible = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '')
  .replace(/<meta[^>]*>/g, (m) => (/robutler:widget"/.test(m) ? (meta ? meta[1] : '') : ''));
must(!/widget/i.test(visible.replace(/robutler:widget/g, '')), 'user-facing text in index.html says "widget"');
for (const [name, text] of [['index.html', visible], ['README.md', read('README.md')]]) {
  must(!/—/.test(text), `${name} has an em-dash`);
  // v2.0.0 is the portal's served bytes moved unchanged, and its Skip and Settings buttons are still the glyphs
  // U+23ED and U+2699. v2.0.1 replaces them with lucide icons and checks index.html too.
  if (name !== 'index.html') must(!/\p{Extended_Pictographic}/u.test(text), `${name} has an emoji`);
}

if (fail.length) { console.error(fail.map((f) => 'FAIL ' + f).join('\n')); process.exit(1); }
console.log('check ok');

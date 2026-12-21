// Builds what the website serves from src/ (run it after every change in src/, before committing):
//   cd tools && npm ci && npm run check && npm run build
//
//   src/index.html + src/app.js + src/gym.js  →  index.html (just the shell) + app.js (everything, minified)
//   src/input.css                             →  app.css
//   APP_VERSION in src/app.js                 →  the ?v= in index.html and REL in sw.js
//
// v1.8.5 why: the page's template (760 KB of HTML) used to be sent as is and compiled by Vue on every phone, every time
// the app opened, with a blank screen until it was done. Now it's compiled here, once, and phones get ready-made code
// (and Vue without its compiler).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parse, serialize } from 'parse5';
import * as acorn from 'acorn';
import * as walk from 'acorn-walk';
import { compile } from '@vue/compiler-dom';
import { minify } from 'terser';

const tools = path.dirname(fileURLToPath(import.meta.url)), root = path.dirname(tools);
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n');
const write = (f, s) => { fs.writeFileSync(path.join(root, f), s); console.log(f.padEnd(12), (Buffer.byteLength(s) / 1024).toFixed(0) + ' KB'); };
const once = (s, a, b) => { if (s.split(a).length !== 2) throw new Error('expected exactly one: ' + String(a).slice(0, 80)); return s.replace(a, () => b); };

const html = read('src/index.html');
const version = /const APP_VERSION = '([\d.]+)';/.exec(read('src/app.js'))?.[1];
if (!version) throw new Error('no APP_VERSION in src/app.js');

// ---- templates → render functions ----
const find = (n, pred) => { if (pred(n)) return n; for (const c of n.childNodes || []) { const r = find(c, pred); if (r) return r; } return null; };
const byId = (doc, id) => find(doc, n => n.attrs?.some(a => a.name === 'id' && a.value === id));
const doc = parse(html);
const mainTpl = serialize(byId(doc, 'app'));   // exactly what Vue would read from the page (the browser's own HTML rules applied)
const gymTpl = byId(doc, 'gym-template').childNodes.map(c => c.value).join('');
const toRender = (tpl, name) => {
    const { code } = compile(tpl, { mode: 'function', prefixIdentifiers: true, hoistStatic: true, cacheHandlers: true,
        onError: (e) => { throw new Error(`${name}: ${e.message}\n${tpl.slice(Math.max(0, (e.loc?.start.offset || 0) - 80), (e.loc?.start.offset || 0) + 120)}`); } });
    return `(function(){${code}})()`;
};
// `template: …` in a component → `render: …`; the app itself (createApp({ … })) gets the page's own template
const withRenders = (file) => {
    const src = read(file), edits = [];
    walk.simple(acorn.parse(src, { ecmaVersion: 2023, sourceType: 'script' }), {
        Property(n) {
            if (n.key.name !== 'template' || n.computed) return;
            const v = n.value, line = src.slice(0, n.start).split('\n').length;
            const isTpl = v.type === 'TemplateLiteral' || (v.type === 'Literal' && /^\s*[<#]/.test(v.value || ''));
            if (!isTpl) return;   // (another object's own "template" field)
            if (v.type === 'TemplateLiteral' && v.expressions.length) throw new Error(`${file}:${line} a component template can't contain \${…}`);
            const text = v.type === 'Literal' ? v.value : v.quasis[0].value.cooked;
            edits.push([n.start, n.end, 'render: ' + toRender(text === '#gym-template' ? gymTpl : text, `${file}:${line}`)]);
        },
        CallExpression(n) { if (n.callee.name === 'createApp') edits.push([n.arguments[0].start + 1, n.arguments[0].start + 1, ' render: ' + toRender(mainTpl, 'src/index.html') + ',']); },
    });
    return [edits.sort((x, y) => y[0] - x[0]).reduce((s, [a, b, t]) => s.slice(0, a) + t + s.slice(b), src), edits.length];
};
const [gym, g] = withRenders('src/gym.js'), [app, a] = withRenders('src/app.js');
console.log(`templates    ${g} + ${a}`);
// (not "toplevel": sb, siteFetch… keep their names)
const min = await minify({ 'gym.js': gym, 'app.js': app }, { ecma: 2020, compress: { passes: 2 }, mangle: true, format: { comments: false } });
acorn.parse(min.code, { ecmaVersion: 2023, sourceType: 'script' });
write('app.js', `/* anicoop ${version}: built from src/ by tools/build.mjs. Don't edit this file, edit src/ */\n${min.code}\n`);

// ---- the page: head + a splash that shows right away (Vue puts the app in its place) ----
const appAt = html.indexOf('<div id="app" v-cloak>'), end = html.indexOf('</body>');
const splash = /<!-- ============ SPLASH ============ -->\s*<div v-if="!authReady" (class="[^"]*")>([\s\S]*?)\n {4}<\/div>/.exec(html);
if (appAt < 0 || end < 0 || !splash) throw new Error('src/index.html: #app, </body> or the splash moved');
let page = html.slice(0, appAt) + `<div id="app">\n    <div ${splash[1]}>${splash[2]}\n    </div>\n</div>\n\n` + html.slice(end);
page = once(page, 'vue.global.prod.js', 'vue.runtime.global.prod.js');
page = page.replace(/\n *<script src="gym\.js[^\n]*/, '');
page = once(page, /app\.css(?:\?v=[\d.]*)?"/, `app.css?v=${version}"`);
page = once(page, /app\.js(?:\?v=[\d.]*)?"/, `app.js?v=${version}"`);
page = once(page, '<!DOCTYPE html>', '<!DOCTYPE html>\n<!-- built from src/index.html by tools/build.mjs: edit that one, not this -->');
write('index.html', page);

// ---- styles + service worker ----
execFileSync(process.execPath, [path.join(tools, 'node_modules/tailwindcss/lib/cli.js'), '-c', 'src/tailwind.config.js', '-i', 'src/input.css', '-o', 'app.css', '--minify'], { cwd: root, stdio: ['ignore', 'ignore', 'inherit'] });
const sw = read('sw.js');
write('sw.js', once(sw, /const REL = '[\d.]+';/, `const REL = '${version}';`));
console.log('built', version);

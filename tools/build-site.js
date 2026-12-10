// 販売用の公開ファイルを作る（Cloudflare Pages のビルドコマンド：node tools/build-site.js --sell）
// ・dist/ に、本編（第4章〜終章）のデータを抜いたゲームを書き出す
// ・本編のデータは一本にまとめて server/bundle.js へ（functions/api/paid.js が、買った人にだけ返す）
// ・--sell をつけると、dist の data/store.js を enabled:true にする（リポジトリの設定は無料のまま）
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..'), out = path.join(root, 'dist'), sell = process.argv.includes('--sell');
const ctx = { window: {} }; ctx.NLS = ctx.window.NLS = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'data/store.js'), 'utf8'), ctx);
const C = ctx.window.NLS.STORE, pad = n => String(n).padStart(2, '0');

const paid = [];
for (let i = C.paidFrom; i <= C.paidTo; i++) for (const d of ['story', 'questions']) paid.push(`data/${d}/ch${pad(i)}.js`);
const skip = new Set(['.git', '.github', 'dist', 'node_modules', 'functions', 'server', 'tools', 'SELLING.md', ...paid]);

fs.rmSync(out, { recursive: true, force: true });
const copy = rel => {
  if (skip.has(rel) || path.basename(rel).startsWith('.git')) return;
  const src = path.join(root, rel), st = fs.statSync(src);
  if (st.isDirectory()) { fs.mkdirSync(path.join(out, rel), { recursive: true }); for (const f of fs.readdirSync(src)) copy(rel ? `${rel}/${f}` : f); }
  else fs.copyFileSync(src, path.join(out, rel));
};
copy('');

if (sell) {
  const p = path.join(out, 'data/store.js'), s = fs.readFileSync(p, 'utf8');
  if (!/^\s*enabled:\s*false/m.test(s)) throw new Error('data/store.js に enabled: false が見つからない');
  if (!/buyUrl:\s*'https:\/\/buy\.stripe\.com\//.test(s)) console.warn('注意：data/store.js の buyUrl（Stripe の支払いリンク）がまだ空です');
  fs.writeFileSync(p, s.replace(/^(\s*)enabled:\s*false/m, '$1enabled: true'));
}

const body = paid.map(f => `// ${f}\n${fs.readFileSync(path.join(root, f), 'utf8')}`).join('\n;\n');
fs.writeFileSync(path.join(root, 'server/bundle.js'), `// tools/build-site.js が作る。手で直さない\nexport default ${JSON.stringify(body)};\n`);
const leaked = paid.filter(f => fs.existsSync(path.join(out, f)));
if (leaked.length) throw new Error('本編のデータが dist に残っている：' + leaked.join(', '));
console.log(`dist/ を作りました（本編 ${paid.length} ファイルを除く${sell ? '、販売中' : ''}）。server/bundle.js ${(body.length / 1024).toFixed(0)} KB`);

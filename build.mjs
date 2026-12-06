import { build } from 'esbuild';
import fs from 'node:fs';
const VERSION = JSON.parse(fs.readFileSync('package.json', 'utf8')).version;
const r = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', write: false, target: 'es2020', legalComments: 'none', define: { __VERSION__: JSON.stringify(VERSION) } });
const tpl = fs.readFileSync('index.template.html', 'utf8').replaceAll('{{VERSION}}', VERSION)
  .replace('</style>', () => fs.readFileSync('src/kart-ui.css', 'utf8') + fs.readFileSync('src/app.css', 'utf8') + fs.readFileSync('src/shop.css', 'utf8') + '</style>');
fs.mkdirSync('dist', { recursive: true });
fs.writeFileSync('dist/game.js', r.outputFiles[0].text);
fs.writeFileSync('dist/version.json', JSON.stringify({ version: VERSION }));
fs.writeFileSync('dist/index.html', tpl.replace('<script>/*BUNDLE*/</script>', '<script src="./game.js" defer></script>'));
fs.mkdirSync('dist/assets', { recursive: true });
for (const name of fs.readdirSync('src/assets')) if (name.endsWith('.glb.gz')) fs.copyFileSync(`src/assets/${name}`, `dist/assets/${name}`);
for (const name of ['barlowc-800i.woff2', 'barlow-500.woff2', 'barlow-700.woff2', 'barlow-OFL.txt']) fs.copyFileSync(`src/assets/${name}`, `dist/assets/${name}`);
fs.cpSync('src/assets/sanciones', 'dist/assets/sanciones', { recursive: true });
fs.cpSync('src/assets/tex', 'dist/assets/tex', { recursive: true }); // texturas sueltas (asfalto)
if (fs.existsSync('src/assets/flyover')) fs.cpSync('src/assets/flyover', 'dist/assets/flyover', { recursive: true }); // vuelta en helicóptero de cada circuito
if (fs.existsSync('src/assets/news')) fs.cpSync('src/assets/news', 'dist/assets/news', { recursive: true }); // fotos de la pantalla de novedades
fs.copyFileSync('config.js', 'dist/config.js');
for (const n of fs.readdirSync('src/pwa')) fs.copyFileSync(`src/pwa/${n}`, `dist/${n}`);
fs.copyFileSync('src/engine-dsp.js', 'dist/engine-dsp.js');
fs.copyFileSync('src/engine-worklet.js', 'dist/engine-worklet.js');
fs.mkdirSync('dist/lab', { recursive: true });
fs.copyFileSync('tools/lab/engine-lab.html', 'dist/lab/index.html');
fs.mkdirSync('dist/circuitos', { recursive: true });
fs.copyFileSync('tools/circuitos/index.html', 'dist/circuitos/index.html');
fs.copyFileSync('src/engine-dsp.js', 'dist/lab/engine-dsp.js');
fs.cpSync('src/assets/audio', 'dist/assets/audio', { recursive: true });
if (fs.existsSync('src/assets/music')) fs.cpSync('src/assets/music', 'dist/assets/music', { recursive: true });
if (fs.existsSync('src/assets/thumbs')) fs.cpSync('src/assets/thumbs', 'dist/assets/thumbs', { recursive: true });
if (fs.existsSync('src/assets/logos')) fs.cpSync('src/assets/logos', 'dist/assets/logos', { recursive: true });
if (fs.existsSync('src/assets/sponsors')) fs.cpSync('src/assets/sponsors', 'dist/assets/sponsors', { recursive: true });
console.log('v' + VERSION, 'dist/index.html', (fs.statSync('dist/index.html').size / 1024).toFixed(0) + ' KB', '| game.js', (fs.statSync('dist/game.js').size / 1024).toFixed(0) + ' KB', '| modelos bajo demanda');

// Build the complete offline game using only Node's standard library.
const fs = require('node:fs');
const path = require('node:path');
const pages = process.argv.includes('--pages');
const output = pages ? path.join(__dirname, 'dist', 'pages') : __dirname;
if (pages) fs.mkdirSync(path.join(output, 'assets'), {recursive: true});
const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8');
function image(name) {
  const file = path.join(__dirname, 'assets', name + '.webp');
  if (pages) {
    const url = 'assets/' + name + '.webp';
    fs.copyFileSync(file, path.join(output, url));
    return url;
  }
  return 'data:image/webp;base64,' + fs.readFileSync(file).toString('base64');
}

// Sprite IDs are shared by the simulation, card deck and field guide.
const art = [
  'elf-archer', 'silverleaf', 'frost-mage', 'dwarf-guard', 'dragonfire',
  'orc-scout', 'goblin-runner', 'black-axe', 'cave-troll', 'drummer',
  'moor-shaman', 'warg-rider', 'red-banner', 'iron-wolf',
  'gate', 'queen-of-the-snow-owls', 'priest-of-the-sun', 'emberwing'
].map(image);
const scripts = ['sim', 'rush', 'icons', 'fx', 'words', 'play', 'render'];
let html = read('src/index.html');
const version = read('VERSION').trim();
if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error('Expected a numeric release version');
// Reuse the in-game heraldry so the browser tab also works offline.
const crest = html.match(/<div id="brand">\s*(<svg\b[\s\S]*?<\/svg>)/)?.[1];
if (!crest) throw new Error('Missing Whitewatch crest');
const contents = {
  VERSION: version,
  CREST: 'data:image/svg+xml;base64,' + Buffer.from(
    crest.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')
  ).toString('base64'),
  CREDITS: JSON.stringify({
    title: 'Whitewatch',
    artwork: 'Illustrations made for Whitewatch with OpenAI ImageGen.',
    engine: 'Phaser 3.90.0'
  }),
  CSS: read('src/style.css'),
  DATA: 'const ART=' + JSON.stringify(art) + ', BG=' + JSON.stringify(image('downs')) + ';',
  ENGINE: '/*!\n' + read('vendor/phaser.license') + '\n*/\n' +
    read('vendor/phaser.min.js').replace(/<\/script/gi, '<\\/script'),
  GAME: scripts.map(name => read('src/' + name + '.js')).join('\n;\n')
};
if (pages) {
  // Keep the first response small. The browser caches scripts and art independently.
  for (const key of ['ENGINE', 'GAME']) {
    const url = key.toLowerCase() + '.js';
    fs.writeFileSync(path.join(output, url), contents[key]);
    html = html.replace('<script>/*' + key + '*/</script>', '');
    delete contents[key];
  }
  html = html.replace('</head>', () => '<style>' + read('src/muster.css') + '</style></head>')
    .replace('<body>', () => '<body>' + read('src/muster.html'))
    .replace('</body>', () => '<script>' + read('src/muster.js') + '</script></body>');
  html = html.replace('a bilingual, offline castle defence game', 'a bilingual castle defence game');
}
for (const [key, value] of Object.entries(contents)) {
  const placeholder = '/*' + key + '*/';
  if (!html.includes(placeholder)) throw new Error('Missing placeholder ' + key);
  html = html.replace(placeholder, () => value);
}
fs.writeFileSync(path.join(output, 'index.html'), html);
console.log('Built Whitewatch in', pages ? 'dist/pages/' : 'index.html');

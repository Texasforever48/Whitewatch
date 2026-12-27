// Inspect the actual release, including the embedded assets and browser code.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = file => fs.readFileSync(path.resolve(__dirname, '..', file), 'utf8');
const html = read(process.argv[2] || 'index.html');
const version = read('VERSION').trim();

assert.ok(html.includes('<meta name="version" content="' + version + '">'));
assert.ok(html.includes('<html lang="en">'));
assert.ok(html.includes('<title>Whitewatch</title>'));
assert.ok(html.includes('href="data:image/svg+xml;base64,'));
assert.ok(html.includes(read('vendor/phaser.license')));
assert.doesNotMatch(html, /\/\*(CSS|DATA|GAME|ENGINE|CREDITS|VERSION|CREST)\*\//);
assert.doesNotMatch(html, /<(?:script|link|img)\b[^>]*\b(?:src|href)=["'](?:https?:)?\/\//i);

const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(match => match[1]);
assert.equal(scripts.length, 3);
for (const code of scripts) new vm.Script(code);
const images = [...scripts[0].matchAll(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/g)];
assert.equal(images.length, 19);
const files = fs.readdirSync(path.resolve(__dirname, '../assets')).filter(f => f.endsWith('.webp'));
const actual = images.map(([,data]) => data).sort();
const expected = files.map(f => fs.readFileSync(path.resolve(__dirname, '../assets', f)).toString('base64')).sort();
assert.ok(actual.length === expected.length && actual.every((value,i) => value === expected[i]),
  'Embedded WebP data differs from the source artwork');
console.log('Whitewatch ' + version + ' • offline scripts, licence and 19 WebP assets verified.');

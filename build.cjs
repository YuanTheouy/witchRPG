// Build an offline, self-contained WebGL page with Node.js alone.
const fs = require('node:fs');
const path = require('node:path');
const { Script } = require('node:vm');

function source(name) {
  return fs.readFileSync(path.join(__dirname, 'src', name), 'utf8');
}

const parts = {
  SPRITE: 'sprites.js',
  SHADERS: 'shaders.js',
  BUILD: 'map.js',
  SCENERY: 'scenery.js',
  ENGINE: 'engine.js',
};
const atlases = {
  BLD: 'alpine-architecture.png',
  TREE: 'alpine-plants.png',
};
const slots = new Map();
for (const [key, name] of Object.entries(parts)) {
  slots.set(key, source(name));
}
for (const [key, name] of Object.entries(atlases)) {
  slots.set(key, fs.readFileSync(path.join(__dirname, 'assets', name), 'base64'));
}

const html = source('index.html').replace(/__([A-Z]+)__/g, (_, key) => {
  if (!slots.has(key)) throw new Error('Unknown or repeated slot: ' + key);
  const value = slots.get(key);
  slots.delete(key);
  return value;
});
if (slots.size) throw new Error('Missing slots: ' + [...slots.keys()].join(', '));

// Check syntax of the combined game code without executing it in Node.
const game = html.match(/<script>([\s\S]*?)<\/script>/);
if (!game) throw new Error('Missing game script');
new Script(game[1], { filename: 'index.html' });

const out = path.join(__dirname, 'dist');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'index.html'), html);
console.log('Built dist/index.html');

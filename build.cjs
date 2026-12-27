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
  TERRAIN: 'terrain.js',
  LAYOUT: 'layout.js',
  FIGURES: 'figure-shaders.js',
  PARTY: 'party.js',
  WEATHER: 'weather.js',
  BRIDGE: '../battle/bridge.js',
  SQUAD: 'squad.js',
  ENCOUNTER: 'encounter.js',
  DUELFX: 'duel-fx.js',
  INTERFACE: 'interface.css',
  DUELCSS: 'duel.css',
  VALLEY: 'valley.js',
  TOWN: 'town.js',
  LANDMARKS: 'landmarks.js',
  QUARTERS: 'quarters.js',
  HARBOUR: 'harbour.js',
  ATLAS: 'atlas.js',
  ATLASCSS: 'atlas.css',
  SIGHT: 'sight.js',
  COTTAGE: 'cottage.js',
  CHAPEL: 'chapel.js',
  MANOR: 'manor.js',
  TAVERN: 'tavern.js',
  MINE: 'mine.js',
  ENGINE: 'engine.js',
};
const atlases = {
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

const escaped = s => JSON.stringify(s).replaceAll('<', '\\u003c');
const editor = source('editor.html')
  .replace('__RUNTIME__', () => escaped(html))
  .replace('__VIEWPORT__', () => escaped(source('viewport.js')))
  .replace('__TOOLS__', () => source('editor.js'));
new Script(source('viewport.js'));
const shell = editor.match(/<script>([\s\S]*?)<\/script>/);
if (!shell || shell[1].length < html.length) throw Error('Incomplete editor bundle');
new Script(shell[1], { filename: 'editor.html' });
fs.writeFileSync(path.join(out, 'editor.html'), editor);
console.log('Built dist/editor.html');

const atelier=source('atelier.html')
  .replace('__RUNTIME__', () => escaped(html))
  .replace('__FITTING__', () => escaped(source('fitting.js')))
  .replace('__TOOLS__', () => source('atelier.js'));
new Script(source('fitting.js'));
new Script(atelier.match(/<script>([\s\S]*?)<\/script>/)[1], {filename:'atelier.html'});
fs.writeFileSync(path.join(out,'atelier.html'), atelier);
console.log('Built dist/atelier.html');

// Build separately from the exploration project. Read only its art, geometry and GL helpers.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const root = process.argv[2] || process.env.BRIDGE_SRC || path.resolve(__dirname, '../..');
const read = file => fs.readFileSync(path.join(__dirname, file),'utf8').trim();
// This standalone comparison still uses the original sprite renderer.
const oldGL = !process.argv[2] && !process.env.BRIDGE_SRC &&
  !fs.readFileSync(path.join(root,'src','engine.js'),'utf8').includes('function atlas()');
function town(file) {
  if (!oldGL) return fs.readFileSync(path.join(root,'src',file),'utf8');
  const {execFileSync} = require('node:child_process');
  return execFileSync('git',['show','3dbdccecddcc028fbfd2155f53770fafe883fa05:src/'+file],
    {cwd:root,encoding:'utf8'});
}
const image = name => fs.readFileSync(path.join(root,'assets','alpine-'+name+'.png'),'base64');
const gl = town('engine.js');
function between(start, end) {
  const a = gl.indexOf(start), b = gl.indexOf(end, a);
  if (a<0 || b<0) throw Error('西桥渲染器接口有变化，请检查 '+start);
  return gl.slice(a,b);
}
// No exploration input, map save data or movement logic is included.
const sources = [
  '../data.js','../engine.js','sequence.js','init.js'
].map(read).concat([
  town('sprites.js'),town('shaders.js'),town('map.js'),
  between('const G=gl;', 'function atlas()'),
  between('let scene,post,world,', 'function dimensions()'),
  between('const uniformCache=', 'function frame(ms)'),
  ...['actors.js','bridge.js','effects.js','sound.js','player.js'].map(read)
]);
const code = '"use strict";\n'+sources.join('\n;\n');
new vm.Script(code);
const doc = read('page.html').replace('/*CODE*/',()=>code)
  .replace('__HOUSE__',()=>image('architecture')).replace('__PLANT__',()=>image('plants'));
fs.writeFileSync(path.join(__dirname,'西桥-一维战斗.html'),doc);
console.log('已打包《西桥》', (Buffer.byteLength(doc)/1048576).toFixed(2),'MB');

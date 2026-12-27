// node battle/arena-build.cjs [path-to-html]
const fs=require('node:fs'),path=require('node:path'),{Script}=require('node:vm');
const root=__dirname, read=file=>fs.readFileSync(path.join(root,file),'utf8');
const dest=process.argv[2]||path.join(root,'../dist/arena.html');
const engine=read('arena.js'),ui=[read('arena-width.js'),read('arena-width-view.js'),
 'const widthData='+JSON.stringify(JSON.parse(read('arena-width-data.json')))+';',read('arena-ui.js')].join('\n');
new Script(engine+'\n'+ui);
const css=(read('arena.css')+'\n'+read('arena-width.css')).replace('@@FACE@@',fs.readFileSync(path.join(root,'arena-portraits.png')).toString('base64'));
const html=read('arena-template.html').replace('@@CSS@@',()=>css).replace('@@ENGINE@@',()=>engine).replace('@@UI@@',()=>ui);
if(html.match(/@@[A-Z]+@@/))throw new Error('未完成注入');
fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,html);console.log('Built',dest,Buffer.byteLength(html));

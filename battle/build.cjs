// Bundle only local assets. The output can be opened offline via file://.
const fs=require("node:fs"),path=require("node:path");
const read=file=>fs.readFileSync(path.join(__dirname,file),"utf8").replace(/^\uFEFF/,"");
const html=read("index.html")
  .replace('<link rel="stylesheet" href="style.css">',()=>"<style>\n"+read("style.css")+"\n</style>")
  .replace(/<script src="([\w.-]+\.js)"><\/script>/g,(_,file)=>"<script>\n"+read(file).replace(/<\/script/gi,"<\\/script")+"\n</script>");
if(html.includes("<script src=")||html.includes('rel="stylesheet"'))throw Error("Missing offline dependencies");
const dest=path.resolve(__dirname,"雾林哨关-离线试玩.html");
fs.writeFileSync(dest,html,"utf8");
console.log(dest);

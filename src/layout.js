// Both the editor preview and exported game use this scene representation.
// A null scene keeps the original, hand-placed Northbridge demo.
let sceneData=/*NORTHBRIDGE*/null,editing=false;
let surfaceTex,lampsData,solid=[],instances=new Map();
const kit={
 inn:['木梁旅店',4.83,0],cottage:['林间小屋',4.6,2],tower:['北门塔楼',7.79,1],mill:['水车磨坊',4.9,3],
 oak:['老橡树',6.4,0],pine:['冷杉',5.6,1],maple:['金叶枫',5.4,2],
 bush:['灌木丛',1.12,3],flower:['野花丛',1.06,4],rock:['溪石',1.33,5],
 lamp:['铜街灯',1.5],fence:['木栅栏',3.7]
};
const isHouse=o=>['inn','cottage','tower','mill'].includes(o.kind);
const isTree=o=>['pine','oak','maple'].includes(o.kind);
function basis(o){
 const a=o.yaw*Math.PI/180;
 return [Math.cos(a),Math.sin(a)];
}
function footprint(o){
 const k=o.kind,h=o.size;
 if(isHouse(o)){
  const s=h/(k==='tower'?8.38:k==='inn'?5.42:5.62);
  return [(k==='tower'?3.18:k==='inn'?5.22:k==='mill'?5.1:4.85)*s,(k==='tower'?3.2:k==='inn'?3.45:3.12)*s]
 }
 if(k==='fence')return [h,.20];
 const w=k==='lamp'?.31:isTree(o)?h*.136:h*.85;
 return [w,w]
}
function shape(o){
 const [w,d]=footprint(o),[c,s]=basis(o),q=isHouse(o)?-d*.5:0;
 return {x:o.x-s*q,z:o.z+c*q,c,s,w:w/2,d:d/2};
}
function disposeModel(m){G.deleteBuffer(m.b);G.deleteVertexArray(m.vao)}
function model(o,old){
 const {x,z,size:h,kind:k}=o,[c,s]=basis(o);
 const type=kit[k][2];
 if(isHouse(o))building(type,0,0,h,0,o.tiles?.85:1,o.tiles);
 else if(isTree(o))woodyPlant(type,0,0,h,0,o.tone??1);
 else if(k==='lamp'){
  const n=lanterns.length;lamp(0,0,0,h);lanterns.length=n
 }else if(k==='fence')fence(-h/2,h/2,0);
 else{
  const [u,v,r,b]=plantRects[type];
  card(0,-.042,0,(r-u)/(b-v)*h,h,14,white,[u/1536,v/1024,r/1536,b/1024],.37);
 }
 for(let i=0;i<geo.length;i+=12){
  const u=geo[i],v=geo[i+2],a=geo[i+3],b=geo[i+5];
  geo[i]=x+c*u-s*v;geo[i+2]=z+s*u+c*v;
  if(geo[i+8]!==14){geo[i+3]=c*a-s*b;geo[i+5]=s*a+c*b}
 }
 return mesh(old)
}
function paintSurface(){
 const data=new Uint8Array(96*48*4);
 for(const [idx,tile] of Object.entries(sceneData.tiles))data[+idx*4]=tile===1?128:255;
 G.activeTexture(G.TEXTURE6);G.bindTexture(G.TEXTURE_2D,surfaceTex);
 G.texSubImage2D(G.TEXTURE_2D,0,0,0,96,48,G.RGBA,G.UNSIGNED_BYTE,data)
}
function syncLayout(){
 const live=new Map(),lights=[];
 solid=[];lanterns.length=2;
 for(const o of sceneData.objects){
  const old=instances.get(o.id),sig=JSON.stringify(o);
  const m=old?.sig===sig?old.m:model(o,old?.m);
  live.set(o.id,{sig,m,front:(isHouse(o)||isTree(o))&&o.z>1.15});
  if(o.block)solid.push(shape(o));
  if(o.kind==='lamp'){
   lanterns.push([o.x,o.size+.144,o.z+.16]);
   lights.push(o.x,o.size+.144,o.z)
  }
 }
 for(const [id,item] of instances)if(!live.has(id))disposeModel(item.m);
 instances=live;lampsData=new Float32Array(lights);
}
function layoutParams(p){
 G.uniform1i(loc(p,'customMap'),+!!sceneData);
 bind(p,'surface',6,surfaceTex);
 if(sceneData){
  G.uniform1i(loc(p,'lightCount'),lampsData.length/3);
  if(lampsData.length)G.uniform3fv(loc(p,'streetLamps[0]'),lampsData)
 }
}
function drawLayout(front){
 if(sceneData)for(const a of instances.values())if(a.front===front)draw(a.m)
}
function resetSpawn(){
 aim=null;movingKeys.clear();
 player.x=sceneData?.start.x??0;player.z=sceneData?.start.z??0;
 player.dir=0;player.moving=false;
 for(let i=0;i<2;i++)Object.assign(townies[i],{x:player.x+(i?-1.5:1.5),z:player.z})
}
function initLayout(){
 surfaceTex=tex(null,96,48);
 if(!sceneData)return;
 if(!sceneData.objects)sceneData=initialMap();
 syncLayout();paintSurface();resetSpawn();
 lookX=player.x;lookZ=player.z*.87;
 document.title=sceneData.name;
 document.querySelector('#loc b').textContent=sceneData.name;
 if(sceneData.dusk){switchLight();eve=1}
 if(sceneData.rain){switchRain();rain=1}
}
function walkable(x,z){
 if(Math.abs(x)>20.5||Math.abs(z)>8.5)return false;
 if(Math.abs(z)>.926&&(x>edge(z,-1)-.50&&x<edge(z,1)+.50))return false;
 if(sceneData.walls[Math.floor((z+12)*2)*96+Math.floor((x+24)*2)])return false;
 for(const a of solid){
  const u=x-a.x,v=z-a.z;
  if(Math.abs(u*a.c+v*a.s)<a.w+.19&&Math.abs(v*a.c-u*a.s)<a.d+.19)return false
 }
 return true
}
function doorTarget(from,high){
 let best=null,front=-1;
 for(const o of sceneData.objects){
  if(!isHouse(o))continue;
  const [c,s]=basis(o),h=o.size;
  const delta=(high[1]-from[1])*c-(high[0]-from[0])*s;
  if(delta<.001)continue;
  const y=((o.z-from[1])*c-(o.x-from[0])*s)/delta;
  if(y<=front||y<0||y>h)continue;
  const u=mix(from[0],high[0],y)-o.x,v=mix(from[1],high[1],y)-o.z;
  if(Math.abs(c*u+s*v)>footprint(o)[0]*.5)continue;
  const offset=({inn:-.074,cottage:.073,mill:.144,tower:0})[o.kind]*h;
  best=[o.x+c*offset-s*1.12,o.z+s*offset+c*1.12];front=y
 }
 return best
}
// Search a quarter-unit grid, then remove unnecessary turns by line of sight.
function clearLine(x,z,u,v){
 const n=Math.max(1,Math.ceil(Math.hypot(u-x,v-z)/.09));
 for(let i=1;i<=n;i++)if(!walkable(mix(x,u,i/n),mix(z,v,i/n)))return false;
 return true
}
function route(x,z){
 const a=player.x,b=player.z;
 if(!Number.isFinite(x+z))return null;
 x=clamp(x,-20.5,20.5);z=clamp(z,-8.5,8.5);
 if(clearLine(a,b,x,z))return [[x,z]];
 const W=165,H=69,N=W*H,prev=new Int32Array(N).fill(-2),queue=new Int32Array(N);
 const xx=i=>(i%W-82)*.25,zz=i=>(Math.floor(i/W)-34)*.25;
 let tail=0,head=0,best=-1,d=Infinity;
 for(let u=Math.floor(4*a);u<=Math.ceil(4*a);u++)for(let v=Math.floor(4*b);v<=Math.ceil(4*b);v++){
  if(!clearLine(a,b,u/4,v/4))continue;
  const j=u+82+(v+34)*W;
  prev[j]=-1;queue[tail++]=j
 }
 while(head<tail){
  const i=queue[head++],u=xx(i),v=zz(i),q=(x-u)**2+(z-v)**2;
  if(q<d){best=i;d=q;if(d<.016)break}
  for(const j of [i+1,i-1,i+W,i-W]){
   if(prev[j]!==-2||Math.abs(u-xx(j))>.26||!walkable(xx(j),zz(j)))continue;
   prev[j]=i;queue[tail++]=j
  }
 }
 if(best<0)return null;
 let path=[];
 if(clearLine(xx(best),zz(best),x,z))path.push([x,z]);
 for(let j=best;j>=0;j=prev[j])path.push([xx(j),zz(j)]);
 const result=[];let u=a,v=b;
 while(path.length){
  let i=0;
  while(i<path.length-1&&!clearLine(u,v,...path[i]))i++;
  [u,v]=path[i];result.push([u,v]);path.length=i
 }
 return result.length?result:null
}

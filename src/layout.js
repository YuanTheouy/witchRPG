// Both the editor preview and exported game use this scene representation.
// A null scene keeps the original, hand-placed Northbridge demo.
let sceneData=/*NORTHBRIDGE*/null,editing=false;
let softPaths=false,surfaceTex,lampsData,solid=[],instances=new Map();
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
function model(o,old,lift=0){
 const {x,z,size:h,kind:k}=o,[c,s]=basis(o);
 const type=kit[k][2];
 if(isHouse(o)){
  if(lift){
   const [w,d]=footprint(o);
   box(0,-lift/2,-d/2,w-.08,lift+.012,d-.08,[.48,.47,.429],22)
  }
  building(type,0,0,h,0,o.tiles?.85:1,o.tiles)
 }
 else if(isTree(o))woodyPlant(type,0,0,h,0,o.tone??1,o.id);
 else if(k==='bush'||k==='flower')undergrowth(type,0,0,h,0,o.tone??1,o.id,type);
 else if(k==='lamp'){
  const n=lanterns.length;lamp(0,0,0,h);lanterns.length=n
 }else if(k==='fence')fence(-h/2,h/2,0);
 else{
  const [u,v,r,b]=plantRects[type];
  card(0,-.042,0,(r-u)/(b-v)*h,h,14,white,[u/1536,v/1024,r/1536,b/1024],0);
 }
 for(let i=0;i<geo.length;i+=12){
  const u=geo[i],v=geo[i+2],a=geo[i+3],b=geo[i+5];
  if(lift)geo[i+1]+=lift;
  geo[i]=x+c*u-s*v;geo[i+2]=z+s*u+c*v;
  if(geo[i+8]!==14){geo[i+3]=c*a-s*b;geo[i+5]=s*a+c*b}
 }
 if(isHouse(o)||isTree(o))geo.ranges=[[0,geo.length/12]];
 return mesh(old)
}
function paintSurface(){
 const data=new Uint8Array(96*48*4);softPaths=false;
 for(const [idx,tile] of Object.entries(sceneData.tiles)){
  data[+idx*4]=tile%2?128:255;
  if(tile>2){data[+idx*4+1]=255;softPaths=true}
 }
 for(const i in tops)data[i*4+2]=255;
 for(const i of slopes.keys())data[i*4+2]=255;
 G.activeTexture(G.TEXTURE6);G.bindTexture(G.TEXTURE_2D,surfaceTex);
 G.texSubImage2D(G.TEXTURE_2D,0,0,0,96,48,G.RGBA,G.UNSIGNED_BYTE,data)
}
function syncLayout(){
 const live=new Map(),lights=[];
 solid=[];lanterns.length=2;
 for(const o of sceneData.objects){
  const lift=heightAt(o.x,o.z),old=instances.get(o.id),sig=JSON.stringify(o)+lift;
  const m=old?.sig===sig?old.m:model(o,old?.m,lift);
  live.set(o.id,{sig,m,front:(isHouse(o)||isTree(o))&&o.z>1.15});
  if(o.block)solid.push(shape(o));
  if(o.kind==='lamp'){
   lanterns.push([o.x,o.size+.144+lift,o.z+.16]);
   lights.push(o.x,o.size+.144+lift,o.z)
  }
 }
 for(const [id,item] of instances)if(!live.has(id))disposeModel(item.m);
 instances=live;lampsData=new Float32Array(lights);
}
function layoutParams(p){
 G.uniform1i(loc(p,'softPaths'),+softPaths);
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
// Keep a short strip of the leader's actual route. When a ledge, wall or
// flight narrows the formation, the other two travellers queue behind her.
const trail=[];
function followTarget(f,i,tx,tz){
 const p=player,visible=(x,z)=>clearLine(f.x,f.z,x,z);
 if(!i&&(tileKey(p.x,p.z)!==tileKey(...trail[0])||Math.hypot(p.x-trail[0][0],p.z-trail[0][1])>.08)){
  trail.unshift([p.x,p.z]);
  if(trail.length>96)trail.pop()
 }
 if(heightAt(p.x,p.z)===heightAt(tx,tz)&&clearLine(p.x,p.z,tx,tz)&&visible(tx,tz)){f.turn=null;return [tx,tz]}
 let remaining=.9+i*.94,j=0;
 while(j+1<trail.length&&remaining>0){
  const [x,z]=trail[j++];
  remaining-=Math.hypot(x-trail[j][0],z-trail[j][1])
 }
 for(let k=j;k<trail.length;k++)if(visible(...trail[k])){
  if(k===j||Math.hypot(f.x-trail[k][0],f.z-trail[k][1])>.025){f.turn=null;return trail[k]}
  break
 }
 // A sharp turn at the end of a stair can hide the next breadcrumb.
 // Reuse the same pathfinder for that bend, keeping only the next turn.
 if(f.turn&&Math.hypot(f.x-f.turn[0],f.z-f.turn[1])>.001&&visible(...f.turn))return f.turn;
 const path=route(...trail[j],f);
 f.turn=path?.find(([x,z])=>Math.hypot(x-f.x,z-f.z)>.001&&visible(x,z));
 return f.turn||[f.x,f.z]
}
function resetSpawn(){
 endPat();
 aim=null;movingKeys.clear();
 player.x=sceneData?.start.x??0;player.z=sceneData?.start.z??0;
 player.dir=0;player.moving=false;
 for(const f of [player,townies[0],townies[1]]){f.yaw=f.brake=undefined;f.wasMoving=false;f.walk=f.drag=f.gaze=f.ease=0}
 cameraLift=liftTarget();
 if(!editing)setCamera(blend*blend*(3-2*blend));
 trail.length=0;trail.push([player.x,player.z]);
 for(let i=0;i<2;i++){
  let spacing=partySpacing;
  const x=()=>player.x+(i?-spacing:spacing);
  if(blocks.size)while(spacing>0&&!clearLine(player.x,player.z,x(),player.z))spacing=Math.max(0,spacing-.25);
  Object.assign(townies[i],{x:x(),z:player.z,turn:null,dir:i?1:3,moving:false})
 }
}
function initLayout(){
 surfaceTex=tex(null,96,48);
 if(!sceneData)return;
 if(!sceneData.objects)sceneData=initialMap();
 syncTerrain();syncLayout();paintSurface();lens=tgtLens=openingLens();resetSpawn();
 lookX=player.x;lookZ=player.z*.87;
 document.title=sceneData.name;
 document.querySelector('#loc b').textContent=sceneData.name;
 if(sceneData.dusk){switchLight();eve=1}
 mapWeather(sceneData);
}
function walkable(x,z){
 if(Math.abs(x)>20.5||Math.abs(z)>8.5)return false;
 if(Math.abs(z)>.926&&(x>edge(z,-1)-.50&&x<edge(z,1)+.50))return false;
 if(sceneData.walls[tileKey(x,z)])return false;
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
  const lift=heightAt(o.x,o.z);
  if(y<=front||y<lift||y>h+lift)continue;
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
 let a=x,b=z;
 for(let i=1;i<=n;i++){
  const c=i===n?u:x+(u-x)*i/n,d=i===n?v:z+(v-z)*i/n;
  if(!walkable(c,d))return false;
  const from=tileKey(a,b),to=tileKey(c,d);
  if(Math.abs(to-from)===95||Math.abs(to-from)===97){
   // A diagonal crossing requires both shoulders, even during a sprint.
   const j=tileKey(a,d),k=tileKey(c,b);
   if(!walkable(a,d)||!walkable(c,b)||!joins(from,j)||!joins(from,k)||!joins(j,to)||!joins(k,to))return false
  }else if(!joins(from,to))return false;
  a=c;b=d
 }
 return true
}
function route(x,z,actor=player){
 const a=actor.x,b=actor.z;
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
   if(prev[j]!==-2||Math.abs(u-xx(j))>.26||!clearLine(u,v,xx(j),zz(j)))continue;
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

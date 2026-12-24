// One height per half-unit cell. Only the occupied cells and the uphill
// centre + outward direction of each flight belong to the saved map.
const terraceH=1.12, treadCount=8, maxTier=4;
const storey=(cells,i)=>cells[i]||0;
const stepHeight=n=>n*terraceH/treadCount;
const tileKey=(x,z)=>Math.floor((z+12)*2)*96+Math.floor((x+24)*2);
const cellX=i=>i%96*.5-23.75,cellZ=i=>Math.floor(i/96)*.5-11.75;
const sides=[[0,-1],[1,0],[0,1],[-1,0]],stride=[-96,1,96,-1];
function buildable(i){
 if(!Number.isInteger(i)||i<0||i>=4608)return false;
 const x=cellX(i),z=cellZ(i),s=Math.sign(x);
 if(Math.abs(x)>22||Math.abs(z)>11||Math.abs(x)<5)return false;
 return [z-.25,z+.25].every(v=>s*(x-edge(v,s))>.55)
}
function flight(key,dir,level=1){
 const [dx,dz]=sides[dir],along=stride[dir],across=stride[(dir+1)%4];
 const x=cellX(key)+dx*.25,z=cellZ(key)+dz*.25;
 const cells=[],top=[],bottom=[];
 for(let u=-1;u<=1;u++){
  const i=key+u*across;
  top.push(i);bottom.push(i+5*along);
  for(let k=1;k<=4;k++)cells.push(i+k*along)
 }
 const point=(u,v)=>[x+dx*v-dz*u,z+dz*v+dx*u];
 return {key,dir,level,x,z,dx,dz,along,cells,top,bottom,point}
}
function fits(m,f,occupied){
 // Adjacent flights may share a flat landing. Never share a tread.
 const flat=(i,h)=>buildable(i)&&storey(m.terraces,i)===h;
 return f.level>=1&&f.level<=maxTier&&
  f.top.every(i=>flat(i,f.level)&&!((occupied.get(i)||0)&5))&&
  f.cells.every(i=>flat(i,f.level-1)&&!occupied.has(i))&&
  f.bottom.every(i=>flat(i,f.level-1)&&!((occupied.get(i)||0)&6))
}
function reserve(f,occupied){
 // Bit 0 = upper landing, bit 1 = lower landing, bit 2 = treads.
 for(const [indices,bit] of [[f.top,1],[f.bottom,2],[f.cells,4]])
  for(const i of indices)occupied.set(i,(occupied.get(i)||0)|bit)
}
// A brush stroke removing a support or filling a runway removes its flight.
function resolveFlights(m,strict=false){
 const occupied=new Map(),list=[];
 for(const [key,dir] of Object.entries(m.stairs||{})){
  const f=flight(+key,dir,storey(m.terraces,key));
  if(fits(m,f,occupied)){list.push(f);reserve(f,occupied)}
  else if(strict)throw Error('石阶两端必须相差一层，梯面和下方落脚地需在同一层');
  else delete m.stairs[key]
 }
 return list
}
let flights=[],slopes=new Map(),tops={},blocks=new Map(),highest=0;
function suggestFlight(x,z){
 if(Math.abs(x)>23||Math.abs(z)>12)return null;
 const occupied=new Map();
 for(const f of flights)reserve(f,occupied);
 let best=null,score=1.12;
 const i=tileKey(x,z);
 for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++){
  const key=i+u+96*v;
  if(!tops[key])continue;
  for(let dir=0;dir<4;dir++){
   const f=flight(key,dir,tops[key]),d=Math.hypot(x-f.x,z-f.z);
   if(d<score&&fits(sceneData,f,occupied)&&[...f.top,...f.cells,...f.bottom].every(j=>walkable(cellX(j),cellZ(j)))){
    score=d;best=f
   }
  }
 }
 return best
}
function heightAt(x,z){
 if(!blocks.size||Math.abs(x)>=24||Math.abs(z)>=12)return 0;
 const i=tileKey(x,z);
 const f=slopes.get(i);
 if(!f)return storey(tops,i)*terraceH;
 const distance=(x-f.x)*f.dx+(z-f.z)*f.dz;
 return stepHeight((f.level-1)*treadCount+clamp(Math.ceil((1-distance/2)*treadCount),1,treadCount))
}
// Ray intersection in descending order, shared by picking in both cameras.
function onTerrain(onPlane){
 if(!blocks.size)return null;
 for(let n=highest*treadCount;n>0;n--){
  const h=stepHeight(n),p=onPlane(h);
  const surface=heightAt(...p);
  if(surface===h)return p;
  if(surface>h){
   // This ray entered a vertical riser between sampled heights. Pick its
   // near edge rather than tunnelling to the street behind the wall.
   let lo=h,hi=stepHeight(n+1);
   for(let k=0;k<8;k++){
    const y=(lo+hi)*.5;
    if(heightAt(...onPlane(y))>=y)lo=y;else hi=y
   }
   return onPlane(lo)
  }
 }
 return null
}
function joins(a,b){
 if(a===b)return true;
 const f=slopes.get(a),g=slopes.get(b);
 if(f&&g)return f===g;
 if(!f&&!g)return storey(tops,a)===storey(tops,b);
 if(!f)return joins(b,a);
 return b===a-f.along&&f.top.includes(b)||b===a+f.along&&f.bottom.includes(b)
}
// Bits 0..3 = missing sides (N,E,S,W), 4..7 = concave corners.
// Ignore the diagonal whenever either cardinal is missing. 47 valid masks.
function borderMask(i,filled){
 let mask=0;
 for(let k=0;k<4;k++){
  const a=stride[k],b=stride[(k+1)%4];
  if(!filled(i+a))mask|=1<<k;
  else if(filled(i+b)&&!filled(i+a+b))mask|=16<<k
 }
 return mask
}
function rimAt(i){
 return borderMask(i,j=>storey(tops,j)>=tops[i]||!!slopes.get(j)?.top.includes(i))
}
// Local stone courses with projecting ledges, a recessed mortar line and
// small sprays of ivy. Never consume the town's seeded random sequence.
function wallFace(i,k){
 const [dx,dz]=sides[k],x=cellX(i)+dx*.25,z=cellZ(i)+dz*.25;
 const normal=[dx,0,dz],H=tops[i]*terraceH;
 const floor=storey(tops,i+stride[k])*terraceH;
 const pt=(u,y,d)=>[x-dz*u+dx*d,y,z+dx*u+dz*d];
 const strip=(y,h,d,out,col,kind)=>{
  const [a,b]=[-.25,.25].map(u=>pt(u,y,d));
  quad(a,b,pt(.25,h,out),pt(-.25,h,out),out<d?[0,1,0]:normal,col,kind)
 };
 strip(floor-.02,H,0,0,[.59,.575,.535],22);
 strip(floor+.005,floor+.16,.042,.042,[.435,.456,.434],16);
 strip(floor+.16,floor+.19,.042,0,[.66,.64,.55],23);
 // Recessed courses break up long retaining walls without implying a walkway.
 for(let y=floor+terraceH;y<H-.1;y+=terraceH){
  strip(y-.12,y-.06,.012,.012,[.363,.382,.37],23);
  strip(y-.06,y+.022,.026,.026,[.667,.64,.563],23);
  strip(y+.022,y+.052,.026,0,[.747,.714,.616],23)
 }
 strip(H-.235,H-.17,.014,.014,[.36,.358,.352],23);
 strip(H-.17,H-.057,.035,.035,[.74,.71,.637],23);
 strip(H-.057,H,.035,0,[.895,.845,.719],23);
 const rand=n=>{const r=Math.sin(i*73.32+k*4.9+n*91.7)*1778.4;return r-Math.floor(r)};
 if(rand(0)>.41)return;
 for(let s=0;s<3;s++){
  let u=rand(s+1)*.33-.165;
  for(let n=0;n<3+rand(s+23)*8;n++){
   const r=.054+.058*rand(n+s),y=H-.02-n*.056,side=n%2?1:-1;
   const q=.055+.004*s+.0001*n;
   u+=(rand(n+11)-.5)*.081;
   const leaf=mul(n<2?[.58,.65,.27]:[.365,.506,.24],.64+.56*rand(n*3+s));
   quad(pt(u,y,q),pt(u+side*r,y+.016,q),pt(u+side*r*.8,y-r*.82,q),pt(u+side*r*.36,y-r,q),[dx,.75,dz],leaf,3)
  }
 }
}
function stoneCell(i){
 const x=cellX(i),z=cellZ(i),h=tops[i]*terraceH,mask=rimAt(i);
 quad([x-.25,h,z+.25],[x+.25,h,z+.25],[x+.25,h,z-.25],[x-.25,h,z-.25],[0,1,0],[mask,1,1],21);
 for(let k=0;k<4;k++)if(mask&(1<<k))wallFace(i,k)
}
function stoneSteps(f){
 const base=(f.level-1)*terraceH;
 const part=(u,v,y,w,d,h,col,material=23)=>{
  const [x,z]=f.point(u,v);
  box(x,base+y-h/2,z,f.dx?d:w,h,f.dx?w:d,col,material)
 };
 for(let k=0;k<treadCount;k++){
  const y=stepHeight(treadCount-k),v=(k+.5)*.25;
  part(0,v,y-.035,1.5,.25,y,[.535,.516,.49],f.level>1?22:23);
  part(0,v,y,1.5,.257,.047,[.738,.699,.644]);
  part(0,v+.118,y+.002,1.5,.037,.025,[.865,.795,.695]);
  for(const s of [-1,1]){
   part(s*.708,v,y+.085,.154,.25,.181,[.605,.585,.547]);
   part(s*.708,v,y+.127,.18,.241,.054,[.825,.776,.657])
  }
 }
}
// Compare snapshots rather than references, since strokes edit maps in place.
// Only touched 8×8 batches and those sharing changed borders need a GPU upload.
function syncTerrain(){
 const next={...sceneData.terraces},runs=resolveFlights(sceneData),ramps=new Map();
 for(const f of runs)for(const i of f.cells)ramps.set(i,f);
 const dirty=new Set(),batch=i=>Math.floor(i/768)*12+Math.floor(i%96/8);
 const mark=i=>{
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)dirty.add(batch(i+a+b*96))
 };
 for(const i in {...tops,...next})if(tops[i]!==next[i])mark(+i);
 for(const [i,f] of slopes)if(ramps.get(i)?.key!==f.key||ramps.get(i)?.dir!==f.dir||ramps.get(i)?.level!==f.level)mark(i);
 for(const [i,f] of ramps)if(slopes.get(i)?.key!==f.key||slopes.get(i)?.dir!==f.dir||slopes.get(i)?.level!==f.level)mark(i);
 tops=next;flights=runs;slopes=ramps;highest=Math.max(0,...Object.values(tops));
 for(const key of dirty){
  const old=blocks.get(key),first=key%12*8+Math.floor(key/12)*768;
  for(let a=0;a<8;a++)for(let b=0;b<8;b++){
   const i=first+a+b*96;
   if(tops[i])stoneCell(i)
  }
  for(const f of flights)if(batch(f.key)===key)stoneSteps(f);
  if(geo.length)blocks.set(key,mesh(old));
  else if(old){disposeModel(old);blocks.delete(key)}
 }
}

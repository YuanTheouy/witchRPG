// Build the actual terrain, landmarks and collision bins without a GPU.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const file=name=>fs.readFileSync(__dirname+'/src/'+name,'utf8');
const common=file('index.html').split('let seed=')[1].split('// Scene assets')[0];
const code=['map','scenery','valley','landmarks','quarters','harbour','town','atlas'].map(n=>file(n+'.js')).join('\n');
const curve=(v,a,b)=>{const k=Math.min(1,Math.max(0,(v-a)/(b-a)));return k*k*(3-2*k)};
vm.runInNewContext('let seed='+common+code+'\n('+test.toString()+')()',{
 console,Math,assert,curve,tex:()=>null,G:{texSubImage2D(){}},
 rightX:1,rightZ:0,mesh:undefined
});
function test(){
 const wheat=[],rim=[];
 globalThis.mesh=()=>{
  assert.equal(geo.length%36,0);
  assert(geo.every(Number.isFinite));
  for(let i=8;i<geo.length;i+=12){
   assert(geo[i]!==6,'obsolete facade atlas material');
   // Sample both lips of the harbour beyond the hand-placed rock piles.
   if(geo[i]===69&&geo[i-7]===0&&geo[i-8]>40&&Math.abs(geo[i-6])>17&&Math.abs(geo[i-6])<30)
    rim.push([geo[i-8],geo[i-6]]);
   if(geo[i]===WHEAT&&geo[i-1]===0)wheat.push([geo[i-8],geo[i-6]])
  }
  const count=geo.length/12;geo=[];
  return {count}
 };
 const plan=valleyPlan(),world=makeMap(plan),nav=valleyRoutes(plan);
 assert(rim.some(([,z])=>z<0)&&rim.some(([,z])=>z>0));
 for(const [x,z] of rim)assert(Math.abs(plan.sea(z)-x)<.055,'stepped coast '+[x,z]);
 assert(world.bridge.count===7464&&world.buildings.count>0&&world.ground.count>0);
 // Footprints may share a style, but the frontages must differ in
 // geometry. Do not duplicate the inn's sign or moving door in town.
 const profiles=new Map();
 for(const [i,[kind,x,z,h,door,style]] of plan.homes.entries()){
  const inn=i===0;
  building(kind,x,z,h,0,1,false,inn,style);
  const materials=new Set(),outline=new Set();
  for(let j=0;j<geo.length;j+=12){
   const id=geo[j+8];
   materials.add(id);
   if(id===ROOF||id===STONE||id===CANVAS_CLOTH||id===TIMBER){
    outline.add([geo[j]-x,geo[j+1],geo[j+2]-z].map(v=>Math.round(100*v/h)).join(','))
   }
  }
  assert.equal(materials.has(TANKARD),inn);
  assert.equal([...materials].some(id=>id>=100),inn);
  if(style)profiles.set(style,[...outline].sort().join('|'));
  geo=[]
 }
 assert.equal(profiles.size,9);
 assert.equal(new Set(profiles.values()).size,profiles.size);
 const named=name=>plan.pins.find(p=>p[0]===name).slice(1,3);
 const [sx,sz]=named('南行小路'),[cx,cz]=named('领主城堡'),[mx,mz]=named('矿洞');
 const [market,north]=named('市集'),[church,south]=named('小教堂');
 assert(cx>market&&cz< -18);
 assert(south>north&&Math.abs(church-market)<2);
 assert(mx< -6&&mz>20&&mz<nav.gate);
 assert(plan.slope(mx,mz+6)>2);
 assert.equal(plan.fields.length,10);
 assert.equal(plan.fields.filter(([l,r,b,t])=>t<0).length,8);
 assert(plan.homes.every(([,x,z])=>!(x<0&&z<0||x<7&&z< -23)));
 assert.deepEqual(named('魔女小屋'),cottageSite.pin);
 assert.deepEqual(named('领主城堡'),keepSite.pin);
 assert(plan.free(-53.46,-.53)&&plan.free(-7,-41.44)&&plan.free(45.31,-23.51));
 assert(!plan.free(-56.1,0)&&!plan.free(-7,-43.1));
 // A successful A* detour can hide a prop in the middle of a lane.
 // Walk the centre lines from the bridge through both new districts.
 for(const [, ...line] of plan.streets)for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],[u,v]=line[i];
  if(Math.min(z,v)<-14||Math.min(z,v)<-1&&Math.min(x,u)<-9)
   assert(nav.clear(x,z,u,v),'road blocked '+[x,z,u,v])
 }
 const [west,east]=plan.wards;
 for(const [ward,building] of [[west,cottageSite],[east,keepSite]]){
  const [x,z]=named(ward.name);
  assert.equal(plan.wardAt(x,z),ward);
  assert(x*building.x>0&&z>building.pin[1]);
  if(ward===west){
   assert(building.x<Math.min(...plan.fields.map(p=>p[0]))-6&&building.z< -34);
   assert(x>building.x&&Math.abs(ward.bounds[0]-building.x)<1);
  }else assert(Math.abs(x-building.x)<5);
  assert(!plan.free(...ward.centre));
  assert(plan.free(x-1.1,z)&&plan.free(x+1.1,z));
  assert(!plan.inPlot(x,z));
  assert.equal(ward.houses.length,ward===west?9:4);
  for(const [a,b,w,d] of ward.houses){
   assert(!plan.free(a,b-d/2));
   assert(b-d>building.pin[1]);
   assert(!plan.plots.some(p=>a+w/2>p.l&&a-w/2<p.r&&b>p.b&&b-d<p.t));
   for(const high of [false,true]){
    const route=nav.route(x,z,a,b+1,high);
    assert(route?.length&&Math.hypot(route.at(-1)[0]-a,route.at(-1)[1]-b-1)<.01,'porch '+[a,b]);
   }
  }
 }
 assert(!plan.free(cottageSite.x,cottageSite.z-2));
 for(const high of [false,true]){
  assert(nav.clear(...cottageSite.pin,...cottageSite.outside,high));
  assert(nav.clear(...cottageSite.outside,cottageSite.x,cottageSite.step,high))
 }
 for(const [l,r,b,t,crop] of plan.fields){
  assert.equal(crop,'wheat');
  const planted=wheat.filter(([x,z])=>x>l&&x<r&&z>b&&z<t);
  assert(planted.length>100,'missing wheat geometry');
  for(const u of [l,r])for(const v of [b,t]){
   assert(plan.channels(u,v)>0&&plan.slope(u,v)<.01);
   if(u!==l||v!==t)assert(plan.free(u,v))
  }
 }
 for(const {l,r,b,t,keeper,stone} of plan.plots){
  const x=(l+r)/2,z=(b+t)/2;
  assert(plan.free(x,z)&&!plan.free(...stone));
  assert(wheatMargin({l,r,b,t},x,z)>1);
  assert(wheatMargin({l,r,b,t},r+1,z)<0);
  if(keeper)assert(!plan.free(...keeper));
  for(const high of [false,true]){
   assert(nav.clear(l-.11,z-1,r+.11,z-1,high));
   assert(nav.clear(x-.61,b-.11,x-.61,t+.11,high));
   for(const [u,v] of [[l-.25,z],[r+.25,z],[x,b-.25],[x,t+.25]]){
    const path=nav.route(u,v,x,z,high);
    assert(path?.length);
    assert(Math.hypot(path.at(-1)[0]-x,path.at(-1)[1]-z)<.005);
    let prev=[u,v];
    for(const next of path){assert(nav.clear(...prev,...next,high));prev=next}
   }
  }
 }
 for(const [x,z] of plan.river){
  assert(plan.channels(x,z)<0);
  if(!plan.onDeck(x,z))assert(!plan.free(x,z))
 }
 assert(plan.river[0][1]>20&&plan.river.at(-1)[0]>plan.sea(plan.river.at(-1)[1]));
 assert.deepEqual(named('近海渔港'),portSite.pin);
 // Crossing any arm of the pier must not change the view automatically.
 for(const [l,r,b,t] of [portSite.pier,portSite.landing])
  for(let x=l;x<=r;x+=.25)for(let z=b;z<=t;z+=.25)assert.equal(harbourFraming(x,z),1);
 for(const p of [portSite.pin,portSite.tower,named('入海口'),[38,2]])assert.equal(harbourFraming(...p),1);
 for(const name of ['西桥','市集','富人区','领主城堡'])assert.equal(harbourFraming(...named(name)),0);
 assert(!plan.free(...portSite.tower));
 for(const [dist] of portSite.steps)assert(plan.free(portSite.tower[0],portSite.tower[1]+dist));
 for(const [x,z] of [[53.03,-1.191],[43.39,3.124],[51.056,-1.164]])assert(!plan.free(x,z));
 for(const [x,z] of [[52,-1.38],[52,5.48],[42.72,-1.902]])for(const closed of [true,false]){
  const way=nav.route(...portSite.pin,x,z,closed);
  assert(way?.length&&Math.hypot(way.at(-1)[0]-x,way.at(-1)[1]-z)<.01);
 }
 assert(nav.clear(40.81,2,52,2)&&nav.clear(52,-1.55,52,5.7));
 assert(nav.clear(42.72,-1.7,42.72,2)&&!plan.free(48,-.5)&&!plan.free(49,4.5));
 for(const [l,r,b,t] of plan.spans){
  const x=(l+r)/2,z=(b+t)/2;
  assert(r-l>t-b?nav.clear(l,z,r,z):nav.clear(x,b,x,t))
 }
 let count=0;
 for(const closed of [true,false]){
  for(const [from,x,z] of plan.pins)for(const [to,u,v] of plan.pins){
   assert(plan.free(x,z),from);
   if(from===to)continue;
   const way=nav.route(x,z,u,v,closed);
   if(closed&&v>=nav.gate){assert.equal(way,null);continue}
   assert(way?.length,from+' -> '+to);
   let a=x,b=z;
   for(const [i,j] of way){
    assert(nav.clear(a,b,i,j,closed),from+' -> '+to+' blocked');
    a=i;b=j
   }
   assert(Math.hypot(a-u,b-v)<.001,from+' -> '+to+' did not arrive');
   count++
  }
 }
 for(let x=valleyBounds.west;x<=valleyBounds.east;x+=.1){
  assert(!nav.open(x,nav.gate,true,nav.gate-.01));
  if(Math.abs(x-plan.south(nav.gate+.1))>1.37)assert(!plan.free(x,nav.gate+.1))
 }
 assert(!nav.clear(sx,sz,sx,sz+.15,true));
 assert(nav.route(sx,sz,mx,mz,true));
 assert.equal(nav.route(0,0,NaN,0),null);
 console.log(count,'walkable routes checked in both seasons, including safe retreat. Closed trail cannot be bypassed.');
}

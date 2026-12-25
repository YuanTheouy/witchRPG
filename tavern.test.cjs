// Node-only tests. Use the same vertices, room footprint and routing as the game.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const read=name=>fs.readFileSync(path.join(__dirname,'src',name),'utf8');
const common=read('index.html').split('let seed=')[1].split('const bld=')[0];
const code=['map','scenery','valley','sight','tavern'].map(n=>read(n+'.js')).join('\n');
const curve=(v,a,b)=>{const k=Math.min(1,Math.max(0,(v-a)/(b-a)));return k*k*(3-2*k)};
vm.runInNewContext('let seed='+common+code+'\n('+test.toString()+')()',{
 console,Math,assert,curve,$:()=>({}),mesh:undefined,rightX:1,rightZ:0
});
function test(){
 globalThis.mesh=()=>{
  assert(geo.length%36===0&&geo.every(Number.isFinite));
  const count=geo.length/12;geo=[];return {count}
 };
 // Only a triangle on the camera side should cause a fade. A ray inside
 // the bounding box can pass through the unoccupied half of a triangle.
 tri([0,0,1],[2,0,1],[0,2,1],[0,0,-1],white,3);
 const triMesh=sightObject(geo,0,3);
 assert(intersectsSight(triMesh,[.5,.5,0],[0,0,4]));
 assert(!intersectsSight(triMesh,[.5,.5,0],[0,0,-4]));
 assert(!intersectsSight(triMesh,[.5,.5,0],[0,0,.4]));
 assert(!intersectsSight(triMesh,[1.8,1.7,0],[0,0,4]));
 geo=[];
 for(const draw of [()=>building(0,0,0,4.83,0,1,false,true),()=>woodyPlant(0,0,0,6,0,1,31)]){
  draw();
  const o=sightObject(geo,0,geo.length/12);
  assert(intersectsSight(o,[0,.45,-5],[0,3.4,12]));
  assert(!intersectsSight(o,[0,.45,4],[0,3.4,12]));
  geo=[]
 }
 const r=makeTavern();
 assert(r.indoor&&r.room.count>3000&&r.ao.count>0);
 assert(!r.plan.free(-.6,-2));assert(!r.plan.free(4.52,1.62));
 assert(!r.plan.free(-4.59,1.34));assert(!r.plan.free(5.05,-3.56));
 assert(!r.plan.free(0,5.1));assert(!r.plan.free(7.73,0));
 const places=[[0,3.58],[0,4.45],[-.68,-.77],[4.95,-1.56],[6.31,2],[-6.25,1.36],[3.14,.21],[-3.01,2.88]];
 let pairs=0;
 for(const from of places)for(const dest of places){
  let [x,z]=from;
  assert(r.plan.free(x,z),from.join(','));
  const path=r.nav.route(x,z,...dest);assert(path);
  for(const [u,v] of path){assert(r.clear(x,z,u,v));x=u;z=v}
  assert(Math.hypot(x-dest[0],z-dest[1])<.01);
  pairs++
 }
 console.log('Sight lines in both directions, full interior mesh and',pairs,'tavern routes OK')
}

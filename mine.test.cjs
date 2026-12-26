// Exercise the actual cut contour, moving gear and routes without a GPU.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const file=name=>fs.readFileSync(__dirname+'/src/'+name,'utf8');
const common=file('index.html').split('let seed=')[1].split('// Scene assets')[0];
const code=['map','scenery','valley','landmarks','town','tavern','mine'].map(n=>file(n+'.js')).join('\n');
const curve=(v,a,b)=>{const k=Math.min(1,Math.max(0,(v-a)/(b-a)));return k*k*(3-2*k)};
const element=()=>({dataset:{},appendChild(){},classList:{toggle(){}}});
vm.runInNewContext('let seed='+common+code+'\n('+test.toString()+')()',{
 console,Math,assert,curve,document:{createElement:element},$:element,
 rightX:1,rightZ:0,mesh:undefined,realm:null,time:0
});
function test(){
 globalThis.mesh=()=>{
  assert(geo.length%36===0&&geo.every(Number.isFinite));
  const count=geo.length/12,ranges=geo.ranges?.length||0;
  geo=[];return {count,ranges}
 };
 const before=seed;
 realm=makeMine();
 assert.equal(seed,before);
 assert(realm.mine&&realm.indoor&&realm.room.ranges>0&&realm.ao.count>0);
 const {nav}=realm;
 const goals=[[0,11.88],...mineSites.map(([x,z])=>[x,z])];
 let n=0;
 for(const [x,z] of goals){
  assert(nav.open(x,z),'destination blocked '+[x,z]);
  for(const [u,v] of goals){
   const route=nav.route(x,z,u,v);
   assert(route?.length,'missing route '+[x,z,u,v]);
   let [a,b]=[x,z];
   for(const [c,d] of route){
    assert(nav.clear(a,b,c,d),'blocked segment '+[a,b,c,d]);
    a=c;b=d
   }
   assert(Math.hypot(a-u,b-v)<.001,'unreachable '+[u,v]);n++
  }
 }
 assert(nav.clear(0,4.3,0,-6));
 assert(!nav.clear(-4,6,-4,-6));
 assert(!nav.clear(0,-11,0,-14.5),'cart');
 assert(!nav.open(0,-18.5),'barricade');
 for(let i=-85;i<=85;i++)assert(!nav.open(i/4,-19),'heading must be sealed');
 for(let j=0;j<12;j++){
  time=j*.433;
  assert(realm.lightData.every(Number.isFinite));
  assert(realm.fire().count>0&&realm.machinery.count>0)
 }
 console.log(n+' mine routes, moving machinery, cart, river and sealed end OK')
}

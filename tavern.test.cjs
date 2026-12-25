// Node-only tests. Use the same vertices, room footprint and routing as the game.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const read=name=>fs.readFileSync(path.join(__dirname,'src',name),'utf8');
const common=read('index.html').split('let seed=')[1].split('const bld=')[0];
const code=['map','scenery','valley','sight','tavern'].map(n=>read(n+'.js')).join('\n');
const engine=read('engine.js');
const camera=engine.split('function shader(')[0]+engine.slice(engine.indexOf('function foot('),engine.indexOf('function valid('));
const curve=(v,a,b)=>{const k=Math.min(1,Math.max(0,(v-a)/(b-a)));return k*k*(3-2*k)};
vm.runInNewContext('let seed='+common+code+'\n'+camera+'\n('+test.toString()+')()',{
 console,Math,assert,curve,$:()=>({lastElementChild:{}}),mesh:undefined,gl:null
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
 console.log('Sight lines in both directions, full interior mesh and',pairs,'tavern routes OK');
 // Run the real camera and collision plans. Every frame belongs to exactly
 // one floor. A transfer may change both together once, on the door step.
 const noop=()=>{};
 const [,houseX,houseZ,h,[,front]]=streetHouses[0];
 const doorX=houseX-.401*h/5.42;
 const plan=valleyPlan(),nav=valleyRoutes(plan);
 const town={plan,clear:nav.clear,name:()=>'street',zoom:0};
 const members=[0,1,-1].map(i=>({x:0,z:0,step:0,dir:2}));
 Object.assign(globalThis,{
  can:{width:1280,height:720,focus:noop},document:{body:{classList:{add:noop,remove:noop,toggle:noop}}},
  fight:null,approach:null,aim:null,layer:3,movingKeys:new Set(),pat:null,
  endPat:noop,hideHint:noop,advanceWeather:noop,animateFigures:noop,
  partySpacing:1.06,player:members[0],townies:members.slice(1),
  goTo(x,z){aim=[[x,z]]},time:0,dt:1/60,lookX:doorX,lookZ:front,
  lens:15.34,tgtLens:15.34,editing:false,heightAt:()=>0
 });
 realm=town;
 taproom.prepare();
 globalThis.mesh=()=>assert.fail('room rebuilt while walking');
 const shot=()=>[...cameraCenter(),lens*scale,eye,tilt,rise,reach,rightX,rightZ];
 const pos=()=>members.map(p=>[p.x,p.z,foot(p.x,p.z),p.step]);
 function equal(a,b){assert.equal(a.length,b.length);for(let i=0;i<a.length;i++)assert(Math.abs(a[i]-b[i])<1e-7)}
 function cross(action){
  const out=action==='leave',sign=out?1:-1;
  taproom.request(action);
  [lookX,lookZ]=aim[0];aim=null;
  members.forEach((p,i)=>{
   const side=i===0?0:i===1?1:-1;
   p.x=lookX+side*taproom.spacing(lookX,lookZ);p.z=lookZ+.142*side
  });
  setCamera(curve(blend,0,1));
  const first=shot();
  taproom.update();
  assert(taproom.locked);equal(shot(),first);
  let cuts=0,frames=0,open=false;
  while(taproom.locked){
   const before=pos(),old=realm,view=shot();
   time+=dt;taproom.advanceCross();
   const after=pos();
   if(taproom.open>.96)open=true;
   for(const [x,z,y] of after){
    assert(realm.plan.free(x,z),[action,frames,x,z]);
    assert(y>=.02&&y<=.15)
   }
   if(old!==realm){
    cuts++;
    assert.equal(!!realm.indoor,!out);
    const porch=out?after:before,rug=out?before:after;
    assert( Math.abs(porch[0][0]-doorX)<.01 && porch[0][2]>.13 );
    assert(rug[0][1]>4.26&&rug[0][2]===.042);
    equal([lookX,lookZ],out?[doorX,front]:[0,3.58])
   }else{
    equal(view,shot());
    after.forEach(([x,z,y,step],i)=>{
     const [px,pz,py,phase]=before[i],distance=Math.hypot(x-px,z-pz);
     assert(realm.clear(px,pz,x,z));
     assert(distance<=3.8*dt+1e-7);
     equal([distance],[(step-phase)*(i?.259:.265)]);
     if(!i){
      assert(sign*(z-pz)>=-1e-7,'walking backwards');
      assert(sign*(y-py)<=1e-7,'step height reversed')
     }
    })
   }
   assert(++frames<1/dt)
  }
  assert.equal(cuts,1);assert(open);assert.equal(taproom.open,0);
  equal([player.x,player.z],[lookX,lookZ]);
  const view=shot();
  setCamera(curve(blend,0,1));equal(shot(),view)
 }
 let hall;
 for(const [fps,distance,street] of [[60,15.34,true],[30,4.65,true],[20,17.6,false]]){
  dt=1/fps;streetView=street;blend=+street;lens=tgtLens=distance;
  cross('enter');
  assert(realm.indoor);hall??=realm;assert.equal(realm,hall);
  equal([player.x,player.z],[0,3.58]);
  cross('leave');
  assert.equal(realm,town);assert.equal(streetView,street);
  equal([player.x,player.z,lens,tgtLens],[doorX,front,distance,distance]);
 }
 console.log('One cut per passage, grounded forward strides, stair heights, restored cameras and room reuse at 60/30/20 Hz OK')
}

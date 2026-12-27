// Node-only tests. Use the same vertices, room footprint and routing as the game.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const read=name=>fs.readFileSync(path.join(__dirname,'src',name),'utf8');
const common=read('index.html').split('let seed=')[1].split('// Scene assets')[0];
const code=['map','scenery','valley','sight','cottage','chapel','manor','tavern'].map(n=>read(n+'.js')).join('\n');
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
 const hall=makeManor();
 assert(hall.manor&&hall.indoor&&hall.room.count>3000&&hall.ao.count>0);
 for(const [x,z] of [[0,-3.1],[-4.9,-.65],[4.97,-.65],[4.41,2.411],[0,5.18]])assert(!hall.plan.free(x,z));
 const church=makeChapel();
 assert(church.chapel&&church.indoor&&church.room.count>3000&&church.ao.count>0);
 for(const p of [[0,3.3],[3.6,2.7],[-3,2.81],[2.6,0],[-2.6,-3],[5,1]])assert(!church.plan.free(...p));
 globalThis.time=0;
 assert.equal(church.votive(),0);assert.match(church.visits.wax.act(),/点亮/);
 time=1;assert.equal(church.votive(),1);assert.match(church.visits.wax.act(),/还亮/);
 const hut=makeCottage();
 assert(hut.indoor&&hut.cottage&&hut.room.count>3000&&hut.ao.count>0);
 for(const p of [[0,-3.96],[-4,-2],[4,-1.3],[-4,2],[4,3.6],[6,0]])assert(!hut.plan.free(...p));
 assert.equal(hut.growth(),0);assert.match(hut.visits.sprout.act(),/抽出/);
 time+=2;assert.equal(hut.growth(),1);assert.match(hut.visits.sprout.act(),/留种/);
 for(const room of [r,hall,church,hut])checkInterior(room);
 function checkInterior(room){
 const cottage=!!room.cottage,manor=!!room.manor,chapel=!!room.chapel,normal=chapel?-1:1;
 const places=cottage?
  [[0,3.58],[0,4.45],...Object.values(room.visits).map(t=>t.walk),
   [-2.45,3.62],[2.45,3.62],[-1.68,0],[1.68,0],[-2.38,-2.92],[2.22,-2.72]]:chapel?
  [[0,-3.58],[0,-4.45],...Object.values(room.visits).map(t=>t.walk),
   [-4.41,-3.7],[4.41,-3.7],[-2.46,-.72],[2.46,-.72],[-2.46,-2.28],[2.46,-2.28],[4.41,1.38],[-4.41,1.38]]:manor?
  [[0,3.58],[0,4.45],...Object.values(room.visits).map(t=>t.walk),[-6.1,1.16],[6.1,1.18],
   [-3.44,3.5],[4.25,3.6],[-5.8,3.8],[6.81,-2.46]]:
  [[0,3.58],[0,4.45],[-.68,-.77],[4.95,-1.56],[6.31,2],[-6.25,1.36],[3.14,.21],[-3.01,2.88]];
 let pairs=0;
 for(const from of places)for(const dest of places){
  let [x,z]=from;
  assert(room.plan.free(x,z),from.join(','));
  const path=room.nav.route(x,z,...dest);assert(path,from+" -> "+dest);
  for(const [u,v] of path){assert(room.clear(x,z,u,v));x=u;z=v}
  assert(Math.hypot(x-dest[0],z-dest[1])<.01,JSON.stringify({from,dest,x,z}));
  pairs++
 }
 console.log('Sight lines in both directions, full interior mesh and',pairs,cottage?'cottage routes OK':chapel?'chapel routes OK':manor?'manor routes OK':'tavern routes OK');
 // Run the real camera and collision plans. Every frame belongs to exactly
 // one floor. A transfer may change both together once, on the door step.
 const noop=()=>{};
 const [,houseX,houseZ,h,[,porch]]=streetHouses[0];
 const doorX=cottage?cottageSite.x:chapel?20.5:manor?31:houseX-.401*h/5.42,front=cottage?cottageSite.outside[1]:chapel?20.72:manor?keepSite.outside[1]:porch;
 const plan=valleyPlan(),nav=valleyRoutes(plan);
 const town={plan,cottageView:+cottage,clear:nav.clear,heading:chapel?Math.PI:0,farm:chapel?.26602424:0,fallsView:chapel?1:manor?1.83:0,
  framing:chapel?.624:manor?1.25:0,name:()=>'street',zoom:0};
 const members=[0,1,-1].map(i=>({x:doorX+i*.71,z:front,step:0,dir:2}));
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
 // Normalized screen positions for all three pairs of boots. Merely
 // checking each camera on its own misses jumps at the floor change.
 function feet(){
  const [x,z]=cameraCenter();
  return members.map(p=>{
   const dx=p.x-x,dz=p.z-z,h=foot(p.x,p.z)-eye;
   const f=dz*rightX-dx*rightZ;
   const k=reach/(lens*scale*(reach-h*tilt-f*rise));
   return [k*(rightX*dx+rightZ*dz),k*(rise*h-tilt*f)]
  })
 }
 const pos=()=>members.map(p=>[p.x,p.z,foot(p.x,p.z),p.step]);
 function equal(a,b){assert.equal(a.length,b.length);for(let i=0;i<a.length;i++)assert(Math.abs(a[i]-b[i])<1e-7)}
 function cross(action){
  const out=action==='leave',sign=(out?1:-1)*normal;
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
  let transfers=0,frames=0,open=false,lit=+out,fadeFrames=0;
  while(taproom.locked){
   const before=pos(),old=realm,view=shot(),lastFeet=feet();
   time+=dt;taproom.advanceCross();
   const after=pos(),light=taproom.light();
   assert(sign*normal*(light-lit)<=1e-7,'lighting changed direction');
   if(light>.02&&light<.98)fadeFrames++;
   lit=light;
   if(taproom.open>.96)open=true;
   for(const [x,z,y] of after){
    assert(realm.plan.free(x,z),[action,frames,x,z]);
    assert(y>=.02&&y<=(manor||chapel||cottage?.17:.15))
   }
   if(old!==realm){
    transfers++;
    assert(Math.abs(light-.5)<1e-6,'floor transfer at the middle of the fade');
    feet().forEach(([x,z],i)=>{
     const [a,b]=lastFeet[i];
     const error=Math.hypot(x-a,z-b);
     assert(error<.003,[action,i,error])
    });
    assert.equal(!!realm.indoor,!out);
    if(manor||chapel||cottage)assert(Math.abs(feet()[0][1])<.43,"offscreen transfer "+feet()[0][1]);
    const porch=out?after:before,rug=out?before:after;
    assert( Math.abs(porch[0][0]-doorX)<.01 && porch[0][2]>.13 );
    assert(normal*rug[0][1]>4.26&&rug[0][2]===.042);
    equal([lookX,lookZ],out?[doorX,front]:[0,3.58*normal])
   }else{
    equal(view,shot());
    after.forEach(([x,z,y,step],i)=>{
     const [px,pz,py,phase]=before[i],distance=Math.hypot(x-px,z-pz);
     assert(realm.clear(px,pz,x,z));
     assert(distance<=3.8*dt+1e-7);
     equal([distance],[(step-phase)*(i?.259:.265)]);
     if(!i){
      assert(sign*(z-pz)>=-1e-7,'walking backwards');
      assert(sign*normal*(y-py)<=1e-7,'step height reversed')
     }
    })
   }
   assert(++frames<1/dt)
  }
  assert.equal(transfers,1);assert.equal(lit,+!out);assert(fadeFrames*dt>=.33);assert(open);assert.equal(taproom.open,0);
  equal([player.x,player.z],[lookX,lookZ]);
  const view=shot();
  setCamera(curve(blend,0,1));equal(shot(),view)
 }
 let visited;
 for(const [fps,distance,street] of [[60,15.34,true],[30,4.65,true],[20,17.6,false],[60,6.2,false]]){
  dt=1/fps;streetView=street;blend=+street;lens=tgtLens=distance;
  setCamera(blend);
  const facing=[rightX,rightZ];
  cross('enter');
  assert.equal(streetView,street);
  equal([blend,lens,tgtLens,rightX,rightZ],[+street,distance,distance,...facing]);
  assert(street?tilt<.56:tilt>.56);
  assert(realm.indoor&&!!realm.cottage===cottage&&!!realm.chapel===chapel&&!!realm.manor===manor);visited??=realm;assert.equal(realm,visited);
  // Even with a new target after a resize, never redraw an idle street.
  globalThis.through={};
  taproom.streetPlate(()=>assert.fail('redrew street inside the tavern'));
  equal([player.x,player.z],[0,3.58*normal]);
  cross('leave');
  assert.equal(realm,town);assert.equal(streetView,street);
  equal([player.x,player.z,lens,tgtLens],[doorX,front,distance,distance]);
 }
 // A view changed indoors persists outside, including intermediate zoom.
 for(const mode of [true,false]){
  cross('enter');
  streetView=mode;blend=+mode;lens=tgtLens=mode?5.2:16.8;
  setCamera(blend);
  const view=[rightX,rightZ,blend,lens,tgtLens];
  cross('leave');
  assert.equal(streetView,mode);equal([rightX,rightZ,blend,lens,tgtLens],view)
 }
 // A wide room can extend past either edge on a phone. The player
 // must remain visible when walking all the way to the ends of the bar.
 can.width=390;can.height=844;
 for(const mode of [true,false]){
  streetView=mode;blend=+mode;lens=tgtLens=15.34;
  cross('enter');
  for(const [x,z] of places){
   player.x=lookX=x;player.z=lookZ=z;
   const [u,v]=feet()[0];
   assert(Math.abs(u)*can.height/can.width<.41&&Math.abs(v)<.41)
  }
  cross('leave')
 }
 }
 console.log('Matched feet, continuous lighting, grounded steps, paired camera presets and zoom changes and room reuse at 60/30/20 Hz OK')
}

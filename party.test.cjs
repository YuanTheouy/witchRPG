// Run with node party.test.cjs. Exercise the game paths without a GL context.
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const src=file=>fs.readFileSync(path.join(__dirname,'src',file+'.js'),'utf8');
const modules=['sprites','map','terrain','layout','party'].map(src).join('\n');
vm.runInNewContext(modules+'\n('+test.toString()+')()',{assert,console});

function test(){
 const moon={x:12.25,z:.25,style:MOON,dir:0,step:0};
 const snow={...moon,x:13.75,style:SNOW,dir:3};
 const bloom={...moon,x:10.75,style:BLOOM,dir:1};
 const bounds={left:30,top:65,width:1400,height:800};
 const cam=[moon.x,moon.z];
 Object.assign(globalThis,{
  player:moon,townies:[snow,bloom],aim:[[12,0]],time:0,layer:3,hideHint(){},
  can:{style:{},getBoundingClientRect:()=>bounds},
  cameraCenter:()=>cam,lens:8,scale:1,reach:20,rightX:1,rightZ:0,eye:0,rise:1,tilt:0,
  clamp:(x,a,b)=>Math.max(a,Math.min(b,x)),mix:(a,b,k)=>a*(1-k)+b*k,
  foot:(x,z)=>heightAt(x,z),mesh(){geo=[];return []},disposeModel(){}
 });
 sceneData={terraces:{},stairs:{},walls:{},objects:[]};
 syncTerrain();
 const hit=x=>headAt({clientX:x,clientY:360});
 assert.equal(hit(730),moon);assert.equal(hit(880),snow);assert.equal(hit(580),bloom);
 assert(!hit(420));editing=true;assert(!hit(730));startPat(bloom);assert(!pat);editing=false;
 layer=1;assert(!hit(730));layer=3;
 function play(f,close){
  const before=[f.x,f.z];
  startPat(f);assert.equal(pat.close,close);assert.equal(aim,null);
  const start=time;
  for(let frame=0;frame<=140;frame++){
   const prev=[f.x,f.z];time=start+frame/60;updatePat();
   assert(clearLine(...prev,f.x,f.z));
   if(!close)assert.deepEqual([f.x,f.z],before);
   if(frame===60&&close)assert(Math.abs(f.x-moon.x)<1.01);
   geo=[];for(const actor of [moon,snow,bloom])drawWitch(actor);
   assert.equal(geo.length,18*12);
   affection();
   if(frame===60)assert(geo.length>18*12);
   assert(geo.every(Number.isFinite));
   for(let i=6;i<geo.length;i+=12)for(const v of [geo[i],geo[i+1]])assert(v>=0&&v<=1)
  }
  assert.equal(pat,null);
  [f.x,f.z]=before
 }
 play(bloom,true);assert.equal(nextFriend,0);
 play(snow,true);assert.equal(nextFriend,1);
 play(moon,false);
 const wall=tileKey(12.75,.25);
 sceneData.walls[wall]=1;play(snow,false);delete sceneData.walls[wall];
 sceneData.terraces[tileKey(bloom.x,bloom.z)]=1;syncTerrain();play(bloom,false);
 startPat(snow);endPat();assert.equal(pat,null);
 console.log('Head picking, contact, blocked approach, separate landings and frame UVs OK')
}

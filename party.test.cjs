// Run with node party.test.cjs. No GPU or browser required.
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const src=file=>fs.readFileSync(path.join(__dirname,'src',file+'.js'),'utf8');
const modules=['sprites','party'].map(src).join('\n');
vm.runInNewContext(modules+'\n('+test.toString()+')()',{assert,console});

function test(){
 const moon={x:12.25,z:.25,style:MOON,dir:0,step:0};
 const snow={...moon,x:13.75,style:SNOW,dir:3};
 const bloom={...moon,x:10.75,style:BLOOM,dir:1};
 const bounds={left:30,top:65,width:1400,height:800};
 const cam=[moon.x,moon.z];
 Object.assign(globalThis,{
  player:moon,townies:[snow,bloom],aim:[[12,0]],time:0,dt:1/60,layer:3,editing:false,hideHint(){},
  can:{style:{},getBoundingClientRect:()=>bounds,hasPointerCapture:()=>false},
  cameraCenter:()=>cam,lens:8,scale:1,reach:20,rightX:1,rightZ:0,eye:0,rise:1,tilt:0,
  clamp:(x,a,b)=>Math.max(a,Math.min(b,x)),mix:(a,b,k)=>a*(1-k)+b*k,
  foot:(x,z)=>0
 });
 for(let i=0;i<heights.length;i++){
  const {points,faces}=makeFigure(i);
  assert(points.every(Number.isFinite));assert.equal(points.length%12,0);
  assert.equal(faces.length%3,0);assert(faces.every(index=>index<points.length/12));
  const joints=new Set();let lo=0,hi=0;
  for(let j=0;j<points.length;j+=12){
   joints.add(points[j+6]);lo=Math.min(lo,points[j+2]);hi=Math.max(hi,points[j+2])
  }
  assert(hi-lo>.8);assert(joints.has(1)&&joints.has(2)&&joints.has(3));
  if([MOON,SNOW,BLOOM].includes(i))assert(joints.has(4))
 }
 const hit=x=>headAt({clientX:x,clientY:340});
 assert.equal(hit(730),moon);assert.equal(hit(880),snow);assert.equal(hit(580),bloom);
 assert(!hit(420));editing=true;assert(!hit(730));startPat(bloom);assert(!pat);editing=false;
 layer=1;assert(!hit(730));layer=3;
 const tick=n=>{for(let i=0;i<n;i++){time+=dt;updatePat();animateFigures()}};
 for(const f of [moon,bloom,snow]){
  const before=[f.x,f.z],pt=headScreen(f,bounds);
  startPat(f);assert.equal(aim,null);pat.pointer=2;
  for(const s of [1,-1,1]){
   strokeHead({clientX:pt.x+s*pt.radius*.75,clientY:pt.y,pointerId:2});tick(14);
   const pose=figurePose(f);
   assert.equal(pose.mood[1],1);
   assert(s*pose.turn[1]>.4);
   assert(Math.abs(shortest(pose.turn[0]))<.1);
   assert(Object.values(pose).flat().every(Number.isFinite))
  }
  tick(180);assert(pat);assert(figurePose(f).turn[1]>.6);
  finishStroke({pointerId:2});tick(60);assert(!pat);
  assert.deepEqual([f.x,f.z],before)
 }
 turnAround();tick(79);assert(figurePose(moon).turn[0]<Math.PI);
 tick(1);assert(Math.abs(figurePose(moon).turn[0]-Math.PI)<.02);
 tick(85);assert(Math.abs(figurePose(moon).turn[0]-2*Math.PI)<.001);
 console.log('3D mesh indices and depth, head picking, continuous steering, release, planted feet and turn OK')
}

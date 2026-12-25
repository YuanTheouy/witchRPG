// Run with node party.test.cjs. No GPU or browser required.
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const src=file=>fs.readFileSync(path.join(__dirname,'src',file+'.js'),'utf8');
const modules=['sprites','party'].map(src).join('\n');
vm.runInNewContext(modules+'\n('+test.toString()+')()',{assert,console,realm:null});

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
 const set=roleNames.map((_,i)=>costume(i));
 assert.deepEqual(readRoster(set),set);
 assert.throws(()=>readRoster(set.slice(0,5)));
 for(const bad of [{name:' '},{palette:['fff']},{pin:-1},{cut:6},{height:Infinity},{tempo:0},{face:1.5}]){
  assert.throws(()=>readCostume({...set[0],...bad}))
 }
 const variant=readCostume({...set[2],pin:5,cut:1,outfit:0,face:.97,height:.93});
 const dressed=makeFigure(2,variant);
 assert(dressed.faces.every(i=>i<dressed.points.length/12)&&dressed.points.every(Number.isFinite));
 assert.notEqual(dressed.points.length,makeFigure(2).points.length);
 const fullHeights=[];
 for(let i=0;i<heights.length;i++){
  const {points,faces}=makeFigure(i);
  assert(points.every(Number.isFinite));assert.equal(points.length%12,0);
  assert.equal(faces.length%3,0);assert(faces.every(index=>index<points.length/12));
  const joints=new Set();let lo=0,hi=0,top=0,cheek=0,jaw=0;
  assert(points.length/12<=65536);
  for(let j=0;j<points.length;j+=12){
   top=Math.max(top,points[j+1]);
   if(points[j+7]===2){
    const y=points[j+1],width=Math.abs(points[j]);
    if(y<1.04)jaw=Math.max(jaw,width);
    if(y>1.16&&y<1.3)cheek=Math.max(cheek,width)
   }
   joints.add(points[j+6]);lo=Math.min(lo,points[j+2]);hi=Math.max(hi,points[j+2])
  }
  assert(cheek>.42&&jaw>.19&&jaw/cheek<.69,'lower jaw tapers below cheeks');
  // Check the complete model in its rest pose, including bun, hat or flyaway.
  fullHeights[i]=top*heights[i]/1.83;
  const ratio=fullHeights[i]/(1.642*4.83/5.42);
  assert(ratio<.81,'actor too tall for the inn entrance');
  assert(hi-lo>.8);assert(joints.has(1)&&joints.has(2)&&joints.has(3));
  if([MOON,SNOW,BLOOM].includes(i))assert(joints.has(4))
 }
 const party=[MOON,SNOW,BLOOM].map(i=>fullHeights[i]);
 const residents=[2,3,4].map(i=>fullHeights[i]);
 const mean=xs=>xs.reduce((s,h)=>s+h,0)/xs.length;
 assert(party.every(h=>h>=Math.min(...residents)&&h<=Math.max(...residents)));
 assert(Math.abs(mean(party)/mean(residents)-1)<.02,'compare at the same depth');
 assert(party[0]>party[1]&&party[1]>party[2]);
 for(const zoom of [4.65,7.7,15.34]){
  lens=zoom;
  for(const f of [moon,bloom,snow]){
   const k=bounds.height/lens,clientX=bounds.left+bounds.width/2+(f.x-moon.x)*k;
   const hit=h=>headAt({clientX,clientY:bounds.top+bounds.height/2-h*k});
   assert.equal(hit(heights[f.style]*.71),f);
   assert(!hit(heights[f.style]*.15));
  }
 }
 lens=8;
 const hit=x=>headAt({clientX:x,clientY:bounds.top+bounds.height/2-.71*100*heights[MOON]});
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
 moon.moving=true;moon.direction=Math.PI*.5;
 tick(2);assert(figurePose(moon).turn[1]>.15,'look before finishing the turn');
 tick(24);const a=figurePose(moon);
 assert(a.gait[0]>.95&&a.gait[1]>.9);
 moon.step=Math.PI/.904;
 assert(figurePose(moon).gait[1]<-.9,'boots alternate with distance');
 moon.moving=false;tick(5);assert(figurePose(moon).gait[2]>.31);
 tick(60);assert(Math.abs(figurePose(moon).gait[2])<.001,'recoil settles');
 console.log('Outfit slots, validation, steering, stride & settle OK');
 console.log('3D mesh indices, resident and doorway scale, depth, head picking at three distances, continuous steering, release, planted feet and turn OK')

 // Crossing the door changes the raster step twice, without changing
 // the canvas. Only a genuine canvas resize may replace the attachment.
 let allocations=0;
 globalThis.G={bindFramebuffer(){},clearColor(){},clear(){}};
 globalThis.fb=(w,h)=>({w,h,buf:++allocations});
 const widths=[];
 drawFigures=target=>{assert.equal(target.buf,allocations);widths.push(target.w)};
 can.width=1800;can.height=1071;scale=1;layer=3;
 for(const size of [15,4,11,4,15]){
  lens=size;paintFigures()
 }
 assert.equal(allocations,1);
 assert(widths[1]<widths[0]&&widths[0]===widths[4]);
 can.width=1280;can.height=720;paintFigures();
 assert.equal(allocations,2);
 console.log('Character buffer reused across zoom steps and replaced on resize OK')
}

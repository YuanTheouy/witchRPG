// node foliage.test.cjs — no browser, DOM or display required.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const sources=['map','scenery','layout'].map(name=>
 fs.readFileSync(path.join(__dirname,'src',name+'.js'),'utf8')).join('\n');
vm.runInNewContext(sources+'\n('+check.toString()+')()',{
 assert,console,mesh:undefined,Math
});

function check(){
 // The four UV tiles must differ and the canopy must remain continuous
 // when the light repeats. Regenerating an atlas must not move the town.
 const atlas=townAtlas(),N=atlas.size;
 assert.deepEqual(atlas.data,townAtlas().data);
 assert.equal(N,256);assert.equal(atlas.data.length,N*N*4);
 const faces=new Set();
 let dark=0,open=0;
 for(let j=0;j<N;j++){
  const alpha=(u,v)=>atlas.data[4*(u+v*N)+3];
  assert(Math.abs(alpha(j,0)-alpha(j,N-1))<38);
  assert(Math.abs(alpha(0,j)-alpha(N-1,j))<6);
  for(let i=0;i<N;i++){
   dark+=+(alpha(i,j)<10);open+=+(alpha(i,j)>140)
  }
 }
 assert(dark>9000&&open>1000);
 for(const y of [0,128])for(const x of [0,128]){
  const tones=new Set();
  let sum=0;
  for(let v=y;v<y+128;v++)for(let u=x;u<x+128;u++){
   const red=atlas.data[4*(u+N*v)];tones.add(red);sum+=red
  }
  assert(tones.size>42);faces.add(sum)
 }
 assert.equal(faces.size,4);
 console.log('Four repeatable pixel materials and continuous sun mask OK');
 // Each wheat tile needs both pale spikelets and stems, with clear edges.
 const grain=wheatBrushes();
 assert.deepEqual(grain.data,wheatBrushes().data);
 assert.equal(grain.width,512);assert.equal(grain.height,96);
 for(let i=0;i<8;i++){
  let ears=0,roots=0;
  for(let x=0;x<64;x++)for(let y=0;y<96;y++){
   const at=(i*64+x+y*grain.width)*4;
   if(!grain.data[at+3])continue;
   assert(x>0&&x<63&&y>0&&y<95);
   if(y<36&&grain.data[at+1]>190)ears++;
   if(y>72)roots++
  }
  assert(ears>90&&roots>90)
 }
 // The shader selects four columns in four rows. Avoid painted edges
 // bleeding into adjacent grass sprites when generating lower mip levels.
 const brushes=grassBrushes(),tile=brushes.size/4;
 assert.deepEqual(brushes.data,grassBrushes().data);
 const clumps=new Set();
 for(let j=0;j<16;j++){
  const strokes=[];
  let seeds=0,petals=0;
  for(let y=0;y<tile;y++)for(let x=0;x<tile;x++){
   const i=4*((Math.floor(j/4)*tile+y)*brushes.size+(j%4)*tile+x);
   const [r,g,b,a]=brushes.data.subarray(i,i+4);
   if(!a){assert.equal(r+g+b,0);continue}
   assert(x>0&&y>0&&x<tile-1&&y<tile-1);
   strokes.push(y*tile+x,r);seeds+=g;petals+=b
  }
  assert(strokes.length>tile*4);
  assert.equal(seeds>0,j>=4);assert.equal(petals>0,j>=12);
  clumps.add(strokes.join(','))
 }
 assert.equal(clumps.size,16);
 console.log('16 seeded grass silhouettes, clear gutters and flower channels OK');
 const {size,data}=meadowTile();
 assert.deepEqual(data,meadowTile().data,'reloading keeps the same turf');
 assert.equal(data.length,size*size*4);
 let flowers=0,edge=0,interior=0,low=0,high=0;
 for(let z=0;z<size;z++)for(let x=0;x<size;x++){
  const i=4*(x+z*size);
  assert.equal(data[i+3],255);
  flowers+=+(data[i+2]>0);
  low+=+(data[i+1]<80);high+=+(data[i+1]>175);
  // The height field must join across both seams as gently as inside.
  for(const d of [x?4:4*(1-size),z?4*size:4*size*(1-size)]){
   const gap=Math.abs(data[i+1]-data[i-d+1]);
   if(d<0)edge=Math.max(edge,gap);else interior=Math.max(interior,gap)
  }
 }
 assert(flowers>0&&flowers<size*size*.02);
 assert(low>size*size*.08&&high>size*size*.08);
 assert(edge<=interior&&interior<22);
 console.log('Grass height seams, sparse blossoms and deterministic ground cover OK');
 globalThis.mesh=()=>{const a=geo;geo=[];return a};
 for(const kind of ['oak','pine','maple','bush','flower']){
  const o={kind,id:16,size:kit[kind][1],x:0,z:0,yaw:0};
  const home=model(o),other=model({...o,id:51});
  assert(home.length>0&&home.length%36===0);
  assert.notDeepEqual(home,other);
  const moved=model({...o,x:4,z:-5,yaw:90},null,1.12);
  assert.equal(home.length,moved.length);
  assert(home.every(Number.isFinite)&&moved.every(Number.isFinite));
  let lo=Infinity,hi=-Infinity;
  const materials=new Set();
  for(let i=0;i<home.length;i+=12){
   materials.add(home[i+8]);
   if([TWIG,NEEDLE,BLADE,SPRIG].includes(home[i+8])){
    assert(home[i+6]>0&&home[i+6]<4);
    assert(home[i+7]===0||home[i+7]===1);
    assert(Math.abs(Math.hypot(...home.slice(i+3,i+6))-1)<.001);
   }
   assert(Math.abs(home[i+2]+moved[i]-4)<1e-6);
   assert(Math.abs(home[i+1]+1.12-moved[i+1])<1e-6);
   assert(Math.abs(home[i]-moved[i+2]-5)<1e-6);
   lo=Math.min(lo,home[i+2]);hi=Math.max(hi,home[i+2]);
  }
  assert(hi-lo>.24*o.size);
  if(kind==='oak'||kind==='maple'){
   // The two wings must meet in both world and texture space, and
   // the middle of the spray must stand proud of its outer corners.
   const j=home.findIndex((v,i)=>i%12===8&&v===TWIG)-8;
   assert(j>=0);
   for(const i of [0,1,2,6,7])assert.equal(home[j+12+i],home[j+72+i]);
   assert.equal(home[j+18]%1,.5);
   const rib=[0,1,2].map(i=>home[j+12+i]-(home[j+i]+home[j+84+i])*.5);
   assert(Math.hypot(...rib)>.01)
  }
  if(!isTree(o)){
   let width=0,peak=0,foot=Infinity;
   for(let i=0;i<home.length;i+=12)if(home[i+8]===SPRIG){
    width=Math.max(width,Math.abs(home[i]));
    peak=Math.max(peak,home[i+1]);foot=Math.min(foot,home[i+1])
   }
   assert(foot<.041*o.size&&width*2>peak&&peak<o.size,'low, rooted and spreading')
  }
  assert(!materials.has(14),'no camera-aligned cutout');
  const required=isTree(o)?[BARK,LEAF,kind==='pine'?NEEDLE:TWIG]:[HERB,SPRIG,BLADE];
  if(kind==='flower')required.push(BLOOM_HEAD);
  for(const id of required)assert(materials.has(id),kind+' missing material '+id)
 }
 for(const kind of ['cottage','inn','tower','mill']){
  const o={kind,id:18,size:kit[kind][1],x:0,z:0,yaw:0};
  const home=model(o),rotated=model({...o,yaw:90});
  assert(home.length===rotated.length&&home.every(Number.isFinite));
  const materials=new Set();
  for(let i=0;i<home.length;i+=12){
   materials.add(home[i+8]);
   assert(Math.abs(home[i+2]+rotated[i])<1e-6&&Math.abs(home[i]-rotated[i+2])<1e-6)
  }
  assert(!materials.has(6),'the old flat facade should never be drawn');
  const panes=new Set(),profiles=new Set();
  for(let i=0;i<home.length;i+=12){
   const id=home[i+8];
   if(id===ROOF)profiles.add(home[i+4].toFixed(3));
   if(id!==LEADED)continue;
   panes.add([home[i+3],home[i+5]].join(','));
   for(const k of [6,7]){
    assert(home[i+k]===0||home[i+k]===1);
    assert.equal(home[i+k],rotated[i+k],'glass UVs stay on the frame')
   }
  }
  for(const dir of ['0,1','1,0','-1,0'])assert(panes.has(dir),kind+' missing glazing '+dir);
  if(kind!=='tower'){
   assert(materials.has(LIMEWASH)&&materials.has(SHUTTER));
   assert(panes.has('0,-1'),'back of '+kind);
   assert(profiles.size>=3,'curved profile at eaves')
  }
  if(kind==='inn')assert(materials.has(MOON_CLOTH)&&materials.has(TANKARD));
  for(const id of [STONE,ROOF,TIMBER,27])assert(materials.has(id),kind+' missing '+id)
 }
 console.log('Rotated buildings, local pane UVs, rear and side windows, signs and swept roofs OK');
 console.log('Tree, shrub and flower volumes, deterministic variation, translation, elevation and rotation OK')
}

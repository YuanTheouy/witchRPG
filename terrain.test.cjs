// Run with node terrain.test.cjs. No browser, test dependencies or local saves.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const src = name => fs.readFileSync(path.join(__dirname, 'src', name), 'utf8');
const source = ['map.js', 'terrain.js', 'layout.js'].map(src).join('\n');
const host = {assert,console};
vm.runInNewContext(source + '\n(' + checks.toString() + ')()', host);

function checks(){
 const origin=tileKey(12.25,.25);
 const masks=new Set();
 const neighbors=[-96,1,96,-1,-95,97,95,-97];
 for(let n=0;n<256;n++){
  const filled=j=>!!(n&(1<<neighbors.indexOf(j-origin)));
  const m=borderMask(origin,filled);
  masks.add(m);
  assert.equal(m&15,15-(n&15));
  for(let k=0;k<4;k++){
   const j=(k+1)%4;
   assert.equal(!!(m&(16<<k)),!!(n&(1<<k))&&!!(n&(1<<j))&&!(n&(16<<k)))
  }
 }
 assert.equal(masks.size,47);
 console.log('256 neighborhoods, 47 distinct borders');

 // Replace only buffer uploads. Inspect the actual emitted faces.
 globalThis.mesh=()=>{
  const out=geo;geo=[];
  assert(out.every(Number.isFinite));
  return out
 };
 globalThis.disposeModel=()=>{};
 globalThis.clamp=(a,b,c)=>Math.min(c,Math.max(a,b));
 globalThis.mix=(a,b,f)=>a*(1-f)+b*f;
 globalThis.player={x:0,z:0};
 const blank=()=>({terraces:{},stairs:{},walls:{},objects:[]});
 sceneData=blank();
 const a=tileKey(11.75,0),b=a+1;
 sceneData.terraces[a]=1;syncTerrain();assert.equal(rimAt(a),15);
 sceneData.terraces[b]=1;syncTerrain();assert.equal(rimAt(a),13);assert.equal(rimAt(b),7);
 assert.equal(blocks.size,2);
 const pair=Array.from(blocks.values()).flat();
 const wallVertices=pair.filter((v,i)=>i%12===8&&v===22);
 assert.equal(wallVertices.length,6*6);
 delete sceneData.terraces[b];syncTerrain();
 assert.equal(blocks.size,1);assert.equal(rimAt(a),15);
 sceneData=blank();syncTerrain();assert.equal(blocks.size,0);
 console.log('shared faces culled across batches, removal and cleanup OK');

 for(let dir=0;dir<4;dir++){
  sceneData=blank();
  const f=flight(origin,dir);
  for(const j of f.top)sceneData.terraces[j]=1;
  syncTerrain();
  assert.equal(suggestFlight(f.x,f.z).dir,dir);
  const high=f.point(0,-.25),low=f.point(0,2.25);
  [player.x,player.z]=low;
  assert(!clearLine(...low,...high));
  assert(!route(...high)?.some(([x,z])=>heightAt(x,z)>0));
  sceneData.stairs[origin]=dir;syncTerrain();
  assert(clearLine(...low,...high));assert(clearLine(...high,...low));
  assert(!clearLine(...f.point(-1,1),...f.point(0,1)));
  for(let i=0;i<8;i++)assert.equal(heightAt(...f.point(0,.125+i*.25)),terraceH*(8-i)/8);
  assert.equal(rimAt(origin)&(1<<dir),0);
  sceneData.walls[f.cells[6]]=1;assert(!clearLine(...low,...high));
  delete sceneData.terraces[f.top[0]];
  assert.throws(()=>resolveFlights(sceneData,true));
  syncTerrain();assert.equal(flights.length,0);assert.equal(slopes.size,0);
  assert(!clearLine(...low,...high))
 }
 console.log('four stair directions, eight treads, landings, side barriers and support removal OK');

 // Each stair starts and finishes on uniform, adjacent tiers. A shared
 // three-cell landing should work regardless of insertion order.
 for(let tier=2;tier<=maxTier;tier++)for(let dir=0;dir<4;dir++){
  sceneData=blank();
  const f=flight(origin,dir,tier);
  for(const j of f.top)sceneData.terraces[j]=tier;
  for(const j of [...f.cells,...f.bottom])sceneData.terraces[j]=tier-1;
  syncTerrain();
  const high=f.point(0,-.25),low=f.point(0,2.25);
  assert(!clearLine(...low,...high));
  assert.equal(suggestFlight(f.x,f.z).level,tier);
  sceneData.stairs[origin]=dir;syncTerrain();
  assert(clearLine(...low,...high));assert(clearLine(...high,...low));
  for(let i=0;i<treadCount;i++){
   const height=heightAt(...f.point(0,.125+i*.25));
   assert(Math.abs(height-(tier-i/8)*terraceH)<1e-7)
  }
  sceneData.terraces[f.bottom[2]]=tier-2;
  assert.throws(()=>resolveFlights(sceneData,true));
  syncTerrain();assert.equal(flights.length,0)
 }
 sceneData=blank();
 const start=tileKey(11.75,-6.75);
 for(let n=0;n<maxTier;n++){
  const h=maxTier-n,f=flight(start+5*n*96,2,h);
  for(const i of f.top)sceneData.terraces[i]=h;
  if(h>1)for(const i of [...f.cells,...f.bottom])sceneData.terraces[i]=h-1;
  sceneData.stairs[f.key]=2
 }
 syncTerrain();
 assert.equal(flights.length,maxTier);assert.equal(highest,maxTier);
 const bottom=[cellX(start),cellZ(start)+maxTier*2.5],summit=[cellX(start),cellZ(start)];
 [player.x,player.z]=bottom;
 assert(clearLine(...bottom,...summit));assert(clearLine(...summit,...bottom));
 assert.equal(heightAt(...summit),maxTier*terraceH);
 assert.equal(heightAt(...bottom),0);
 assert.equal(route(...summit).length,1);
 delete sceneData.stairs[start+5*96];syncTerrain();
 assert.equal(flights.length,maxTier-1);
 assert(!clearLine(...bottom,...summit));
 assert(route(...summit).every(p=>heightAt(...p)<=2*terraceH));
 // Adjacent high cells must emit only the exposed difference, never two
 // coplanar retaining walls. Occupancy alone does not imply connectivity.
 sceneData=blank();sceneData.terraces[a]=2;sceneData.terraces[b]=3;syncTerrain();
 assert(!joins(a,b));assert.equal(rimAt(a)&2,0);assert.equal(rimAt(b)&8,8);
 const wall=[];
 for(const block of blocks.values())for(let j=0;j<block.length;j+=12){
  if(block[j+8]===22&&block[j]===12&&Math.abs(block[j+3])===1)wall.push(block[j+1])
 }
 assert.equal(wall.length,6);
 assert.equal(Math.min(...wall),2*terraceH-.02);assert.equal(Math.max(...wall),3*terraceH);
 sceneData.terraces[a]=3;syncTerrain();assert(joins(a,b));assert.equal(rimAt(b)&8,0);
 console.log('16 tier/direction pairs, four connected flights, cut landing and exposed wall heights OK');

 sceneData=blank();syncTerrain();
 for(let j=-2;j<=3;j++)for(let i=-2;i<=3;i++)sceneData.walls[origin+96*j+i]=1;
 for(const i of [origin,origin+97])delete sceneData.walls[i];
 player.x=cellX(origin);player.z=cellZ(origin);
 const x=player.x+.5,z=player.z+.5;
 assert(!clearLine(player.x,player.z,x,z));
 assert(!clearLine(x,z,player.x,player.z));
 assert(route(x,z).every(([u,v])=>tileKey(u,v)===origin));
 delete sceneData.walls[origin+1];delete sceneData.walls[origin+96];
 assert(clearLine(player.x,player.z,x,z));
 console.log('isolated diagonal, path simplification and open crossing OK')
}

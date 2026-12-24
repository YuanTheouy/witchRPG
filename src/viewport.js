// Loaded only inside the editor's game frame.
editing=true;
function initialMap(){
 const objects=[];
 function add(kind,x,z,size,yaw=0,tiles=false,tone=1){
  const o={id:objects.length+1,kind,x,z,size,yaw,tiles,tone};
  o.block=isHouse(o)||isTree(o)||kind==='fence'||kind==='rock';
  objects.push(o)
 }
 for(const [k,x,z,h] of streetHouses)add(['inn','tower','cottage'][k],x,z,h);
 for(const [side,x,z,h] of foregroundHouses)add('cottage',x,z,h,side===1?90:270,true,.85);
 for(const [l,r,z] of streetFences)add('fence',+(0.5*(l+r)).toFixed(2),z,+(r-l).toFixed(2));
 for(const p of streetLights)add('lamp',...p);
 for(const [k,x,z,h,q] of grove)if(k<3)add(['oak','pine','maple'][k],x,z,h,0,false,q);
 const tiles={};
 for(let x of [8.42,-14,16])for(let i=0;i<96*48;i++){
  const z=Math.floor(i/96)*.5-11.75;
  if(z<0&&z>=-6.5&&Math.abs(i%96*.5-23.75-x)<1)tiles[i]=1
 }
 return {version:1,name:'北方小城 · 西桥',objects,tiles,walls:{},terraces:{},stairs:{},start:{x:0,z:0},dusk:false,rain:false}
}
let view={x:3,z:-1.1,lens:18,mode:0},picking;
function orient(yaw,pitch){
 rightX=Math.cos(yaw);rightZ=-Math.sin(yaw);tilt=Math.sin(pitch);rise=Math.cos(pitch)
}
function viewCamera(){
 const plan=view.mode===1;
 orient(plan?0:-.305,plan?Math.PI/2:.68);
 lead=0;scale=1;reach=plan?103:43;eye=plan?0:1.35;
 lookX=view.x;lookZ=view.z;lens=tgtLens=view.lens
}
function projectPoint(x,z,y=0){
 const u=x-lookX,v=z-lookZ,dy=y-eye;
 const across=u*rightX+v*rightZ,f=v*rightX-u*rightZ;
 const k=innerHeight*reach/lens/(reach-dy*tilt-f*rise);
 return [innerWidth*.5+k*across,innerHeight*.5-k*(dy*rise-f*tilt)]
}
function unproject(x,y,h=0){
 const dy=eye-h;
 const a=(innerHeight*.5-y)*lens/innerHeight/reach;
 const f=(-dy*rise-a*(reach+dy*tilt))/(tilt-rise*a);
 const u=(x-innerWidth*.5)*lens/innerHeight*(reach+dy*tilt-f*rise)/reach;
 return [lookX+u*rightX-f*rightZ,lookZ+u*rightZ+f*rightX]
}
// Cache the candidate mesh while the pointer moves. No preview is serialized.
let ghost=null;
function preview(o){
 if(!o){
  if(ghost)disposeModel(ghost.mesh);
  ghost=null;
  return
 }
 const lift=heightAt(o.x,o.z),key=o.kind+'-'+o.yaw+(lift?'@'+lift:'');
 if(ghost?.key!==key){
  const mesh=model({...o,x:0,z:0},ghost?.mesh,lift);
  ghost={key,mesh}
 }
 ghost.x=o.x;ghost.z=o.z
}
function drawPreview(){
 if(!ghost)return;
 G.uniform1i(loc(scene,'pass'),6);
 G.uniform2f(loc(scene,'previewOffset'),ghost.x,ghost.z);
 draw(ghost.mesh)
}
function pickAt(x,y){
 if(!picking||picking.w!==can.width||picking.h!==can.height)picking=fb(can.width,can.height,false,picking);
 params(scene,picking,5);G.clearColor(0,0,0,0);G.clear(G.COLOR_BUFFER_BIT|G.DEPTH_BUFFER_BIT);
 G.enable(G.DEPTH_TEST);G.disable(G.BLEND);G.disable(G.DITHER);
 const keys=[0];
 for(const [id,item] of instances){
  G.uniform3f(loc(scene,'keyColor'),keys.length/255,0,0);draw(item.m);keys.push(id)
 }
 const pixel=new Uint8Array(4);
 G.readPixels(Math.floor(x*can.width/innerWidth),can.height-1-Math.floor(y*can.height/innerHeight),1,1,G.RGBA,G.UNSIGNED_BYTE,pixel);
 G.enable(G.DITHER);G.bindFramebuffer(G.FRAMEBUFFER,null);
 return keys[pixel[0]]||0
}
function thumbnails(){
 const n=160,b=fb(n,n),thumbs={};
 const c=document.createElement('canvas');c.width=c.height=n;
 const ctx=c.getContext('2d'),img=ctx.createImageData(n,n),pixels=new Uint8Array(n*n*4);
 const saved=eve;eve=0;
 orient(-.49,.42);reach=42;scale=1;lead=0;
 for(const [kind,[,size]] of Object.entries(kit)){
  const o={kind,x:0,z:0,yaw:0,size},bounds=shape(o),m=model(o);
  lookX=0;lookZ=bounds.z;eye=kind==='fence'?.46:kind==='lamp'?.99:size*.48;
  lens=kind==='fence'?4.24:kind==='lamp'?2.32:isHouse(o)?size*1.45:isTree(o)?size*1.20:size*1.6;
  params(scene,b,0);G.clearColor(0,0,0,0);
  G.clear(G.COLOR_BUFFER_BIT|G.DEPTH_BUFFER_BIT);G.enable(G.DEPTH_TEST);draw(m);
  G.readPixels(0,0,n,n,G.RGBA,G.UNSIGNED_BYTE,pixels);
  for(let y=0;y<n;y++)img.data.set(pixels.subarray(y*n*4,(y+1)*n*4),(n-y-1)*n*4);
  ctx.putImageData(img,0,0);thumbs[kind]=c.toDataURL('image/png');disposeModel(m)
 }
 G.deleteTexture(b.color);G.deleteTexture(b.d);G.deleteFramebuffer(b.buf);eve=saved;viewCamera();
 return thumbs
}
function environment(){
 blue=!!sceneData.dusk;rainy=!!sceneData.rain;eve=+blue;rain=+rainy;
 $('weather').lastElementChild.textContent=rainy?'细雨':'晴';
 $('weather').setAttribute('aria-pressed',String(rainy));
 $('lamp').lastElementChild.textContent=blue?'暮蓝':'斜阳';
 document.querySelector('#loc b').textContent=sceneData.name
}
function display(level,paint=true){
 sceneData=level;if(paint)syncTerrain();syncLayout();if(paint)paintSurface();
 environment();resetSpawn()
}
function play(on){
 preview(null);editing=!on;movingKeys.clear();aim=null;pause=false;layer=3;
 document.body.classList.toggle('hide',!on);$('resume').hidden=!on;hideHint();
 if(on)lens=tgtLens=openingLens();
 resetSpawn();environment();
 if(on){
  blend=1;streetView=true;setCamera(1);
  lookX=player.x;lookZ=player.z*.87;
  $('camera').lastElementChild.textContent='街景';setLayer(3)
 }else viewCamera();
 dimensions();render()
}
const gameFrame=frame;
frame=function(ms){
 if(!editing)return gameFrame(ms);
 if(ms-mtime>=33){
  dt=Math.min(.05,(ms-mtime)/1000);mtime=ms;time+=dt;render()
 }
 requestAnimationFrame(frame)
};
addEventListener('keydown',e=>{
 if(!editing&&e.code==='Escape'){e.preventDefault();parent.postMessage('return-to-editor','*')}
});
addEventListener('scene-ready',()=>{
 play(false);
 const thumbs=thumbnails();
 window.studio={view,kit,terraceH,maxTier,heightAt,buildable,tileKey,suggestFlight,resolveFlights,
  target(x,y){return onTerrain(h=>unproject(x,y,h))||unproject(x,y)},
  sculpt(){syncTerrain();syncLayout();paintSurface()},
  stairAt(x,z){return slopes.get(tileKey(x,z))?.key},preview,thumbs,initialMap,display,projectPoint,unproject,pickAt,walkable,shape,edge,play,
  reposition(){viewCamera()},paint:paintSurface,environment,resetSpawn,
  get level(){return sceneData},get player(){return player},get error(){return G.getError()}
 };
 parent.postMessage('studio-ready','*')
})

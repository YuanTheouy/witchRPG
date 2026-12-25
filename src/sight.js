// Keep draw ranges inside the existing spatial batches. Only an intersected
// item needs an extra draw. Shadow and reflection passes keep the full mesh.
function sightObject(vertices,start,count){
 const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 const points=new Float32Array(count*3);
 let n=0;
 for(let i=start*12;i<(start+count)*12;i+=36){
  // The crown already encloses its fine leaf cards. Do not let a transparent
  // corner of a card hide a whole tree.
  const kind=vertices[i+8];
  if(kind===TWIG||kind===NEEDLE||kind===SPRIG||kind===BLADE)continue;
  for(let j=i;j<i+36;j+=12)for(let k=0;k<3;k++){
   const f=vertices[j+k];points[n++]=f;min[k]=Math.min(min[k],f);max[k]=Math.max(max[k],f)
  }
 }
 return {start,count,min,max,points:points.subarray(0,n),fade:0,hold:0}
}
// Segment from a body sample towards the actual perspective eye.
function intersectsSight(o,a,d){
 let low=0,high=1;
 for(let k=0;k<3;k++){
  if(Math.abs(d[k])<1e-7){if(a[k]<o.min[k]||a[k]>o.max[k])return false;continue}
  const p=(o.min[k]-a[k])/d[k],q=(o.max[k]-a[k])/d[k];
  low=Math.max(low,Math.min(p,q));high=Math.min(high,Math.max(p,q));
  if(low>high)return false
 }
 const [x,y,z]=a,[u,v,w]=d,t=o.points;
 for(let i=0;i<t.length;i+=9){
  const ax=t[i],ay=t[i+1],az=t[i+2];
  const bx=t[i+3]-ax,by=t[i+4]-ay,bz=t[i+5]-az;
  const cx=t[i+6]-ax,cy=t[i+7]-ay,cz=t[i+8]-az;
  const px=v*cz-w*cy,py=w*cx-u*cz,pz=u*cy-v*cx;
  const det=bx*px+by*py+bz*pz;
  if(Math.abs(det)<1e-8)continue;
  const tx=x-ax,ty=y-ay,tz=z-az;
  const s=(tx*px+ty*py+tz*pz)/det;
  if(s<0||s>1)continue;
  const qx=ty*bz-tz*by,qy=tz*bx-tx*bz,qz=tx*by-ty*bx;
  const r=(u*qx+v*qy+w*qz)/det;
  if(r<0||r+s>1)continue;
  const f=(cx*qx+cy*qy+cz*qz)/det;
  if(f>0&&f<1)return true
 }
 return false
}
const occlusion={opacity:.10,collect:false,late:[],rays:[]};
function prepareSight(){
 const state=occlusion;
 state.late.length=state.rays.length=0;
 const [x,z]=cameraCenter();
 const eyePoint=[x-reach*rise*rightZ,eye+reach*tilt,z+reach*rise*rightX];
 for(const p of [player,townies[0],townies[1]]){
  if(p.gone)continue;
  const h=heights[p.style],base=foot(p.x,p.z)+(p.jump||0);
  for(const [across,lift] of [[0,.69],[0,.41],[0,.91],[-.18,.65],[.18,.65],[0,.22]]){
   const a=[p.x+h*across*rightX,base+h*lift,p.z+h*across*rightZ];
   state.rays.push([a,eyePoint.map((q,i)=>q-a[i])])
  }
 }
 state.collect=true
}
function opaqueRange(m,start,count,items){
 const end=start+count;
 for(const o of items){
  if(o.start<start||o.start>=end)continue;
  const hit=occlusion.rays.some(ray=>intersectsSight(o,ray[0],ray[1]));
  o.hold=hit?.088:Math.max(0,o.hold-dt);
  const active=hit||o.hold>0;
  o.fade=clamp(o.fade+dt*(active?7.5:-4.6),0,1);
  if(!o.fade)continue;
  if(start<o.start)G.drawArrays(G.TRIANGLES,start,o.start-start);
  occlusion.late.push([m,o]);
  start=o.start+o.count
 }
 if(start<end)G.drawArrays(G.TRIANGLES,start,end-start)
}
function finishSight(){
 occlusion.collect=false;
 if(!occlusion.late.length)return;
 // Mix each nearest visible surface with the SAME background. Do not
 // accumulate opacity through a roof, its beams, windows and back wall.
 bind(scene,'behind',7,through);
 G.copyTexSubImage2D(G.TEXTURE_2D,0,0,0,0,0,can.width,can.height);
 const fade=loc(scene,'dissolve');
 for(const [m,o] of occlusion.late){
  G.uniform1f(fade,(1-occlusion.opacity)*curve(o.fade,0,1));
  G.bindVertexArray(m.vao);
  G.drawArrays(G.TRIANGLES,o.start,o.count)
 }
 G.uniform1f(fade,0)
}

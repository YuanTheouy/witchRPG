// Pointer and touch use the same projected head. Stroking turns the head
// relative to the shoulders, without advancing the route or moving the feet.
let pat=null,nextFriend=1,spinStart=-20;
function curve(x,a,b){const q=clamp((x-a)/(b-a),0,1);return q*q*(3-2*q)}
function shortest(x){return Math.atan2(Math.sin(x),Math.cos(x))}
function headScreen(f,r){
 const [cx,cz]=cameraCenter(),h=heights[f.style],dy=foot(f.x,f.z)+.708*h-eye;
 const dx=f.x-cx,dz=f.z-cz,along=dz*rightX-dx*rightZ,depth=reach-dy*tilt-along*rise;
 const k=r.height*reach/(lens*scale*depth);
 return {x:r.left+r.width/2+k*(dx*rightX+dz*rightZ),y:r.top+r.height/2-k*(dy*rise-along*tilt),
  radius:k*h*.304,depth}
}
function headAt(e){
 if(editing||layer===1)return;
 const r=can.getBoundingClientRect();
 let best=null,dist=Infinity;
 for(const f of [player,townies[0],townies[1]]){
  const {x,y,radius,depth}=headScreen(f,r);
  const size=Math.max(e.pointerType==='touch'?15:6,radius);
  if((x-e.clientX)**2+(y-e.clientY)**2<=size*size&&depth<dist){best=f;dist=depth}
 }
 return best
}
function endPat(){
 const id=pat?.pointer;
 pat=null;spinStart=-20;can.style.cursor='';
 if(id!=null&&can.hasPointerCapture(id))can.releasePointerCapture(id)
}
function strokeHead(e){
 if(!pat||pat.pointer!==e.pointerId)return;
 const q=headScreen(pat.friend,can.getBoundingClientRect());
 pat.x=clamp((e.clientX-q.x)/q.radius,-1,1);
 pat.y=clamp((e.clientY-q.y)/q.radius,-1,1);
 pat.rub=time;
 if(e.pointerType==='mouse'){
  const r=can.getBoundingClientRect();pat.cursor=[(e.clientX-r.left)/r.width,1-(e.clientY-r.top)/r.height]
 }
}
function startPat(friend,e){
 if(editing||layer===1||!friend)return;
 endPat();hideHint();aim=null;
 pat={friend,start:time,until:time+2.03,x:0,y:0,rub:-10,dx:0,dy:0};
 if(e){
  // Pointer capture lets a stroke extend past the narrow head on a phone.
  if(e.isTrusted&&e.buttons&&can.setPointerCapture){
   can.setPointerCapture(e.pointerId);pat.pointer=e.pointerId;strokeHead(e)
  }
  can.style.cursor=pat.cursor?'none':'pointer'
 }
 nextFriend=friend===townies[1]?0:1
}
function finishStroke(e){
 if(pat&&pat.pointer===e.pointerId){
  pat.cursor=null;pat.pointer=null;pat.until=Math.max(pat.until,time+.71);can.style.cursor=''
 }
}
function turnAround(){
 if(editing||layer===1)return;
 endPat();aim=null;hideHint();spinStart=time
}
function updatePat(){
 if(layer===1){if(pat||spinStart>0)endPat();return}
 if(!pat)return;
 if(pat.pointer!=null)pat.until=Math.max(time+.71,pat.start+2.03);
 if(time>=pat.until){endPat();return}
 const q=1-Math.exp(-dt*13);
 pat.dx=mix(pat.dx,pat.x,q);pat.dy=mix(pat.dy,pat.y,q)
}
function restYaw(p){
 if(p.facing!=null)return p.facing;
 if(p.moving)return p.direction??p.dir*Math.PI/2;
 if(p===townies[0])return -.33;
 if(p===townies[1])return .33;
 if(p===townies[2])return .7;
 return p.dir*Math.PI/2
}
const guests=[];
function cast(){return [player,...townies,...guests]}
function animateFigures(){
 const phase=curve(time-spinStart,0,2.66);
 for(const p of cast()){
  const rest=restYaw(p),active=pat?.friend===p;
  const facing=active?Math.atan2(-rightZ,rightX):rest;
  const prev=p.yaw??rest;
  const d=shortest(facing-prev);
  p.yaw=editing?rest:prev+d*(1-Math.exp(-dt*(active?14:12)));
  const goal=p.moving?1:0;
  p.walk=mix(p.walk??0,goal,1-Math.exp(-dt*17));
  const spin=p===player||p===townies[0]||p===townies[1]?phase:0;
  const drift=spin*(1-spin)*2.6;
  p.drag=mix(p.drag??0,clamp(-d*.62-drift,-.6,.6),1-Math.exp(-dt*9))
 }
}
function figurePose(f){
 const style=f.style,t=time+style*1.814;
 const stride=Math.sin(f.step*1.31)*(f.walk||0),lift=Math.abs(stride);
 const vel=f.drag||0,phase=curve(time-spinStart,0,2.66);
 const spin=f===player||f===townies[0]||f===townies[1]?phase:0;
 const yaw=(f.yaw??restYaw(f))+2*Math.PI*spin;
 let nod=-.192+.018*Math.cos(t*2.46),roll=.018*Math.sin(t*2.11),turn=.04*Math.sin(t*1.72);
 let blink=+((t+.27)%(3.75+.17*style)<.112),joy=0;
 if(pat?.friend===f){
  const u=time-pat.start;
  joy=curve(u,0,.19)*curve(pat.until-time,0,.38);
  const guide=pat.pointer!=null?1:1-curve(time-pat.rub,.12,.46);
  const rock=Math.sin(u*5.6)*(style===SNOW?.52:1);
  const rub=mix(rock*.52,pat.dx,guide);
  turn+=joy*rub*.99;
  roll+=joy*(-.246*rub+.052*Math.cos(u*6));
  nod+=joy*(.045+.08*Math.cos(u*6.8)+pat.dy*.22*guide);
  blink=Math.max(blink,joy)
 }
 const breath=Math.sin(t*2.41);
 return {
  anchor:[f.x,foot(f.x,f.z),f.z,heights[style]/1.83],
  turn:[yaw,turn-vel*.28,nod,roll],
  motion:[stride,lift,vel-.22*stride-.18*turn,Math.sin(t*2)+stride],
  mood:[blink,joy,breath*.009-.033*joy+.022*joy*Math.sin(t*6.8),-.054*stride+.008*breath]
 }
}
let figures,figureProgram,outlineProgram,heartProgram,figureBuffer;
function initFigures(){
 figureProgram=program(figureV,figureF);
 outlineProgram=program(postV,figureComposite);
 heartProgram=program(postV,heartsF);
 figures=heights.map((_,i)=>{
  const {points,faces}=makeFigure(i);
  const vao=G.createVertexArray();
  G.bindVertexArray(vao);
  G.bindBuffer(G.ARRAY_BUFFER,G.createBuffer());G.bufferData(G.ARRAY_BUFFER,points,G.STATIC_DRAW);
  for(let n=0;n<4;n++){G.enableVertexAttribArray(n);G.vertexAttribPointer(n,3,G.FLOAT,false,48,n*12)}
  G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,G.createBuffer());G.bufferData(G.ELEMENT_ARRAY_BUFFER,faces,G.STATIC_DRAW);
  G.bindVertexArray(null);
  return {vao,count:faces.length}
 })
}
function drawFigures(target,pass){
 if(layer<2)return;
 const shader=figureProgram;
 params(shader,target,pass);
 bind(shader,'shadeMap',3,pass===1?dummyDepth:depth.d);
 for(const f of cast()){
  if(f.gone)continue;
  const model=figures[f.style],state=figurePose(f);
  state.anchor[1]+=f.jump||0;
  state.anchor[3]*=1-(f.fade||0);
  state.mood[3]+=f.lean||0;
  state.turn[2]+=f.nod||0;
  state.mood[0]=Math.max(state.mood[0],f.flinch||0);
  for(const key of ['anchor','turn','motion','mood'])G.uniform4fv(loc(shader,key),state[key]);
  const member=f===player||f===townies[0]||f===townies[1];
  G.uniform1f(loc(shader,'member'),member?1:.5);
  G.bindVertexArray(model.vao);
  G.drawElements(G.TRIANGLES,model.count,G.UNSIGNED_SHORT,0)
 }
}
function paintFigures(){
 if(layer<2)return;
 // A second pixel of outline used to eat up the tiny earrings at street
 // scale. Only group pixels when the projected character has room for it.
 const step=Math.max(1,Math.round(can.height*heights[MOON]/(lens*scale*108)));
 const w=Math.ceil(can.width/step),h=Math.ceil(can.height/step);
 if(!figureBuffer||figureBuffer.w!==w||figureBuffer.h!==h)figureBuffer=fb(w,h,false,figureBuffer);
 G.bindFramebuffer(G.FRAMEBUFFER,figureBuffer.buf);G.clearColor(0,0,0,0);
 G.clear(G.COLOR_BUFFER_BIT|G.DEPTH_BUFFER_BIT);
 drawFigures(figureBuffer,0)
}
function overFigures(hidden){
 const shader=outlineProgram;
 G.useProgram(shader);G.bindVertexArray(null);
 bind(shader,'hues',0,figureBuffer.color);bind(shader,'distances',1,figureBuffer.d);
 G.uniform1i(loc(shader,'hidden'),+hidden);
 G.drawArrays(G.TRIANGLES,0,3);
 params(scene,targets,0)
}
function drawHearts(){
 if(!pat||layer<2)return;
 const f=pat.friend,h=heights[f.style];
 params(heartProgram,targets,0);
 G.uniform4f(loc(heartProgram,'crown'),f.x,foot(f.x,f.z)+h*.935,f.z,h);
 G.uniform2f(loc(heartProgram,'pointer'),...(pat.cursor||[-1,-1]));
 G.uniform1f(loc(heartProgram,'elapsed'),time-pat.start);
 G.uniform1f(loc(heartProgram,'settle'),curve(pat.until-time,0,.43));
 G.enable(G.BLEND);G.depthMask(false);G.blendFunc(G.SRC_ALPHA,G.ONE_MINUS_SRC_ALPHA);
 G.bindVertexArray(null);G.drawArrays(G.TRIANGLES,0,3);
 G.disable(G.BLEND);G.depthMask(true)
}

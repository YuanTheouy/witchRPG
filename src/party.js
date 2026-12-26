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
 if(realm&&taproom.locked&&(p===townies[0]||p===townies[1]))return p.dir*Math.PI/2;
 if(p===townies[0])return realm?.chapel?Math.PI+.33:-.33;
 if(p===townies[1])return realm?.chapel?Math.PI-.33:.33;
 if(p===townies[2])return .7;
 return p.dir*Math.PI/2
}
const guests=[];
function cast(){
 if(realm&&!realm.indoor&&taproom.backdrop)return [...townies.slice(2),...guests];
 return realm?.indoor?[player,townies[0],townies[1],...realm.patrons]:[player,...townies,...guests]}
function animateFigures(){
 const phase=curve(time-spinStart,0,2.66);
 for(const p of cast()){
  const rest=restYaw(p),active=pat?.friend===p;
  const facing=active?Math.atan2(-rightZ,rightX):rest;
  const prev=p.yaw??rest;
  const d=shortest(facing-prev);
  p.yaw=editing?rest:prev+d*(1-Math.exp(-dt*(active?14:12)));
  const goal=p.moving?1:0;
  const atRest=!(pat||p.facing!=null||time-spinStart<2.66);
  p.ease=mix(p.ease??0,+atRest,1-Math.exp(-dt*11));
  const walking=p.walk??0;
  p.walk=mix(walking,goal,1-Math.exp(-dt*(goal?12:16)));
  // Recoil is a single damped landing when the last foot plants.
  if(!goal&&p.wasMoving)p.brake=time;
  p.wasMoving=!!goal;
  p.gaze=mix(p.gaze??0,clamp(d,-.53,.53),1-Math.exp(-dt*25));
  const spin=p===player||p===townies[0]||p===townies[1]?phase:0;
  const drift=spin*(1-spin)*2.6;
  p.drag=mix(p.drag??0,clamp(-d*.62-drift,-.6,.6),1-Math.exp(-dt*9))
 }
}
function figurePose(f){
 const style=f.style,t=time+style*1.814;
 const tempo=wardrobe[style]?.tempo??expression[style]??1;
 const gait=f.walk||0,beat=f.step*.904;
 const stride=Math.sin(beat)*gait,plant=Math.cos(beat)*gait;
 const lift=Math.abs(plant);
 const stop=Math.max(0,time-(f.brake??-20)),settle=Math.sin(stop*19)*Math.exp(-stop*8);
 const idle=(1-gait)*(f.ease??0);
 // Distinct pauses: Bloom waves, Snow warms both hands and Moon
 // adjusts a stray lock. Ease out when a gesture, walk or fight begins.
 const quiet=idle*curve(time-(f.brake??-5),.25,.73);
 const gesture=quiet*curve(Math.sin(.92*tempo*t-.68),.57,.97);
 const glance=Math.sin(t*1.57*tempo)*curve(Math.cos(t*1.19*tempo),.18,.77)*idle;
 const vel=f.drag||0,phase=curve(time-spinStart,0,2.66);
 const spin=f===player||f===townies[0]||f===townies[1]?phase:0;
 const yaw=(f.yaw??restYaw(f))+2*Math.PI*spin;
 let nod=-.192+.018*Math.cos(t*2.46),roll=.018*Math.sin(t*2.11),turn=.04*Math.sin(t*1.72);
 turn+=(f.gaze||0)*.73+.278*glance;
 nod+=gesture*(style===SNOW?.215:-.061);
 roll+=gesture*(style===BLOOM?-.117:.087);
 roll+=-.104*stride+.069*glance+.043*settle;
 nod+=.057*lift+.073*settle+.056*glance;
 const when=(t+.27)%(3.75+.17*style);
 let blink=1-curve(Math.abs(when-.092),.018,.092),joy=0;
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
 const breath=Math.sin(t*2.41*tempo);
 return {
  anchor:[f.x,foot(f.x,f.z),f.z,heights[style]/1.83],
  turn:[yaw,turn-vel*.28,nod,roll],
  motion:[stride,lift,vel-.255*stride-.21*turn+.157*settle,Math.sin(t*2)+stride*1.3],
  gait:[gait,plant*tempo,settle,wardrobe[style]?.face??1],
  hands:[style===MOON?gesture:0,style===SNOW?gesture:0,style===BLOOM?gesture:0,Math.sin(t*10.5)],
  mood:[blink,joy,breath*.017-.051*joy+.029*joy*Math.sin(t*6.8),.044*stride+.016*breath]
 }
}
let figures,figureProgram,outlineProgram,heartProgram,figureBuffer;
function initFigures(){
 figureProgram=program(figureV,figureF);
 outlineProgram=program(postV,figureComposite);
 heartProgram=program(postV,heartsF);
 if(sceneData?.roster)wardrobe.splice(0,6,...readRoster(sceneData.roster));
 figures=heights.map((_,i)=>dressFigure(i,wardrobe[i]))
}
function readRoster(value){
 if(!Array.isArray(value)||value.length!==6)throw Error('需要完整的六人阵容');
 return value.map(readCostume)
}
function dressFigure(i,item,model){
 heights[i]=item?.height??originalHeights[i];
 return uploadFigure(i,item,model)
}
// A resident with ceremonial dress owns a separate mesh. It must not
// replace the same slot's field gear, movement scale or workshop preset.
function uploadFigure(i,item,model){
 const m=model||{vao:G.createVertexArray(),vertex:G.createBuffer(),index:G.createBuffer()};
 const {points,faces}=makeFigure(i,item);
 G.bindVertexArray(m.vao);
 G.bindBuffer(G.ARRAY_BUFFER,m.vertex);G.bufferData(G.ARRAY_BUFFER,points,G.STATIC_DRAW);
 for(let n=0;n<4;n++){G.enableVertexAttribArray(n);G.vertexAttribPointer(n,3,G.FLOAT,false,48,n*12)}
 G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,m.index);G.bufferData(G.ELEMENT_ARRAY_BUFFER,faces,G.STATIC_DRAW);
 G.bindVertexArray(null);
 m.count=faces.length;
 return m
}
function changeLook(i,item){
 const prev=wardrobe[i];
 if(!prev&&!item)return;
 wardrobe[i]=item;
 heights[i]=item?.height??originalHeights[i];
 if(prev&&item&&['outfit','cut','pin'].every(k=>prev[k]===item[k])&&prev.palette.join()===item.palette.join())return;
 dressFigure(i,item,figures[i])
}
function drawFigures(target,pass){
 if(layer<2)return;
 const shader=figureProgram;
 params(shader,target,pass);
 bind(shader,'shadeMap',3,pass===1?dummyDepth:depth.d);
 for(const f of cast()){
  if(f.gone)continue;
  const member=f===player||f===townies[0]||f===townies[1];
  const model=f.roomMesh||figures[f.style];
  const state=figurePose(f);
  state.anchor[1]+=(f.jump||0)+(f.lift||0);
  state.anchor[3]*=1-(f.fade||0);
  state.mood[3]+=f.lean||0;
  if(f.grip)state.hands[1]=f.grip;
  state.turn[2]+=f.nod||0;
  state.mood[0]=Math.max(state.mood[0],f.flinch||0);
  for(const key of ['anchor','turn','motion','mood','gait','hands'])G.uniform4fv(loc(shader,key),state[key]);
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
 // Keep the attachment at canvas size. Reallocating its depth texture
 // on each zoom step can stall until the GPU has finished the prior pass.
 if(!figureBuffer||figureBuffer.w!==can.width||figureBuffer.h!==can.height){
  figureBuffer=fb(can.width,can.height,false,figureBuffer)
 }
 figureBuffer.grid={buf:figureBuffer.buf,w,h};
 G.bindFramebuffer(G.FRAMEBUFFER,figureBuffer.buf);G.clearColor(0,0,0,0);
 G.clear(G.COLOR_BUFFER_BIT|G.DEPTH_BUFFER_BIT);
 drawFigures(figureBuffer.grid,0)
}
function overFigures(hidden){
 const shader=outlineProgram;
 G.useProgram(shader);G.bindVertexArray(null);
 G.uniform2i(loc(shader,'gridSize'),figureBuffer.grid.w,figureBuffer.grid.h);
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

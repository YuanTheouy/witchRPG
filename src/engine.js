const G=gl;
let realm=null,portraitStage=false;
// Camera basis shared by the shaders, the upright cutouts and ground picking.
const wideLens=15.34;
const overview={yaw:-.495,pitch:.60,reach:66,lead:3.06,eye:.28,scale:1};
const street={yaw:0,pitch:.388,reach:19.25,lead:3.18,eye:.39,scale:.828};
let streetView=true, blend=1, cameraLift=0;
// Keep the next landing in view without changing the old street cameras.
// Limit the headroom when zooming in so the party stays on screen.
const openingLens=()=>highest>1?17.6:wideLens;
function liftTarget(){
 if(highest<2)return 0;
 const {x,z}=player,h=heightAt(x,z);
 let horizon=h;
 for(let i=Math.floor(x*2)-17;i<=Math.floor(x*2)+17;i++)
 for(let j=Math.floor(z*2)-20;j<=Math.floor(z*2);j++){
  if(i< -44||i>=44||j< -22)continue;
  const y=tops[48+i+(24+j)*96]*terraceH;
  if(!y||y<=horizon)continue;
  const weight=clamp((8.5-Math.abs(i*.5+.25-x))*.4,0,1)*clamp((10+(.5*j+.25-z))*.4,0,1);
  horizon=Math.max(horizon,mix(h,y,weight))
 }
 return h+Math.min(lens*(.193-.013*blend),(horizon-h)*(1-.10*blend))
}
let rightX,rightZ,tilt,rise,reach,lead,eye,scale;
function setCamera(f){
 const map=realm?.zoom||0;
 const port=realm?.harbour||0;
 const yaw=(mix(overview.yaw,street.yaw,f)+(realm?.heading||0)-mix(.334,.633,f)*port)*(1-map);
 const pass=realm?.passView||0,falls=realm?.fallsView||0,farm=realm?.farm||0;
 const frame=(realm?.framing||0)*curve(lens,6.6,14.66);
 const pitch=mix(mix(overview.pitch,street.pitch,f)+.415*pass+.077*falls+.34*farm,1.249,map);
 rightX=Math.cos(yaw);rightZ=-Math.sin(yaw);
 tilt=Math.sin(pitch);rise=Math.cos(pitch);
 // Interpolate perspective strength rather than camera distance.
 reach=1/mix(1/overview.reach,1/street.reach,f);
 lead=mix(overview.lead,street.lead,f);
 // The high roof lines need more headroom in the wide shot. Ease
 // this framing out at close zoom so the door stays on screen.
 const chapelFront=realm?.chapel||(!realm?.indoor&&lookZ>0&&(realm?.framing||0)>0);
 const highFront=chapelFront?curve(realm?.framing||0,0,.624):curve(falls,1.,1.83);
 lead+=frame*(chapelFront?6.351:1.51*highFront);
 const cottageView=realm?.cottage?1:realm?.cottageView||0;
 const porchView=cottageView*curve(lens,6.6,14.66);
 const wardView=(realm?.streetViewWeight||0)*curve(lens,6.6,14.66);
 const bayView=port*curve(lens,7.2,14.6);
 lead+=bayView*.66+porchView*1.951+wardView*1.11;
 const skyline=1-highFront*(1-curve(lens,6.6,14.66));
 eye=mix(overview.eye,street.eye,f)+cameraLift+falls*1.73*skyline+porchView*1.393+wardView*1.067+bayView*(.81+1.25*f);
 lead*=1-.51*pass-.53*Math.min(farm,1);
 reach*=1+frame*.61+porchView*.136+bayView*.23*f;
 scale=mix(overview.scale,street.scale,f)*(1+frame*.876+porchView*.146+wardView*.081+bayView*.214*f);
 if(map){
  reach=1/mix(1/reach,1/111,map);
  eye=mix(eye,.58,map);lead*=1-map;
  scale=mix(scale,Math.max(98,138*can.height/can.width)/lens,map)
 }
 if(realm?.mine){
  const angle=mix(mix(.838,.543,f),1.397,map),turn=-.207*(1-f)*(1-map);
  rightX=Math.cos(turn);rightZ=-Math.sin(turn);
  tilt=Math.sin(angle);rise=Math.cos(angle);
  lead=mix(1.67,2.14,f)*(1-map);eye=.54;
  scale=mix(mix(.913,.681,f),Math.max(49,52*can.height/can.width)/lens,map);
  reach=1/mix(1/mix(48,24.7,f),1/93,map)
 }else if(realm?.indoor){
  // Project the outside sill first, using this frame's actual zoom and yaw.
  // The cutaway has its own lens for each view, with the same azimuth.
  taproom.captureAnchor();
  const roomPitch=realm.cottage?mix(.743,.556,f):realm.chapel?mix(.732,.534,f):realm.manor?mix(.731,.569,f):mix(.615,.475,f);
  tilt=Math.sin(roomPitch);rise=Math.cos(roomPitch);
  reach=1/mix(1/53,1/26,f);
  lead=0;eye=.48;scale=realm.cottage?mix(1.018,.993,f):realm.chapel?mix(1.041,.947,f)*(1+.203*frame):realm.manor?mix(1.017,.851,f)*(1+.133*frame):mix(.975,.804,f)
 }
}
function cameraCenter(){
 if(realm?.mine){
  const ahead=lead*clamp(lens/10.5,.32,1);
  return [mix(lookX+rightZ*ahead,0,realm.zoom),mix(lookZ-rightX*ahead,-2.6,realm.zoom)]
 }
 return realm?.indoor?taproom.roomCenter():streetCenter(lookX,lookZ)
}
function streetCenter(x,z){
 // Keep the small party in frame when zooming in. Projection, picking and
 // actual depth use this same target, without rescaling the characters.
 const ahead=editing?lead:lead*clamp(lens/10.5,.32,1);
 const map=realm?.zoom||0;
 return [mix(x+rightZ*ahead,-.45,map),mix(z-rightX*ahead,-1.89,map)];
}
function shader(type,source){
 const s=G.createShader(type);G.shaderSource(s,source);G.compileShader(s);if(!G.getShaderParameter(s,G.COMPILE_STATUS))throw Error(G.getShaderInfoLog(s));return s
}
function program(v,f){
 const p=G.createProgram();G.attachShader(p,shader(G.VERTEX_SHADER,v));G.attachShader(p,shader(G.FRAGMENT_SHADER,f));G.linkProgram(p);if(!G.getProgramParameter(p,G.LINK_STATUS))throw Error(G.getProgramInfoLog(p));return p
}
function mesh(dynamic){
 const vao=dynamic?.vao||G.createVertexArray(),b=dynamic?.b||G.createBuffer();
 G.bindVertexArray(vao);G.bindBuffer(G.ARRAY_BUFFER,b);G.bufferData(G.ARRAY_BUFFER,new Float32Array(geo),dynamic?G.DYNAMIC_DRAW:G.STATIC_DRAW);
 for(let i=0;i<4;i++){G.enableVertexAttribArray(i);G.vertexAttribPointer(i,3,G.FLOAT,false,48,i*12)}
 const items=geo.ranges?.map(([start,length])=>sightObject(geo,start,length));
 let count=geo.length/12;geo=[];return {vao,b,count,items}
}
function draw(m,start=0,count=m.count-start){
 G.bindVertexArray(m.vao);
 if(!m.parts){
  if(occlusion.collect&&m.items)opaqueRange(m,start,count,m.items);
  else G.drawArrays(G.TRIANGLES,start,count);
  return
 }
 const [cx,cz]=cameraCenter(),w=lens*scale*.5*can.width/can.height;
 for(const cell of m.parts){
  const dx=cell.x-cx,dz=cell.z-cz,d=dx*rightZ-dz*rightX,r=cell.r;
  if(realm.zoom<.85){
   if(d< -20-r-25*realm.zoom||d>57+r)continue;
   if(Math.abs(dx*rightX+dz*rightZ)>w*(1+Math.max(0,d+r)/reach)+r+14)continue
  }
  if(occlusion.collect&&cell.items?.length)opaqueRange(m,cell.start,cell.count,cell.items);
  else G.drawArrays(G.TRIANGLES,cell.start,cell.count)
 }
}
function tex(src,w,h,dep=false,filter=false){
 const a=G.createTexture();G.bindTexture(G.TEXTURE_2D,a);G.texParameteri(G.TEXTURE_2D,G.TEXTURE_MIN_FILTER,filter?G.LINEAR:G.NEAREST);G.texParameteri(G.TEXTURE_2D,G.TEXTURE_MAG_FILTER,filter?G.LINEAR:G.NEAREST);
 G.texParameteri(G.TEXTURE_2D,G.TEXTURE_WRAP_S,G.CLAMP_TO_EDGE);G.texParameteri(G.TEXTURE_2D,G.TEXTURE_WRAP_T,G.CLAMP_TO_EDGE);
 if(src)G.texImage2D(G.TEXTURE_2D,0,G.RGBA,G.RGBA,G.UNSIGNED_BYTE,src);
 else if(dep)G.texImage2D(G.TEXTURE_2D,0,G.DEPTH_COMPONENT24,w,h,0,G.DEPTH_COMPONENT,G.UNSIGNED_INT,null);
 else G.texImage2D(G.TEXTURE_2D,0,G.RGBA8,w,h,0,G.RGBA,G.UNSIGNED_BYTE,null);
 return a
}
function fb(w,h,depthOnly=false,old){
 if(old){G.deleteTexture(old.color);G.deleteTexture(old.d);G.deleteFramebuffer(old.buf)}
 let buf=G.createFramebuffer();G.bindFramebuffer(G.FRAMEBUFFER,buf);
 const d=tex(null,w,h,true,depthOnly);let color=null;
 G.framebufferTexture2D(G.FRAMEBUFFER,G.DEPTH_ATTACHMENT,G.TEXTURE_2D,d,0);
 if(depthOnly){
 G.texParameteri(G.TEXTURE_2D,G.TEXTURE_COMPARE_MODE,G.COMPARE_REF_TO_TEXTURE);G.texParameteri(G.TEXTURE_2D,G.TEXTURE_COMPARE_FUNC,G.LEQUAL);G.drawBuffers([G.NONE]);G.readBuffer(G.NONE)
 }else{
  color=tex(null,w,h,false,true);G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,color,0)
 }
 if(G.checkFramebufferStatus(G.FRAMEBUFFER)!==G.FRAMEBUFFER_COMPLETE)throw Error('render target');
 return {buf,d,color,w,h}
}
const player={x:0,z:0,dir:0,step:0,style:MOON,moving:false};
const townies=[
 {x:partySpacing,z:.10,style:SNOW,dir:3,step:0},
 {x:-partySpacing,z:-.10,style:BLOOM,dir:1,step:0},
 {x:6.94,z:-2.62,style:2,dir:1,step:0},
 {x:14.9,z:-2.92,style:4,dir:0,step:0},
 {x:-14.8,z:-4.6,style:3,dir:0,step:0},
];
let lookX=0,lookZ=0,lens=wideLens,tgtLens=wideLens,layer=3,eve=0,blue=false,time=0,dt=0,mtime=0,aim=null,pause=false;
const movingKeys=new Set;
function foot(x,z){
 if(realm?.indoor)return .042;
 if(realm){const step=taproom.stepHeightAt(x,z);if(step)return step+.02}
 if(realm&&x>40){
  const [u,v]=portSite.tower;
  if(Math.abs(x-u)<.73&&z-v>1.5&&z-v<2.13){
   for(const [distance,width,top] of portSite.steps)
    if(Math.abs(z-v-distance)<=.151&&Math.abs(x-u)<width/2)return top+.02
  }
 }
 if(realm&&realm.plan.onDeck(x,z)&&(x>40||Math.abs(z)>1.04))return x>40?portSite.deckY+.02:.065;
 return Math.abs(x)<=4.52&&Math.abs(z)<=1.28?deck(x)+.03:.02+heightAt(x,z)}
function valid(x,z){
 if(realm)return realm.nav.open(x,z,realm.high,player.z);
 if(sceneData)return walkable(x,z);
 if(x< -18.65||x>18.65||z>3.13||z< -4.28)return false;
 if(Math.abs(z)>.926&&Math.abs(x)<Math.max(4.73,bank(z)+.58))return false;
 if(z< -1.95&&!(Math.abs(x-8.14)<1.65||Math.abs(x-16)<1.62||Math.abs(x+14)<1.05))return false;
 if(z>1.59&&(Math.abs(x)<7.52||Math.abs(x)>14.42))return false;
 return true
}
function goTo(x,z){
 mineGate.cancel();
 taproom.cancel();
 approach=null;
 endPat();
 if(realm){aim=realm.go(x,z);return}
 if(sceneData){aim=route(x,z);return}
 x=clamp(x,-18.5,18.5);z=clamp(z,-4.18,2.8);
 if(!valid(x,z))z=0;
 const a=player.x,b=player.z;let ok=true;
 for(let i=1;i<50;i++)if(!valid(mix(a,x,i/50),mix(b,z,i/50))){ok=false;break}
 aim=ok?[[x,z]]:[[a,0],[x,0],[x,z]]
}
function advance(){
 if(mineGate.locked){mineGate.advance();return}
 if(taproom.locked){taproom.advanceCross();return}
 if(fight){advanceDuel();advanceWeather(dt);eve=mix(eve,blue?1:0,1-Math.exp(-dt*3.3));animateFigures();return}
 if(realm)realm.tick();
 const key=(a,b)=>Number(movingKeys.has(a)||movingKeys.has(b));
 let dx=key('ArrowRight','KeyD')-key('ArrowLeft','KeyA'),dz=key('ArrowDown','KeyS')-key('ArrowUp','KeyW');
 if(realm&&realm.heading>1.571&&!realm.active){dx=-dx;dz=-dz}
 const p=player,spd=(movingKeys.has('ShiftLeft')?6.6:realm?.speed??3.8)*dt;p.moving=false;
 if(dx||dz){mineGate.cancel();taproom.cancel();aim=null;approach=null;if(pat||time-spinStart<2.66)endPat()}
 else if(aim){dx=aim[0][0]-p.x;dz=aim[0][1]-p.z}
 let d=Math.hypot(dx,dz);
 if(d>.001){
 let m=Math.min(d,spd)/d,xx=p.x+dx*m,zz=p.z+dz*m;
 const step=(x,z)=>realm?realm.clear(p.x,p.z,x,z):sceneData?clearLine(p.x,p.z,x,z):valid(x,z);
 if(step(xx,zz)){p.x=xx;p.z=zz;p.moving=true}
 else if(step(xx,p.z)&&Math.abs(dx)>.001){p.x=xx;p.moving=true}
 else if(step(p.x,zz)&&Math.abs(dz)>.001){p.z=zz;p.moving=true}
 else aim=null;
 if(p.moving){
 p.direction=Math.atan2(dx,dz);p.dir=Math.abs(dx)>Math.abs(dz)?dx>0?1:3:dz>0?0:2;p.step+=Math.min(d,spd)/.265;
 }
 }
 if(aim&&d<=spd+(realm?1e-7:.002)){aim.shift();if(!aim.length)aim=null}
 updatePat();
 for(let i=0;i<2;i++){
  let f=townies[i],side=i===0?1:-1;
  if(pat?.friend===f){f.moving=false;continue}
  let tx=clamp(p.x+partySpacing*side,-19,19),tz=Math.abs(tx)<6?.1*side:clamp(p.z*.62+.21*side,-1.22,1.44);
  if(realm)[tx,tz]=realm.follow(f,i,p.x+side*(realm.mine?partySpacing:taproom.spacing(p.x,p.z)),p.z+side*.142);
  else if(blocks.size)[tx,tz]=followTarget(f,i,tx,tz);
  let a=tx-f.x,b=tz-f.z,r=Math.hypot(a,b);
  f.moving=r>(blocks.size ? .001 : .024);
  if(f.moving){
   let d=Math.min(r,(2.45+r*4.8)*dt);
   let nx=f.x+d*a/r,nz=f.z+d*b/r;
   if(realm&&!realm.clear(f.x,f.z,nx,nz)){
    if(realm.clear(f.x,f.z,nx,f.z))nz=f.z;
    else if(realm.clear(f.x,f.z,f.x,nz))nx=f.x;
    else {f.moving=false;continue}
   }
   f.x=nx;f.z=nz;f.direction=Math.atan2(a,b);f.dir=Math.abs(a)>.75*Math.abs(b)?a>0?1:3:b>0?0:2;f.step+=d/.259
  }else if(!p.moving&&Math.abs(f.x-p.x)<partySpacing+.08)f.dir=i===0?3:1;
 }
 const q=1-Math.exp(-dt*5.7);
 const change=clamp((streetView?1:0)-blend,-dt*1.55,dt*1.55);
 if(change||highest>1){
  cameraLift=mix(cameraLift,liftTarget(),q);
  blend+=change;
  setCamera(blend*blend*(3-2*blend));
 }
 lookX=mix(lookX,realm?p.x:p.x*mix(.96,1,blend),q);
 lookZ=mix(lookZ,realm?p.z:p.z*mix(.62,.87,blend),q);
 advanceWeather(dt);
 lens=mix(lens,tgtLens,q);eve=mix(eve,blue?1:0,1-Math.exp(-dt*3.3));
 if(realm)setCamera(blend*blend*(3-2*blend));
 animateFigures();
 let text=realm?realm.name(p.x,p.z):p.x< -11?'松林驿道':p.x< -4.6?'西堤':p.x<4.6?'西桥':p.x<12?'旅店前街':'北门巷';
 if($('locName').textContent!==text)$('locName').textContent=text;
 if(approach&&aim!==approach){
  if(enabledDuel()&&!aim&&!pat&&spinStart<time-2.66&&Math.abs(player.x-guards.a.x)<3.9)enterDuel();
  approach=null
 }
 if(!realm?.mine)taproom.update();
 mineGate.update()
}
let shadows,sparks;
function animate(){
 for(const p of cast()){
  if(p.gone)continue;
  const h=heights[p.style];
  shadow(p.x,foot(p.x,p.z)+.018,p.z,h*.245,h*.149,.78*(1-(p.fade||0)));
 }
 if(aim){let [x,z]=aim.at(-1);shadow(x,foot(x,z)+.035,z,.24+.035*Math.sin(time*6),.23,1,12)}
 shadows=mesh(shadows);
 if(realm?.indoor){sparks=realm.fire(sparks);return}
 for(let [x,y,z] of lanterns){
  const light=Math.max(eve,rain*.56,flurry*.84);
  const d=.50+1.24*light+.035*Math.sin(7*time+x);
  card(x,y-d/2,z+.04,d,d,10,mul([1.4,.62,.135],.10+light),[-1,-1,1,1]);
 }
 // Motes drift in world space, so a camera move never drags the dust.
 const daylight=(1-eve)*(1-rain)*(1-flurry)*(1-(realm?.zoom||0));
 if(realm&&daylight>.02&&layer===3&&!fight){
  for(let i=0;i<126;i++){
   const z=10.3*Math.sin(i*71.07)-3.2+.23*Math.sin(i+time*.143);
   const x=20.9*Math.sin(i*42.266)+.5*Math.cos(i+time*.238);
   const y=1.954+1.59*Math.sin(time*.257+i*82.419);
   const d=(x+.74*y-.195*z)/10.5;
   const light=daylight*(1-curve(Math.abs(d-Math.round(d)),.05,.235))*(.55+.395*Math.sin(i+time*1.136));
   if(light<.35)continue;
   const w=(.026+.027*light)*clamp(lens/10,.5,1.15);
   card(x,y,z,w,w,13,mul([1.37,1.15,.723],light),[-1,-1,1,1]);
   card(x,y-w,z,w*3,w*3,10,mul([.68,.463,.21],light),[-1,-1,1,1])
  }
 }
 for(let i=0;i<340;i++){
  const x=24*Math.sin(i*55.73)+Math.sin(time*.32+i)*.55,z=-3+11*Math.sin(31.45*i),y=1.21+1.6*Math.cos(time*.34+i*152.4);
  const f=Math.max(0,Math.sin(time*1.7+223*i))*eve*(1-rain)*(1-flurry);
  if(f>.13)card(x,y,z,.047+.061*f,.049+.069*f,13,mul([2.07,1.49,.69],f),[-1,-1,1,1]);
 }
 sparks=mesh(sparks);
}
let airProgram,airBuffer,townPaint;
let scene,post,world,targets,depth,reflection,through,streetBuffer,texPlants,texLeaves,texGrass,texWheat,texSod,texMat,dummyDepth;
function dimensions(){
 const ratio=innerWidth/innerHeight;
 let w=innerWidth,h=innerHeight;
 if(!editing&&ratio<1.27)h=w/1.27;
 if(!editing&&ratio>2.14)w=2.14*h;
 const m=document.querySelector('main');m.style.width=w+'px';m.style.height=h+'px';
 const dpr=Math.min(devicePixelRatio||1,1800/w,1100/h,2);
 can.width=Math.round(dpr*w);can.height=Math.round(dpr*h);
 if(through)G.deleteTexture(through);
 through=tex(null,can.width,can.height);
 if(realm){
  streetBuffer??=G.createFramebuffer();
  G.bindFramebuffer(G.FRAMEBUFFER,streetBuffer);
  G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,through,0)
 }
 if(!portraitStage)airBuffer=fb(Math.ceil(can.width/4),Math.ceil(can.height/4),false,airBuffer);
 targets=fb(can.width,can.height,false,targets);reflection=fb(Math.floor(can.width*.62),Math.floor(can.height*.62),false,reflection)
}
const uniformCache=new Map;
function loc(p,name){
 if(!uniformCache.has(p))uniformCache.set(p,{});
 let m=uniformCache.get(p);return m[name]||(m[name]=G.getUniformLocation(p,name))
}
function bind(p,name,num,texture){G.activeTexture(G.TEXTURE0+num);G.bindTexture(G.TEXTURE_2D,texture);G.uniform1i(loc(p,name),num)}
function params(p,b,pass){
 G.useProgram(p);G.bindFramebuffer(G.FRAMEBUFFER,b?.buf??null);
 let w=b?.w??can.width,h=b?.h??can.height;
 G.viewport(0,0,w,h);G.uniform2f(loc(p,'res'),w,h);
 const [cx,cz]=cameraCenter();
 G.uniform3f(loc(p,'cam'),cx,eye,cz);
 G.uniform2f(loc(p,'right'),rightX,rightZ);
 G.uniform2f(loc(p,'angle'),tilt,rise);
 G.uniform1i(loc(p,'pass'),pass);
 const indoor=!!realm?.indoor;
 G.uniform1i(loc(p,'indoor'),+indoor);
 G.uniform1i(loc(p,'mining'),+!!realm?.mine);
 G.uniform1i(loc(p,'manor'),+!!realm?.manor);
 G.uniform1i(loc(p,'cottage'),+!!realm?.cottage);
 G.uniform1f(loc(p,'ripeness'),realm?.cottage?realm.growth():0);
 G.uniform1i(loc(p,'chapel'),+!!realm?.chapel);
 G.uniform1f(loc(p,'votive'),realm?.chapel?realm.votive():0);
 G.uniform1f(loc(p,'doorNormal'),taproom.normal);
 if(p===post)G.uniform1f(loc(p,'doorShade'),mineGate.fade);
 if(realm?.mine&&p===scene&&pass===0)G.uniform4fv(loc(p,'pitLamps[0]'),realm.lightData);
 G.uniform1f(loc(p,'swing'),taproom.open);
 G.uniform3f(loc(p,'region'),+(!!realm&&!indoor),realm?.zoom||0,realm?.cover||0);
 // The room's actors are in a different coordinate system. Focus the
 // street exposure on the exterior doorway, never on the room origin.
 const fx=taproom.backdrop?taproom.door[0]:player.x;
 const fz=taproom.backdrop?taproom.door[1]:player.z;
 for(let [k,v] of Object.entries({t:time,eve,layer,lens:lens*scale,rain:indoor?0:rain,flurry:indoor?0:flurry,snowpack:indoor?0:snowpack,reach,foc:reach-((fz-cz)*rightX-(fx-cx)*rightZ)*rise}))G.uniform1f(loc(p,k),v);
 if(p===scene){
  bind(p,'townPaint',10,townPaint);bind(p,'grainAtlas',11,texWheat);
  layoutParams(p);
  if(realm&&!indoor||sceneData){
   G.uniform2f(loc(p,'footfall[0]'),player.x,player.z);
   G.uniform2f(loc(p,'footfall[1]'),townies[0].x,townies[0].z);
   G.uniform2f(loc(p,'footfall[2]'),townies[1].x,townies[1].z)
  }
  G.uniform2fv(loc(p,'sill'),taproom.door);
  G.uniform2fv(loc(p,'innSill'),taproom.innSill);
  if(realm&&!indoor)bind(p,'surface',6,world.surface);
  bind(p,'leaves',8,texLeaves);bind(p,'sod',9,texSod);
  bind(p,'behind',7,through);bind(p,'plants',1,texPlants);bind(p,'mat',2,texMat);
  bind(p,'shad',4,pass===1?dummyDepth:depth.d);bind(p,'reflected',5,pass===0?reflection.color:texMat);
 }
}

function props(mainPass=false){
 if(realm?.indoor){
  if(mainPass&&(realm.visits&&!taproom.locked||realm.mine&&realm.zoom<.6))prepareSight();
  draw(realm.room);
  if(realm.mine)draw(realm.machinery);
  if(mainPass){
   overFigures(false);
   if(occlusion.collect)finishSight();
   G.depthMask(false);G.enable(G.BLEND);G.blendFunc(G.SRC_ALPHA,G.ONE_MINUS_SRC_ALPHA);
   draw(realm.ao);draw(shadows);
   G.disable(G.BLEND);G.depthMask(true)
  }
  return
 }
 const mask=mainPass&&!editing&&!taproom.locked&&!taproom.backdrop&&layer>1.5&&!(realm?.zoom>.6);
 draw(world.ground);
 if(realm){draw(world.fringe);draw(world.boardwalk)}
 draw(world.bridge,0,mask?world.bridge.deckCount:world.bridge.count);
 for(const m of blocks.values())draw(m);
 // Only the hidden part of the party gets a faint silhouette behind a high
 // retaining wall. No ghost in the shadow map, reflection or edit view.
 if(mainPass&&!editing&&layer>1.5&&highest>1){
  G.depthFunc(G.GREATER);G.depthMask(false);G.enable(G.BLEND);
  G.blendColor(0,0,0,.54);G.blendFunc(G.CONSTANT_ALPHA,G.ONE_MINUS_CONSTANT_ALPHA);
  overFigures(true);
  G.disable(G.BLEND);G.depthMask(true);G.depthFunc(G.LESS)
 }
 if(mainPass){
  draw(world.water);
  if(layer<2)return;
  // One procedural draw in the colour pass. Grass shares the ground's
  // shadows and never copies its 144 × 144 planting window to the CPU.
  if((realm||sceneData)&&lens*scale<29&&snowpack<.998){
   bind(scene,'leaves',8,texGrass);
   G.uniform1i(loc(scene,'pass'),7);
   G.bindVertexArray(null);
   G.drawArraysInstanced(G.TRIANGLES,0,6,144*144);
   bind(scene,'leaves',8,texLeaves);
   G.uniform1i(loc(scene,'pass'),0)
  }
  overFigures(false);
  G.depthMask(false);G.enable(G.BLEND);G.blendFunc(G.SRC_ALPHA,G.ONE_MINUS_SRC_ALPHA);
  if(layer===3)draw(world.ao);draw(shadows);
  G.disable(G.BLEND);G.depthMask(true);
  if(mask)prepareSight()
 }
 if(layer>1.5){
  if(mask)draw(world.bridge,world.bridge.deckCount);
  draw(world.buildings);draw(world.fixtures);
  if(sceneData)G.uniform1i(loc(scene,'scatter'),1);
  draw(world.vegetation);
  if(sceneData)G.uniform1i(loc(scene,'scatter'),0);
  drawLayout(false);draw(world.corners);drawLayout(true);
  if(mask)finishSight();
 }
}

function renderWorld(){
 animate();G.enable(G.DEPTH_TEST);G.depthMask(true);G.disable(G.BLEND);
 G.clearColor(mix(.84,.17,eve),mix(.88,.26,eve),mix(.92,.41,eve),1);
 if(layer===3){
 params(scene,depth,1);G.clear(G.DEPTH_BUFFER_BIT);props();
 drawFigures(depth,1);
 if(!realm?.indoor){
  params(scene,reflection,2);G.clear(G.COLOR_BUFFER_BIT|G.DEPTH_BUFFER_BIT);props();
  drawFigures(reflection,2);
 }
 }
 paintFigures();
 G.clearColor(mix(.84,.17,eve),mix(.88,.26,eve),mix(.92,.41,eve),1);
 if(realm?.indoor)G.clearColor(.044,.029,.061,1);
 params(scene,targets,0);G.clear(G.COLOR_BUFFER_BIT|G.DEPTH_BUFFER_BIT);props(true);
 G.depthMask(false);G.enable(G.BLEND);
 G.blendFunc(G.SRC_ALPHA,G.ONE);if(layer===3)draw(sparks);
 G.disable(G.BLEND);G.depthMask(true);
 if(!realm?.indoor&&layer===3&&flurry>.001)drawSnow();
 drawHearts();
 if(editing)drawPreview();
 G.disable(G.DEPTH_TEST);
 const sunlit=!!airBuffer&&layer===3&&!realm?.indoor&&(realm?.zoom||0)<.999&&eve<.999&&rain<.999&&flurry<.999;
 if(sunlit){
  params(airProgram,airBuffer,8);
  bind(airProgram,'deep',1,targets.d);
  bind(airProgram,'pic',0,targets.color);
  bind(airProgram,'townPaint',10,townPaint);
  bind(airProgram,'shad',4,depth.d);
  G.bindVertexArray(null);G.drawArrays(G.TRIANGLES,0,3)
 }
 params(post,null,3);
 bind(post,'sunAir',5,sunlit?airBuffer.color:texMat);
 G.uniform1i(loc(post,'sunlit'),+sunlit);
 bind(post,'pic',0,targets.color);bind(post,'deep',1,targets.d);
 const roomLight=taproom.light();
 G.uniform1f(loc(post,'roomLight'),roomLight);
 bind(post,'streetPlate',2,taproom.backdrop?texMat:through);
 if(taproom.backdrop)G.bindFramebuffer(G.FRAMEBUFFER,streetBuffer);
 // Unit 3 also holds the shadow sampler during the figure pass.
 bind(post,'walkers',3,roomLight>0?figureBuffer.color:texMat);
 if(roomLight>0){
  G.uniform2i(loc(post,'walkerGrid'),figureBuffer.grid.w,figureBuffer.grid.h)
 }
 G.bindVertexArray(null);G.drawArrays(G.TRIANGLES,0,3)
}
function render(){
 taproom.streetPlate(renderWorld);
 renderWorld();
 drawDuel();
 if(realm)realm.update();
 if(!realm?.mine)taproom.ui();
 mineGate.ui();
}
function frame(ms){
 if(!mtime)mtime=ms;
 if(ms-mtime>=15.8||mtime===ms){
 dt=clamp((ms-mtime)/1000,.001,.07);mtime=ms;
 if(!pause){time+=dt;advance();render()}
 }
 requestAnimationFrame(frame)
}
function hideHint(){$('info').style.opacity=0}
function setLayer(i){if(i===1){endPat();if(approach)approach=aim=null}layer=i;$('view').lastElementChild.textContent=['','地形','布景','光影'][layer];hideHint()}
function switchLight(){blue=!blue;$('lamp').lastElementChild.textContent=blue?'暮蓝':'斜阳';setLayer(3)}
$('weather').onclick=switchWeather;
function switchCamera(){
 endPat();
 streetView=!streetView;
 $('camera').lastElementChild.textContent=streetView?'街景':'俯瞰';
 hideHint()
}
$('camera').onclick=switchCamera;
const portraitLens=4.65;
function near(){tgtLens=tgtLens<12?openingLens():portraitLens;hideHint()}
function showTools(on){
 $('preferences').setAttribute('aria-expanded',String(on));
 $('tools').hidden=!on;
 if(on)hideHint()
}
$('preferences').onclick=()=>showTools($('tools').hidden);
function closeOutside(e){
 if(!$('tools').hidden&&!$('bar').contains(e.target))showTools(false)
}
document.addEventListener('pointerdown',closeOutside,true);
document.addEventListener('focusin',closeOutside);
function hud(){showTools(false);document.body.classList.toggle('hide');hideHint()}
function full(){if(document.fullscreenElement)document.exitFullscreen();else if(document.fullscreenEnabled)document.documentElement.requestFullscreen()}
$('view').onclick=()=>setLayer(layer%3+1);$('lamp').onclick=switchLight;$('zoom').onclick=near;$('eye').onclick=hud;$('resume').onclick=hud;
if(document.fullscreenEnabled)$('full').onclick=full;else $('full').hidden=true;
$('bar').addEventListener('click',e=>{if(e.detail>0)e.target.closest('button')?.blur()});
can.addEventListener('pointermove',e=>{
 if(fight)return;
 if(pat&&pat.pointer===e.pointerId){strokeHead(e);return}
 if(!editing&&e.pointerType!=='touch')can.style.cursor=headAt(e)||enemyAt(e)||mineGate.pick(e)||taproom.doorAt(e)||realm?.indoor&&!realm.mine&&taproom.insideClick(e)?'pointer':''
});
for(const event of ['pointerup','pointercancel','lostpointercapture'])can.addEventListener(event,finishStroke);
can.addEventListener('pointerdown',e=>{
 if(editing||fight||taproom.locked||mineGate.locked||e.button!==0)return;
 if(realm?.active){
  if(realm.zoom<.98)return;
  const r=can.getBoundingClientRect(),u=(e.clientX-r.left-r.width*.5)/r.height,v=(e.clientY-r.top-r.height*.5)/r.height;
  const [x,z]=cameraCenter(),size=lens*scale;
  const f=(v*size*(reach+eye*tilt)/reach-eye*rise)/(tilt+v*size*rise/reach);
  realm.travel(x+u*size*(reach+eye*tilt-f*rise)/reach,z+f);return
 }
 const friend=headAt(e);
 if(friend){startPat(friend,e);can.focus();return}
 const action=mineGate.pick(e);
 if(action){mineGate.act(action);return}
 if(taproom.doorAt(e)){taproom.request('enter');return}
 if(realm?.indoor&&!realm.mine){
  const action=taproom.insideClick(e);
  if(action){taproom.request(action);return}
 }
 if(enemyAt(e)){challenge();return}
 const r=can.getBoundingClientRect(),sx=((e.clientX-r.left)/r.width-.5)*r.width/r.height,sy=.5-(e.clientY-r.top)/r.height;
 const [cx,cz]=cameraCenter(),viewSize=lens*scale,a=sy*viewSize/reach;
 function onPlane(y){
  const dy=y-eye;
  const along=(dy*rise-a*(reach-dy*tilt))/(tilt-rise*a);
  const across=sx*viewSize*(reach-dy*tilt-rise*along)/reach;
  return [cx+across*rightX-along*rightZ,cz+across*rightZ+along*rightX];
 }
 let [x,z]=onPlane(0);
 if(realm?.indoor){goTo(x,z);can.focus();return}
 // A click on the raised bridge should land on the planks, not behind them.
 if(Math.abs(x)<4.7&&Math.abs(z)<1.9){
  for(let i=0;i<2;i++)[x,z]=onPlane(deck(x));
 }
 if(realm&&x>40&&realm.plan.onDeck(x,z))[x,z]=onPlane(portSite.deckY);
 // Project clicks on a facade back onto its doorstep.
 if(sceneData){
  const hit=onTerrain(onPlane),door=doorTarget([x,z],onPlane(1));
  if(door||hit)[x,z]=door||hit
 }
 for(const [hx,hz,w,h,dx,dz] of entrances){
  // Keep the streets clickable under foreground roofs.
  if(world.buildings.items?.some(o=>o.fade>.1&&hx>=o.min[0]&&hx<=o.max[0]&&hz>=o.min[2]&&hz<=o.max[2]))continue;
  if(realm&&((hz-player.z)*rightX-(hx-player.x)*rightZ)>3.6)continue;
  // The building front follows the street, not the plane of the camera.
  const [topX,topZ]=onPlane(h);
  const f=(hz-z)/(topZ-z);
  const height=f*h;
  const offset=mix(x,topX,f)-hx;
  if(height>0&&height<h&&Math.abs(offset)<w){x=dx;z=dz;break}
 }
 goTo(x,z);hideHint();can.focus()
});
can.addEventListener('wheel',e=>{e.preventDefault();if(fight||taproom.locked||mineGate.locked||realm?.mine&&realm.active)return;tgtLens=clamp(tgtLens*Math.exp(clamp(e.deltaY,-130,130)*.00165),portraitLens,17.6);hideHint()},{passive:false});
window.addEventListener('keydown',e=>{
 if(editing||e.metaKey||e.altKey||e.ctrlKey)return;
 if(!$('tools').hidden&&['Escape','KeyM','KeyE'].includes(e.code)){
  showTools(false);
  if(e.code==='Escape'){$('preferences').focus();e.preventDefault();return}
 }
 if(fight){duelKey(e);return}
 if(e.repeat&&['KeyE','Enter','Escape','KeyR'].includes(e.code))return;
 if(mineGate.key(e.code)||!realm?.mine&&taproom.key(e.code)){e.preventDefault();return}
 if(realm){
  if(e.code==='KeyM'||e.code==='Escape'&&realm.active){if(!e.repeat)realm.toggle(!realm.active);return}
  if(e.code==='KeyG'){if(!e.repeat)realm.tide();return}
  if(e.code==='KeyC'&&!realm.active){if(!e.repeat)$('reverse').click();return}
  if(e.code==='KeyR')realm.reset();
  if(realm.active)return
 }
 const walkKey=e.code.startsWith('Arrow')||['KeyA','KeyD','KeyS','KeyW'].includes(e.code);
 if(approach&&(walkKey||['Escape','KeyE','KeyQ','KeyR'].includes(e.code))){
  approach=aim=null;
 }
 if(e.code==='Space'&&document.activeElement.tagName==='BUTTON')return;
 if(walkKey||e.code==='ShiftLeft'){movingKeys.add(e.code);hideHint();e.preventDefault();return}
 if(e.repeat)return;
 let fn={KeyQ:turnAround,KeyE:()=>startPat(townies[nextFriend]),Space:near,KeyV:switchCamera,KeyN:switchLight,KeyT:switchWeather,KeyH:hud,KeyF:full,Digit1:()=>setLayer(1),Digit2:()=>setLayer(2),Digit3:()=>setLayer(3),KeyR:()=>{endPat();aim=null;if(sceneData)resetSpawn();else player.x=player.z=0;player.dir=0;tgtLens=openingLens()}}[e.code];
 if(fn){fn();e.preventDefault()}
});
window.addEventListener('keyup',e=>movingKeys.delete(e.code));window.addEventListener('blur',()=>{movingKeys.clear();endPat()});
tree.decode().then(()=>{
 scene=program(V,F);post=program(postV,postF);
 if(!portraitStage)airProgram=program(postV,airF);
 const {data:pixels,size:side}=townAtlas();
 townPaint=tex(null,side,side,false,true);
 G.texSubImage2D(G.TEXTURE_2D,0,0,0,side,side,G.RGBA,G.UNSIGNED_BYTE,pixels);
 for(const axis of [G.TEXTURE_WRAP_S,G.TEXTURE_WRAP_T])G.texParameteri(G.TEXTURE_2D,axis,G.REPEAT);
 G.generateMipmap(G.TEXTURE_2D);
 G.texParameteri(G.TEXTURE_2D,G.TEXTURE_MIN_FILTER,G.LINEAR_MIPMAP_LINEAR);
 // Average the source into coherent colour blocks before sampling on a pixel grid.
 function scenery(image){
  G.pixelStorei(G.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  const atlas=tex(image);
  G.pixelStorei(G.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
  G.generateMipmap(G.TEXTURE_2D);
  G.texParameteri(G.TEXTURE_2D,G.TEXTURE_MIN_FILTER,G.LINEAR_MIPMAP_LINEAR);
  return atlas
 }
 const turf=meadowTile();
 texSod=tex(null,turf.size,turf.size,false,true);
 G.texSubImage2D(G.TEXTURE_2D,0,0,0,turf.size,turf.size,G.RGBA,G.UNSIGNED_BYTE,turf.data);
 G.texParameteri(G.TEXTURE_2D,G.TEXTURE_WRAP_S,G.REPEAT);
 G.texParameteri(G.TEXTURE_2D,G.TEXTURE_WRAP_T,G.REPEAT);
 G.generateMipmap(G.TEXTURE_2D);
 G.texParameteri(G.TEXTURE_2D,G.TEXTURE_MIN_FILTER,G.LINEAR_MIPMAP_LINEAR);
 function cropAtlas({data,width,height}){
  const atlas=tex(null,width,height);
  G.texSubImage2D(G.TEXTURE_2D,0,0,0,width,height,G.RGBA,G.UNSIGNED_BYTE,data);
  G.generateMipmap(G.TEXTURE_2D);
  G.texParameteri(G.TEXTURE_2D,G.TEXTURE_MIN_FILTER,G.LINEAR_MIPMAP_LINEAR);
  return atlas
 }
 const {size,data}=grassBrushes();
 texGrass=cropAtlas({data,width:size,height:size});
 texWheat=cropAtlas(wheatBrushes());
 texLeaves=scenery(foliageBrushes());
 G.texParameteri(G.TEXTURE_2D,G.TEXTURE_MAG_FILTER,G.LINEAR);
 texPlants=scenery(tree);texMat=tex(makeMaterial());initFigures();
 dummyDepth=tex(null,1,1,true,true);G.texParameteri(G.TEXTURE_2D,G.TEXTURE_COMPARE_MODE,G.COMPARE_REF_TO_TEXTURE);
 depth=fb(2048,2048,true);setCamera(0);
 const plan=!sceneData&&!portraitStage?valleyPlan():null;
 world=makeMap(plan);if(plan){realm=townController(plan);taproom.prepare(uploadFigure)}
 setCamera(blend);initLayout();
 if(!sceneData)setWeather(new URLSearchParams(location.search).get('weather')==='snow'?'snow':'clear',true);
 if(plan){
  const params=new URLSearchParams(location.search);
  if(params.get('cottage')==='1')taproom.preview('cottage');
  else if(params.get('chapel')==='1')taproom.preview('chapel');
  else if(params.get('manor')==='1')taproom.preview('manor');
  else if(!params.has('mine')&&params.get('harbour')==='1')realm.startAt(portSite.pin);
  else if(!params.has('mine')&&params.get('woodland')==='1')realm.startAt(cottageSite.pin);
  else if(!params.has('mine')&&params.has('ward'))realm.startAt(plan.wards.find(w=>w.key===params.get('ward'))?.pin);
  else mineGate.init()
 }
 dimensions();
 addEventListener('resize',()=>{
  // Resizing clears the drawing buffer, even if the next clock tick
  // is skipped. Repaint the current crossing without advancing it.
  dimensions();
  if(realm?.visits||taproom.locked||mineGate.locked)render()
 });
 if(realm)setCamera(1);
 render();$('msg').style.display='none';window.ready=true;window.dispatchEvent(new Event('scene-ready'));setTimeout(hideHint,4600);requestAnimationFrame(frame)
}).catch(e=>{console.error(e);$('msg').textContent=e.message});

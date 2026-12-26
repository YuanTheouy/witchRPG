// Street and interior use different floor plans, but the same cast, scene,
// clock and input. A pending crossing owns one specific walk command.
const taproom=(()=>{
 const [,x,z,h,[u,v]]=streetHouses[0];
 // sign points out of the doorway, towards the street. The chapel
 // faces north, so the party can keep its world-space order throughout.
 const inn={sign:1,door:[x-.401*h/5.42,z+.18],outside:[x-.401*h/5.42,v],center:[u,v],step:z+.44*h/5.42};
 const keep={sign:1,door:[31,-25.94],outside:[31,-24.31],center:[31,-24.31],step:-25.34};
 const chapel={sign:-1,door:[20.5,22.06],outside:[20.5,20.72],center:[20.5,20.72],step:21.60};
 const inside=()=>[0,4.23*site.sign];
 // Select the door before starting a walk. Keep it for the entire visit,
 // including the return projection where both interiors use local (0, 0).
 let site=inn;
 const hut={...cottageSite};
 const landmarks=[chapel,keep,hut];
 const narrow=s=>s===chapel||s===hut;
 const nearby=()=>{
  for(const s of landmarks){
   if(Math.hypot(player.x-s.center[0],player.z-s.center[1])<11.9)return s
  }
  return inn
 };
 const entry=$('innDoor'),exit=$('innExit');
 let pending=null,cross=null,home=null,expires=0;
 const party=()=>[player,townies[0],townies[1]];
 const unit=h/5.42;
 const roomStop=[0,3.58];
 // Pin both real floors to the same point on the screen at the sill.
 // Screen distances are in viewport heights, independent of aspect ratio.
 let backdrop=false,plate=null;
 const rug=4.45;
 const landing=()=>[0,roomStop[1]*site.sign];
 function captureAnchor(){
  if(home.anchor&&home.lens===lens&&home.blend===blend)return;
  const center=streetCenter(...site.outside);
  home.anchor=[0,1,2].map(i=>{
   const [px,pz]=threshold(false,i);
   return project(px,.02+stepHeightAt(px,pz),pz,center)
  });
  home.lens=lens;home.blend=blend
 }
 function floorOffset(i){
  const [x,y]=home.anchor[i];
  const span=lens*scale,dy=.042-eye;
  const along=(dy*rise+y*span*(1-dy*tilt/reach))/(tilt+y*span*rise/reach);
  const across=x*span*(1-(dy*tilt+along*rise)/reach);
  return [across*rightX-along*rightZ,across*rightZ+along*rightX]
 }
 function roomCenter(){
  const [dx,dz]=floorOffset(0);
  // Follow play further inside, leaving the sill still for the handoff.
  const follow=1-curve(lens,5.4,12);
  // Portrait screens cannot show the full width of the cutaway.
  const track=Math.max(follow,1-curve(can.width/can.height,.68,1.32));
  const side=lookX*mix(site===keep?.64:.53,1,track);
  const walk=Math.min(0,site.sign*lookZ-roomStop[1]);
  // Keep the barkeeper in shot at portrait zoom.
  const forward=walk*mix(site===keep?.58:.64,1,track)-.79*follow*curve(-walk,1.32,4.12);
  return [side-dx,(rug+forward)*site.sign-dz]
 }
 // The street is a short-lived visual bridge across the sill. Never
 // render it for an idle interior, including on a resize or camera change.
 function streetPlate(draw){
  if(!cross||!realm?.indoor||plate===through)return;
  const saved={realm,layer,lookX,lookZ};
  try{
   backdrop=true;
   realm=home.controller;layer=home.layer;
   [lookX,lookZ]=site.outside;
   setCamera(curve(blend,0,1));
   draw();
   home.plateLens=lens;home.plateBlend=blend;
   plate=through
  }finally{
   backdrop=false;
   ({realm,layer,lookX,lookZ}=saved);
   setCamera(curve(blend,0,1))
  }
 }
 // Symmetric crossfade around the exact floor swap. Keep the walk,
 // camera and total duration unchanged. The compositor eases each side.
 function light(){
  if(backdrop)return 0;
  if(!cross)return realm?.indoor?1:0;
  const t=(cross.elapsed-cross.cut)*(cross.out?-1:1);
  return clamp(.5+t/.46,0,1)
 }
 function stepHeightAt(px,pz){
  // Heights of the two treads at each doorway, including the north-facing porch.
  if(Math.abs(px-hut.x)<1.13&&pz>=hut.z+.114&&pz<=hut.z+1.374)return pz<=hut.z+1.006?.14:.064;
  if(Math.abs(px-20.5)<1.02&&pz>=21.06&&pz<=22.08)return pz>21.42?.132:.065;
  if(Math.abs(px-31)<1.46&&pz>=-25.96&&pz<=-24.68)return pz< -25.047?.146:.067;
  const width=Math.abs(px-inn.door[0])/unit,depth=(pz-z)/unit;
  if(depth<.06||depth>.95||width>.87)return 0;
  if(width<=.785&&depth<=.70)return .142*unit;
  return depth>=.63?.055*unit:0
 }
 // Narrow the formation a little between the two entrance posts.
 function spacing(px,pz){
  const [a,b]=(realm.indoor||cross?site:nearby()).outside;
  const distance=realm.indoor?Math.hypot(px,Math.max(0,roomStop[1]-site.sign*pz)):Math.hypot(px-a,pz-b);
  return mix(.79,partySpacing,curve(distance,.32,1.04))
 }
 function threshold(room,i){
  const side=i===0?0:i===1?1:-1;
  if(!room){
   // Keep all three pairs of boots on the upper stone tread.
   const stagger=narrow(site)?.158:site===inn?.214*unit:.214;
   return [site.door[0]+side*(site===keep?.765:.66),site.step+(i?site.sign*stagger:0)]
  }
  if(!i)return [0,rug*site.sign];
  // Reproject each companion's own step. Stay between the doorposts
  // even if the player changed the interior magnification or angle.
  const [ax,az]=floorOffset(0),[bx,bz]=floorOffset(i);
  return [side*clamp(side*(bx-ax),site===inn?.57:.25,.86),rug*site.sign+clamp(bz-az,-.27,.27)]
 }
 function start(){
  aim=approach=pending=null;
  endPat();
  const out=!!realm.indoor;
  if(!out){
   home={controller:realm,layer};
   site.hall.heading=realm.heading||0;
   site.hall.clearTrail();plate=null
  }else if(site!==inn||Math.abs(home.plateLens-lens)>.001||home.plateBlend!==blend)plate=null;
  cross={out,walkers:party(),elapsed:0,cut:out?.24:.40,arrived:false,focus:[lookX,lookZ]};
  document.body.classList.add('passing');
  $('innText').hidden=true;
  can.focus({preventScroll:true})
 }
 function changeFloor(){
  const {out,walkers}=cross;
  if(out){
   realm=home.controller;
   layer=home.layer;home=null
  }else{
   // Landmark approach framing is wider and higher than a normal street.
   // Keep those exterior coefficients available even after a resize indoors.
   if(site!==inn){
    site.hall.farm=realm.farm||0;
    site.hall.fallsView=realm.fallsView||0;
    site.hall.framing=realm.framing||0
   }
   realm=site.hall;layer=3;
   $('dispatch').hidden=true
  }
  // Frame the landing, not the previous player position. Releasing the
  // controls at the end must not start a second camera correction.
  [lookX,lookZ]=out?site.outside:landing();
  setCamera(curve(blend,0,1));
  walkers.forEach((p,i)=>{
   [p.x,p.z]=threshold(!out,i);
   p.dir=(out?1:-1)*site.sign>0?0:2;p.direction=p.dir*Math.PI/2
  });
  cross.arrived=true;
  $('camera').lastElementChild.textContent=streetView?'街景':'俯瞰';
  document.body.classList.toggle('indoors',!out);
  $('locTitle').textContent=realm.cottage?'魔女小屋':realm.chapel?'小教堂':realm.manor?'领主府':'北方小镇';
  $('locName').textContent=realm.name(player.x,player.z)
 }
 function request(action){
  if(!realm||fight||cross||realm.active||layer<2)return;
  if(action==='enter')site=nearby();
  const dest=action==='enter'?site.outside:action==='leave'?inside():
   action==='bar'?barSeat:realm.visits?.[action]?.walk;
  if(!dest)return;
  goTo(...dest);hideHint();can.focus({preventScroll:true});
  if(aim)pending={action,dest,path:aim}
 }
 const barSeat=[-.68,-.77];
 function update(){
  if(!pending){
   if(realm&&!realm.indoor&&(movingKeys.has('ArrowUp')||movingKeys.has('KeyW'))&&visible()){
    const s=nearby();
    if(Math.abs(player.x-s.door[0])<.37&&s.sign*(player.z-s.outside[1])<=0){site=s;start()}
   }
   // Start before the longest running step would overshoot the sill.
   if(realm?.indoor&&Math.abs(player.x)<(narrow(site)?.52:1.05)&&
     site.sign*player.z>(narrow(site)?4.08:4.37)&&(movingKeys.has('ArrowDown')||movingKeys.has('KeyS')))start();
   return
  }
  const {dest,path,action}=pending;
  if(aim===path&&!pat&&!fight)return;
  pending=null;
  if(aim||pat||fight||realm.active||layer<2||Math.hypot(player.x-dest[0],player.z-dest[1])>.12)return;
  if(action==='bar'||realm.visits?.[action]){
   const text=$('innText'),visit=realm.visits?.[action];
   player.dir=site.sign>0?2:0;player.direction=player.dir*Math.PI/2;
   text.firstElementChild.textContent=visit?.title||'掌柜';
   text.lastChild.textContent=visit?.act?.()||visit?.line||'麦饼刚出炉，壁炉旁还有空位。';
   text.hidden=false;expires=time+(visit?4.2:3.7)
  }else start()
 }
 function walkTo(p,x,z,speed,seconds){
  const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
  p.moving=false;
  if(d<.0001||seconds<=0)return;
  const step=Math.min(d,speed*seconds),nx=p.x+dx*step/d,nz=p.z+dz*step/d;
  if(!realm.clear(p.x,p.z,nx,nz))return;
  p.moving=true;p.direction=Math.atan2(dx,dz);
  p.dir=Math.abs(dx)>Math.abs(dz)?dx>0?1:3:dz>0?0:2;
  p.x=nx;p.z=nz;p.step+=step/(p===player?.265:.259)
 }
 function advanceCross(){
  const c=cross;
  c.elapsed+=dt;
  if(!c.arrived){
   const delay=c.out?0:.10;
   const ease=clamp((c.elapsed-delay)/(c.cut-delay-.056),0,1);
   const end=c.out?inside():site.outside;
   lookX=mix(c.focus[0],end[0],ease);lookZ=mix(c.focus[1],end[1],ease);
   // The south view also tilts above the fields. Sample it at the
   // landing before projecting the boots into the room.
   if(narrow(site)&&!c.out)setCamera(curve(blend,0,1));
   if(c.elapsed>=c.cut){c.elapsed=c.cut;changeFloor()}
  }
  const sinceCut=c.elapsed-c.cut;
  c.walkers.forEach((p,i)=>{
   if(!c.arrived){
    // The leader faces the door as it swings out. Companions gather
    // just behind, without crossing the jamb or walking through a wall.
    const [x,z]=threshold(c.out,i);
    const forward=(c.out?1:-1)*site.sign;
    if(!i&&!c.out&&c.elapsed<.10){
     p.moving=false;p.dir=forward>0?0:2;return
    }
    walkTo(p,x,i||narrow(site)?z:forward>0?Math.max(z,p.z):Math.min(z,p.z),3.8,dt);
    if(!p.moving)p.dir=forward>0?0:2
   }else{
    const side=i===0?0:i===1?1:-1;
    const delay=c.out&&i?.10:0;
    const seconds=clamp(sinceCut-delay,0,dt);
    const speed=i?(c.out?3.11:3.65):3.25;
    walkTo(p,lookX+spacing(lookX,lookZ)*side,lookZ+.142*side,speed,seconds)
   }
  });
  advanceWeather(dt);animateFigures();
  if(c.elapsed>=c.cut+(c.out?.46:.38)){
   cross=null;
   document.body.classList.remove('passing')
  }
 }
 function visible(){
  if(!realm||realm.indoor||realm.active||realm.zoom>=.06||fight||cross||layer<2)return false;
  const s=nearby(),[a,b]=s.center;
  return s.sign*rightX>.25&&s.sign*(player.z-s.door[1])>-.02&&Math.hypot(player.x-a,player.z-b)<11.9
 }
 function project(px,py,pz,[cx,cz]){
  const dx=px-cx,dz=pz-cz;
  const d=dz*rightX-dx*rightZ,q=reach/((reach-(py-eye)*tilt-d*rise)*lens*scale);
  return [q*(rightX*dx+rightZ*dz),q*(tilt*d-rise*(py-eye))]
 }
 function pin(px,py,pz){
  const [x,y]=project(px,py,pz,cameraCenter());
  return [.5+x*can.height/can.width,.5+y]
 }
 function doorAt(e){
  if(!visible())return false;
  const s=nearby(),[x,z]=s.door,y=s===keep?1.28:narrow(s)?.98:.7;
  const r=can.getBoundingClientRect(),[a,b]=pin(x,y,z);
  const size=Math.abs(pin(x,y+(s===keep?1.188:.79),z)[1]-b)*r.height;
  return Math.abs(e.clientX-r.left-a*r.width)<Math.max(13,size*.91)&&
   Math.abs(e.clientY-r.top-b*r.height)<Math.max(16,size*1.3)
 }
 function ui(){
  entry.hidden=true;exit.hidden=true;
  if(realm?.indoor){
   exit.hidden=!!cross;
   const text=$('innText');
   if(time>expires)text.hidden=true;
   if(!text.hidden)text.classList.toggle('closeUp',lens<8)
  }else if(visible()&&pending?.action!=='enter'){
   const s=nearby(),[x,z]=s.door;
   const [a,b]=pin(x,s===keep?2.96:narrow(s)?2.31:1.85,z);
   const label=s===hut?'魔女小屋':s===chapel?'小教堂':s===keep?'领主府':'酒馆';
   if(entry.lastChild.textContent!==label){
    entry.lastChild.textContent=label;
    entry.title='走到门前，进入'+label;
    entry.querySelector('path').setAttribute('d',s===hut?witchDoorIcon:s===chapel?'M12 1v7M9 4h6M2 15l10-7 10 7M5 13v8h14v-8m-9 8v-5h4v5':s===keep?'M3 21V4h4v4h3V3h4v5h3V4h4v17H3ZM10 21v-6l2-2 2 2v6':mug)
   }
   if(a*can.clientWidth>45&&(1-a)*can.clientWidth>45&&b>.13&&b<.78){
    entry.hidden=false;entry.style.left=a*100+'%';entry.style.top=b*100+'%'
   }
  }
 }
 const mug=entry.querySelector?.('path')?.getAttribute('d');
 entry.onclick=()=>request('enter');
 exit.onclick=()=>request('leave');
 function insideClick(e){
  const r=can.getBoundingClientRect();
  const [a,b]=pin(0,.04,4.77*site.sign),[bx,by]=pin(-.62,.81,-1.95);
  const sx=(e.clientX-r.left)/r.width,sy=(e.clientY-r.top)/r.height;
  const unit=r.height/(lens*scale);
  if(Math.abs(sx-a)*r.width<1.27*unit&&(sy-b)*r.height>-.55*unit)return 'leave';
  if(realm.visits){
   for(const [key,{hit:[x,y,z,w,h]}] of Object.entries(realm.visits)){
    const [a,b]=pin(x,y,z);
    if(Math.abs(sx-a)*r.width<Math.max(16,w*unit)&&Math.abs(sy-b)*r.height<Math.max(16,h*unit))return key
   }
   return
  }
  if(Math.abs(sx-bx)*r.width<3.4*unit&&Math.abs(sy-by)*r.height<1.01*unit)return 'bar'
 }
 function key(code){
  if(!realm)return false;
  // Let held movement keys carry on across the sill. Other commands
  // must wait until the destination owns picking and navigation.
  if(cross)return !(code.startsWith('Arrow')||['KeyA','KeyD','KeyS','KeyW','ShiftLeft'].includes(code));
  if(pending&&(code==='Escape'||code==='KeyR'||code==='KeyM'||code==='KeyE')){
   pending=aim=null;
   if(code==='Escape')return true
  }
  if(!realm.indoor){
   const s=nearby(),[u,v]=s.center;
   if((code==='KeyE'||code==='Enter')&&visible()&&Math.hypot(player.x-u,player.z-v)<(s===keep?2.42:1.85)){
    request('enter');return true
   }
   return false
  }
  if(code==='Escape'||code==='KeyR'){request('leave');return true}
  if(code==='Enter'||code==='KeyE'){
   if(Math.hypot(player.x,player.z-inside()[1])<2.3){request('leave');return true}
   if(realm.visits){
    for(const [key,{walk:[x,z]}] of Object.entries(realm.visits)){
     if(Math.hypot(player.x-x,player.z-z)<2.26){request(key);break}
    }
    return true
   }
   if(Math.hypot(player.x-barSeat[0],player.z-barSeat[1])<3.5){request('bar');return true}
  }
  return ['KeyM','KeyG','KeyC','KeyT','KeyN','Digit1','Digit2','Digit3'].includes(code)
 }
 function preview(name){
  site=name==='cottage'?hut:name==='chapel'?chapel:keep;
  if(site===chapel)realm.atSouthEntrance(...site.outside);
  [lookX,lookZ]=site.outside;
  start();changeFloor();
  party().forEach((p,i)=>{
   p.x=[0,.79,-.79][i];p.z=roomStop[1]*site.sign+p.x*.18;
   p.dir=site.sign>0?0:2;p.direction=p.yaw=p.dir*Math.PI/2;p.moving=false
  });
  cross=null;document.body.classList.remove('passing');hideHint()
 }
 function prepare(upload){
  inn.hall??=makeTavern();
  keep.hall??=makeManor();
  chapel.hall??=makeChapel();
  hut.hall??=makeCottage();
  if(upload)for(const hall of [keep.hall,chapel.hall]){
   for(const f of hall.patrons)if(f.costume)f.roomMesh??=upload(f.style,f.costume)
  }
 }
 return {prepare,preview,roomCenter,light,streetPlate,stepHeightAt,spacing,request,doorAt,insideClick,key,update,advanceCross,ui,
  cancel(){pending=null;$('innText').hidden=true},
  captureAnchor,pin,innSill:inn.door,
  get door(){return site.door},
  get normal(){return site.sign},
  get backdrop(){return backdrop},
  get locked(){return !!cross},
  get open(){
   if(backdrop)return 1;
   if(!cross||realm.indoor)return 0;
   return cross.out?1-curve(cross.elapsed-cross.cut,.265,.46):curve(cross.elapsed,0,.18)
  }
 }
})();


// Turned stonework, candle holders and tableware shared by the two halls.
function turned(x,y,z,r,R,h,c,id=55,n=10){
 const tau=2*Math.PI;
 const p=(j,w,v)=>[x+Math.cos(j*tau/n)*w,y+v,z+Math.sin(j*tau/n)*w];
 for(let i=0;i<n;i++){
  const a=(i+.5)*tau/n;
  quad(p(i,r,0),p(i+1,r,0),p(i+1,R,h),p(i,R,h),unit([Math.cos(a),(r-R)/h,Math.sin(a)]),c,id);
  if(R>.001)tri(p(i,R,h),p(i+1,R,h),[x,y+h,z],[0,1,0],c,id)
 }
}

function makeTavern(){
 const lamps=[],shade=[],obstacles=[];
 const block=(x,z,w,d)=>obstacles.push([x,z,w*.5+.245,d*.5+.245]);
 const oak=[.513,.326,.222],dark=[.267,.157,.145],trim=[.387,.207,.126],brass=[.947,.66,.289],iron=[.184,.155,.198];
 const plaster=[.822,.619,.414],brick=[.505,.403,.369],ivory=[.96,.856,.667],wine=[.587,.148,.139],blue=[.164,.394,.416];
 const rng=plantRandom(7,149),tau=2*Math.PI;
 const wood=(x,y,z,w,h,d,c=oak)=>box(x,y,z,w,h,d,c,37);
 const slab=(x,y,z,w,h,d,c=brick)=>box(x,y,z,w,h,d,c,STONE);
 const glow=(x,y,z,w,h,d,c)=>box(x,y,z,w,h,d,c,38);
 const rod=(p,q,r,c=dark)=>beam(p,q,r,c,37);
 function pot(x,y,z,r,s,h,col,id=3,N=10){
  const pt=(a,r,y)=>[x+r*Math.cos(a),y,z+r*Math.sin(a)];
  for(let j=0;j<N;j++){
   const a=tau*j/N,b=tau*(j+1)/N,phi=(a+b)/2;
   const u=pt(a,r,y),v=pt(b,r,y),w=pt(b,s,y+h),q=pt(a,s,y+h);
   quad(u,v,w,q,unit([Math.cos(phi),(r-s)/h,Math.sin(phi)]),mul(col,.867+.114*Math.sin(phi*3)),id);
   if(s>0)tri(q,w,[x,y+h,z],[0,1,0],col,id)
  }
 }
 function candle(x,y,z,h=.213){
  pot(x,y,z,.086,.106,.044,brass);
  pot(x,y+.04,z,.047,.043,h,ivory);
  pot(x,y+h+.036,z,.045,.002,.129,[1.55,1.14,.478],38);
  lamps.push([x,y+h+.088,z,.73])
 }
 function bottle(x,y,z,h=.326){
  const c=[blue,[.196,.467,.281],wine,[.641,.394,.15],[.231,.315,.428]][Math.floor(5*rng())];
  const r=h*.205;
  pot(x,y,z,r,r,h*.59,c);pot(x,y+.59*h,z,r,r*.4,h*.16,c);pot(x,y+.75*h,z,r*.4,r*.4,h*.247,c);
  pot(x,y+.954*h,z,r*.56,r*.56,h*.066,brass);
  if(rng()<.61)wood(x,y+.333*h,z+r,1.16*r,.24*h,.01,ivory)
 }
 function mug(x,y,z){
  pot(x,y,z,.087,.104,.157,[.824,.489,.209]);
  pot(x,y+.145,z,.108,.112,.041,ivory);
  wood(x+.111,y+.083,z,.063,.068,.052,brass)
 }
 function keg(x,z,y,r){
  const h=r*2.71;
  pot(x,y,z,r*.84,r,h*.5,oak,37);pot(x,y+h*.5,z,r,r*.84,h*.5,oak,37);
  for(const f of [.03,.248,.744,.936]){
   const b=r*(1.04-Math.abs(.5-f)*.316);pot(x,y+f*h,z,b,b,h*.055,iron)
  }
  pot(x,y+h,z,.78*r,.78*r,.023,trim,37);
  shade.push([x,z,r*1.47,r*1.28]);block(x,z,r*1.92,r*1.92)
 }
 function stool(x,z){
  for(const s of [-1,1])for(const j of [-1,1])wood(x+.13*s,.193,z+.13*j,.073,.378,.073,trim);
  pot(x,.336,z,.259,.269,.082,dark,37);pot(x,.407,z,.258,.224,.067,wine);
  shade.push([x,z,.357,.37]);block(x,z,.336,.336)
 }
 function table(x,z){
  const w=2.3,d=1.36;
  block(x,z,w,d);shade.push([x,z,1.75,1.16]);
  for(const s of [-1,1]){
   for(const j of [-1,1])wood(x+s*.87,.303,z+.471*j,.163,.616,.163,trim);
   stool(x+.57*s,z-1.015);stool(x-.57*s,z+1.012)
  }
  wood(x,.59,z,w-.1,.138,d-.09,dark);
  for(let k=-2;k<=2;k++)wood(x,.686,z+k*.269,w,.116,.26,mul(oak,.92+rng()*.227));
  wood(x,.751,z,.464,.018,1.389,blue);
  for(const s of [-1,1]){
   wood(x+s*.176,.762,z,.019,.009,1.371,brass);
   mug(x+.74*s,.751,z+.247*s);
   pot(x+.551*s,.756,z-.259*s,.17,.204,.034,ivory);
   pot(x+.551*s,.796,z-.259*s,.134,.098,.084,[.874,.448,.133])
  }
  candle(x,.774,z,.34);bottle(x+.344,.758,z+.178,.404)
 }
 // Split front wall and threshold face the street. The upper floor and
 // roof are omitted in this view, so all tables have a readable silhouette.
 wood(0,-.32,0,15.74,.49,10.63,dark);
 for(let j=0;j<24;j++)box(0,-.055,(j-11.5)*.437,15.61,.109,.436,mul(oak,.914+rng()*.195),35);
 box(0,.012,2.04,2.57,.016,5.38,[.494,.133,.163],36);
 for(let i=-14;i<=14;i++)wood(i*.086,.013,4.787,.043,.016,.143,ivory);
 for(const s of [-1,1]){
  wood(s*4.478,.176,5.143,6.56,.381,.256,dark);
  wood(s*4.478,.37,5.143,6.59,.085,.313,oak);
  wood(s*1.233,.429,5.136,.316,.86,.331);
  wood(s*1.233,.894,5.136,.395,.089,.368,brass);
  wood(s*1.233,.723,5.136,.35,.096,.363,trim);
  wood(s*1.233,.197,5.136,.37,.192,.369,dark);
  // Inset panels beneath the cutaway rail.
  for(let j=0;j<12;j++){
   const dx=s*(1.62+j*.532);
   wood(dx,.127,5.28,.49,.354,.042,j%3?trim:oak);
   wood(dx,.11,5.31,.407,.258,.04,dark)
  }
  wood(s*7.66,.613,0,.267,1.25,10.4,trim);
  wood(s*7.66,1.259,0,.304,.087,10.4,dark);
  for(let j=-2;j<=2;j++)wood(s*7.65,.706,j*2.27,.346,1.554,.27,dark);
  for(let j=0;j<3;j++)wood(s*7.634,1.47+j*.436,-3.98-j*.315,.286,.505,2.51-j*.63,plaster)
 }
 for(let j=0;j<3;j++)wood(0,-.022-j*.143,5.411+.27*j,2.35+.18*j,.15,.318);
 wood(0,1.635,-5.194,15.54,3.39,.295,plaster);
 for(let j=0;j<48;j++)wood(-7.6+j*.323,.682,-5.005,.312,1.363,.121,j%2?oak:trim);
 for(const y of [.12,1.389,3.162,3.438])wood(0,y,-4.922,15.693,.177,.281,dark);
 for(const x of [-7.58,-4.25,-1.92,.57,2.947,7.54]){
  wood(x,1.741,-4.88,.26,3.54,.382,trim);
  for(const s of [-1,1])if(Math.abs(x+s)<7.51)rod([x,2.38,-4.69],[x+s*.717,3.127,-4.69],.139)
 }
 // Blue leaded window in a warm plaster surround.
 for(const dx of [-.497,.497]){
  const x=-5.9+dx;
  wood(x,1.994,-4.849,1.05,1.949,.15,dark);
  glow(x,1.976,-4.752,.848,1.653,.049,[.518,.716,.895]);
  for(let j=-2;j<=2;j++){
   const y=1.985+j*.348;
   for(const s of [-1,1])rod([x-.403,y,-4.699],[x+.401,y+s*.343,-4.699],.029,trim)
  }
  wood(x,2.011,-4.678,.042,1.715,.06,trim)
 }
 wood(-5.9,1.087,-4.777,2.624,.164,.466,oak);
 for(const s of [-1,1]){
  wood(-5.9+s*1.188,2.136,-4.628,.361,2.149,.261,blue);
  wood(-5.9+s*1.188,1.68,-4.568,.381,.108,.347,brass)
 }
 // Back bar, three rows of bottles and a small brass moon over the counter.
 for(const x of [-2.982,1.699]){
  wood(x,1.71,-4.798,1.956,2.274,.324,dark);
  for(let j=0;j<4;j++){
   const y=.667+j*.553;
   wood(x,y,-4.493,1.998,.095,.586,oak);
   for(let k=0;k<8;k++)if(rng()>.19)bottle(x-.79+k*.218,y+.056,-4.469,.252+.217*rng())
  }
 }
 wood(-.688,1.907,-4.725,2.069,2.534,.276,blue);
 for(const s of [-1,1])wood(-.688+s*.92,1.93,-4.559,.041,2.47,.076,brass);
 for(let j=0;j<32;j++){
  const at=(k,d,r)=>[-.688+d+Math.cos(tau*k/32)*r,2.193+Math.sin(tau*k/32)*r,d?-4.467:-4.516];
  tri([-.688,2.193,-4.516],at(j,0,.543),at(j+1,0,.543),[0,0,1],brass,38);
  tri([-.498,2.193,-4.467],at(j,.19,.47),at(j+1,.19,.47),[0,0,1],blue,37)
 }
 for(const x of [-1.25,-.68,-.11]){
  const y=x===-.68?1.23:1.5;
  for(const s of [-1,1])rod([x,y-.124,-4.489],[x+.084*s,y,-4.489],.039,brass),
   rod([x,y+.124,-4.489],[x+.084*s,y,-4.489],.039,brass)
 }
 block(-.68,-3.34,6.66,3.14);
 wood(-.68,.386,-2.06,6.64,.777,.958,trim);
 for(let i=0;i<11;i++){
  const x=-3.64+.592*i;
  wood(x,.433,-1.551,.557,.603,.097,oak);
  wood(x,.431,-1.499,.441,.476,.021,trim);
  wood(x,.431,-1.478,.323,.349,.026,oak)
 }
 for(const y of [.084,.773])wood(-.68,y,-1.46,6.742,.142,.22,dark);
 wood(-.68,.86,-2.06,6.918,.139,1.214,oak);
 wood(-.68,.918,-1.436,6.886,.036,.076,brass);
 for(const x of [-3.236,-2.19,.786,1.873])stool(x,-.877);
 for(const x of [-2.93,1.6])candle(x,.932,-1.95,.351);
 for(const x of [-3.61,-3.34,.724,2.032,2.32])bottle(x,.934,-2.117,.274+.209*rng());
 for(const x of [-1.84,-.113,1.084])mug(x,.941,-1.883);
 // Stone surround, logs, embers and a copper flue.
 slab(5.05,1.665,-4.69,3.088,3.35,.922);
 wood(5.05,1.032,-4.165,2.164,1.815,.218,[.086,.037,.048]);
 for(const s of [-1,1])for(let k=0;k<5;k++)
  slab(5.05+1.269*s,.172+k*.347,-4.141,.491,.327,.764,mul(brick,.854+rng()*.4));
 slab(5.05,1.89,-4.124,3.166,.312,.811);
 wood(5.05,2.124,-4.065,3.44,.193,.987,dark);
 for(const y of [2.384,2.728,3.072])for(let x=-1;x<=1;x++)
  slab(5.05+x*.826,y,-4.242,.803,.319,.56,mul(brick,.81+.29*rng()));
 for(const x of [3.928,4.296,5.841,6.242])candle(x,2.229,-3.954,.18+.271*rng());
 slab(5.05,.08,-3.79,3.281,.184,1.524);
 box(5.05,.91,-3.828,1.886,1.428,.034,white,39);
 for(const s of [-1,1])rod([4.21,.25,-3.56],[5.873,.404,-3.566+s*.374],.206);
 for(let i=-3;i<=3;i++)wood(5.05+.245*i,.316,-3.33,.044,.404,.047,iron);
 wood(5.05,.4,-3.328,1.904,.05,.056,iron);
 block(5.05,-3.998,3.25,2.12);
 table(-4.59,1.34);table(4.52,1.62);
 for(const [x,z,r] of [[-6.934,-4.124,.516],[-5.889,-4.043,.46],[-6.74,-3.082,.481],[-6.797,3.85,.49],[6.861,3.67,.471],[-5.966,4.085,.332],[6.706,-1.455,.34]])keg(x,z,0,r);
 // Wall lanterns, carved beam ends and bunches of dried herbs.
 for(const x of [-4.26,2.96]){
  wood(x,2.872,-4.496,.106,.121,.565,dark);
  wood(x,2.65,-4.21,.044,.388,.037,iron);
  glow(x,2.197,-4.198,.202,.414,.188,[1.34,.935,.467]);
  for(const s of [-1,1]){
   wood(x,2.197+s*.223,-4.192,.318,.093,.319,brass);
   wood(x+.134*s,2.197,-4.073,.044,.42,.047,dark)
  }
  pot(x,2.459,-4.192,.187,.072,.132,iron);
  lamps.push([x,2.19,-4.008,1.24])
 }
 for(const x of [-7.334,7.299]){
  for(let j=0;j<5;j++){
   const a=1.218+.19*j;
   rod([x,3.13,-4.54],[x+.366*Math.cos(a*4),2.63,-4.459],.046,trim);
   for(let k=0;k<8;k++){
    const dx=x+.366*Math.cos(a*4)+.098*Math.cos(k*2.4),y=2.641-k*.079;
    pot(dx,y,-4.432+.071*Math.sin(k*2.4),.011,.103,.196,k%3?[.237,.402,.228]:[.487,.57,.229])
   }
  }
 }
 // Hops drying on the beam above the bottle racks. Keep the center
 // open to frame the brass moon, and the walkable floor unobstructed.
 const herbs=plantRandom(-4,23);
 for(const x of [-2.982,1.699]){
  for(let j=0;j<8;j++){
   const a=j/8-.5,b=a+.125;
   const cord=u=>[x+u*2.36,3.185-.293*Math.cos(Math.PI*u),-4.34];
   rod(cord(a),cord(b),.038,trim);
   const [px,py,pz]=cord(a+.06);
   for(let k=0;k<6;k++){
    const dx=px+herbs()*.22-.11,dy=py-herbs()*.33;
    const leaf=k%3?[.376,.508,.167]:[.692,.661,.287];
    pot(dx,dy,pz+herbs()*.127,.008,.09,.153,leaf,3,5)
   }
   if(j%3===1)pot(px,py-.43,pz,.043,.139,.218,[.793,.343,.124],3,6)
  }
 }
 // The keeper's ledger and a stack of coins beside the serving space.
 wood(-1.025,.938,-2.018,.644,.049,.407,wine);
 for(const s of [-1,1]){
  wood(-1.025+.154*s,.971,-2.018,.293,.032,.381,ivory);
  for(let j=0;j<5;j++)wood(-1.025+.157*s,.989,-2.154+.064*j,.171+.062*herbs(),.004,.014,trim)
 }
 for(let i=0;i<3;i++)pot(-.49+.116*i,.934,-2.18+.094*(i%2),.065,.063,.028+i*.024,brass);
 for(const s of [-1,1]){
  for(let j=0;j<9;j++){
   const z=-3.55+j*.95;
   wood(s*7.493,.608,z,.073,.978,.83,dark);
   wood(s*7.435,.623,z,.045,.846,.716,oak)
  }
  wood(s*7.47,.238,.02,.149,.287,10.16,dark);
  wood(s*7.46,1.078,.02,.136,.057,10.16,brass)
 }
 // An elevated strip of floor behind the counter keeps the keeper visible.
 wood(-.66,.196,-3.378,6.476,.38,1.49,trim);
 for(const x of [-4.59,4.52]){
  for(let j=0;j<4;j++)pot(x-.485+.077*j,.894,1.34+(x>0?.28:0)-.27+.059*(j%2),.076,.044,.06,j%2?wine:[.97,.661,.191])
 }
 const room=mesh();
 for(const [x,z,w,d] of shade)shadow(x,.027,z,w,d,.722);
 shadow(-.68,.024,-1.48,4.84,1.37,.662);
 const ao=mesh();
 const patrons=[{style:3,lift:.396,x:-.654,z:-2.959,dir:0,step:0},{style:4,x:-5.284,z:-.329,dir:1,step:0,facing:.53},{style:2,x:5.68,z:-.68,dir:3,step:0,facing:-.78}];
 for(const p of patrons)block(p.x,p.z,.311,.311);
 function fire(old){
  const halo=(x,y,z,d,c)=>card(x,y-d/2,z,d,d,10,c,[-1,-1,1,1]);
  for(const [x,y,z,d] of lamps)halo(x,y,z+.02,d,[.266+.061*Math.sin(8*time+z),.163,.056]);
  halo(5.05,.816,-3.51,3.211,[.441+.078*Math.sin(8.6*time),.21,.043]);
  halo(-5.9,2.15,-4.429,4.47,[.088,.145,.203]);
  for(let i=0;i<31;i++){
   const f=(time*.49+i*.413)%1;
   halo(5.05+.655*Math.sin(i*43+f),.48+f*1.258,-3.52,.077,[2.83,1.174,.22])
  }
  return mesh(old)
 }
 return tavernFloor(room,ao,fire,patrons,obstacles)
}

function tavernFloor(room,ao,fire,patrons,obstacles,walkable){
 const free=walkable||((x,z)=>Math.abs(x)<7.28&&z> -4.442&&z<4.748&&
  !obstacles.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d));
 const plan={free,onDeck:()=>false,roads:()=>1.3};
 const nav=valleyRoutes(plan);
 let trail=[];
 function follow(f,i,x,z){
  const p=player;
  if(!i&&(!trail.length||Math.hypot(p.x-trail[0][0],p.z-trail[0][1])>.115)){
   trail.unshift([p.x,p.z]);if(trail.length>48)trail.pop()
  }
  for(const [a,b] of [[x,z],[p.x+(i?-.59:.59),p.z+.591],[p.x+(i?-.49:.49),p.z-.691]]){
   if(nav.clear(p.x,p.z,a,b)&&nav.clear(f.x,f.z,a,b))return [a,b]
  }
  for(const point of trail.slice(6+6*i))if(nav.clear(f.x,f.z,...point))return point;
  return nav.route(f.x,f.z,p.x,p.z)?.[0]||[f.x,f.z]
 }
 return {room,ao,fire,patrons,indoor:true,plan,nav,follow,clear:nav.clear,
  name:()=>'西桥酒馆',clearTrail:()=>{trail=[]},update(){},tick(){},
  go:(x,z)=>nav.route(player.x,player.z,clamp(x,-7,7),clamp(z,-4.39,4.65))}
}

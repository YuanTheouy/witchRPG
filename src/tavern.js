// Street and interior use different floor plans, but the same cast, scene,
// clock and input. A pending crossing owns one specific walk command.
const taproom=(()=>{
 const [,x,z,h,[u,v]]=streetHouses[0];
 const door=[x-.401*h/5.42,z+.18],outside=[u,v],inside=[0,4.45];
 const entry=$('innDoor'),exit=$('innExit');
 let pending=null,cross=null,home=null,hall=null,expires=0;
 const party=()=>[player,townies[0],townies[1]];
 // The floor plans meet at the sill. Keep the camera and walking poses
 // relative to this origin until all three walkers have crossed it.
 const sill=5.22, duration=.96;
 // Both backgrounds stay put. Only overlap them while the party
 // crosses the sill, with one set of characters above both views.
 const firstView=.30,lastView=.65;
 function relative(x,z,room){
  return room?[x,z-sill]:[x-door[0],z-door[1]]
 }
 function view(room){
  const [cx,cz]=cameraCenter();
  return {center:relative(cx,cz,room),yaw:Math.atan2(-rightZ,rightX),
   pitch:Math.atan2(tilt,rise),eye,reach,size:lens*scale}
 }
 function start(){
  aim=approach=pending=null;
  endPat();
  const out=!!realm.indoor,members=party();
  const source=view(out);
  if(!out){
   home={controller:realm,lens,tgtLens,streetView,blend,layer};
   hall.clearTrail()
  }
  const end=out?outside:[0,3.58];
  // Evaluate the real destination projection, including the player's zoom
  // and heading. Restore simulation state before the first rendered frame.
  const saved={realm,lookX,lookZ,lens};
  realm=out?home.controller:hall;[lookX,lookZ]=end;
  lens=out?home.lens:10.45;
  setCamera(out?curve(home.blend,0,1):1);
  const target=view(!out);
  ({realm,lookX,lookZ,lens}=saved);
  setCamera(curve(blend,0,1));
  const paths=members.map((p,i)=>{
   const start=relative(p.x,p.z,out);
   const side=i===0?0:i===1?1:-1;
   const x=end[0]+partySpacing*side;
   const z=end[1]+(out ? .142*side : i ? .25 : 0);
   const finish=relative(x,z,!out);
   return {p,start,finish,side,point:start.slice()}
  });
  cross={out,elapsed:0,amount:+out,source,target,paths,actors:source,center:source.center};
  document.body.classList.add('passing');
  $('innText').hidden=true;
  can.focus({preventScroll:true})
 }
 function align(room){
  const dx=room?0:door[0],dz=room?sill:door[1];
  realm=room?hall:home.controller;
  layer=room?3:home.layer;
  for(const {p,point} of cross.paths){
   p.x=dx+point[0];p.z=dz+point[1]
  }
 }
 function useView(view){
  rightX=Math.cos(view.yaw);rightZ=-Math.sin(view.yaw);
  tilt=Math.sin(view.pitch);rise=Math.cos(view.pitch);
  eye=view.eye;reach=view.reach;lens=view.size;scale=1;
  cross.center=view.center
 }
 function center(){
  const [cx,cz]=cross.center;
  return realm.indoor?[cx,cz+sill]:[cx+door[0],cz+door[1]]
 }
 function finish(){
  const {out}=cross;
  align(!out);
  if(out){
   ({lens,tgtLens,streetView,blend}=home);home=null
  }else{
   lens=tgtLens=10.45;streetView=true;blend=1;
   $('dispatch').hidden=true
  }
  lookX=player.x;lookZ=player.z;cross=null;
  setCamera(curve(blend,0,1));
  $('camera').lastElementChild.textContent=streetView?'街景':'俯瞰';
  document.body.classList.toggle('indoors',!out);
  document.body.classList.remove('passing');
  $('locName').textContent=realm.name(player.x,player.z)
 }
 function request(action){
  if(!realm||fight||cross||realm.active||layer<2)return;
  const dest=action==='enter'?outside:action==='leave'?inside:barSeat;
  goTo(...dest);hideHint();can.focus({preventScroll:true});
  if(aim)pending={action,dest,path:aim}
 }
 const barSeat=[-.68,-.77];
 function update(){
  if(!pending){
   if(!realm?.indoor&&(movingKeys.has('ArrowUp')||movingKeys.has('KeyW'))&&
    Math.abs(player.x-door[0])<.37&&player.z<=v&&visible())start();
   if(realm?.indoor&&Math.abs(player.x)<1.05&&player.z>4.59&&(movingKeys.has('ArrowDown')||movingKeys.has('KeyS')))start();
   return
  }
  const {dest,path,action}=pending;
  if(aim===path&&!pat&&!fight)return;
  pending=null;
  if(aim||pat||fight||realm.active||layer<2||Math.hypot(player.x-dest[0],player.z-dest[1])>.12)return;
  if(action==='bar'){
   player.dir=2;player.direction=Math.PI;
   $('innText').hidden=false;expires=time+3.7
  }else start()
 }
 function advanceCross(){
  const c=cross;
  const t=Math.min(1,(c.elapsed+=dt)/duration);
  c.amount=c.out?1-t:t;
  // Interpolate only the party projection between the captured endpoints.
  // Never add a third zoom, angle or focus target at the door.
  const a=c.source,b=c.target,k=curve(t,0,1);
  c.actors={
   center:a.center.map((x,i)=>mix(x,b.center[i],k)),
   yaw:mix(a.yaw,b.yaw,k),pitch:mix(a.pitch,b.pitch,k),
   eye:mix(a.eye,b.eye,k),reach:mix(a.reach,b.reach,k),size:mix(a.size,b.size,k)
  };
  useView(c.actors);
  for(const {p,side,start,finish,point} of c.paths){
   const lag=side===0 ? 0 : side>0 ? .098 : .164;
   const walk=clamp((t-lag)/(.91-lag*.55),0,1);
   const u=walk*.67+curve(walk,0,1)*.33;
   // Pull in at the jamb, fan out on the carpet. Preserve the gait phase.
   const x=mix(start[0],finish[0],u);
   const nx=mix(x,side*.58,Math.sin(Math.PI*u)**2),nz=mix(start[1],finish[1],u);
   const dx=nx-point[0],dz=nz-point[1],d=Math.hypot(dx,dz);
   p.moving=d>.0003;p.step+=d/.265;
   p.dir=c.out?0:2;
   p.direction=p.dir*Math.PI/2+Math.atan2(c.out?dx:-dx,Math.abs(dz)+.0001)*.55;
   point[0]=nx;point[1]=nz
  }
  align(c.out);
  advanceWeather(dt);animateFigures();
  if(t>=1)finish()
 }
 // Use the last background's light and depth maps for the party.
 function drawCross(draw,drawParty){
  const c=cross;
  function background(room){
   align(room);
   useView(room===c.out?c.source:c.target);
   draw()
  }
  try{
   if(c.amount<lastView)background(false);
   if(c.amount>firstView)background(true);
   useView(c.actors);
   drawParty()
  }finally{
   align(c.out);useView(c.actors)
  }
 }
 function visible(){
  return !!realm&&!realm.indoor&&!realm.active&&realm.zoom<.06&&!fight&&!cross&&layer>1&&
   player.z>z+.16&&rightX>.25&&Math.hypot(player.x-u,player.z-v)<11.9
 }
 function pin(px,py,pz){
  const [cx,cz]=cameraCenter(),dx=px-cx,dz=pz-cz;
  const d=dz*rightX-dx*rightZ,q=reach/((reach-(py-eye)*tilt-d*rise)*lens*scale);
  return [.5+q*(rightX*dx+rightZ*dz)*can.height/can.width,.5-q*(rise*(py-eye)-tilt*d)]
 }
 function doorAt(e){
  if(!visible())return false;
  const r=can.getBoundingClientRect(),[a,b]=pin(door[0],.7,door[1]);
  const size=Math.abs(pin(door[0],1.49,door[1])[1]-b)*r.height;
  return Math.abs(e.clientX-r.left-a*r.width)<Math.max(13,size*.91)&&
   Math.abs(e.clientY-r.top-b*r.height)<Math.max(16,size*1.3)
 }
 function ui(){
  entry.hidden=true;exit.hidden=true;
  if(realm?.indoor){
   exit.hidden=!!cross;
   if(time>expires)$('innText').hidden=true
  }else if(visible()&&pending?.action!=='enter'){
   const [a,b]=pin(door[0],1.85,door[1]);
   if(a*can.clientWidth>45&&(1-a)*can.clientWidth>45&&b>.13&&b<.78){
    entry.hidden=false;entry.style.left=a*100+'%';entry.style.top=b*100+'%'
   }
  }
 }
 entry.onclick=()=>request('enter');
 exit.onclick=()=>request('leave');
 function insideClick(e){
  const r=can.getBoundingClientRect();
  const [a,b]=pin(0,.04,4.77),[bx,by]=pin(-.62,.81,-1.95);
  const sx=(e.clientX-r.left)/r.width,sy=(e.clientY-r.top)/r.height;
  const unit=r.height/(lens*scale);
  if(Math.abs(sx-a)*r.width<1.27*unit&&(sy-b)*r.height>-.55*unit)return 'leave';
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
   if((code==='KeyE'||code==='Enter')&&visible()&&Math.hypot(player.x-u,player.z-v)<1.85){
    request('enter');return true
   }
   return false
  }
  if(code==='Escape'||code==='KeyR'){request('leave');return true}
  if(code==='Enter'||code==='KeyE'){
   if(Math.hypot(player.x,player.z-inside[1])<2.3){request('leave');return true}
   if(Math.hypot(player.x-barSeat[0],player.z-barSeat[1])<3.5){request('bar');return true}
  }
  return ['KeyM','KeyG','KeyC','KeyT','KeyN','Digit1','Digit2','Digit3'].includes(code)
 }
 return {prepare(){hall??=makeTavern()},center,drawCross,request,doorAt,insideClick,key,update,advanceCross,ui,
  cancel(){pending=null;$('innText').hidden=true},
  get locked(){return !!cross},
  get opacity(){return cross?curve(cross.amount,firstView,lastView):1},
  get overlap(){return !!cross&&cross.amount>firstView&&cross.amount<lastView},
  get amount(){return cross?.amount??(realm?.indoor?1:0)},
  get open(){return cross?curve(cross.amount,0,.22):0}
 }
})();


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
  glow(x,1.976,-4.752,.848,1.653,.049,[.362,.757,1.14]);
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
 // An elevated strip of floor behind the counter keeps the keeper visible.
 wood(-.66,.196,-3.378,6.476,.38,1.49,trim);
 for(const x of [-4.59,4.52]){
  for(let j=0;j<4;j++)pot(x-.485+.077*j,.894,1.34+(x>0?.28:0)-.27+.059*(j%2),.076,.044,.06,j%2?wine:[.97,.661,.191])
 }
 const room=mesh();
 for(const [x,z,w,d] of shade)shadow(x,.027,z,w,d,.722);
 shadow(-.68,.024,-1.48,4.84,1.37,.662);
 const ao=mesh();
 const patrons=[{style:3,lift:.396,x:-.654,z:-3.45,dir:0,step:0},{style:4,x:-5.284,z:-.329,dir:1,step:0,facing:.53},{style:2,x:5.68,z:-.68,dir:3,step:0,facing:-.78}];
 for(const p of patrons)block(p.x,p.z,.311,.311);
 function fire(old){
  const halo=(x,y,z,d,c)=>card(x,y-d/2,z,d,d,10,c,[-1,-1,1,1]);
  for(const [x,y,z,d] of lamps)halo(x,y,z+.02,d,[.266+.061*Math.sin(8*time+z),.163,.056]);
  halo(5.05,.816,-3.51,3.211,[.441+.078*Math.sin(8.6*time),.21,.043]);
  halo(-5.9,2.15,-4.429,3.81,[.046,.104,.216]);
  for(let i=0;i<31;i++){
   const f=(time*.49+i*.413)%1;
   halo(5.05+.655*Math.sin(i*43+f),.48+f*1.258,-3.52,.077,[2.83,1.174,.22])
  }
  return mesh(old)
 }
 return tavernFloor(room,ao,fire,patrons,obstacles)
}

function tavernFloor(room,ao,fire,patrons,obstacles){
 const free=(x,z)=>Math.abs(x)<7.28&&z> -4.442&&z<4.748&&
  !obstacles.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d);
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

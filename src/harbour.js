// Port geometry is streamed in the same ten-unit cells as the houses.
// Only upright pieces can dissolve. Decking stays solid under the party.
function buildHarbour(plan,frustum,local){
 const tau=Math.PI*2,sides=[-1,1],sin=Math.sin,cos=Math.cos;
 const iron=[.124,.144,.161],pitch=[.232,.162,.155],oak=[.699,.437,.239],teak=[.856,.586,.327];
 const brass=[1.021,.684,.242],flax=[.891,.723,.482],ivory=[.992,.925,.751],oxide=[.767,.185,.113];
 const slate=[.479,.487,.463],stone=[.772,.731,.647],jade=[.129,.449,.431],deep=[.072,.218,.271];
 const ASHLAR=67,OPTIC=68,VERDIGRIS=47;
 const wood=(a,b,w,c=oak)=>beam(a,b,w,c,TIMBER);
 // Strip rope as two crossed ribbons; thin enough to read as cord and
 // visible edge-on from either of the reversible camera angles.
 function cord(p,q,sag=.12,w=.024,c=flax,n=6){
  const at=t=>[mix(p[0],q[0],t),mix(p[1],q[1],t)-4*t*(1-t)*sag,mix(p[2],q[2],t)];
  const delta=q.map((v,i)=>v-p[i]);
  const d=unit([delta[2],0,-delta[0]]);
  const side=d[0]||d[2]?d:[1,0,0];
  const up=unit([side[2]*delta[1],side[0]*delta[2]-side[2]*delta[0],-side[0]*delta[1]]);
  for(let i=0;i<n;i++){
   const a=at(i/n),b=at((i+1)/n);
   for(const axis of [up,side])quad(plus(a,axis,-w/2),plus(b,axis,-w/2),plus(b,axis,w/2),plus(a,axis,w/2),[0,.88,.45],c)
  }
 }
 function drum(x,z,y,h,r,R,c,id=3,n=10){
  frustum(x,z,y,h,r,R,n,c,id);
  if(R>0)frustum(x,z,y+h,.001,R,0,n,c,id)
 }
 function lantern(x,y,z,k){
  const layer=(a,h,r,R,c)=>drum(x,z,y+a*k,h*k,r*k,R*k,c,3,8);
  layer(-.246,.083,.191,.227,iron);
  frustum(x,z,y-.163*k,.35*k,.151*k,.179*k,8,[1.97,1.217,.363],11);
  for(let j=0;j<4;j++){
   const a=(j+.5)*tau/4;
   beam([x+.154*k*sin(a),y-.17*k,z+.154*k*cos(a)],[x+.18*k*sin(a),y+.197*k,z+.18*k*cos(a)],.032*k,iron,3)
  }
  layer(.187,.055,.246,.246,brass);layer(.242,.166,.263,.064,deep);layer(.405,.098,.051,.026,brass);
  lanterns.push([x,y,z+.142*k])
 }
 function pennant(x,y,z,k){
  const at=(u,v)=>[x-k*u,y+k*(.091*sin(7*u)-.376*v*(1-.61*u)-.132*u),z+.176*k*sin(6*u)];
  for(let j=0;j<6;j++){
   const a=j/6,b=(j+1)/6;
   quad(at(a,1),at(b,1),at(b,0),at(a,0),[.16,.27,.949],j===1?brass:oxide,CANVAS_CLOTH,[a,0,b,1])
  }
  tri(at(1,.5),at(1,1),at(1.31,1.31),[0,.25,.941],oxide,3)
 }
 const [lx,lz]=portSite.tower;
 plan.block(lx,lz,1.53,1.53);
 plan.block(lx,lz-.13,1.717,1.59);
 entrances.push([lx,lz+1.56,.728,1.94,lx,lz+1.998]);
 local(lx,lz,9.7,()=>sceneryPiece(()=>{
  const ring=(y,h,r,R,c,id=3)=>drum(lx,lz,y,h,r,R,c,id,20);
  const pt=(a,y,r,u=0)=>[lx+r*sin(a)+u*cos(a),y,lz+r*cos(a)-u*sin(a)];
  function masonry(y,h,r,R,rows,count,c){
   for(let j=0;j<24;j++){
    const a=tau*j/24,b=tau*(j+1)/24;
    quad(pt(a,y,r),pt(b,y,r),pt(b,y+h,R),pt(a,y+h,R),unit([sin((a+b)/2),(r-R)/h,cos((a+b)/2)]),
     c,ASHLAR,[j*count/24,0,(j+1)*count/24,rows])
   }
  }
  // Flared footing, salt-stained plinth and a single oxblood daymark.
  ring(-.67,.852,1.91,1.719,slate,STONE);
  ring(.182,.094,1.727,1.681,stone,STONE);
  masonry(.276,1.72,1.551,1.312,7,14,slate);
  ring(1.983,.135,1.39,1.354,stone,STONE);
  masonry(2.118,1.151,1.275,1.16,5,13,ivory);
  masonry(3.269,1.037,1.16,1.056,4,13,oxide);
  masonry(4.306,1.159,1.056,.94,5,13,ivory);
  for(const [y,r] of [[3.233,1.19],[4.306,1.086],[5.409,.991]])ring(y,.065,r,r-.003,y>5?slate:stone);
  // Tangent-plane arched openings. Recesses and trim follow the taper.
  function arch(a,y,r,w,h,door){
   const at=(u,v,d=0)=>pt(a,y+v,r-v*(door?.133:.1)+d,u),n=[sin(a),.108,cos(a)];
   const face=(l,b,t,top,d,c,id=3)=>quad(at(l,b,d),at(t,b,d),at(t,top,d),at(l,top,d),n,c,id);
   const lip=door?.144:.071;
   face(-w,0,w,h,.022,pitch);
   for(let j=0;j<10;j++){
    const rim=(j,k,d)=>at(k*cos(tau*j/20),h+k*sin(tau*j/20),d);
    tri(at(0,h,.025),rim(j,w,.025),rim(j+1,w,.025),n,door?deep:brass,door?3:11);
    const out=lip*(j===4||j===5?1.34:1);
    quad(rim(j,w,.072),rim(j,w+out,.072),rim(j+1,w+out,.072),rim(j+1,w,.072),n,mul(stone,j%2?1:.842));
    beam(rim(j,w,.08),rim(j+1,w,.08),.044,iron,3)
   }
   for(const s of sides){
    beam(at(s*(w+lip*.5),0,.031),at(s*(w+lip*.5),h,.031),lip,stone,STONE);
    beam(at(w*s,0,.079),at(w*s,h,.079),.049,iron,3)
   }
   if(door){
    for(let j=0;j<7;j++)face(-w+j*.12,.017,-w+j*.12+.112,h,.04,j%2?deep:mul(jade,.66),TIMBER);
    for(const v of [.143,.846]){
     face(-w,v,.233,v+.064,.069,iron);
     for(const u of [-.312,.166])face(u,v+.01,u+.044,v+.052,.072,brass)
    }
    const knob=t=>at(.238+.068*cos(t),.527+.077*sin(t),.081);
    for(let j=0;j<8;j++)beam(knob(j*tau/8),knob((j+1)*tau/8),.031,brass,3);
    for(const s of sides)beam(at(0,h,.048),at(.27*s,h+.293,.048),.032,brass,3)
   }else{
    face(-w+.03,.031,w-.03,h,.046,[1.169,.786,.369],27);
    face(-.017,0,.017,h+w,.06,iron);
    face(-w,h*.51,w,h*.51+.037,.063,iron)
   }
   beam(at(-w-lip,-.014,.092),at(w+lip,-.014,.092),.091,stone,STONE)
  }
  arch(0,.247,1.573,.42,1.07,true);
  for(const a of [0,1.571,3.142,4.712]){
   arch(a,2.387,1.267,.178,.551,false);arch(a,4.543,1.047,.148,.462,false)
  }
  for(const s of sides){
   const [x,y,z]=pt(.589*s,1.381,1.416);
   lantern(x,y,z,.698)
  }
  // Carved corbels, iron gallery and a brass handrail.
  ring(5.471,.19,1.053,1.363,slate,STONE);
  ring(5.661,.111,1.515,1.515,iron);ring(5.772,.064,1.541,1.529,mul(brass,.771));
  ring(5.835,.015,1.464,1.457,pitch,TIMBER);
  for(let j=0;j<20;j++){
   const a=j*tau/20,b=(j+1)*tau/20;
   if(!(j%2))beam(pt(a,5.089,.932),pt(a,5.633,1.406),.117,slate,STONE);
   beam(pt(a,5.786,1.408),pt(a,6.467,1.408),.053,iron,3);
   for(const h of [6.072,6.441])beam(pt(a,h,1.408),pt(b,h,1.408),h>6.4?.052:.032,h>6.4?brass:iron,3)
  }
  // Lantern drum. Recess the bright lens behind open mullions.
  ring(5.85,.164,.872,.87,deep);ring(6.014,.072,.919,.921,brass);
  frustum(lx,lz,6.086,1.046,.691,.691,16,ivory,OPTIC);
  for(let j=0;j<12;j++){
   const a=tau*j/12;
   beam(pt(a,6.065,.821),pt(a,7.159,.821),.073,iron,3);
   for(const h of [6.216,6.924])beam(pt(a,h,.81),pt(a+tau/12,h,.81),.032,brass,3)
  }
  lanterns.push([lx-.357,6.597,lz+.647]);
  ring(7.131,.095,1.123,1.177,iron);ring(7.226,.071,1.195,1.188,brass);
  const cap=[[7.297,1.209],[7.443,.991],[7.799,.716],[7.99,.317],[8.183,.144]];
  for(let j=1;j<cap.length;j++){
   const [y,r]=cap[j-1],[v,R]=cap[j];
   frustum(lx,lz,y,v-y,r,R,20,mul(jade,.9+.069*j),VERDIGRIS);
   for(let i=0;i<10;i++)beam(pt(i*tau/10,y,r+.012),pt(i*tau/10,v,R+.012),.038,deep,3)
  }
  ring(8.182,.12,.183,.132,brass);ring(8.302,.716,.044,.026,iron);
  ring(9.018,.159,.079,.008,brass);pennant(lx,8.991,lz,1.33)
 }));
 local(lx,lz,3,()=>{
  for(const [distance,width,top] of portSite.steps)box(lx,top-.048,lz+distance,width,.096,.302,stone,STONE);
  castShadows.push([lx,.022,lz,2.33,2.193,.651])
 });

 // Slipway and T-head. Keep the midpoint of each span clear for the party.
 const [start,join,north,south]=portSite.pier,[,end,head,tail]=portSite.landing;
 const l=start-.16,r=end+.24,b=north-.239,f=south+.239,a=join-.18,g=head-.235,h=tail+.235;
 const {deckY}=portSite;
 const pile=(x,z,tall=false)=>{
  plan.block(x,z,.177,.177);
  local(x,z,2.9,()=>sceneryPiece(()=>{
   const top=tall?1.586:.699;
   frustum(x,z,-2.24,1.1,.164,.147,9,[.218,.249,.159],TIMBER);
   drum(x,z,-1.14,top+1.14,.15,.139,oak,TIMBER,9);
   for(const y of [-.318,.231,top-.143])frustum(x,z,y,.081,.158,.159,9,iron,3);
   for(let j=0;j<3;j++)frustum(x,z,.336+j*.054,.048,.156,.156,9,j===1?flax:mul(flax,.72),3);
   drum(x,z,top,.048,.154,.133,tall?brass:teak);
   if(tall)lantern(x,top+.268,z,1.03)
  }))
 };
 function edge(p,q,n,lamps=[],sag=true){
  const pt=(i,y)=>[mix(p[0],q[0],i/n),y,mix(p[1],q[1],i/n)];
  const [x,,z]=pt(n/2,0),len=Math.hypot(q[0]-p[0],q[1]-p[1]);
  for(let j=0;j<n;j++){
   const [u,,v]=pt(j,0);pile(u,v,lamps.includes(j))
  }
  local(x,z,len*.5+1,()=>{
   wood(pt(0,-.234),pt(n,-.234),.217,pitch);
   wood(pt(0,-.111),pt(n,-.111),.081,teak);
   for(let j=0;j<n;j++){
    for(const s of sides)wood(pt(j+(s<0?.056:.944),-1.292),pt(j+.5,-.282),.134,oak);
    if(sag)cord(pt(j,.458),pt(j+1,.458),.178,.049)
   }
  })
 }
 edge([l,b],[a,b],4,[0,3]);
 edge([a,b],[a,g],1,[],false);
 edge([a,g],[r,g],2,[0]);
 edge([r,g],[r,h],4);
 edge([r,h],[a,h],2,[0]);
 edge([a,h],[a,f],1,[],false);
 edge([a,f],[l,f],4,[],false);
 pile(l,f,true);
 function decking(x1,x2,z1,z2,along){
  const rng=plantRandom(x1,z1),width=along?z2-z1:x2-x1,len=along?x2-x1:z2-z1;
  const n=Math.round(width/.278),w=width/n;
  const at=(u,y,v)=>[x1+(along?u:v),y,z1+(along?v:u)];
  box(...at(len/2,-.224,width/2),x2-x1,.204,z2-z1,pitch,TIMBER);
  for(let i=0;i<n;i++){
   const v=(i+.5)*w;
   const seam=len>4?.28+.41*rng():1;
   for(const [p,q] of (seam===1?[[0,len]]:[[0,len*seam],[len*seam,len]])){
    const d=q-p-.019,y=deckY-.075-.007*rng();
    box(...at((p+q)/2,y,v),along?d:w-.015,.15,along?w-.015:d,mul([.801,.623,.457],.853+.29*rng()),TIMBER);
    // Countersunk iron pins in pairs at the joists.
    for(const u of [p+.182,q-.182])box(...at(u,deckY,v),.047,.01,.049,pitch,3)
   }
  }
 }
 decking(l,a,b,f,false);decking(a,r,g,h,true);
 function barrel(x,y,z,k){
  const band=(v,d,R,S,c,id=3)=>frustum(x,z,y+v*k,d*k,R*k,S*k,12,c,id);
  band(0,.376,.278,.336,oak,TIMBER);band(.376,.379,.336,.278,teak,TIMBER);
  for(const v of [.054,.346,.624,.746]){
   const w=.353-.145*Math.abs(v-.375);
   band(v,.047,w,w,iron)
  }
  drum(x,z,y+.752*k,.028*k,.27*k,.27*k,oak,TIMBER);
  for(let i=-1;i<2;i++)box(x+i*.127*k,y+.786*k,z,.012*k,.009,.392*k,pitch,3)
 }
 function crate(x,y,z,k,fish){
  const plank=(u,v,w,W,H,D,c=oak)=>box(x+u*k,y+v*k,z+w*k,W*k,H*k,D*k,c,TIMBER);
  plank(0,.225,0,.73,.389,.596,pitch);
  for(const s of sides){
   for(const t of sides)plank(s*.338,.26,t*.288,.081,.488,.081,teak);
   for(let j=0;j<3;j++){
    plank(0,.098+j*.16,.312*s,.706,.128,.057,j%2?teak:oak);
    plank(.363*s,.098+j*.16,0,.043,.128,.511)
   }
  }
  if(fish){
   for(let j=-2;j<=2;j++){
    const u=x+.116*k*j,v=y+(.457+.034*cos(j*2))*k;
    const fin=(a,d)=>[u+a*k,v,z+d*k];
    beam(fin(-.022,-.158),fin(.026,.143),.102*k,j%2?[.692,.871,.883]:[.307,.619,.684],3);
    tri(fin(0,-.093),fin(-.073,-.253),fin(.038,-.232),[0,1,0],slate,3);
    box(u+.021*k,v+.052*k,z+.126*k,.031,.014,.034,iron,3)
   }
  }else{
   for(let j=-2;j<=2;j++)plank(.137*j,.447,0,.129,.062,.597,j%2?teak:oak);
   for(const s of sides)wood([x-.316*k,y+.069*k,z+.349*k*s],[x+.312*k,y+.441*k,z+.349*k*s],.069*k,teak)
  }
 }
 for(const [x,z,k,kind] of [[43.39,3.124,.99,0],[44.19,3.081,.88,1],[44.811,3.053,.733,1],
   [45.394,.949,.769,0],[44.821,.966,.82,0],[51.056,-1.164,1.041,0],[53.028,-.212,.821,2],
   [52.949,4.962,1.04,2],[53.112,4.211,.785,0],[50.984,5.073,.828,1]]){
  plan.block(x,z,.436*k,.38*k);
  local(x,z,1.4,()=>sceneryPiece(()=>{
   if(!kind)barrel(x,deckY,z,k);
   else crate(x,deckY,z,k,kind===1);
   if(kind===2)crate(x,deckY+.5*k,z,.82*k,true)
  }))
 }
 function coil(x,z,k){
  const point=t=>[x+k*(.113+.011*t)*cos(t),.077+.053*k*(t/16),z+k*(.099+.01*t)*sin(t)];
  for(let j=0;j<38;j++)beam(point(j*.5),point((j+1)*.5),.041*k,flax,3);
  cord(point(19),[x+.64,.087,z+.16],.033,.039)
 }
 local(47.7,2.03,5,()=>{
  coil(46.614,3.082,.984);coil(51.125,-.424,.864);
 });
 local(47,.59,1.92,()=>sceneryPiece(()=>{
  // White cork floats and a hanging diamond mesh strung between piles.
  const net=(u,v)=>[45.96+u*2.04,.241+v*1.187-.223*sin(u*3.142),.536+.174*sin(v*3.142)];
  for(const u of [0,1])wood(net(u,0),net(u,1.15),.075,pitch);
  for(let i=0;i<11;i++)for(let j=0;j<6;j++){
   const strand=(j+i)%2;
   cord(net(i/11,(j+strand)/6),net((i+1)/11,(j+1-strand)/6),0,.018,flax,1)
  }
  for(let i=0;i<11;i++){
   const [x,y,z]=net(i/11,1);
   cord(net(i/11,1),net((i+1)/11,1),0,.033,teak,1);
   drum(x,z,y-.054,.113,.059,.061,i%3?ivory:oxide,3,6)
  }
  // Four canvas grips on a red ring.
  const at=j=>[47.003+.278*cos(tau*j/20),.788+.278*sin(tau*j/20),.768];
  for(let j=0;j<20;j++)beam(at(j),at(j+1),.102,j%5?oxide:ivory,3)
 }));
 // Swinging arm and wooden sheave over the north berth. Windlass and
 // stays are on the seaward side of the clear central walkway.
 const craneX=53.03,craneZ=-1.191;
 plan.block(craneX,craneZ,.433,.415);
 local(craneX,craneZ,4.86,()=>sceneryPiece(()=>{
  const pt=(a,y,d=0)=>[craneX+.967*a-.255*d,y,craneZ+.255*a+.967*d];
  drum(craneX,craneZ,deckY,.181,.463,.427,iron);
  drum(craneX,craneZ,.226,.266,.366,.338,oak,TIMBER);
  drum(craneX,craneZ,.492,.106,.37,.353,brass);
  wood(pt(0,.59),pt(0,3.481),.287,oak);
  for(const y of [.65,2.34,3.19,3.45])drum(craneX,craneZ,y,.104,.227,.226,iron,3,8);
  for(const s of sides){
   wood(pt(-.44,2.425,s*.201),pt(2.37,3.134,s*.201),.14,teak);
   wood(pt(.008,1.019,s*.153),pt(1.365,2.841,s*.153),.118,oak);
   cord(pt(0,3.481,s*.119),pt(2.224,3.121,s*.156),.051,.042,iron)
  }
  const roller=(u,y,d,r,t,w,c)=>{
   const rim=(i,f)=>pt(u+r*cos(tau*i/12),y+r*sin(tau*i/12),d+t*f);
   for(let i=0;i<12;i++){
    quad(rim(i,-1),rim(i+1,-1),rim(i+1,1),rim(i,1),[cos(tau*i/12),sin(tau*i/12),0],c);
    if(w)for(const s of sides)tri(rim(i,s),rim(i+1,s),pt(u,y,d+t*s),mul([-.255,0,.967],s),w,3)
   }
  };
  roller(0,1.367,.343,.244,.177,oak,oak);
  for(const d of [.191,.522])roller(0,1.367,d,.339,.039,iron,iron);
  for(let i=0;i<5;i++)roller(0,1.367,.227+i*.06,.265,.027,null,i%2?flax:mul(flax,.714));
  roller(0,1.367,.627,.096,.095,brass,brass);
  wood(pt(0,1.367,.705),pt(-.187,1.125,.705),.057);
  wood(pt(-.187,1.125,.668),pt(-.187,1.125,.922),.076,pitch);
  roller(2.17,3.103,0,.187,.15,iron,brass);
  cord(pt(-.26,1.391,.313),pt(-.314,2.574,.152),0,.047);
  cord(pt(-.314,2.574,.152),pt(2.143,3.286),.045,.046);
  cord(pt(2.337,3.112),pt(2.337,1.297),0,.049);
  roller(2.337,1.207,0,.12,.079,oak,brass);
  const hook=i=>pt(2.192+.132*cos(i*tau/11),.954+.152*sin(i*tau/11));
  beam(pt(2.337,1.175),hook(0),.059,iron,3);
  for(let i=0;i<7;i++)beam(hook(-i),hook(-i-1),.047,iron,3)
 }));

 // A plank-built hull described by sections along the keel. The lapstrakes
 // widen at the gunwales and rise again at the stem. Use the same sections
 // for the frames and rub rail, so nothing pokes through on the reverse view.
 function boat(x,z,k,yaw,paint,rig,mooring){
  const p=(u,y,v=0)=>[x+k*(cos(yaw)*u-sin(yaw)*v),-1.7+y*k,z+k*(sin(yaw)*u+cos(yaw)*v)];
  const normal=(u,y,v)=>unit([cos(yaw)*u-sin(yaw)*v,y,sin(yaw)*u+cos(yaw)*v]);
  const sections=[[-2.18,.317,.876],[-1.65,.643,.761],[-.86,.779,.691],[.13,.811,.677],[1.04,.696,.751],[1.779,.412,.922],[2.441,.017,1.164]];
  const hull=(i,t,s)=>{const [u,w,H]=sections[i];return p(u*(.826+.174*t),-.166+t*(H+.166),s*w*(.316+.684*Math.sqrt(t)))};
  local(x,z,6.6*k,()=>sceneryPiece(()=>{
   const start=geo.length;
   const profile=[0,.29,.51,.718,.793,.931,1],dyes=[pitch,oak,paint,ivory,paint,teak];
   for(const s of sides){
    for(let i=0;i<6;i++){
     const rail=(j,t)=>hull(j,t,s);
     for(let j=0;j<6;j++){
      const lo=profile[j],hi=profile[j+1];
      quad(rail(i,lo),rail(i+1,lo),rail(i+1,hi),rail(i,hi),
       normal((sections[i][1]-sections[i+1][1])*1.1,-.223,s),dyes[j],j>1?3:TIMBER,[0,.7*j,.397,.7*j+.141])
     }
     wood(rail(i,1),rail(i+1,1),.083*k,teak);
     if(i>0)wood(rail(i,.326),rail(i,.967),.066*k,pitch);
     const [u,w]=sections[i],[v,d]=sections[i+1];
     quad(p(u,.269),p(v,.269),p(v,.269,d*.79*s),p(u,.269,w*.79*s),[0,1,0],oak,TIMBER)
    }
   }
   quad(hull(0,0,-1),hull(0,0,1),hull(0,1,1),hull(0,1,-1),normal(-1,0,0),paint);
   wood(hull(6,0,1),p(2.56,1.349),.119*k,pitch);
   for(const i of [1,2,3,4]){
    const [u,w,h]=sections[i];
    for(const du of [-.072,.072])wood(p(u+du,h-.126,-.91*w),p(u+du,h-.126,.91*w),.132*k,teak)
   }
   for(const s of sides){
    cord(p(-1.86,.926,.545*s),p(.08,.793,.824*s),.268*k,.029*k,flax);
    for(let j=0;j<4;j++){
     const u=-1.61+j*.417,v=(.738+.041*j)*s;
     const q=p(u,.626-.133*sin(.86*j),v);
     drum(q[0],q[2],q[1],.183*k,.084*k,.073*k,j%2?ivory:oxide,3,7)
    }
   }
   if(rig){
    const tip=p(.246,4.651);
    wood(p(.246,.281),tip,.091*k,pitch);
    wood(p(-1.982,1.156),p(.391,1.291),.074*k,teak);
    cord(p(-2.091,.896),tip,.079*k,.024*k);
    cord(p(2.554,1.338),tip,.088*k,.024*k);
    // Broad gaff sail and a small jib cut in curved panels with a
    // reinforced foot, dyed selvage and a pair of stitched reef rows.
    function sail(left){
     const cloth=(u,v)=>{
      const l=left?mix(-1.864,-.687,v):.392;
      const r=left?.126:mix(2.262,.485,v);
      const y=left?mix(1.247+.109*u,3.33+.864*u,v):mix(1.212+.156*u,3.968,v);
      return p(mix(l,r,u),y-.149*sin(Math.PI*u)*(1-v),(.091+.363*sin(Math.PI*u)*sin(.465+v*2.241))*(left?1:-1))
     };
     const rows=[0,.048,.136,.393,.644,.846,1];
     for(let i=0;i<7;i++)for(let j=0;j<6;j++){
      const a=i/7,b=(i+1)/7,v=rows[j],w=rows[j+1];
      const c=j===0?paint:j===1?oxide:left?ivory:[.988,.722,.394];
      quad(cloth(a,v),cloth(b,v),cloth(b,w),cloth(a,w),normal((a-.5)*(left?1:-1),.275,1),
       mul(c,i%2?1:.938),CANVAS_CLOTH,[a,1-w,b,1-v]);
      if(left&&(j===3||j===4))cord(cloth(a,v),cloth(b,v),0,.014*k,flax,1)
     }
     for(const v of [0,1])for(let j=0;j<7;j++)cord(cloth(j/7,v),cloth((j+1)/7,v),0,.036*k,flax,1);
     if(left)wood(cloth(0,1),cloth(1,1),.072*k,oak)
    }
    sail(true);sail(false);
    pennant(...tip,.864*k)
   }else{
    for(const s of sides){
     wood(p(-1.574,.975,.51*s),p(1.191,.927,.442*s),.069*k,teak);
     wood(p(-1.986,.979,.512*s),p(-1.52,.975,.51*s),.144*k,oak)
    }
    const [u,y,v]=p(-.371,.327);
    barrel(u,y,v,k*.737)
   }
   // Retain the wood / canvas material while marking the moving vertices.
   for(let i=start+8;i<geo.length;i+=12)geo[i]=geo[i]===CANVAS_CLOTH?71:geo[i]+70;
   if(mooring)cord(p(1.93,1.031,.296),mooring,.279,.037,flax,10)
  }))
 }
 boat(48.478,-2.686,1.054,.152,deep,true,[50.31,.385,-1.875]);
 boat(49.12,5.972,.866,1.581,oxide,false,[50.30,.395,5.993]);
 boat(56.68,4.147,1.17,.976,jade,true,[53.74,.41,5.993]);
 boat(56.926,-7.42,.949,.227,oxide,true);
 // Small orange corks describe the last safe line of pots inside the fog.
 local(56,0,12,()=>{
  for(let j=0;j<11;j++){
   const x=55.63+.78*sin(.725*j),z=-12.452+2.41*j;
   if(Math.abs(z-4.147)<3.52||Math.abs(z+7.42)<1.44)continue;
   frustum(x,z,-1.916,.342,.123,.156,8,oxide,73);
   frustum(x,z,-1.574,.174,.156,.037,8,ivory,73)
  }
 });

 // Layer broken slabs along the tide line. The largest blocks belong under
 // the beacon, with a shingle margin and low plants on the landward side.
 for(const [from,to,count] of [[-8.23,.433,65],[3.74,13.55,61]]){
  const rng=plantRandom(49,from);
  local(45,(from+to)*.5,8,()=>{
   function rock(x,z,y,r){
    const n=6,rot=rng()*tau,aspect=.575+.393*rng(),drop=Math.min(-.082,y-r*1.594);
    const ring=Array.from({length:n},(_,j)=>{
     const a=rot+tau*j/n,d=.788+.431*rng();
     return [sin(a)*d,cos(a)*d*aspect,rng()-.49]
    });
    const point=(j,d,h)=>[x+r*(d*ring[j][0]+.165*h),y+r*(h+.148*ring[j][2]),z+r*d*ring[j][1]];
    const base=j=>[x+r*ring[j][0],drop,z+r*ring[j][1]];
    const col=mul([.489,.493,.463],.723+.59*rng());
    for(let j=0;j<n;j++){
     const k=(j+1)%n,side=unit([ring[j][0]+ring[k][0],.24,ring[j][1]+ring[k][1]]);
     quad(base(j),base(k),point(k,1,0),point(j,1,0),side,col,STONE);
     quad(point(j,1,0),point(k,1,0),point(k,.72,.416),point(j,.72,.416),unit(plus(side,[0,.614,0])),col,STONE);
     tri(point(j,.72,.416),point(k,.72,.416),[x,y+.443*r,z],[.171,.971,-.036],mul(col,1.143),STONE)
    }
   }
   for(let j=0;j<count;j++){
    const z=mix(from,to,j/count),d=rng()-.34,beacon=z< -1.95&&z> -6.2;
    const x=plan.sea(z)+d,r=.204+rng()*(beacon?.651:.382);
    rock(x,z,-.121-Math.max(0,d)*2.28,r);
    if(j%3===1)rock(x+.612,z+.371,-1.817,.551+rng()*.388);
    if(j%2===0){
     const u=x-d-.702-.54*rng();
     if(!plan.solid(u,z,.21)&&plan.roads(u,z)<.756){
      rock(u,z,-.039,.091+.19*rng());
      undergrowth(3,u-.19,z,.21+.288*rng(),0,.952,u,z,false);
      if(j%6===0)blossom(u-.163,0,z,.316,[1.104,.846,.531],rng)
     }
    }
   }
  })
 }
}

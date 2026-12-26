// The south heading runs up-screen. A negative value is the excavated side
// of the rock. The floor triangles, cliff courses and walk mask share it.
function minePlan(){
 const obstacles=[];
 const cuts=[
  [0,15,0,9,3],[-4,8,4,8,4.9],
  [-4,8,-14,5,2.8],[4,8,14,5,2.8],
  [-15,3,-15,-2,5.93],[15,3,15,-2,5.93],
  [-14,-5,-4,-8,2.6],[14,-5,4,-8,2.6],
  [-3,-8,3,-8,3.8],[0,-9,0,-18,3.34],
  [0,-18,0,-18,4.69]
 ].map(([x,z,u,v,r])=>[x,z,u-x,v-z,r,1/((x-u)**2+(z-v)**2||1)]);
 function rock(x,z){
  let f=99;
  for(let i=0;i<cuts.length;i++){
   const [a,b,dx,dz,r,inv]=cuts[i],s=clamp(((x-a)*dx+(z-b)*dz)*inv,0,1);
   const u=x-a-s*dx,v=z-b-s*dz;
   f=Math.min(f,Math.sqrt(u*u+v*v)-r)
  }
  return f+.26*Math.sin(z*1.86+x*.77)+.175*Math.cos(x*2.38-z*1.11)+.123*Math.sin(4.5*x+z*3.9)
 }
 function bridge(x,z){return Math.abs(x)<1.48&&z> -6&&z<4.3}
 function free(x,z){
  if(Math.abs(x)>21||z>15||z< -18.8||Math.abs(x)<4.6&&z< -18.15)return false;
  if(!bridge(x,z)&&rock(x,z)>-.32)return false;
  return !obstacles.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d)
 }
 function block(x,z,w,d){obstacles.push([x,z,w+.17,d+.17])}
 return {rock,bridge,free,block}
}

const mineSites=[
 // Walking point, label, worker, shift report. Nothing leads out to the south.
 [0,14.4,'北矿口'],
 [2.86,8.74,'交班所','记工员','早班的铜矿已经过秤了。沿左边的岔轨走，正好能赶上装下一车。'],
 [-14,1,'铜矿采场','采矿人','青绿的那一道就是铜脉。听见绞盘响就让一让，矿斗要上来了。'],
 [14.92,1.264,'排水工坊','轮匠','暗河一涨，水就往南巷里渗。这架轮子连夜都得转。'],
 [0,-8,'南巷岔口'],
 [0,-17.33,'南线施工处','领工','白线是下一段要凿的轮廓。南坡还隔着厚岩，封雾前得再往前赶几丈。']
];

function makeMine(){
 const plan=minePlan(),{rock,block}=plan;
 const rand=plantRandom(71,23),rr=(a,b)=>mix(a,b,rand()),sides=[-1,1];
 const oak=[.66,.39,.222],cedar=[.9,.609,.347],tar=[.307,.197,.17],iron=[.305,.327,.37],
  steel=[.678,.715,.742],brass=[.931,.6,.22],slate=[.426,.447,.506],ochre=[.653,.485,.362],
  copper=[.85,.413,.198],chalk=[.972,.883,.7],red=[.831,.161,.119],jade=[.133,.844,.743];
 const SEAM=47,FLOOR=48,POOL=49,CRYSTAL=50,FALL=51,METAL=52;
 const lamps=[],pools=[],dust=[],shades=[];
 const ao=(x,z,w,d,a=.79)=>shades.push([x,.017,z,w,d,a]);
 const wood=(x,y,z,w,h,d,c=oak)=>box(x,y,z,w,h,d,c,TIMBER);
 const bar=(p,q,w,c=oak)=>beam(p,q,w,c,TIMBER);
 const metal=(x,y,z,w,h,d,c=iron)=>box(x,y,z,w,h,d,c,METAL);
 function normal(a,b,c){
  const [x,y,z]=plus(b,a,-1),[u,v,w]=plus(c,b,-1);
  return unit([y*w-z*v,z*u-x*w,x*v-y*u])
 }
 // Faceted boulders, ore and the chipped tips of prismatic veins.
 function lump(x,y,z,r,h,c,id=SEAM,lean=0,aspect=.84){
  const n=id===CRYSTAL?5:6,phase=rr(0,pi),tip=[x+lean,y+h,z-.07*r];
  const band=[],base=[];
  for(let i=0;i<n;i++){
   const a=i*2*pi/n+phase,u=Math.cos(a)*r*rr(.78,1.17),v=Math.sin(a)*r*aspect;
   base.push([x+u,y,z+v]);
   band.push([x+u*.78+lean*.66,y+h*rr(.52,.79),z+v*.83])
  }
  for(let i=0;i<n;i++){
   const j=(i+1)%n,a=base[i],b=base[j],d=band[i],e=band[j];
   quad(b,a,d,e,normal(b,a,d),mul(c,rr(.78,1.19)),id);
   tri(e,d,tip,normal(e,d,tip),mul(c,rr(1,1.32)),id)
  }
 }
 // Cut each tile on the zero contour. Neighbouring edges use identical
 // samples so there are no cracks in either the lake bank or the cliff.
 const step=.65;
 function corner(x,z){return [x,z,rock(x,z)]}
 function profile([x,z]){
  const dx=rock(x+.58,z)-rock(x-.58,z),dz=rock(x,z+.58)-rock(x,z-.58);
  const [u,v]=unit([dx,dz]);
  const back=curve(-v,-.52,.66);
  const bank=Math.abs(x)<8.55&&z> -5.13&&z<3.91;
  // Short edges facing the camera are cut down to reveal the floor.
  const roomLip=curve(z,9.9,12.42);
  const h=bank?.17:mix(.19,(1-.92*roomLip)*(4.61+.68*Math.cos(x*1.55-z*.52)+.75*Math.sin(z*1.31+x*.82)),back);
  const point=(w,y)=>{
   // The outer crown must never project inwards over the narrow heading.
   const mask=z< -11.65&&z> -20.1&&Math.abs(x)>2.6;
   const end=mask&&u*x<0?x:x+u*w;
   return [end,y,z+v*w]
  };
  const r=.17*Math.cos(z*6+x*3);
  return {h,u,v,bank,levels:[point(-.035,-1.8),[x,0,z],point(.28+r,h*.231),point(.15+r,h*.415),point(.61-r,h*.66),point(.5+r,h*.88),point(.98-r,h),point(2.35,h*.93),point(3.96,h*.58)]}
 }
 function cliff(a,b){
  const f=profile(a),g=profile(b);
  for(let i=0;i<f.levels.length-1;i++){
   if(i>1&&f.bank&&g.bank)break;
   if(i>0&&Math.abs(a[0])<2.21&&a[1]>-6.6&&a[1]<4.3)break;
   const p=f.levels[i],q=g.levels[i],u=g.levels[i+1],v=f.levels[i+1];
   const c=mul(slate,[.69,.79,.95,1.03,.91,.82,.5,.193][i]*rr(.83,1.18));
   for(const [l,m,n] of [[p,q,u],[p,u,v]]){
    let norm=normal(l,m,n);
    if(norm[0]*f.u+norm[2]*f.v>0)norm=mul(norm,-1);
    tri(l,m,n,norm,c,SEAM)
   }
  }
  if(rand()<.46&&!(Math.abs(a[0])<2.18&&a[1]>-6.6&&a[1]<4.3)){
   const [x,z]=a;
   const r=rr(.12,.52);
   lump(x,-.09,z,r,r*rr(.62,1.68),rand()<.18?ochre:slate);
   if(!f.bank)ao(x,z,r*1.73,r*1.47,.61);
   if(f.h>2.6&&rand()<.51){
    const w=rr(.34,.95);
    lump(x+.09*f.u,.02,z+.09*f.v,w,w*rr(1.3,3.31),mul(slate,rr(.65,1.25)),SEAM,rr(-.25,.25))
   }
  }
 }
 function tile(poly){
  const floor=[],edge=[];
  for(let i=0;i<3;i++){
   const [x,z,d]=poly[i],[u,v,e]=poly[(i+1)%3];
   if(d<=0)floor.push([x,0,z]);
   if((e<=0)!==(d<=0)){
    const t=d/(d-e),a=mix(x,u,t),b=mix(z,v,t);
    edge.push([a,b]);floor.push([a,0,b])
   }
  }
  for(let i=2;i<floor.length;i++)tri(floor[0],floor[i-1],floor[i],[0,1,0],white,FLOOR);
  if(edge.length===2)cliff(...edge)
 }
 for(let i=-35;i<35;i++)for(let j=-37;j<30;j++){
  const x=i*step,z=j*step,a=corner(x,z),b=corner(x+step,z),c=corner(x+step,z+step),d=corner(x,z+step);
  tile([a,b,c]);tile([c,d,a])
 }
 quad([-10,-.88,5],[11,-.88,5],[11,-.88,-6],[-10,-.88,-6],[0,1,0],white,POOL);
 for(let i=0;i<880;i++){
  const x=rr(-21,21),z=rr(-22,16),d=rock(x,z);
  if(d>0||Math.abs(x)<1.85&&z<4.3&&z> -5.96||d< -1.38&&rand()<.81)continue;
  const r=rr(.022,.133)*(d< -1.4?.59:1);
  lump(x,-.025,z,r,r*.831+.024,mul(rand()<.72?slate:ochre,rr(.69,1.31)));
  if(r>.085)ao(x,z,r*1.45,r*1.27)
 }
 // Ring with a real axle, rim and radial spokes.
 function wheel(x,y,z,r,angle,n=12,wooden=false){
  const at=(a,h)=>[x+Math.cos(a)*r*h,y+Math.sin(a)*r*h,z];
  for(let j=0;j<n;j++){
   const a=angle+2*pi*j/n,p=at(a,1),q=at(a+2*pi/n,1);
   beam(p,q,r*.146,wooden?cedar:iron,wooden?TIMBER:METAL);
   if(j%2===0)bar(at(a,0),p,.123*r,wooden?oak:steel);
   if(wooden){
    beam(plus(p,[0,0,.093]),plus(q,[0,0,.093]),.047,iron,METAL);
    beam(at(a,1),at(a,1.18),.166,cedar,TIMBER);
    box(p[0],p[1],z+.115,.065,.065,.076,brass,METAL)
   }
  }
  metal(x,y,z,r*.36,r*.36,r*.441);
  metal(x,y,z+r*.24,r*.18,r*.18,r*.14,brass)
 }
 // Rail gauge matches the approach outside. Sleepers follow curve tangents.
 function rails(points,deck=false){
  for(let j=1;j<points.length;j++){
   const [x,z]=points[j-1],[u,v]=points[j];
   const length=Math.hypot(u-x,v-z),n=Math.round(length/.474),dx=(u-x)/length,dz=(v-z)/length;
   const at=(t,r,h)=>[x+dx*t+dz*r,h,z+dz*t-dx*r];
   for(let k=0;k<n&&!deck;k++){
    const t=(k+.51)*length/n;
    bar(at(t,-.736,.017),at(t,.736,.017),.113,mul(oak,rr(.63,1.03)));
    if(k%2===0)for(const s of sides)metal(...at(t,s*.57,.084),.065,.043,.065)
   }
   for(const s of sides){
    const r=s*.476;
    beam(at(-.03,r,.082),at(length+.03,r,.082),.084,iron,METAL);
    beam(at(-.035,r,.124),at(length+.035,r,.124),.042,steel,METAL)
   }
  }
 }
 rails([[0,15.72],[0,4.2]]);
 rails([[0,4.2],[0,-5.84]],true);
 rails([[0,-5.84],[0,-15.76]]);
 rails([[0,10.81],[-.65,9.46],[-1.92,8.43],[-4,7.89],[-9,6.52],[-12.6,5.52],[-14.84,4.22],[-15.69,2.64],[-15.69,-2.98]]);
 for(let i=0;i<35;i++)wood(0,.001,4.11-i*.289,rr(3.29,3.48),.134,.273,mul(oak,rr(.72,1.24)));
 for(const s of sides){
  wood(s*1.41,-.156,-.8,.28,.27,10.1,tar);
  for(let i=0;i<=5;i++){
   const z=4.07-1.965*i,x=s*1.59;
   wood(x,-.48,z,.169,2.43,.169);
   metal(x,.656,z,.194,.077,.19,brass);
   if(i>0){
    bar([x,-.16,z],[x,-1.17,z+1.965],.14,tar);
    for(let j=0;j<5;j++){
     const tie=q=>[x,.57-.122*Math.sin(pi*q),z+1.965*q];
     beam(tie(j/5),tie((j+1)/5),.032,cedar,3)
    }
   }
  }
 }
 // Iron-bound props and suspended lamps. Store the actual emitter positions
 // for both the stone shader and the sprites around the flame.
 function lamp(x,y,z,power=1){
  lamps.push([x,y,z,power]);
  for(const s of sides){
   metal(x,y+s*.179,z,.267,.064,.26,iron);
   metal(x,y+s*.137,z,.206,.024,.211,brass);
   metal(x+s*.084,y,z+.086,.016,.28,.019,iron)
  }
  metal(x,y+.24,z,.11,.081,.11,brass);
  box(x,y,z,.172,.267,.166,[1.82,1.18,.437],11)
 }
 function timber(x,z,h){
  wood(x,h/2,z,.242,h,.26);
  wood(x-.057,h/2,z+.137,.054,h,.019,cedar);
  for(const y of [.13,.33,h-.36,h-.19]){
   metal(x,y,z,.274,.092,.289);
   metal(x,y,z+.156,.048,.047,.026,brass)
  }
  block(x,z,.159,.159);ao(x,z,.52,.42)
 }
 function rib(x,z,w,h,side,light=true){
  sceneryPiece(()=>{
   for(const s of sides){
    timber(x+w*s,z,h);
    bar([x+w*s,h-1.16,z],[x+(w-.95)*s,h-.091,z],.172,cedar);
    metal(x+s*w,h-.887,z+.12,.097,.097,.086,steel)
   }
   wood(x,h,z,2*w+.68,.3,.315,oak);
   wood(x,h+.168,z,2*w+.52,.071,.381,cedar);
   for(let i=-1;i<=1;i++){
    metal(x+i*w,h,z,.188,.334,.355);
    metal(x+i*w,h,z+.18,.068,.064,.042,brass)
   }
   if(light){
    const u=x+side*(w-.68);
    beam([u,h,z+.2],[u,h-.694,z+.2],.026,iron,3);
    lamp(u,h-.89,z+.2,1.13)
   }
  })
 }
 function sag(a,b,drop,thick=.034){
  const at=t=>plus(plus(a,plus(b,a,-1),t),[0,-4*t*(1-t)*drop,0]);
  for(let i=0;i<10;i++)beam(at(i/10),at((i+1)/10),thick,tar,3)
 }
 function crate(x,z,w,y=0){
  wood(x,y+.47*w,z,w*.94,w*.9,w*.94,tar);
  for(let i=-2;i<=2;i++){
   wood(x+i*.178*w,y+.48*w,z+.477*w,.171*w,.81*w,.033,oak);
   wood(x,y+.941*w,z+i*.19*w,w,.036,.181*w,oak)
  }
  for(const s of sides){
   wood(x+s*.453*w,y+.47*w,z,.114*w,.97*w,w,cedar);
   wood(x,y+(.47+s*.402)*w,z,w,.104*w,w*1.07,cedar);
   for(const t of sides)metal(x+s*.453*w,y+(.47+t*.402)*w,z+.544*w,.052,.052,.039)
  }
  bar([x-.37*w,y+.12*w,z+.515*w],[x+.37*w,y+.821*w,z+.515*w],.074,cedar);
  if(!y){block(x,z,w*.525,w*.54);ao(x,z,w,.76*w)}
 }
 function boards(x,z,w=2.15){
  for(let j=0;j<4;j++)for(let i=-1;i<=1;i++)
   wood(x+rr(-.092,.09),.065+.12*j,z+.194*i,w,.112,.179,mul(cedar,rr(.81,1.08)));
  for(const s of sides)metal(x+s*w*.28,.253,z,.061,.514,.616);
  ao(x,z,w*.77,.62);block(x,z,w/2,.3)
 }
 function cart(x,z,full){
  sceneryPiece(()=>{
   for(const s of sides)for(const f of sides){
    const u=x+s*.497,v=z+f*.443;
    metal(u,.216,v,.123,.312,.312);
    metal(u+s*.057,.214,v,.05,.126,.125,brass)
   }
   wood(x,.377,z,1.218,.172,1.596,tar);
   for(const s of sides){
    for(let j=0;j<4;j++){
     wood(x+s*(.5+j*.023),.491+j*.129,z,.083,.118,1.435,oak);
     wood(x,.491+j*.129,z+s*(.657+j*.023),1.11+j*.038,.118,.088,cedar)
    }
    for(const f of sides){
     metal(x+s*.524,.693,z+f*.747,.091,.638,.095);
     for(const h of [.526,.871])metal(x+s*.524,h,z+f*.807,.056,.054,.048,brass)
    }
    metal(x,.975,z+s*.753,1.268,.086,.103);
    metal(x+s*.594,.975,z,.108,.086,1.53)
   }
   if(full)for(let i=0;i<32;i++)
    lump(x+rr(-.435,.435),.857,z+rr(-.6,.6),rr(.134,.245),rr(.193,.434),i%4?slate:copper,i%7?SEAM:CRYSTAL);
   ao(x,z,1,1.19);block(x,z,.62,.8)
  })
 }
 function vein(x,y,z,size,mint=true){
  const tint=mint?[.166,.667,.615]:[.732,.376,.18];
  for(let i=0;i<11;i++){
   const s=rr(-1,1);
   lump(x+s*size*.78,y,z+rr(-.29,.23)*size,rr(.097,.24)*size,(1-.45*Math.abs(s))*size*rr(.49,1.064),mul(tint,rr(.47,1.23)),CRYSTAL,s*.43*size)
  }
  pools.push([x,y+size*.45,z,size,mint])
 }
 function desk(x,z,map){
  for(const s of sides)for(const f of sides)wood(x+s*.929,.403,z+f*.339,.113,.806,.119);
  for(let j=-2;j<=2;j++)wood(x,.83,z+j*.183,2.26,.112,.18,cedar);
  box(x,.898,z,1.15,.019,.69,chalk,3);
  if(map){
   for(const s of sides){
    beam([x+s*.312,.917,z+.284],[x+s*.1,.917,z-.236],.018,red,3);
    wood(x+s*.571,.933,z,.073,.082,.766,chalk)
   }
   metal(x,.924,z,.055,.051,.62,red)
  }else{
   for(let i=0;i<6;i++)for(const s of sides)metal(x+s*.276,.91,z+(i-2.5)*.083,.363,.005,.017,tar)
  }
  lamp(x+.826,1.103,z-.124,.57);
  block(x,z,1.12,.48);ao(x,z,1.58,.76)
 }
 // Shift house with a shingled canopy, punched time tags and a brazier.
 for(const s of sides)timber(4.8+1.665*s,6.59,2.93);
 for(let j=-8;j<=8;j++)wood(4.8+j*.199,1.39,5.236,.189,2.801,.124,mul(oak,rr(.62,1.04)));
 block(4.8,5.82,1.72,.65);
 for(let i=0;i<4;i++){
  const z=5.12+i*.55,y=3.24-i*.143;
  for(let j=0;j<12;j++){
   const x=2.766+.37*j;
   bar([x,y,z],[x,y-.149,z+.579],.36,mul([.277,.433,.445],rr(.7,1.37)))
  }
 }
 wood(4.8,2.624,7.306,4.61,.161,.186,cedar);
 wood(4.8,1.717,5.373,2.8,1.341,.111,tar);
 for(let i=0;i<9;i++)for(let j=0;j<3;j++){
  metal(3.691+i*.273,1.371+j*.339,5.45,.057,.062,.058);
  if((i+j*3)%5!==0)metal(3.691+i*.273,1.294+j*.339,5.501,.158,.201,.031,(i+j)%3?brass:chalk)
 }
 desk(4.61,7.334,false);
 crate(6.924,8.491,1.015);crate(6.972,8.42,.674,.971);crate(6.126,8.849,.571);
 boards(3.96,10.925);crate(-4.982,10.361,.762);
 cart(-15.69,2.36,true);
 cart(0,-12.65,false);
 // Central trestle. Timber posts only at its two landings leave a vista.
 rib(0,13.76,2.33,3.27,-1);rib(0,4.225,2.054,3.5,1);
 rib(0,-5.67,2.057,3.59,-1);
 for(const s of sides){
  sag([2.05*s,3.23,4.22],[2.05*s,3.24,-5.67],1.184);
  lamp(1.591*s,.95,s>0?-1.834:.14,.74)
 }
 for(const [x,z,s] of [[-5.09,5.99,1],[-9.7,7.769,-1],[9.379,4.678,1],[-8.5,-6.024,-1],[8.74,-6.24,1],[-18.9,3.64,1],[18.72,3.36,-1],[-4.05,-9.68,1]]){
  sceneryPiece(()=>{
   timber(x,z,2.584);wood(x+s*.264,2.42,z,1.104,.129,.142,cedar);
   bar([x,1.81,z],[x+s*.579,2.424,z],.099);
   lamp(x+s*.671,1.97,z,1.05)
  })
 }
 // Hoisting headframe, ropes, sheaves, a narrow ladder and cage rails.
 const hx=-12.25,hz=-2.65;
 block(hx,hz,1.53,.817);ao(hx,hz,2.6,1.55);
 for(const s of sides){
  timber(hx+s*1.396,hz,4.88);
  bar([hx+s*1.376,3.743,hz],[hx+s*1.919,.04,hz-.677],.173,cedar);
  bar([hx+s*1.35,2.725,hz],[hx+s*.52,3.77,hz],.167);
  metal(hx+s*.886,1.95,hz,.049,3.9,.041,steel)
 }
 for(const h of [3.68,4.67])wood(hx,h,hz,3.77,.24,.279,cedar);
 for(const h of [3.92,4.24])wood(hx,h,hz,3.256,.094,.106);
 for(let i=-5;i<=5;i++)wood(hx+i*.318,3.486,hz,.3,.127,.994);
 for(let i=0;i<11;i++)wood(hx+1.69,.17+.318*i,hz+.188,.571,.069,.122,cedar);
 for(const s of sides)wood(hx+1.69+s*.259,1.86,hz+.173,.071,3.74,.083);
 lamp(hx-1.358,2.637,hz+.39,1.18);
 for(const s of sides)wheel(hx+s*.609,4.683,hz+.31,.492,0);
 sag([hx-.62,5.11,hz+.31],[-18.119,3.89,-3.203],.528);
 for(const [x,z,size,mint] of [[-18.13,-3.3,1.69,true],[-16.069,-5.98,1.18,false],[-13.66,-5.86,1.12,true],[-19.835,.86,.94,false],[-10.018,1.21,.81,true],[-6.879,-3.82,1.09,true],[6.91,-3.81,.777,true],[3.852,3.56,.52,true],[-4.91,3.118,.66,true]]){
  const y=Math.abs(x)<8?-.752:0;
  lump(x,y,z,size*.858,size*.451,slate);
  for(let j=0;j<8;j++)lump(x+rr(-size,size),y,z+rr(.15,.63)*size,rr(.093,.312)*size,rr(.087,.463)*size,j%4?slate:copper);
  vein(x,y+size*.251,z,size,mint);
  if(y===0)block(x,z,size*.91,size*.59)
 }
 for(let i=0;i<26;i++){
  const x=rr(-18.1,-14.27);
  lump(x,0,-4.54+rr(-.631,.29),rr(.196,.494),rr(.337,1.363),i%4?ochre:copper)
 }
 block(-16.11,-4.738,2.26,.753);
 crate(-18.42,1.77,.911);crate(-18.39,1.78,.642,.862);
 boards(-12.48,4.947);
 lamp(-18.48,1.756,1.81,.864);
 // Water race, pump wheel and hearth for reshoeing the picks.
 const wx=10.24,wz=-1.625,wy=1.143;
 block(wx,wz,2.037,.897);ao(wx,wz,2.1,1.68);
 for(const s of sides){
  timber(wx+s*1.746,wz,3.575);
  wood(wx,3.58,wz+s*.41,4.658,.192,.172);
  wood(wx-1.3,3.746,wz+s*.463,2.089,.305,.087,cedar)
 }
 for(let i=0;i<4;i++){
  const x=8.07+i*.19;
  quad([x,-.87,wz+.53],[x+.196,-.87,wz+.53],[x+.29,3.709,wz+.45],[x+.1,3.709,wz+.45],[0,0,1],white,FALL)
 }
 lamp(wx+1.782,2.7,wz+.28,1.2);
 for(let i=0;i<9;i++){
  const x=14.61+i*.38;
  box(x,1.44,-5.8,.365,2.88,.837,slate,STONE);
  if(i<2||i>6)box(x,1.473,-5.163,.362,2.945,.648,ochre,STONE)
 }
 for(let i=0;i<5;i++)box(16.11,3.007+i*.317,-5.742,3.39-i*.492,.309,1.68-i*.188,slate,STONE);
 box(16.11,.415,-4.921,2.63,.841,1.492,iron,STONE);
 for(let i=0;i<24;i++)lump(rr(15.31,16.91),.81,rr(-5.21,-4.41),.212,rr(.143,.493),[1.46,.397,.072],11);
 lamps.push([16.11,1.541,-4.493,2.51]);
 block(16.13,-5.251,1.86,1.178);ao(16.12,-4.82,2.42,1.628);
 wood(15.73,.284,-2.86,.776,.568,.749);
 metal(15.73,.715,-2.86,.52,.379,.61);metal(15.73,.927,-2.86,1.09,.148,.62,steel);
 block(15.73,-2.86,.578,.327);ao(15.73,-2.86,.87,.68);
 crate(18.66,-1.021,.854);crate(18.01,-1.872,.723);boards(12.81,4.08);
 vein(18.75,0,-3.647,1.035);block(18.74,-3.647,.9,.56);
 // The newest heading ends in unbroken stone. Chalk marks the next cut.
 for(const z of [-11.12,-14.49,-17.89]){
  if(z> -17)rib(0,z,2.63,3.62,z===-14.49?1:-1);
  else for(const s of sides){
   timber(s*2.63,z,3.951);
   bar([s*2.63,2.431,z],[s*2.63,3.78,z+1.174],.174,cedar)
  }
  for(const s of sides){
   wood(s*2.63,3.779,z+1.735,.184,.19,3.795,cedar);
   sag([s*2.67,3.1,z],[s*2.67,3.1,z+3.38],.478)
  }
 }
 for(let j=-6;j<=6;j++){
  const x=j*.626;
  lump(x,-.07,-21.363,.966,rr(4.23,6.2),mul(slate,1.04));
  lump(x,0,-20.79,.742,rr(1.3,3.36),mul(ochre,.89))
 }
 // Project a broken chalk arch onto a freshly dressed face.
 for(let i=-4;i<=4;i++)for(let j=0;j<7;j++){
  const z=-20.083+rr(-.066,.061);
  box(i*.712+(j%2)*.218,.371+j*.726,z,.73,.752,.711,mul([.615,.573,.533],rr(.83,1.11)),SEAM)
 }
 const mark=(x,y)=>[x,y,-19.637];
 for(const s of sides){
  for(let j=0;j<7;j++)beam(mark(s*2.03,.291+j*.247),mark(s*2.03,.433+j*.247),.048,[1.053,.946,.661],11);
  for(let i=0;i<5;i++)metal(s*(.43+i*.364),1.657,-19.616,.142,.048,.057,chalk)
 }
 for(let j=0;j<26;j++){
  const at=t=>mark(2.03*Math.cos(pi*t/26),1.948+1.763*Math.sin(pi*t/26));
  beam(at(j),at(j+.717),.052,[1.053,.946,.661],11)
 }
 for(const s of sides)beam(mark(s*.272,1.417),mark(-s*.272,1.925),.076,[.902,.201,.104],11);
 for(let j=0;j<66;j++){
  const x=rr(-3.37,3.37),z=rr(-19.731,-18.331);
  lump(x,-.033,z,rr(.127,.439),rr(.18,.74)*(1+.5*Math.abs(x)),rand()<.38?slate:ochre)
 }
 for(let j=0;j<4;j++)wood(.11,.044,-15.934-j*.484,1.49,.092,.177,cedar);
 for(const s of sides){
  for(const t of sides)bar([s*1.976,.074,-18.21+t*.304],[s*1.976,1.015,-18.21-t*.081],.105,cedar);
  wood(1.095*s,.748,-18.02,2.136,.171,.112,red);
  for(let j=0;j<5;j++){
   const x=s*(.28+j*.386);
   const a=[x-.115,.679,-17.958],b=[x+.115,.679,-17.958];
   tri(b,a,[x,.411,-17.935],[0,0,1],j%2?chalk:red,3)
  }
  lamp(s*1.952,1.178,-18.178,.798)
 }
 desk(3.026,-16.379,true);
 boards(-3.287,-16.169,1.99);
 crate(3.791,-8.812,.893);crate(4.568,-8.595,.625);boards(-2.694,-7.323,1.981);
 // Supplies are clustered against the walls. Leave the worn centre of
 // each passage clear for the three walkers and the moving equipment.
 function cask(x,z,r){
  const h=r*2.54,n=12;
  const p=(u,y,w)=>[x+Math.cos(u*pi*2/n)*w*r,y*h,z+Math.sin(u*pi*2/n)*w*r];
  for(let i=0;i<n;i++){
   const color=mul(cedar,rr(.645,1.13));
   function stave(a,b,wa,wb,c,id){
    const m=p(i,a,wa),o=p(i,b,wb),l=p(i+.99,b,wb);
    quad(m,o,l,p(i+.99,a,wa),normal(m,o,l),c,id,[0,0,.093,.36])
   }
   stave(0,.51,.84,1,color,TIMBER);stave(.51,1,1,.84,color,TIMBER);
   for(const [y,w] of [[.06,.889],[.27,.966],[.72,.967],[.9,.91]])stave(y,y+.061,w,w,iron,METAL);
   tri(p(i,1,.838),[x,h,z],p(i+1,1,.838),[0,1,0],oak,TIMBER)
  }
  for(const s of sides)wood(x+s*r*.27,h+.006,z,.028,.036,r*1.49,tar);
  block(x,z,r,r);ao(x,z,r*1.86,r*1.62)
 }
 function coil(x,y,z,r){
  for(let j=0;j<3;j++)for(let k=0;k<16;k++){
   const p=a=>[x+(r+.044*j)*Math.cos(a*pi/8),y+.024*j,z+(r+.044*j)*Math.sin(a*pi/8)];
   beam(p(k),p(k+1),.041,cedar,3)
  }
 }
 function pickaxe(x,y,z,s=1){
  bar([x-.19*s,y+.03,z+.105],[x+.16*s,y+.941,z],.048,cedar);
  for(const i of sides)beam([x+.129*s,y+.881,z],[x+.129*s+.286*i,y+.856-.108*s*i,z+.042],.081,steel,METAL)
 }
 // Repeated cloth badges, cut to a fork at the hem. The two diagonal
 // handles and the bent points are the local miners' mark.
 function pennant(x,y,z,s){
  const at=(u,h)=>[x+u*s,y+h*s,z],n=[0,0,1];
  wood(x,y+.022,z,.967*s,.063,.075,cedar);
  const cloth=[.581,.097,.117];
  quad(at(-.35,-.93),at(.35,-.93),at(.35,0),at(-.35,0),n,cloth,CANVAS_CLOTH);
  for(const k of sides){
   tri(at(0,-.927),at(.35*k,-1.219),at(.35*k,-.927),n,cloth,3);
   const stitch=(a,b,w,c)=>beam(plus(at(...a),[0,0,.024]),plus(at(...b),[0,0,.024]),w*s,c,3);
   stitch([.302*k,-.036],[.302*k,-1.117],.019,brass);
   stitch([-.164*k,-.71],[.127*k,-.314],.038,chalk);
   stitch([.018*k,-.228],[.228*k,-.407],.061,brass);
   stitch([.228*k,-.407],[.235*k,-.485],.036,brass)
  }
  metal(x,y-.813*s,z+.038,.071*s,.077*s,.022,brass)
 }
 function ladder(x,z,h){
  for(const s of sides)bar([x+.27*s,0,z+.392],[x+.27*s,h,z],.072,cedar);
  for(let i=1;i<h/.263;i++)wood(x,.263*i,z+.424*(1-i*.263/h),.598,.062,.077,oak);
  block(x,z+.194,.291,.21)
 }
 // The assay counter. A little brass balance, ledger and a line of hooks.
 wood(4.728,.165,6.511,2.973,.33,.81,tar);
 wood(4.796,2.274,5.454,2.889,.098,.123,cedar);
 for(const s of sides)bar([4.8+s*1.66,1.652,6.659],[4.8+s*.805,2.59,6.87],.103);
 for(let j=-4;j<=4;j++){
  const x=4.8+j*.471;
  wood(x,2.453,7.312,.393,.174,.163,mul(cedar,j%2?.765:1.03));
  metal(x,2.586,7.409,.049,.052,.035,brass)
 }
 pennant(6.119,2.483,7.466,.93);
 metal(3.766,1.185,7.347,.045,.554,.042,brass);
 metal(3.766,1.452,7.347,.742,.033,.041,brass);
 for(const s of sides){
  const u=3.766+s*.298;
  for(const f of sides)beam([u,1.455,7.347],[u+f*.129,1.117,7.347],.016,iron,3);
  metal(u,1.097,7.348,.277,.049,.192,brass)
 }
 cask(7.191,7.441,.353);cask(-5.96,9.969,.432);cask(-5.46,9.49,.259);
 coil(4.05,.517,10.94,.176);pickaxe(6.514,0,9.243);
 // Loaded siding with a hand brake by the switch.
 const bx=-4.657,bz=8.926;
 metal(bx,.078,bz,.54,.148,.362);
 bar([bx,.178,bz],[bx-.291,1.061,bz],.054,iron);
 metal(bx-.266,1.026,bz,.142,.149,.156,red);
 block(bx,bz,.263,.149);ao(bx,bz,.591,.361);
 // Heavy cable over the water, brass stays underneath the decking.
 for(const s of sides){
  for(let j=0;j<5;j++){
   const z=-5.682+j*1.966;
   metal(1.583*s,.171,z,.179,.078,.203);
   metal(1.338*s,.083,z,.126,.075,.127);
   beam([1.54*s,-.695,z],[.957*s,-.146,z],.117,tar,TIMBER)
  }
  sag([s*2.05,3.11,4.226],[s*2.05,3.126,-5.687],1.319,.024)
 }
 // The hoist's winch, ore tubs and a loaded shelf high in the rock.
 pennant(-11.16,3.603,-2.091,.965);
 cask(-10.85,.951,.367);cask(-11.63,.818,.308);coil(-12.291,.052,.53,.324);
 cask(-19.077,2.456,.334);pickaxe(-17.873,0,2.286);pickaxe(-18.32,0,2.312,-1);
 for(let i=0;i<7;i++)wood(-15.633,2.346,-6.118+i*.178,4.413,.122,.168,oak);
 for(const x of [-17.607,-16.17,-13.731]){
  wood(x,1.874,-5.156,.153,3.748,.185,cedar);
  bar([x,.984,-5.501],[x,2.282,-4.912],.154);
  metal(x,2.311,-5.039,.291,.19,.156)
 }
 for(const y of [2.89,3.42])wood(-15.711,y,-5.098,4.331,.074,.119);
 sag([-17.61,3.819,-5.111],[-13.72,3.723,-5.111],.567);
 crate(-14.37,-5.543,.769,2.425);crate(-15.176,-5.574,.608,2.438);
 ladder(-14.16,-4.914,2.814);
 for(let i=0;i<50;i++){
  const x=rr(-18.393,-14.672),z=rr(-4.422,-3.243);
  lump(x,-.024,z,rr(.041,.155),rr(.095,.286),i%3?ochre:jade,i%3?SEAM:CRYSTAL)
 }
 // Small corbels, firebrick arch and a hood above the repair hearth.
 for(const s of sides){
  for(let j=0;j<5;j++)box(16.113+s*1.113,.212+j*.408,-4.484,.414,.396,.583,ochre,STONE);
  metal(16.118+s*1.126,1.934,-4.414,.526,.132,.775);
  metal(16.118+s*1.126,1.961,-3.985,.118,.079,.093,brass)
 }
 for(let j=0;j<13;j++){
  const pt=(f,r)=>[16.114+r*Math.cos(pi*f/13),1.766+.842*r*Math.sin(pi*f/13),-4.206];
  beam(pt(j,1.123),pt(j+.985,1.123),.377,mul(ochre,j%2?.722:1.06),STONE)
 }
 metal(16.108,2.942,-4.346,3.329,.176,.516);
 metal(16.108,3.026,-4.37,3.46,.044,.553,brass);
 for(let j=0;j<8;j++)metal(14.676+j*.412,2.934,-4.069,.079,.078,.084,brass);
 wood(17.907,1.19,-3.451,.949,.118,.288,tar);
 for(let i=0;i<3;i++){
  wood(17.584+i*.309,.664,-3.244,.059,.929,.064,cedar);
  metal(17.584+i*.309,1.273,-3.219,.258,.183,.225,steel)
 }
 block(17.91,-3.427,.53,.236);
 for(const s of sides){
  wood(10.23+s*1.203,.56,-1.109,.172,1.109,.278,tar);
  bar([10.23+s*1.203,.1,-1.11],[10.238,1.137,-1.046],.134,cedar)
 }
 for(let i=0;i<8;i++)metal(12.496,.167+.311*i,-2.498,.291,.315,.281,i%3?copper:brass);
 metal(13.636,2.562,-2.498,2.57,.239,.273,copper);
 for(let i=0;i<5;i++)metal(12.589+i*.511,2.56,-2.498,.062,.303,.372,iron);
 metal(14.848,2.573,-3.552,.248,.262,2.21,copper);
 block(12.496,-2.498,.179,.164);
 cask(13.82,-3.249,.43);cask(13.244,-3.361,.268);coil(12.506,.53,4.117,.181);
 cask(18.971,-1.895,.298);pickaxe(17.944,0,-1.152);
 // Survey office and unfastened spare rails stop before the chalk.
 for(const s of sides)beam([-1.79+s*.101,.078,-14.041],[-1.99+s*.081,.078,-16.63],.079,steel,METAL);
 pickaxe(-2.845,.504,-15.874);coil(-3.643,.53,-16.179,.162);
 cask(-2.836,-18.516,.347);
 pennant(2.619,3.318,-17.68,.942);
 metal(-1.303,.715,-17.813,.846,.44,.096,tar);
 for(const s of sides)beam([-1.314+s*.169,.865,-17.752],[-1.314-s*.169,.566,-17.751],.061,chalk,3);
 for(let j=0;j<13;j++){
  const x=-2.054+.338*j;
  metal(x,.481,-18.129,.04,.04,.043,steel)
 }
 // On-shift crew and mechanical motion.
 const patrons=[
  [4.25,6.554,3,.137,1],[-16.132,-3.452,4,pi,2],[12.853,-.413,5,-.628,3],
  [1.65,-16.562,2,-.454,5],[-.663,-18.971,5,pi,5],[15.727,-2.126,4,pi,3]
 ].map(([x,z,style,facing,site])=>{
  block(x,z,.188,.188);return {x,z,style,facing,site,dir:0,step:0,lift:site===1?.324:0}
 });
 const workers=[patrons[1],patrons[4],patrons[5]];
 for(let i=0;i<135;i++){
  const [x,y,z]=lamps[i%lamps.length];
  dust.push([x+rr(-2.25,2.25),rr(0,1),z+rr(-1.38,1.38)])
 }
 const room=mesh();
 for(const args of shades)shadow(...args);
 const aoMesh=mesh();
 function fire(old){
  wheel(wx,wy,wz+.31,1.465,-time*.418,20,true);
  metal(wx,wy,wz+.57,.421,.421,.415,brass);
  const haul=.21+1.531*(.5+.5*Math.sin(time*.729));
  for(const s of sides){
   beam([hx+s*.586,haul+.763,hz+.29],[hx+s*.586,4.67,hz+.29],.046,cedar,3);
   metal(hx,haul+.31+s*.279,hz+.27,1.419,.073,1.1)
  }
  for(let i=-4;i<=4;i++)wood(hx+.149*i,haul+.31,hz+.27,.138,.51,1.06);
  for(let i=0;i<7;i++){
   const x=hx+.167*(i-3),z=hz+.294+.193*Math.sin(i*9);
   metal(x,haul+.641,z,.197,.143+.095*Math.sin(i*4),.39,slate);
   box(x+.04,haul+.69,z,.123,.124+.085*Math.sin(i*4),.147,i%2?copper:jade,CRYSTAL)
  }
  const impacts=[];
  for(const [i,p] of workers.entries()){
   const swing=(time*(.65+i*.07)+i*.39)%1,hit=curve(swing,.38,.528)*(1-curve(swing,.631,1));
   p.lean=.22*hit-.091;p.nod=.217*hit;p.grip=.13+.82*(1-hit);
   const a=1.17-hit*1.34,u=p.x-.201,y=.534+.14*(1-hit)+(i===2?.41:0),z=p.z-.142;
   const top=[u,y+.59*Math.sin(a),z-.59*Math.cos(a)];
   bar([u,y,z],top,.047,cedar);
   if(i===2)metal(...top,.159,.147,.201,steel);
   else for(const s of sides)beam(top,plus(top,[.21*s,-.079,-.039]),.069,steel,METAL);
   if(swing>.516&&swing<.827)impacts.push([...top,(swing-.516)*3.2])
  }
  realm.machinery=mesh(realm.machinery);
  const halo=(x,y,z,d,c)=>card(x,y-d*.512,z,d,d,10,c,[-1,-1,1,1]);
  for(const [x,y,z,p] of lamps)halo(x,y+.095,z+.186,2.48*p,[.346+.04*Math.sin(time*7+x),.176,.036]);
  for(const [x,y,z,r,mint] of pools)halo(x,y+.13,z+.358,r*2.851,mint?[.019,.195,.194]:[.193,.063,.014]);
  for(const [x,y,z,k] of impacts)for(let j=0;j<12;j++)
   halo(x+k*.527*Math.sin(j*39),y+k*(1.471+.559*Math.cos(j))-.99*k*k,z+.529*k,.073*(1.2-k),[3.71,1.31,.21]);
  for(let j=0;j<36;j++){
   const f=(time*.513+j*.412)%1;
   halo(16.09+.695*Math.cos(j*32+f),1.23+f*1.256,-4.231,.119*(1.21-f),[3.27,1.271,.357]);
   halo(8.43+.505*Math.cos(j+f*4),-.79+f*(1-f)*.81,-1.13+.586*f,.144,[.691,1.131,1.251])
  }
  for(const [x,k,z] of dust){
   const f=(time*.157+k)%1;
   halo(x+.28*Math.sin(3.94*f+x),f*3.54,z,.088,mul([1.86,1.339,.618],Math.sin(f*pi)))
  }
  for(let j=0;j<23;j++){
   const f=(j*.821+.367*time)%1;
   halo(-.769+Math.cos(j*7+f)*.679,.147+1.161*f,-18.756,.39+.68*f,mul([.061,.049,.031],Math.sin(f*pi)))
  }
  return mesh(old)
 }
 const mine=tavernFloor(room,aoMesh,fire,patrons,[],plan.free);
 // One fixed list also lights the entire chart without camera-dependent popping.
 const lightData=new Float32Array(24*4);
 lamps.forEach((lamp,i)=>lightData.set(lamp,4*i));
 let active=false,pull=0,fast=false;
 Object.defineProperties(mine,{
  active:{get:()=>active},zoom:{get:()=>curve(pull,0,1)},speed:{get:()=>fast?6.2:3.8}
 });
 return Object.assign(mine,{
  mine:true,lightData,
  go(x,z){fast=false;return mine.nav.route(player.x,player.z,x,z)},
  travel(x,z){goTo(x,z);fast=!!aim;mine.toggle(false);can.focus({preventScroll:true})},
  toggle(on){
   active=on;movingKeys.clear();hideHint();
   if(on)document.body.classList.remove('hide');
   document.body.classList.toggle('atlas',active)
  },
  tick(){pull=clamp(pull+(active?1:-1)*dt*1.8,0,1);if(!aim)fast=false},
  name(x,z){
   if(z< -14)return '南线施工处';
   if(z< -10.23)return '南向巷道';
   if(x< -8.67)return '铜矿采场';
   if(x>8.67)return '排水工坊';
   if(z< -5.1)return '南巷岔口';
   if(z<3.7)return '暗河栈桥';
   return z>12.7?'北矿口':'交班所'
  }
 })
}

// Both portals stay in this document. Keep the same party, lens, village
// and weather, and change coordinate systems only at full occlusion.
const mineGate=(()=>{
 const landing=[-11.5,24.91],start=[0,11.88];
 const door=$('mineDoor'),leave=$('mineExit'),map=$('mineMap'),labels=$('minePins'),talk=$('mineTalk');
 const pins=mineSites.map(([x,z,name],i)=>{
  const b=document.createElement('button');
  b.textContent=name;b.className='pin';b.dataset.point=i;
  b.onclick=()=>{
   realm.travel(x,z);
   if(!aim)return;
   if(i===0)pending={path:aim,exit:true};
   else if(mineSites[i][3])pending={path:aim,site:i}
  };
  labels.appendChild(b);return b
 });
 let cave=null,home=null,pending=null,cross=null,until=0;
 const inRange=()=>realm&&!realm.indoor&&!realm.active&&!fight&&realm.zoom<.01&&Math.hypot(player.x-landing[0],player.z-landing[1])<7;
 function prepare(){cave??=makeMine()}
 function cancel(){pending=null;talk.hidden=true}
 function request(exit){
  if(cross||taproom.locked||!realm||realm.active)return;
  const target=exit?mineSites[0]:landing;
  goTo(target[0],target[1]);hideHint();
  if(aim)pending={exit,path:aim};
  can.focus({preventScroll:true})
 }
 function change(inside){
  if(inside){
   prepare();home={realm,layer};realm=cave;realm.clearTrail();layer=3
  }else{
   realm=home.realm;layer=home.layer;home=null;
   realm.atSouthEntrance(...landing)
  }
  const [x,z]=inside?start:landing;
  lookX=x;lookZ=z;
  for(const [i,p] of [player,townies[0],townies[1]].entries()){
   const side=i===0?0:i===1?1:-1;
   Object.assign(p,{x:x+side*(inside?.888:-.787),z:z+(i?(inside?.339:-.377):0),dir:2,yaw:pi,direction:pi,moving:false,walk:0,step:0})
  }
  document.body.classList.toggle('indoors',inside);
  document.body.classList.toggle('mining',inside);
  $('loc').querySelector('b').textContent=inside?'圣山矿洞':'北方小镇';
  $('locName').textContent=realm.name(x,z);
  $('dispatch').hidden=true;hideHint();setCamera(curve(blend,0,1))
 }
 function advance(){
  cross.elapsed+=dt;
  if(!cross.swapped&&cross.elapsed>=.245){change(!cross.exit);cross.swapped=true}
  if(cross.elapsed>=.546){cross=null;document.body.classList.remove('passing')}
 }
 function chat(i){
  const [,,,title,note]=mineSites[i];
  talk.firstElementChild.textContent=title;talk.lastElementChild.textContent=note;
  talk.hidden=false;until=time+5.45
 }
 function update(){
  if(time>until)talk.hidden=true;
  if(!pending)return;
  if(aim===pending.path&&aim)return;
  const {exit,site}=pending;pending=null;
  if(aim||realm.active||pat)return;
  const [x,z]=site?mineSites[site]:exit?mineSites[0]:landing;
  if(Math.hypot(x-player.x,z-player.z)>.24)return;
  if(site){chat(site);return}
  endPat();cancel();movingKeys.clear();cross={exit,elapsed:0,swapped:false};
  document.body.classList.add('passing')
 }
 function pick(e){
  if(!realm||realm.active||cross||taproom.locked||fight)return;
  const r=can.getBoundingClientRect();
  function hit(x,y,z,w,h){
   const [u,v]=taproom.pin(x,y,z),px=r.height/(lens*scale);
   return Math.abs(e.clientX-r.left-r.width*u)<Math.max(12,px*w)&&Math.abs(e.clientY-r.top-r.height*v)<Math.max(14,px*h)
  }
  if(inRange()&&hit(-11.5,1.21,26,1.29,1.25))return 'enter';
  if(!realm.mine)return;
  if(player.z>9&&hit(0,.062,14.75,1.9,.522))return 'leave';
  for(const p of realm.patrons)if(hit(p.x,.514+(p.lift||0),p.z,.428,.516))return p.site
 }
 function act(action){
  if(typeof action==='number'){
   const [x,z]=mineSites[action];
   const near=realm.patrons.some(p=>p.site===action&&Math.hypot(p.x-player.x,p.z-player.z)<3.11);
   if(near){aim=null;cancel();chat(action)}
   else{goTo(x,z);if(aim)pending={path:aim,site:action}}
  }else request(action==='leave')
 }
 function key(code){
  if(cross)return true;
  if(pending&&['Escape','KeyM','KeyR'].includes(code)){
   aim=null;cancel();if(code==='Escape')return true
  }
  const interact=code==='KeyE'||code==='Enter';
  if(!realm?.mine){
   if(interact&&inRange()&&Math.hypot(player.x-landing[0],player.z-landing[1])<3.6){request(false);return true}
   return false
  }
  if(realm.active)return !['KeyM','Escape'].includes(code);
  if(code==='Escape'||code==='KeyR'){
   if(!talk.hidden)cancel();else request(true);
   return true
  }
  if(interact){
   if(player.z>11.21)request(true);
   else{
    const p=realm.patrons.find(q=>Math.hypot(q.x-player.x,q.z-player.z)<4.76);
    if(p)act(p.site)
   }
   return true
  }
  return ['KeyG','KeyC','KeyT','KeyN','Digit1','Digit2','Digit3'].includes(code)
 }
 function place(b,x,y,z){
  const [a,c]=taproom.pin(x,y,z);b.style.left=a*100+'%';b.style.top=c*100+'%';
  return a>.055&&a<.945&&c>.112&&c<.951
 }
 function ui(){
  door.hidden=!(inRange()&&!cross&&!pending&&place(door,-11.5,2.87,25.921));
  map.hidden=!realm?.mine||!!cross;
  leave.hidden=map.hidden||realm.active||!!pending?.exit;
  labels.hidden=map.hidden||!realm.active||realm.zoom<.94;
  if(map.hidden)return;
  map.lastElementChild.textContent=realm.active?'返回矿巷':'矿洞地图';
  if(!labels.hidden){
   const track=$('mineCourse');
   if(aim)track.setAttribute('points',[[player.x,player.z],...aim].map(([x,z])=>
    taproom.pin(x,.18,z).map(a=>1000*a).join(',')).join(' '));
   else track.removeAttribute('points');
   pins.forEach((b,i)=>place(b,mineSites[i][0],.34,mineSites[i][1]));
   place($('mineHere'),player.x,.14,player.z)
  }
 }
 door.onclick=()=>request(false);leave.onclick=()=>request(true);
 map.onclick=()=>{cancel();realm.toggle(!realm.active);can.focus({preventScroll:true})};
 talk.onclick=cancel;
 return {act,pick,update,ui,key,advance,cancel,
  init(){
   if(new URLSearchParams(location.search).get('mine')==='1'){realm.toggle(false);change(true)}
   else if('requestIdleCallback' in window)requestIdleCallback(prepare)
  },
  get locked(){return !!cross},
  get fade(){return cross?curve(cross.elapsed,0,.234)*(1-curve(cross.elapsed,.291,.546)):0}
 }
})();

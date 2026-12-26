// Town landmarks share the same masonry, timber and roof materials as the
// houses. South-facing fronts have sign +1, north-facing fronts sign -1.
function landmarks(plan,frustum,batch){
 const pi=Math.PI,tau=pi*2;
 const ivory=[.917,.85,.7],granite=[.631,.626,.597],chalk=[.79,.759,.664],gold=[1.045,.741,.29];
 const umber=[.297,.178,.146],oak=[.567,.322,.157],iron=[.138,.148,.177],dark=[.07,.077,.113];
 const blue=[.246,.343,.514],copper=[.163,.434,.437],wine=[.77,.143,.167],glass=[1.47,.946,.428];
 function arch(x,z,s,w,h,c,edge,trim=.18){
  const r=w*.5;
  const point=(j,d=r)=>[x+Math.cos(j*pi/14)*d,h+Math.sin(j*pi/14)*d,z];
  box(x,h*.5,z-s*.04,w,h,.085,c,3);
  for(const f of [-1,1])box(x+(r+trim*.5)*f,h*.5,z+s*.02,trim,h,.18,edge,STONE);
  for(let j=0;j<14;j++){
   tri([x,h,z],point(j),point(j+1),[0,0,s],c,3);
   const rim=i=>point(i,r+trim);
   quad(point(j),point(j+1),rim(j+1),rim(j),[0,0,s],mul(edge,.87+.115*(j%2)),3);
   quad(rim(j),rim(j+1),plus(rim(j+1),[0,0,-.25*s]),plus(rim(j),[0,0,-.25*s]),[0,1,0],edge,3)
  }
 }
 function lancet(x,y,z,s,c=glass){
  box(x,y,z,.48,1.11,.117,dark,3);
  quad([x-.158,y-.491,z+s*.081],[x+.158,y-.491,z+s*.081],
   [x+.158,y+.491,z+s*.081],[x-.158,y+.491,z+s*.081],[0,0,s],mul(c,.571),LEADED);
  box(x,y+.127,z+s*.114,.395,.043,.043,iron,3);
  for(const f of [-1,1]){
   beam([x+f*.24,y+.52,z],[x,y+.802,z],.108,ivory,3);
   box(x+f*.259,y,z,.076,1.12,.145,chalk,STONE)
  }
  box(x,y-.58,z,.752,.123,.29,chalk,STONE);
  box(x,y,z+s*.089,.065,1.04,.054,iron,3)
 }
 function banner(x,y,z,s){
  const u=(a,b)=>[x+a,y+b,z+s*.024];
  box(x,y,z,.78,1.72,.064,wine,3);
  tri(u(-.39,-.82),u(.39,-.82),u(0,-1.21),[0,0,s],wine,3);
  box(x,y+.89,z,1.076,.078,.087,gold,3);
  for(const side of [-1,1]){
   box(x+.33*side,y,z+s*.042,.031,1.7,.035,gold,3);
   beam(u(0,.42),u(.167*side,.073),.061,gold,3);
   beam(u(.167*side,.073),u(0,-.33),.061,gold,3)
  }
 }
 function spire(x,z,y,r,h,color,flag){
  // Each ring unwraps as a continuous course. Offset the seam half a
  // tile between courses, so it never draws a long stripe down the roof.
  for(let band=0;band<4;band++){
   const f=band*.25,a=r*(1-f)+.077,b=r*(.75-f)+.006;
   const slope=h*.25+.035;
   const v=y+f*h;
   const point=(i,p,d)=>[x+Math.sin(tau*i/12)*d,p,z+Math.cos(tau*i/12)*d];
   const textureWidth=Math.max(1,Math.round(tau*.5*(a+b)*5.1))/5.088;
   for(let j=0;j<12;j++){
    const rad=(j+.5)*tau/12,u=band*.097+j*textureWidth/12;
    quad(point(j,v,a),point(j+1,v,a),point(j+1,v+slope,b),point(j,v+slope,b),
     unit([Math.sin(rad),(a-b)/slope,Math.cos(rad)]),mul(color,.907+.24*f),ROOF,
     [u,0,u+textureWidth/12,Math.hypot(a-b,slope)])
   }
   frustum(x,z,v-.066,.079,a+.011,a+.033,12,mul(color,.512),3)
  }
  for(let j=0;j<12;j+=2){
   const a=tau*j/12;
   beam([x+(r+.073)*Math.sin(a),y,z+(r+.073)*Math.cos(a)],[x,y+h,z],.046,mul(color,1.508),3)
  }
  frustum(x,z,y+h,.39,.127,.008,8,gold,3);
  if(flag){
   box(x,y+h+.439,z,.066,1.33,.066,oak,3);
   const p=(dx,dy)=>[x+dx,y+h+dy,z-.108*Math.sin(dx*2.64)];
   quad(p(0,1.09),p(.844,1),p(.844,.49),p(0,.575),[0,0,1],wine,3);
   tri(p(.84,1),p(.84,.49),p(1.67,.879),[0,0,1],wine,3);
   box(x+.152,y+h+.825,z-.042,.103,.49,.112,gold,3)
  }
 }
 function castle(){
  function tower(x,z,h,r){
   frustum(x,z,0,h,r,r*.899,12,chalk,STONE);
   for(const [f,d] of [[0,.47],[.43,.138],[.87,.223],[.935,.11]])
    frustum(x,z,f*h,d,r*1.055,r*1.086,12,granite,STONE);
   for(const fx of [-1,1])box(x+fx*r*.924,h*.664,z,.121,.901,.192,dark,3);
   lancet(x,h*.672,z+.955*r,1);
   spire(x,z,h,r*1.28,r*2.04,blue,true)
  }
  for(const s of [-1,1]){
   box(31+5.48*s,1.58,-30,1.09,3.16,5.86,granite,STONE);
   for(let j=0;j<6;j++)box(31+5.48*s,3.39,-32.45+j,.93,.47,.52,chalk,STONE);
   tower(31+5.48*s,-32.12,7.45,1.128);
   tower(31+5.31*s,-27.49,5.89,1.22)
  }
  box(31,3.51,-31.93,6.74,7.02,4.23,chalk,STONE);
  box(31,7.02,-31.93,7.12,.33,4.64,granite,STONE);
  for(let j=-4;j<=4;j++)box(31+j*.78,7.39,-29.765,.447,.53,.424,ivory,STONE);
  for(let j=-2;j<=2;j++)lancet(31+j*1.28,5.78,-29.756,1);
  // Hipped slate roof behind the parapet. Unwrap each pitch in metres
  // and bring both hips into the taller stair turret.
  for(const s of [-1,1]){
   const base=(i,j)=>[31+i*3.294,7.134,-31.93+j*2.032];
   const crest=i=>[31+i*1.969,8.968,-31.93];
   const col=mul(blue,1.217);
   const n=unit([0,2.032,s*1.834]);
   const face=[[base(-1,s),0,2.736],[base(1,s),6.588,2.736],[crest(1),5.263,0],[crest(-1),1.325,0]];
   for(const idx of [0,1,2,0,2,3]){
    const [p,u,v]=face[idx];
    geo.push(...p,...n,u,v,ROOF,...col)
   }
   const gable=unit([s*1.834,1.325,0]);
   for(const [p,u,v] of [[base(s,-1),0,2.26],[base(s,1),4.064,2.26],[crest(s),2.032,0]])
    geo.push(...p,...gable,u,v,ROOF,...col);
   for(const j of [-1,1])beam(base(s,j),crest(s),.106,umber,TIMBER);
   box(31+s*2.622,7.725,-32.634,.411,1.623,.429,granite,STONE);
   box(31+s*2.622,8.507,-32.634,.562,.153,.548,chalk,STONE)
  }
  beam([29,8.967,-31.93],[33,8.967,-31.93],.138,umber,TIMBER);
  tower(30.75,-32.82,9.37,1.65);
  box(31,1.69,-27.55,10.79,3.38,1.36,granite,STONE);
  box(31,3.4,-27.55,10.79,.256,1.54,chalk,STONE);
  for(let j=-5;j<=5;j++)box(31+j*.851,3.8,-26.977,.523,.561,.482,chalk,STONE);
  box(31,2.145,-27.38,3.85,4.29,2.35,chalk,STONE);
  for(let j=-2;j<=2;j++)box(31+j*.794,4.56,-26.4,.458,.56,.477,ivory,STONE);
  // The hall stands behind the gate. A shadow course and paired
  // pointed arches distinguish it from the solid curtain walls.
  box(31,4.796,-29.731,7.013,.19,.346,granite,STONE);
  box(31,6.839,-29.719,7.117,.131,.39,granite,STONE);
  for(let j=-2;j<=2;j++)for(const s of [-1,1]){
   const a=31+j*1.28;
   beam([a+s*.362,6.223,-29.604],[a,6.761,-29.604],.104,granite,STONE);
   box(a+s*.345,5.572,-29.632,.071,1.312,.149,granite,STONE)
  }
  for(const s of [-1,1]){
   for(let j=0;j<2;j++){
    const a=31+s*(1.791+2.319*j);
    box(a,1.903,-26.69,.492,3.807,.818,chalk,STONE);
    box(a,.379,-26.648,.717,.755,.914,granite,STONE);
    for(const b of [1.606,3.483])box(a,b,-26.641,.613,.132,.948,granite,STONE)
   }
   box(31+s*2.99,.497,-26.79,2.656,.194,.37,chalk,STONE);
   box(31+s*1.591,2.143,-26.157,.357,4.283,.463,granite,STONE);
   box(31+s*1.599,3.911,-26.086,.542,.197,.638,chalk,STONE)
  }
  box(31,4.221,-26.164,4.147,.214,.483,granite,STONE);
  box(31,3.799,-26.124,3.919,.093,.392,granite,STONE);
  for(let i=-3;i<=3;i++)box(31+i*.542,4.041,-26.003,.197,.349,.279,chalk,STONE);
  // Lozenge over the arched gate.
  for(const [d,f,c] of [[.506,-26.016,granite],[.429,-25.985,gold],[.352,-25.969,wine]]){
   quad([31-d,3.454,f],[31,3.454-d,f],[31+d,3.454,f],[31,3.454+d,f],[0,0,1],c,3)
  }
  for(const s of [-1,1])beam([31+.141*s,3.321,-25.938],[31-.141*s,3.587,-25.938],.044,gold,3);
  arch(31,-26.102,1,2.217,1.785,dark,ivory,.288);
  for(let j=-4;j<=4;j++){
   const h=1.702+Math.sqrt(1.117-j*j*.0557);
   box(31+j*.236,.5*h,-26.034,.172,h,.133,oak,TIMBER)
  }
  for(const y of [.54,1.35])box(31,y,-25.95,2.25,.132,.078,iron,3);
  // Gate ironwork, central seam, latch and nail heads.
  box(31,1.167,-25.937,.066,2.351,.083,iron,3);
  for(const side of [-1,1]){
   for(const b of [.54,1.35])for(let i=1;i<5;i++)box(31+side*i*.219,b,-25.901,.044,.044,.046,gold,3);
   box(31+side*.164,1.023,-25.968,.143,.256,.137,iron,3);
   box(31+side*.164,1.035,-25.874,.079,.088,.076,gold,3)
  }
  for(const s of [-1,1]){
   for(let j=0;j<8;j++){
    const u=31+s*(2.61+j*.39);
    undergrowth(3,u,-25.967,.462+.113*Math.sin(j*4.57),0,1);
    if(!(j%2))blossom(u,0,-25.619,.454,[1.318,.48,.363],plantRandom(u,j))
   }
   banner(31+3.05*s,2.39,-26.81,1);
   box(31+s*1.65,1.24,-26,.218,.484,.334,glass,11);
   lanterns.push([31+s*1.65,1.28,-25.66])
  }
 }
 function chapel(){
  const x=20.5,z=25.56;
  box(x,1.887,z,4.23,3.774,6.255,ivory,LIMEWASH);
  box(x,.336,z,4.53,.672,6.404,granite,STONE);
  for(const s of [-1,1]){
   const u=x+s*2.45;
   quad([u,3.43,22.09],[u,3.43,29.14],[x,5.88,29.14],[x,5.88,22.09],unit([s,1,0]),copper,ROOF,[0,0,7.05,3.484]);
   for(const v of [22.22,28.86]){
    for(const [px,h] of [[x,3.42],[u,3.42],[x,5.859]])
     geo.push(px,h,v,0,0,v<24?-1:1,(px-x+2.45)*.41,(5.859-h)*.41,LIMEWASH,...ivory);
    beam([x,5.872,v-.155],[u,3.44,v-.155],.138,umber,TIMBER)
   }
   for(let i=0;i<4;i++){
    const t=22.66+i*1.904;
    box(x+s*2.121,1.63,t,.377,3.26,.31,chalk,STONE);
    if(i<3){
     box(x+s*2.156,2.164,t+.9,.089,1.698,.6,iron,3);
     box(x+s*2.208,2.164,t+.9,.07,1.527,.4,glass,11)
    }
   }
   lancet(x+s*1.48,2.15,22.31,-1);
   box(x+s*1.179,.39,21.95,.431,.78,.484,granite,STONE);
   box(x+s*1.179,.982,21.95,.242,.404,.229,glass,11)
  }
  arch(x,22.17,-1,1.417,1.402,umber,chalk,.195);
  for(let i=-3;i<4;i++)box(x+i*.181,.731,22.114,.158,1.444,.112,oak,TIMBER);
  for(const h of [.331,1.11])box(x,h,22.04,1.27,.087,.074,iron,3);
  // Recessed rose with eight leaded petals. Its two mouldings project
  // beyond the gable, keeping the rim visible from the farm track.
  for(const side of [-1,1]){
   box(x+side*1.537,3.433,22.15,1.271,.121,.256,chalk,STONE);
   box(x+side*1.537,3.326,22.13,1.246,.065,.182,granite,STONE)
  }
  const at=(i,d,f=22.055)=>[x+Math.cos(tau*i/32)*d,3.59+Math.sin(tau*i/32)*d,f];
  const ring=(r,R,f,g,color,id=3)=>{
   for(let i=0;i<32;i++){
    const a=(i+.5)*tau/32;
    quad(at(i,r,f),at(i+1,r,f),at(i+1,R,g),at(i,R,g),
      unit([(g-f)*Math.cos(a),(g-f)*Math.sin(a),r-R]),mul(color,.942+.061*(i%2)),id)
   }
  };
  for(let i=0;i<32;i++){
   tri(at(0,0),at(i,.731),at(i+1,.731),[0,0,-1],dark,3);
   tri(at(i,.108,22.042),at(i+1,.108,22.042),at(0,0,22.042),[0,0,-1],gold,11)
  }
  const sea=[.117,.581,.715],lapis=[.145,.278,.49],rose=[.918,.336,.188];
  for(let i=0;i<32;i+=4){
   const a=at(i,.132,22.039),b=at(i-1.64,.417,22.039),c=at(i,.68,22.039),d=at(i+1.64,.417,22.039);
   tri(a,b,c,[0,0,-1],i%8===0?sea:rose,3);
   tri(a,d,c,[0,0,-1],i%8===0?lapis:gold,3);
   tri(at(i+2,.494,22.04),at(i+1,.691,22.04),at(i+3,.691,22.04),[0,0,-1],ivory,11);
   beam(at(i,.165,22.019),at(i,.623,22.019),.026,gold,3)
  }
  ring(.682,.721,22.032,22.008,gold);
  ring(.721,.81,22.008,21.936,granite);
  ring(.81,.89,21.936,21.955,chalk);
  ring(.89,.935,21.955,22.159,ivory);
  for(const s of [-1,1]){
   // Sloped caps and base pads on the two buttresses.
   const a=x+s*2.047;
   box(a,1.62,22.289,.305,3.236,.538,chalk,STONE);
   for(const h of [.579,2.056,3.161])box(a,h,22.256,.388,.136,.676,granite,STONE);
   box(a,.299,22.225,.47,.538,.73,granite,STONE);
   beam([x+s*2.41,3.436,22.021],[x,5.876,22.021],.207,umber,TIMBER);
   beam([x+s*2.423,3.481,21.916],[x,5.913,21.916],.061,gold,3);
   box(x+s*2.39,3.416,25.609,.135,.199,7.209,umber,TIMBER);
  }
  // Separate stone voussoirs over the lintel and an iron door pull.
  for(let i=0;i<13;i++){
   const rim=(k,r)=>[x+r*Math.cos(k*pi/13),1.402+r*Math.sin(k*pi/13),22.022];
   quad(rim(i,.722),rim(i+.955,.722),rim(i+.955,i===6?1.07:.978),rim(i,i===6?1.07:.978),
    [0,0,-1],mul(chalk,i%2?1.015:.857),3)
  }
  for(const s of [-1,1])box(x+s*.144,.837,21.986,.095,.137,.057,gold,3);
  box(x,5.886,25.62,.183,.177,7.313,copper,3);
  for(const s of [-1,1])for(let j=0;j<5;j++){
   const u=x+s*(1.452+.156*j);
   undergrowth(3,u,22.041,.517,0,.96);
   blossom(u,0,21.848,.453,[1.131,.982,.644],plantRandom(u,j))
  }
  box(x,5.641,z,1.842,2.051,1.851,chalk,STONE);
  box(x,6.612,z,2.015,.189,2.01,umber,TIMBER);
  for(const s of [-1,1])lancet(x,5.745,z+.943*s,s);
  spire(x,z,6.72,1.326,2.624,copper,false);
  box(x,9.899,z,.109,1.409,.11,gold,3);
  box(x,10.121,z,.862,.115,.114,gold,3);
  lanterns.push([x,1.26,21.89])
 }
 function mine(){
  const x=-11.5;
  for(let j=0;j<23;j++){
   const f=j/22;
   const a=x+(f-.5)*8.73,h=2.3+2.73*Math.sin(f*pi)+.557*Math.cos(j*1.78);
   const z=27.92+.32*Math.sin(j*2.43);
   frustum(a,z,-.5,h+.5,1.343,.815,7,granite,29);
   frustum(a,z,h,.445,.818,.008,7,[.332,.477,.22],3)
  }
  box(x,1.826,26.82,4.716,3.652,1.206,granite,STONE);
  arch(x,26.113,-1,2.671,1.314,[.041,.039,.06],chalk,.323);
  for(const s of [-1,1]){
   box(x+1.89*s,1.399,25.942,.296,2.798,.332,oak,TIMBER);
   beam([x+s*1.876,1.912,25.92],[x+s*1.06,2.888,25.92],.168,oak,TIMBER);
   box(x+s*1.871,1.375,25.717,.223,.426,.23,glass,11);
   lanterns.push([x+s*1.871,1.39,25.539]);
   box(x+s*.476,.067,23.952,.092,.094,4.481,iron,3)
  }
  for(let j=0;j<10;j++)box(x,.032,21.99+j*.437,1.341,.064,.171,oak,TIMBER);
  box(x,2.996,25.906,4.56,.289,.394,oak,TIMBER);
  for(const s of [-1,1])beam([x+s*1.282,.12,26.014],[x-s*1.276,1.33,26.014],.147,oak,TIMBER);
  const cart=x+.034;
  for(const s of [-1,1])for(const f of [-1,1])box(cart+s*.49,.192,24.94+f*.433,.139,.267,.296,iron,3);
  box(cart,.578,24.94,1.14,.615,1.423,oak,TIMBER);
  for(const y of [.331,.864])box(cart,y,24.94,1.18,.074,1.49,iron,3);
  for(let j=0;j<9;j++)frustum(cart-.35+.35*(j%3),24.51+.418*Math.floor(j/3),.856,.22+.15*Math.sin(j*2),.264,.03,5,granite,3)
 }
 for(const [x,z,w,h,px,pz,build] of [[31,-26,6.7,8.2,31,-22.5,castle],[20.5,22.12,2.49,5.71,20.5,19.81,chapel],[-11.5,26.1,2.53,3.78,-11.5,23.32,mine]]){
  entrances.push([x,z,w,h,px,pz]);batch(x,z,12,()=>sceneryPiece(build))
 }
 plan.block(-11.5,24.94,.726,.844);
}

// Sow wheat along the furrows on both sides of the valley. A small
// crystal and standing stones mark the beds tended by the witches.
function gardens(plan,frustum,batch){
 const oak=[.473,.286,.151],hemp=[.812,.651,.421],soil=[.452,.264,.159],gold=[1.03,.692,.218];
 const rng=plantRandom(541,13);
 for(const [index,[l,r,b,t]] of plan.fields.entries()){
  const x=(l+r)/2,z=(b+t)/2,w=r-l,d=t-b;
  batch(x,z,8,()=>{
   box(x,.015,z,w,.079,d,soil,3);
   for(const s of [-1,1]){
    const u=x+s*(w*.5-.155);
    for(let j=0;j<5;j++)box(u,.325,b+.25+(d-.5)*j/4,.098,.67,.11,oak,TIMBER);
    for(const h of [.267,.482])beam([u,h,b+.2],[u,h,t-.2],.062,oak,TIMBER)
   }
   const n=Math.floor((w-.5)/.54),pitch=(w-.5)/n;
   const rows=Math.ceil((d-.68)/.284);
   for(let i=0;i<n;i++){
    const a=l+.25+pitch*(i+.5);
    box(a,.067,z,pitch*.78,.172,d-.46,mul(soil,1.146),3);
    // Stubble at the foot of the crop keeps the furrows legible from above.
    box(a,.169,z,pitch*.82,.116,d-.71,[.676,.442,.159],3);
    for(let j=0;j<rows;j++){
     const u=a+(rng()-.5)*.185,v=b+.34+(d-.68)*(j+.5+.89*(rng()-.5))/rows;
     const h=1+.079*Math.sin(.63*u+1.37*v)+.058*Math.cos(2.88*u-v)+.218*(rng()-.5);
     const side=.301+.088*rng(),lean=.167*(rng()-.5);
     const tint=mul([1,.979,.933],.978+.106*rng());
     const column=Math.floor(8*rng());
     quad([u-side,.11,v-lean],[u+side,.11,v+lean],[u+side,h,v+lean],[u-side,h,v-lean],
      [0,.89,.455],tint,WHEAT,[column/8,0,(column+1)/8,1])
    }
   }
   const u=l+.17,v=t-.155;
   frustum(u,v,0,.888,.257,.118,7,[.715,.683,.523],STONE);
   for(const sign of [-1,1])frustum(u,v,1.193,.351*sign,.16,0,6,[.498,1.613,1.34],11);
   if(index%2===0){
    const a=x+.626;
    box(a,.974,z,.115,1.951,.122,oak,TIMBER);
    box(a,1.559,z,1.466,.091,.106,oak,TIMBER);
    const coat=[.27,.476,.52],scarf=[.895,.261,.124];
    frustum(a,z,.944,.745,.431,.227,8,coat,3);
    frustum(a,z,1.211,.071,.365,.35,8,oak,TIMBER);
    frustum(a,z,1.582,.133,.305,.274,8,scarf,3);
    box(a,1.851,z,.456,.433,.399,hemp,3);
    for(const s of [-1,1]){
     box(a+.402*s,1.538,z,.398,.225,.224,coat,3);
     box(a+.602*s,1.538,z,.074,.251,.249,hemp,3);
     for(let j=-1;j<=1;j++){
      beam([a+.63*s,1.557,z],[a+.829*s,1.538+.086*j,z+.05*j],.029,gold,3)
     }
     box(a+.099*s,1.855,z+.203,.044,.061,.034,oak,3);
     box(a+.083*s,1.787,z+.203,.049,.035,.024,scarf,3);
     beam([a,1.763,z+.211],[a+s*.055,1.781,z+.211],.017,oak,3)
    }
    beam([a-.11,1.623,z+.29],[a+.29,1.277,z+.366],.113,scarf,3);
    frustum(a,z,1.948,.08,.529,.457,12,gold,3);
    frustum(a,z,2.012,.23,.306,.228,10,gold,3);
    frustum(a,z,2.242,.066,.228,0,10,gold,3);
    frustum(a,z,2.021,.078,.329,.291,10,scarf,3);
    beam([a+.172,2.05,z+.19],[a+.41,2.338,z+.16],.035,hemp,3)
   }
  })
 }
 // Fishing baskets, a drying net and paired marker floats in the clear bay.
 batch(47,2,12,()=>{
  for(const u of [45.17,46.56]){
   box(u,.901,1.08,.086,1.797,.082,oak,TIMBER);
   for(const h of [.82,1.54])box(u,h,1.067,.154,.095,.14,hemp,3)
  }
  for(let i=0;i<=8;i++){
   const u=45.17+1.39*i/8;
   beam([u,1.52,1.08],[u,.385,1.057],.025,hemp,3);
   beam([45.17,.385+i*.141,1.08],[46.56,.385+i*.141,1.064],.025,hemp,3)
  }
  for(const u of [43.42,44.06,44.71]){
   frustum(u,2.862,.059,.421,.221,.32,9,oak,3);
   frustum(u,2.862,.48,.087,.344,.347,9,hemp,3);
   for(let j=0;j<4;j++)box(u,.522,2.707+j*.094,.462,.104,.091,[.486,.745,.782],3)
  }
  for(let j=0;j<10;j++){
   const x=56+.857*Math.sin(j),z=-11.47+j*2.461;
   frustum(x,z,-1.75,.222,.113,.189,7,[1.081,.414,.186],3);
   frustum(x,z,-1.528,.153,.192,.065,7,[.931,.853,.743],3)
  }
 });
 plan.block(45.86,1.147,.843,.18);
 plan.block(44.08,2.934,1.113,.307)
}

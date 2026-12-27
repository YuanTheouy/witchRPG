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
  const front=keepSite.z;
  function tower(x,z,h,r){
   frustum(x,z,0,h,r,r*.899,12,chalk,STONE);
   for(const [f,d] of [[0,.47],[.43,.138],[.87,.223],[.935,.11]])
    frustum(x,z,f*h,d,r*1.055,r*1.086,12,granite,STONE);
   for(const fx of [-1,1])box(x+fx*r*.924,h*.664,z,.121,.901,.192,dark,3);
   lancet(x,h*.672,z+.955*r,1);
   spire(x,z,h,r*1.28,r*2.04,blue,true)
  }
  for(const s of [-1,1]){
   box(31+5.48*s,1.58,front-4,1.09,3.16,5.86,granite,STONE);
   for(let j=0;j<6;j++)box(31+5.48*s,3.39,front-6.45+j,.93,.47,.52,chalk,STONE);
   tower(31+5.48*s,front-6.12,7.45,1.128);
   tower(31+5.31*s,front-1.49,5.89,1.22)
  }
  box(31,3.51,front-5.93,6.74,7.02,4.23,chalk,STONE);
  box(31,7.02,front-5.93,7.12,.33,4.64,granite,STONE);
  for(let j=-4;j<=4;j++)box(31+j*.78,7.39,front-3.765,.447,.53,.424,ivory,STONE);
  for(let j=-2;j<=2;j++)lancet(31+j*1.28,5.78,front-3.756,1);
  // Hipped slate roof behind the parapet. Unwrap each pitch in metres
  // and bring both hips into the taller stair turret.
  for(const s of [-1,1]){
   const base=(i,j)=>[31+i*3.294,7.134,front-5.93+j*2.032];
   const crest=i=>[31+i*1.969,8.968,front-5.93];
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
   box(31+s*2.622,7.725,front-6.634,.411,1.623,.429,granite,STONE);
   box(31+s*2.622,8.507,front-6.634,.562,.153,.548,chalk,STONE)
  }
  beam([29,8.967,front-5.93],[33,8.967,front-5.93],.138,umber,TIMBER);
  tower(30.75,front-6.82,9.37,1.65);
  box(31,1.69,front-1.55,10.79,3.38,1.36,granite,STONE);
  box(31,3.4,front-1.55,10.79,.256,1.54,chalk,STONE);
  for(let j=-5;j<=5;j++)box(31+j*.851,3.8,front-0.977,.523,.561,.482,chalk,STONE);
  box(31,2.145,front-1.38,3.85,4.29,2.35,chalk,STONE);
  for(let j=-2;j<=2;j++)box(31+j*.794,4.56,front-0.4,.458,.56,.477,ivory,STONE);
  // The hall stands behind the gate. A shadow course and paired
  // pointed arches distinguish it from the solid curtain walls.
  box(31,4.796,front-3.731,7.013,.19,.346,granite,STONE);
  box(31,6.839,front-3.719,7.117,.131,.39,granite,STONE);
  for(let j=-2;j<=2;j++)for(const s of [-1,1]){
   const a=31+j*1.28;
   beam([a+s*.362,6.223,front-3.604],[a,6.761,front-3.604],.104,granite,STONE);
   box(a+s*.345,5.572,front-3.632,.071,1.312,.149,granite,STONE)
  }
  for(const s of [-1,1]){
   for(let j=0;j<2;j++){
    const a=31+s*(1.791+2.319*j);
    box(a,1.903,front-0.69,.492,3.807,.818,chalk,STONE);
    box(a,.379,front-0.648,.717,.755,.914,granite,STONE);
    for(const b of [1.606,3.483])box(a,b,front-0.641,.613,.132,.948,granite,STONE)
   }
   box(31+s*2.99,.497,front-0.79,2.656,.194,.37,chalk,STONE);
   box(31+s*1.591,2.143,front-0.157,.357,4.283,.463,granite,STONE);
   box(31+s*1.599,3.911,front-0.086,.542,.197,.638,chalk,STONE)
  }
  box(31,4.221,front-0.164,4.147,.214,.483,granite,STONE);
  box(31,3.799,front-0.124,3.919,.093,.392,granite,STONE);
  for(let i=-3;i<=3;i++)box(31+i*.542,4.041,front-0.003,.197,.349,.279,chalk,STONE);
  // Lozenge over the arched gate.
  for(const [d,f,c] of [[.506,front-0.016,granite],[.429,front+0.015,gold],[.352,front+0.031,wine]]){
   quad([31-d,3.454,f],[31,3.454-d,f],[31+d,3.454,f],[31,3.454+d,f],[0,0,1],c,3)
  }
  for(const s of [-1,1])beam([31+.141*s,3.321,front+0.062],[31-.141*s,3.587,front+0.062],.044,gold,3);
  arch(31,front-0.102,1,2.217,1.785,dark,ivory,.288);
  // The two gate leaves carry their own hinges. The backing remains
  // dark behind them as they swing out over the stone threshold.
  for(const side of [-1,1]){
   const hinge=geo.length;
   for(let j=0;j<5;j++){
    const dx=(j+.5)*.215,h=1.762+Math.sqrt(1.172-dx*dx);
    box(31+dx*side,.5*h,front-0.034,.209,h,.133,mul(oak,.89+.092*(j%3)),TIMBER)
   }
   for(const y of [.54,1.35]){
    box(31+side*.55,y,front+0.05,1.071,.132,.078,iron,3);
    for(let i=1;i<5;i++)box(31+side*i*.219,y,front+0.099,.044,.044,.046,gold,3)
   }
   box(31+side*.022,1.245,front+0.063,.044,2.49,.083,iron,3);
   box(31+side*.164,1.023,front+0.032,.143,.256,.137,iron,3);
   box(31+side*.164,1.035,front+0.126,.079,.088,.076,gold,3);
   for(let i=hinge;i<geo.length;i+=12){
    geo[i+8]+=side<0?200:300;geo[i+6]=31+side*1.083;geo[i+7]=front-0.013
   }
  }
  box(31,.0335,front+0.68,2.922,.067,1.28,granite,STONE);
  box(31,.105,front+0.491,2.918,.082,.921,ivory,STONE);
  for(const s of [-1,1]){
   for(let j=0;j<8;j++){
    const u=31+s*(2.61+j*.39);
    undergrowth(3,u,front+0.033,.462+.113*Math.sin(j*4.57),0,1);
    if(!(j%2))blossom(u,0,front+0.381,.454,[1.318,.48,.363],plantRandom(u,j))
   }
   banner(31+3.05*s,2.39,front-0.81,1);
   box(31+s*1.65,1.24,front,.218,.484,.334,glass,11);
   lanterns.push([31+s*1.65,1.28,front+0.34])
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
  arch(x,22.17,-1,1.417,1.402,dark,chalk,.195);
  // North-facing hinges open towards the market. The ironwork and
  // the two pulls stay attached to the leaves while the doorway opens.
  for(const s of [-1,1]){
   const start=geo.length;
   for(let i=0;i<4;i++){
    const u=(i+.5)*.171,h=1.40+Math.sqrt(.471-u*u);
    box(x+s*u,h*.5,22.113,.165,h,.102,mul(oak,1-.07*(i%2)),TIMBER)
   }
   for(const y of [.331,1.11]){
    box(x+s*.352,y,22.04,.683,.087,.074,iron,3);
    for(let i=0;i<3;i++)box(x+s*(.13+i*.22),y,21.987,.039,.039,.035,gold,3)
   }
   box(x+s*.144,.837,21.986,.095,.137,.057,gold,3);
   for(let i=start;i<geo.length;i+=12){
    geo[i+8]+=s>0?200:300;geo[i+6]=x+s*.69;geo[i+7]=22.09
   }
  }
  box(x,.0325,21.57,2.04,.065,1.02,granite,STONE);
  box(x,.0985,21.75,2.04,.067,.66,chalk,STONE);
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
  const cart=x+2.277;
  for(const s of [-1,1])box(cart+s*.476,.067,24.86,.092,.094,2.03,iron,3);
  for(let j=0;j<5;j++)box(cart,.032,23.98+j*.437,1.341,.064,.171,oak,TIMBER);
  for(const s of [-1,1])for(const f of [-1,1])box(cart+s*.49,.192,24.94+f*.433,.139,.267,.296,iron,3);
  box(cart,.578,24.94,1.14,.615,1.423,oak,TIMBER);
  for(const y of [.331,.864])box(cart,y,24.94,1.18,.074,1.49,iron,3);
  for(let j=0;j<9;j++)frustum(cart-.35+.35*(j%3),24.51+.418*Math.floor(j/3),.856,.22+.15*Math.sin(j*2),.264,.03,5,granite,3)
 }
 // A single crooked cap, with a dormer over the door. The shape is
 // legible from the atlas while the gold seams catch light at street level.
 function cottage(){
  const {x,z}=cottageSite,sides=[-1,1],front=[0,0,1],cz=z-2.06;
  const plum=[.391,.302,.555],slate=[.224,.185,.362],brass=[.936,.579,.215];
  const mint=[.181,.485,.426],berry=[.775,.35,.665],leaf=[.272,.456,.183];
  const wood=(a,b,c,w,h,d,t=umber)=>box(a,b,c,w,h,d,t,TIMBER);
  const rod=(a,b,w,c=umber,id=TIMBER)=>beam(a,b,w,c,id);
  box(x,.34,cz,6.17,.67,4.18,granite,STONE);
  box(x,1.633,cz,6.01,2.08,4.06,ivory,LIMEWASH);
  for(const h of [.616,2.389,2.571])wood(x,h,cz,6.21,.132,4.207);
  for(const f of sides){
   for(const i of [-1,0,1]){
    wood(x+f*2.98,1.58,cz+i*1.967,.183,2.042,.196);
    if(i)rod([x+f*3.013,.67,cz+i*1.94],[x+f*3.013,2.419,cz],.111)
   }
   for(const a of [1.078,2.746])wood(x+f*a,1.56,z,.124,1.916,.142);
   // Projecting oriel windows with open shutters and herb boxes.
   const u=x+f*1.942;
   wood(u,1.502,z+.056,1.321,1.382,.404);
   for(const b of sides){
    box(u+b*.324,1.529,z+.268,.576,1.097,.063,mul(glass,.813),LEADED);
    box(u+b*.811,1.47,z+.139,.29,1.082,.146,mint,SHUTTER);
    for(const v of [1.17,1.858])wood(u+b*.811,v,z+.222,.316,.062,.06);
    rod([u+b*.77,2.166,z+.51],[u+b*.55,2.405,z-.009],.094);
    rod([u+b*.483,.591,z+.027],[u+b*.483,.918,z+.584],.093)
   }
   wood(u,1.496,z+.316,1.271,.054,.057);
   quad([u-.864,2.115,z+.614],[u+.864,2.115,z+.614],[u+.864,2.482,z-.05],[u-.864,2.482,z-.05],
    [0,.875,.484],plum,ROOF,[0,0,1.728,.753]);
   wood(u,2.098,z+.594,1.754,.083,.113);
   wood(u,.865,z+.392,1.514,.231,.426,oak);
   wood(u,.973,z+.396,1.581,.071,.476);
   for(let i=0;i<16;i++){
    const a=u-.682+.091*i,c=z+.381+.082*Math.cos(i*13.6),b=.956+.093*Math.sin(i*1.79);
    frustum(a,c,b,.173,.041,.122,5,i%2?leaf:mint,3);
    frustum(a,c,b+.164,.061+.086*(i%3),.082,.027,5,i%3?berry:ivory,3)
   }
  }
  // A flared brim and narrowing courses. Carry UV height up the slope.
  const sections=[[2.53,3.644,2.71,0],[2.716,3.28,2.432,0],[3.37,2.43,1.757,-.057],
   [4.151,1.592,1.177,-.193],[5.025,.813,.654,-.269],[5.788,.417,.369,-.138],
   [6.219,.217,.189,.328],[6.395,.018,.016,.903]];
  const loop=[[-.73,1],[.73,1],[1,.61],[1,-.61],[.73,-1],[-.73,-1],[-1,-.61],[-1,.61]];
  const pt=(i,j)=>{
   const [h,w,d,u]=sections[i],[a,b]=loop[(j+8)%8];return [x+u+w*a,h,cz+d*b]
  };
  for(let j=0;j<8;j++){
   const a=pt(0,j),b=pt(0,j+1);
   rod(a,b,.183,umber);rod(plus(a,[0,.083,0]),plus(b,[0,.083,0]),.046,brass,3);
   tri(a,b,[x,2.507,cz],[0,-1,0],umber,3);
   let v=0;
   for(let i=0;i<sections.length-1;i++){
    const l=pt(i,j),r=pt(i,j+1),p=pt(i+1,j+1),q=pt(i+1,j);
    const dx=r[0]-l[0],dz=r[2]-l[2],dy=q[1]-l[1];
    const normal=unit([-dz*dy,dz*(q[0]-l[0])-dx*(q[2]-l[2]),dx*dy]);
    const w=Math.hypot(dx,dz),h=Math.hypot(q[0]-l[0],dy,q[2]-l[2]);
    quad(l,r,p,q,normal,i===3?slate:plum,ROOF,[0,-v-h,w,-v]);
    rod(l,q,i<3?.078:.05,i<4?slate:brass,3);
    if(i===3||i===4)rod(l,r,.051,brass,3);
    v+=h
   }
  }
  // Crescent and pendant star.
  const moon=(a,b,c,r)=>{
   const p=(i,d)=>[a+Math.cos((.283+i*.1195)*pi)*r*d[0]+d[1]*r,b+Math.sin((.283+i*.1195)*pi)*r,c];
   for(let i=0;i<12;i++)quad(p(i,[1,0]),p(i+1,[1,0]),p(i+1,[.692,.194]),p(i,[.692,.194]),front,gold,11);
   box(a+r*.329,b,c,.086*r,.501*r,.04,gold,11);box(a+r*.329,b,c,.361*r,.078*r,.04,gold,11)
  };
  rod([x+.829,6.316,cz],[x+.829,6.988,cz],.047,iron,3);
  moon(x+.86,7.053,cz+.027,.424);
  // Chimney and two copper bands.
  const cx=x-2.182;
  box(cx,3.461,cz-.223,.693,2.66,.697,granite,STONE);
  for(const h of [3.711,4.52,4.793])box(cx,h,cz-.223,.858,.132,.836,h<4?copper:chalk,STONE);
  for(const f of sides)frustum(cx+f*.164,cz-.223,4.841,.36,.154,.132,9,umber,3);
  // Front gable. A small round light echoes the large window inside.
  const peak=[x,4.059,z+.793],win=(i,r)=>[x+Math.cos(tau*i/20)*r,3.043+Math.sin(tau*i/20)*r,z+.819];
  tri([x-1.49,2.38,z+.781],[x+1.49,2.38,z+.781],peak,front,ivory,LIMEWASH);
  for(const f of sides){
   const a=[x+f*1.701,2.292,z+.904],b=[x,4.218,z+.904];
   quad(a,b,plus(b,[0,0,-2.229]),plus(a,[0,0,-2.229]),unit([1.926*f,1.701,0]),slate,ROOF,[0,0,2.621,2.229]);
   rod(a,b,.193);rod(plus(a,[0,0,.105]),plus(b,[0,0,.105]),.044,brass,3);
   wood(x+f*1.165,1.277,z+.725,.146,2.51,.152);
   box(x+f*1.165,.233,z+.725,.239,.466,.247,chalk,STONE);
   rod([x+f*1.16,1.821,z+.733],[x+f*.66,2.448,z+.733],.106);
   const a0=x+f*1.156;
   box(a0,1.853,z+.926,.178,.353,.191,glass,11);
   for(const h of [1.65,2.042])box(a0,h,z+.926,.271,.074,.259,iron,3);
   frustum(a0,z+.926,2.064,.124,.178,.05,6,brass,3)
  }
  for(let i=0;i<20;i++){
   tri(win(i,.48),win(i+1,.48),win(0,0),front,glass,11);
   rod(win(i,.48),win(i+1,.48),.121);
   rod(win(i,.401),win(i+1,.401),.031,brass,3)
  }
  for(const i of [0,5])rod(plus(win(i,.426),[0,0,.019]),plus(win(i+10,.426),[0,0,.019]),.049);
  wood(x,2.427,z+.767,3.175,.149,.14);
  arch(x,z+.097,1,1.61,1.361,dark,chalk,.145);
  for(const side of sides){
   const start=geo.length;
   for(let i=0;i<5;i++){
    const a=.079+i*.157,h=1.35+Math.sqrt(.794**2-a*a);
    wood(x+side*a,h/2,z+.159,.151,h,.095,i%2?oak:mul(oak,.872))
   }
   for(const h of [.519,1.451]){
    box(x+side*.479,h,z+.219,.615,.065,.049,iron,3);
    for(const a of [.234,.656])box(x+side*a,h,z+.254,.044,.044,.03,gold,3)
   }
   box(x+side*.132,.979,z+.249,.09,.121,.08,gold,3);
   for(let i=start;i<geo.length;i+=12){geo[i+8]+=side<0?200:300;geo[i+6]=x+side*.79;geo[i+7]=z+.16}
  }
  // Wild herbs and small red caps on either side of the stoop.
  const rng=plantRandom(x,z);
  for(const f of sides)for(let j=0;j<31;j++){
   const a=x+f*(1.391+1.65*rng()),v=z+.277+.543*rng(),h=.156+.301*rng();
   for(const k of sides){
    const u=a+.093*k;
    rod([a,0,v],[u,h,v+.069],.041,k>0?leaf:mint,3);
    frustum(u,v+.069,h,.069+rng()*.161,.063,.012,6,j%4?berry:ivory,3)
   }
   if(j%6===0){
    frustum(a,v+.374,0,.179,.06,.04,7,chalk,3);
    frustum(a,v+.374,.175,.116,.145,.037,8,wine,3)
   }
  }
  box(x,.032,z+.744,2.25,.064,1.26,granite,STONE);
  box(x,.102,z+.533,2.26,.076,.946,chalk,STONE)
 }
 for(const [x,z,w,h,px,pz,build] of [
  [cottageSite.x,cottageSite.z,3.22,7.48,...cottageSite.pin,cottage],[keepSite.x,keepSite.z,6.7,8.2,...keepSite.pin,castle],[20.5,22.12,2.49,5.71,20.5,19.81,chapel],[-11.5,26.1,2.53,3.78,-11.5,23.32,mine]]){
  entrances.push([x,z,w,h,px,pz]);batch(x,z,12,()=>sceneryPiece(build))
 }
 // The last stretch of path terminates in a wicket and two herb beds.
 const {x:cx,z:cz}=cottageSite;
 for(const s of [-1,1])plan.block(cx+s*2.36,cz+3.39,1.24,.191);
 batch(cx,cz+3.4,5,()=>{
  const rng=plantRandom(cx,cz+3);
  for(const s of [-1,1]){
   for(const u of [1.24,2.34,3.47]){
    const x=cx+s*u;
    box(x,.388,cz+3.39,.141,.776,.144,umber,TIMBER);
    frustum(x,cz+3.39,.775,.153,.128,.023,6,copper,3);
    if(u===1.24){
     box(x,.819,cz+3.39,.163,.241,.163,[1.58,.876,.343],11);
     frustum(x,cz+3.39,.944,.162,.198,.02,6,iron,3);
     lanterns.push([x,.828,cz+3.476])
    }
   }
   for(const y of [.224,.552])box(cx+2.357*s,y,cz+3.39,2.29,.087,.096,oak,TIMBER);
   for(let j=0;j<10;j++){
    const x=cx+s*(1.367+.215*j);
    box(x,.322,cz+3.456,.111,.512+.21*rng(),.059,mul(oak,.78+.36*rng()),TIMBER);
    const z=cz+3.191+.69*rng();
    undergrowth(3,x,z,.29+.174*rng(),0,.986,x,z,false);
    blossom(x,0,z,.213+.26*rng(),j%3?[.714,.537,1.18]:[1.174,.953,.614],rng)
   }
  }
  for(let i=0;i<8;i++){
   const x=cx+.143*Math.sin(i*1.85)+.132*Math.max(0,i-4),z=cz+1.697+i*.483;
   frustum(x,z,.016+.011*rng(),.006,.339+.077*rng(),0,7,mul(chalk,.62+.31*rng()),STONE)
  }
 });
 plan.block(-11.5+2.277,24.94,.726,.844);
}

// A positive distance is inside the crop. The ground and the final few
// stalks use the same gently scalloped margin, including rounded corners.
function wheatMargin({l,r,b,t},x,z){
 const dx=Math.max(l-x,x-r)+.84,dz=Math.max(b-z,z-t)+.84;
 const edge=.84-Math.hypot(Math.max(dx,0),Math.max(dz,0))-Math.min(0,Math.max(dx,dz));
 return edge-.14+.19*Math.sin(1.85*x+.84*z)+.13*Math.sin(x*.813-2.46*z)+.084*Math.cos(4.67*x+4.31*z)
}
// A village charm on a hazel crossbar. Keep the woven hat tilted up so
// the stitched face is visible from the high farm camera.
function strawKeeper(x,z){
 const amber=[1.14,.681,.22],flax=[1.29,.947,.46],honey=[.834,.449,.123];
 const linen=[1.32,1.01,.653],ink=[.138,.088,.123],boot=[.361,.175,.112];
 const moss=[.154,.471,.466],deep=[.107,.284,.321],duck=[.269,.624,.581];
 const madder=[.972,.203,.124],rust=[.624,.105,.093],button=[1.51,.977,.291];
 const tau=2*Math.PI,rng=plantRandom(x,z);
 const world=(u,h,d)=>[x+u,h,z+d];
 const stitch=(a,b,w,c)=>beam(a,b,w,c,3);
 // Build the curved cloth between successive elliptical rings. Derive
 // normals in world space, also for bent sleeves and the tilted hat.
 function panel(a,b,c,d,color,id=3){
  const [i,j,k]=plus(b,a,-1),[u,v,w]=plus(d,a,-1);
  const n=unit([j*w-k*v,k*u-i*w,i*v-j*u]);
  quad(a,b,c,d,n,color,id)
 }
 function band(at,lo,hi,tint,n=16,id=3){
  for(let j=0;j<n;j++){
   const a=tau*j/n,b=tau*(j+1)/n;
   panel(at(a,...lo),at(b,...lo),at(b,...hi),at(a,...hi),mul(tint,1+.055*Math.cos(j*2.83)),id)
  }
 }
 const coat=(a,h,r,rag=0)=>{
  const drape=1+.071*Math.sin(7*a+h*.4);
  return world(r*Math.sin(a)*drape,h+rag*(.051*Math.sin(5*a)+.028*Math.sin(3*a)),r*.722*Math.cos(a)*drape)
 };
 beam(world(0,0,0),world(0,1.66,0),.123,boot,TIMBER);
 beam(world(-.954,1.38,-.048),world(.949,1.421,-.048),.072,boot,TIMBER);
 // Split hem, fitted waist, wide shoulders and a double cord.
 const seams=[[.668,.386,1],[.724,.392,1],[1.057,.246],[1.291,.346],[1.453,.319],[1.526,.164]];
 for(let i=1;i<seams.length;i++)band(coat,seams[i-1],seams[i],i===1?duck:i%2?moss:deep,20,CANVAS_CLOTH);
 for(let i=0;i<24;i++){
  const a=i*tau/24;
  stitch(coat(a,.719,.339),coat(a,.565+rng()*.11,.41,1),.022,i%2?amber:flax)
 }
 for(const h of [1.042,1.079])band(coat,[h,.277],[h+.034,.276],h>1.05?flax:honey);
 for(const s of [-1,1]){
  const arm=(a,u,r)=>world(s*u,1.386+s*.037*u+s*r*Math.sin(a),r*Math.cos(a));
  band(arm,[.229,.156],[.508,.118],moss,12,CANVAS_CLOTH);
  band(arm,[.508,.118],[.676,.166],deep,12,CANVAS_CLOTH);
  band(arm,[.627,.165],[.69,.18],duck,12);
  band(arm,[.691,.141],[.747,.109],linen,12);
  for(let j=0;j<16;j++){
   const a=tau*j/16;
   stitch(arm(a,.682,.094),arm(a+.07,.82+.144*rng(),.118+.052*rng()),.019,j%3?flax:honey)
  }
  for(const h of [.756,.797])band(arm,[h,.126],[h+.028,.122],h>.79?honey:boot,12);
  stitch(world(.295*s,1.432,.124),world(.057*s,1.184,.241),.041,duck);
  stitch(world(.05*s,1.063,.218),world(.112*s,.679,.312),.039,duck)
 }
 for(const h of [.903,1.168,1.294])box(...world(0,h,h<1?.247:.269),.051,.055,.032,button,3);
 // The scarf knot is offset, with a folded, forked tail behind one arm.
 band(coat,[1.374,.348],[1.497,.323],rust);
 band(coat,[1.431,.369],[1.553,.295],madder);
 const scarf=[[.145,1.468,.266],[.344,1.344,.224],[.475,1.297,.192],[.632,1.209,.124],[.834,1.221,.098]];
 for(let i=1;i<scarf.length;i++){
  const p=(k,t)=>plus(world(...scarf[k]),[.032,-.124,.027],t);
  panel(p(i-1,1),p(i,1),p(i,0),p(i-1,0),i===2?rust:madder);
  stitch(p(i-1,.77),p(i,.77),.014,flax)
 }
 // Tilt the face towards the sky, with a slight turn to the lane.
 const head=(u,h,d)=>{
  const f=d*.826-h*.564;
  return world(u*.982+.188*f,1.777+h*.826+d*.564,.072+f*.982-.188*u)
 };
 const cheek=(a,h,r)=>head(Math.sin(a)*r,h,Math.cos(a)*r*.906);
 const sack=[[-.291,.055],[-.237,.214],[-.106,.302],[.062,.311],[.204,.267],[.262,.068]];
 for(let i=1;i<sack.length;i++)band(cheek,sack[i-1],sack[i],linen,20,CANVAS_CLOTH);
 for(const s of [-1,1]){
  for(let i=0;i<6;i++){
   const u=(.213+.013*i)*s,d=.169-.037*i;
   stitch(head(u,.172,d),head(u+s*.054,-.058-.106*rng(),d+.036),.039,i%2?honey:amber)
  }
  const eye=(a,b,r)=>head(.122*s+Math.sin(a)*r,.035+Math.cos(a)*r*1.15,b);
  for(let i=0;i<10;i++){
   const a=tau*i/10,b=tau*(i+1)/10;
   tri(eye(0,.28,0),eye(a,.28,.045),eye(b,.28,.045),[.19,.55,.81],ink,3)
  }
  stitch(head(.122*s-.015,.05,.286),head(.122*s,.05,.286),.014,linen);
  stitch(head(.147*s,-.058,.254),head(.194*s,-.055,.226),.026,[1.18,.393,.241]);
  stitch(head(0,-.124,.279),head(.099*s,-.092,.268),.014,ink);
  stitch(head(.073*s,-.079,.272),head(.068*s,-.127,.272),.012,ink)
 }
 tri(head(-.027,-.002,.297),head(.046,-.033,.297),head(-.011,-.056,.312),[0,.57,.82],madder,3);
 // Braided, wavy brim and a soft crown bent at the tip like a witch hat.
 const hat=(a,h,r,tip=0)=>{
  const wave=r*r*(.113*Math.sin(a*3)+.081*Math.cos(2*a));
  return head(Math.sin(a)*r+tip,h+wave+.067*r*Math.sin(a),Math.cos(a)*r*.923)
 };
 const rows=[[.145,.309],[.156,.54],[.182,.556],[.201,.503],[.207,.458],[.223,.405],[.235,.351],[.251,.309],
  [.328,.294],[.349,.285],[.433,.228,-.022],[.514,.147,-.064],[.583,.096,-.147],[.585,.048,-.228],[.542,.002,-.31]];
 const dyes=[honey,honey,flax,amber,flax,amber,flax,rust,madder,amber,flax,amber,flax,amber];
 for(let i=1;i<rows.length;i++)band(hat,rows[i-1],rows[i],dyes[i-1],24);
 for(let j=0;j<32;j++){
  const a=tau*j/32;
  stitch(hat(a,.18,.525),hat(a+.018,.172,.554+.033*rng()),.016,j%2?flax:amber)
 }
 for(let i=0;i<9;i++){
  const a=tau*i/9;
  stitch(head(.224,.344,.291),head(.224+.112*Math.cos(a),.344+.094*Math.sin(a),.314),.046,linen)
 }
 stitch(head(.224,.344,.299),head(.224,.344,.357),.079,button)
}

function gardens(plan,frustum,batch){
 const rng=plantRandom(541,13);
 for(const plot of plan.plots){
  const {l,r,b,t,keeper,stone}=plot;
  const x=(l+r)/2,z=(b+t)/2,w=r-l,d=t-b;
  batch(x,z,Math.hypot(w,d)*.5+1.34,()=>{
   // Keep the centres of the drills aligned with the ridges in paving().
   // Stagger adjacent rows along the furrow, never across the walking lane.
   const pitch=.606,rows=Math.ceil(d/.271);
   for(let i=Math.floor(l/pitch)-1;i<=Math.ceil(r/pitch);i++){
    const shift=rng()-.5;
    for(let j=-1;j<=rows;j++){
     const v=b+d*(j+.5+shift+.52*(rng()-.5))/rows;
     const ridge=pitch*(i+.5)+.038*Math.sin(.98*v);
     const edge=wheatMargin(plot,ridge,v),density=curve(edge,-.45,.55);
     if(edge<-.25||rng()>.03+.983*density)continue;
     const u=ridge+(.048+.17*(1-density))*(rng()-.5);
     if(keeper&&Math.hypot(u-keeper[0],v-keeper[1])<.32)continue;
     const h=(.962+.045*Math.sin(.63*u+1.37*v)+.032*Math.cos(2.88*u-v)+.128*(rng()-.5))*(.49+.51*density);
     const side=(.235+.039*rng())*(.53+.47*density),lean=.131*(rng()-.5);
     const column=Math.floor(8*rng());
     // Store the common root and tint for both ends of a bent stand.
     quad([u-side,-.034,v-lean],[u+side,-.034,v+lean],[u+side,h,v+lean],[u-side,h,v-lean],
      [0,.89,.455],[u,.978+.106*rng(),v],WHEAT,[column/8,0,(column+1)/8,1])
    }
   }
   // Weave shorter grass and a few wild stems into the field margin.
   const border=plantRandom(l,t);
   for(let j=0;j<172;j++){
    const horizontal=j%2===0;
    const u=horizontal?l+border()*w:(j%4===1?l:r)+border()*1.22-.61;
    const v=horizontal?(j%4===0?b:t)+border()*1.22-.61:b+border()*d;
    const edge=wheatMargin(plot,u,v);
    if(edge<-.63||edge>.27||plan.roads(u,v)>.765)continue;
    const fresh=curve(-edge,-.031,.62);
    sward(u,v,.089+border()*.113,[.558,.496+fresh*.227,.215],border,2);
    if(border()<.056)blossom(u,0,v,.223,[1.441,1.311,.797],border)
   }
   const [u,v]=stone;
   frustum(u,v,0,.888,.257,.118,7,[.715,.683,.523],STONE);
   for(const sign of [-1,1])frustum(u,v,1.193,.351*sign,.16,0,6,[.498,1.613,1.34],11);
   if(keeper)sceneryPiece(()=>strawKeeper(...keeper))
  })
 }
}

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
  box(x,y,z+s*.036,.308,.972,.075,c,11);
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
  for(const f of [0,.25,.5,.75]){
   const a=r*(1-f),b=r*(.75-f);
   frustum(x,z,y+f*h,h*.25+.035,a+.073,b+.018,12,mul(color,.87+.31*f),3);
   frustum(x,z,y+f*h-.073,.088,a+.097,a+.088,12,mul(color,.57),3)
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
  tower(30.75,-32.82,9.37,1.65);
  box(31,1.69,-27.55,10.79,3.38,1.36,granite,STONE);
  box(31,3.4,-27.55,10.79,.256,1.54,chalk,STONE);
  for(let j=-5;j<=5;j++)box(31+j*.851,3.8,-26.977,.523,.561,.482,chalk,STONE);
  box(31,2.145,-27.38,3.85,4.29,2.35,chalk,STONE);
  for(let j=-2;j<=2;j++)box(31+j*.794,4.56,-26.4,.458,.56,.477,ivory,STONE);
  arch(31,-26.102,1,2.217,1.785,dark,ivory,.288);
  for(let j=-4;j<=4;j++){
   const h=1.702+Math.sqrt(1.117-j*j*.0557);
   box(31+j*.236,.5*h,-26.034,.172,h,.133,oak,TIMBER)
  }
  for(const y of [.54,1.35])box(31,y,-25.95,2.25,.132,.078,iron,3);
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
  box(x,1.887,z,4.23,3.774,6.255,ivory,3);
  box(x,.336,z,4.53,.672,6.404,granite,STONE);
  for(const s of [-1,1]){
   const u=x+s*2.45;
   quad([u,3.43,22.09],[u,3.43,29.14],[x,5.88,29.14],[x,5.88,22.09],unit([s,1,0]),copper,ROOF,[0,0,7.05,3.484]);
   for(const v of [22.22,28.86]){
    tri([x,3.42,v],[u,3.42,v],[x,5.859,v],[0,0,v<24?-1:1],ivory,3);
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
  for(let i=0;i<16;i++){
   const at=(i,d)=>[x+Math.cos(tau*i/16)*d,3.59+Math.sin(tau*i/16)*d,22.115];
   tri(at(0,0),at(i,.763),at(i+1,.763),[0,0,-1],i%4<2?[.278,.555,.616]:[1.057,.571,.286],3);
   beam(at(i,.759),at(i+1,.759),.092,chalk,3);
   if(i%2===0)beam(at(i,0),at(i,.79),.063,gold,3)
  }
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

// Grain, leafy vegetables and pumpkins are separate raised rows. A small
// crystal and standing stones mark the beds tended by the witches.
function gardens(plan,frustum,batch){
 const oak=[.473,.286,.151],hemp=[.812,.651,.421],soil=[.452,.264,.159],gold=[1.03,.692,.218];
 const rng=plantRandom(541,13);
 for(const [l,r,b,t,crop] of plan.fields){
  const x=(l+r)/2,z=(b+t)/2,w=r-l,d=t-b;
  batch(x,z,8,()=>{
   box(x,.015,z,w,.079,d,soil,3);
   for(const s of [-1,1]){
    const u=x+s*(w*.5-.155);
    for(let j=0;j<5;j++)box(u,.325,b+.25+(d-.5)*j/4,.098,.67,.11,oak,TIMBER);
    for(const h of [.267,.482])beam([u,h,b+.2],[u,h,t-.2],.062,oak,TIMBER)
   }
   const n=Math.floor((w-.5)/.57),pitch=(w-.5)/n,grain=crop==='wheat';
   for(let i=0;i<n;i++){
    const a=l+.25+pitch*(i+.5);
    box(a,.067,z,pitch*.68,.172,d-.46,mul(soil,1.146),3);
    if(grain){
     // Low golden masses keep the rows legible from the chart camera.
     const wheat=mul(gold,.862+.181*rng());
     box(a,.254,z,pitch*.652,.281,d-.786,mul(wheat,.826),3);
     for(let j=0;j<33;j++){
      const v=b+.44+(d-.88)*j/33;
      for(const s of [-1,1]){
       const u=a+s*.126+(rng()-.5)*.142,h=.474+.271*rng(),c=mul(wheat,.92+.273*rng());
       tri([u-.138,.24,v],[u+.115,.23,v],[u+.042,h,v+.174],[0,.65,.74],c,3);
       tri([u,.22,v-.118],[u,.219,v+.113],[u+.127,h+.027,v],[.67,.73,0],c,3);
       tri([u-.067,h-.114,v],[u+.052,h-.115,v],[u+.053,h+.11,v+.053],[0,.64,.76],[1.074,.88,.402],3)
      }
     }
    }else for(let j=0;j<10;j++){
     const v=b+.674+j*(d-1.3)/9;
     for(let k=0;k<5;k++){
      const f=k*1.256,dy=.305+.14*rng();
      const pt=q=>[a+.277*Math.cos(f+q),dy,v+.253*Math.sin(f+q)];
      if(k===0&&i%3!==1)frustum(a,v,.251,.157,.176,.025,6,[.567,.729,.224],3);
      tri([a,.094,v],pt(-.536),pt(.61),[.46*Math.cos(f),.78,.46*Math.sin(f)],mul([.386,.652,.215],.84+.355*rng()),3)
     }
     if(i%3===1&&j%2===0){
      frustum(a,v,.131,.189,.123,.219,7,[1.037,.428,.057],3);
      frustum(a,v,.32,.161,.22,.031,7,[1.136,.54,.101],3)
     }
    }
   }
   const u=l+.17,v=t-.155;
   frustum(u,v,0,.888,.257,.118,7,[.715,.683,.523],STONE);
   for(const sign of [-1,1])frustum(u,v,1.193,.351*sign,.16,0,6,[.498,1.613,1.34],11);
   if(grain){
    const a=x+.626;
    box(a,.974,z,.115,1.951,.122,oak,TIMBER);
    box(a,1.559,z,1.466,.091,.106,oak,TIMBER);
    frustum(a,z,.944,.745,.431,.227,6,[.404,.486,.598],3);
    box(a,1.851,z,.456,.433,.399,hemp,3);
    for(const s of [-1,1]){
     box(a+.109*s,1.875,z+.203,.052,.059,.032,oak,3);
     box(a+.101*s,1.875,z-.203,.052,.059,.032,oak,3)
    }
    frustum(a,z,2.011,.31,.59,.132,8,gold,3)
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

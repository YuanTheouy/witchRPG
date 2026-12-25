// Village geometry. Units in this file are local to each building or tree.
// Only the masonry, timber and small painted details need texture coordinates.
const ROOF=15, STONE=16, BARK=17, LEAF=18, TWIG=19, TIMBER=20, LIMEWASH=40,CANVAS_CLOTH=41;
const unit=v=>mul(v,1/Math.max(1e-6,Math.hypot(...v)));
const plus=(a,b,k=1)=>a.map((n,i)=>n+b[i]*k);
function tri(a,b,c,n,tint,id){
 for(const p of [a,b,c])geo.push(...p,...n,0,0,id,...tint)
}
function building(kind,x,z,height,y,tone,redTile=false,tavern=false){
 const inn=kind===0, tower=kind===1, mill=kind===3;
 const scale=height/(tower?8.38:inn?5.42:5.62);
 const point=(a,b,c)=>[x+a*scale,y+b*scale,z+c*scale];
 const paint=c=>mul(c,tone);
 const oak=[.35,.234,.192],trim=[.533,.339,.217],lime=[.92,.806,.626],stone=[.63,.60,.556];
 const tile=tower?[.284,.367,.466]:kind===2&&!redTile?[.493,.393,.30]:[.702,.313,.213];
 const block=(a,b,c,w,h,d,color=oak,id=TIMBER)=>box(...point(a,b,c),w*scale,h*scale,d*scale,paint(color),id);
 const bar=(a,b,w=.105,col=oak)=>beam(point(...a),point(...b),w*scale,paint(col),TIMBER);
 // Atlas cutouts are bounded by the wood frame. No silhouette, sky or roof
 // pixels from the front view are mapped onto the projecting side walls.
 function panel(a,b,c,d,rect,face=0){
  const uv=rect.map((n,i)=>n/(i%2?1086:1448));
  quad(...[a,b,c,d].map(v=>point(...v)),face?[face,0,0]:[0,0,1],paint(white),6,uv)
 }
 function front(a,b,w,h,f,rect){
  panel([a-w/2,b,f],[a+w/2,b,f],[a+w/2,b+h,f],[a-w/2,b+h,f],rect)
 }
 function side(f,b,w,h,a,rect){
  panel([a,b,f-w/2],[a,b,f+w/2],[a,b+h,f+w/2],[a,b+h,f-w/2],rect,Math.sign(a))
 }
 // Window boxes, casements and the arched entry are separate volumes.
 // The same builder also supplies side-on views and rotated editor pieces.
 const brass=[.99,.71,.309],iron=[.164,.158,.202],slate=[.202,.392,.411];
 const sash=inn?[.26,.416,.52]:slate;
 function glass(a,b,f,w,h){
  block(a,b,f,w+.142,h+.134,.089,oak);
  block(a,b,f+.055,w,h,.033,[.232,.374,.441],27);
  block(a,b,f+.094,.048,h+.06,.057,trim);
  block(a,b+.032,f+.094,w+.042,.048,.058,trim);
  block(a,b-h/2-.065,f+.035,w+.272,.095,.282,trim);
 }
 function windowBay(a,b,w,h,flowers){
  glass(a,b,.078,w,h);
  for(const s of [-1,1]){
   const dx=a+s*(w/2+.168);
   block(dx,b,.102,.19,h+.088,.063,sash);
   for(const t of [-1,1])block(dx,b+t*h*.314,.15,.205,.044,.031,iron)
  }
  if(!flowers)return;
  const sill=b-h*.5-.05;
  block(a,sill,.275,w+.13,.168,.251,oak);
  block(a,sill+.057,.29,w+.195,.058,.282,trim);
  const rand=plantRandom(a,b);
  for(let j=0;j<7;j++){
   const k=a+(j/6-.5)*w;
   block(k,sill+.124+rand()*.051,.332,.132,.119,.144,[.29,.479,.187],3);
   blossom(...point(k,sill+.117,.359),(.151+rand()*.109)*scale,
    mul(j%3===0?[1.43,1.214,.78]:[1.46,.343,.259],tone),rand)
  }
 }
 function entry(a,wide){
  const w=wide?.535:.436,level=wide?1.30:1.155;
  const arch=(r,j)=>[a+r*Math.cos(j*Math.PI/10),level+r*Math.sin(j*Math.PI/10),.145];
  for(let i=0;i<10;i++){
   tri(point(a,level,.079),point(...arch(w,i)),point(...arch(w,i+1)),[0,0,1],paint(iron),3);
   const p=arch(w+.079,i),q=arch(w+.079,i+1);
   beam(point(...p),point(...q),scale*(i===4||i===5?.224:.185),paint(mul(stone,.92+.11*(i%2))),STONE)
  }
  for(const s of [-1,1])block(a+s*(w+.079),level*.5,.118,.19,level,.244,stone,STONE);
  block(a,level*.5,.089,2*w,level,.081,iron);
  if(tavern)block(a,.552,.133,.819,1.06,.014,[1.31,.657,.17],11);
  const hinge=geo.length;
  for(let i=0;i<7;i++){
   const dx=w*(i-3)/3.5,top=level+Math.sqrt(w*w-dx*dx)-.042;
   block(a+dx,top*.5,.142,w*.263,top,.069,mul(inn?trim:slate,.875+.113*(i%3)))
  }
  for(const b of [.355,level*.81]){
   block(a-w*.536,b,.191,w*.795,.074,.042,iron);
   block(a-w*.246,b,.224,.042,.056,.031,brass,3)
  }
  block(a+w*.594,.759,.204,.083,.208,.043,iron);
  block(a+w*.594,.779,.256,.085,.093,.073,brass,3);
  block(a,level+.074,.19,.21,.21,.034,iron);
  block(a,level+.074,.216,.132,.132,.028,[.38,.57,.64],27);
  if(tavern){
   for(let i=hinge;i<geo.length;i+=12){
    geo[i+8]+=100;geo[i+6]=x+(a-w)*scale;geo[i+7]=z+.144*scale
   }
  }
 }
 function pennant(a,b,f,w,h,cloth){
  const p=(u,v)=>point(a+u*w,b+v*h,f);
  bar([a-w*.75,b,f],[a+w*.75,b,f],.061,trim);
  quad(p(-.5,-.83),p(.5,-.83),p(.5,0),p(-.5,0),[0,0,1],paint(cloth));
  tri(p(-.5,-.829),p(.5,-.829),p(0,-1),[0,0,1],paint(cloth),3);
  for(const s of [-1,1]){
   const x=a+w*.437*s;
   bar([x,b,f+.012],[x,b-.84*h,f+.012],.024,brass);
   bar([x,b-.84*h,f+.012],[a,b-.975*h,f+.012],.024,brass)
  }
  const stars=[[0,.305],[.07,.083],[.265,0],[.07,-.077],[0,-.305],[-.07,-.077],[-.265,0],[-.07,.083]];
  for(let j=0;j<8;j++){
   const star=i=>point(a+stars[i%8][0]*w,b-h*.449+stars[i%8][1]*w,f+.027);
   tri(point(a,b-h*.449,f+.027),star(j),star(j+1),[0,0,1],paint(brass),3)
  }
 }
 // Continuous ridges, two steep planes and a closed gable at either end.
 function roof(cx,cz,span,depth,eaves,top,cross=false){
  const pt=(a,b,c)=>cross?[cx+c,b,cz+a]:[cx+a,b,cz+c];
  const half=depth/2, wide=span/2, rise=top-eaves;
  const length=Math.hypot(half,rise);
  for(const s of [-1,1]){
   const norm=unit(cross?[s*rise,half,0]:[0,half,s*rise]);
   const e=pt(-wide,eaves,s*half),f=pt(wide,eaves,s*half);
   const g=pt(wide,top,0),h=pt(-wide,top,0);
   quad(...[e,f,g,h].map(v=>point(...v)),norm,paint(tile),ROOF,[0,0,span,length]);
   // Projecting tiles, a darker fascia and individual rafter tails.
   // A recessed soffit, a dark drip edge and the exposed rafter ends.
   const underside=pt(-wide,eaves-.06,s*(half-.31));
   const underEnd=pt(wide,eaves-.06,s*(half-.31));
   quad(...[e,f,underEnd,underside].map(v=>point(...v)),[0,-1,0],paint(mul(oak,.58)),TIMBER,[0,0,span*.31,.13]);
   bar(pt(-wide,eaves-.087,s*(half-.061)),pt(wide,eaves-.087,s*(half-.061)),.102,mul(oak,.536));
   bar(e,f,.152,oak);
   bar(pt(-wide,eaves+.052,s*(half+.045)),pt(wide,eaves+.052,s*(half+.045)),.075,mul(tile,1.184));
   const count=Math.ceil(span/.494);
   for(let j=0;j<count;j++){
    const dx=(j+.5)*span/count-wide;
    bar(pt(dx,eaves-.098,s*(half-.02)),pt(dx,eaves+.082,s*(half-.406)),.106,trim);
   }
   for(const end of [-wide,wide])bar(pt(end,eaves,s*half),pt(end,top,0),.13,trim);
   const a=s*(wide-.13),b=half-.11;
   tri(...[pt(a,eaves-.05,-b),pt(a,eaves-.05,b),pt(a,top-.06,0)].map(v=>point(...v)),
    cross?[0,0,s]:[s,0,0],paint(lime),3);
   bar(pt(a,eaves-.04,-b),pt(a,eaves-.04,b),.16);
   bar(pt(a,eaves,0),pt(a,top-.1,0),.135);
   for(let k of [-1,1])bar(pt(a,eaves,k*b*.75),pt(a,eaves+rise*.55,0),.092);
  }
  bar(pt(-wide-.08,top,0),pt(wide+.08,top,0),.174,mul(tile,.76));
  const caps=Math.ceil(span/.448);
  for(let i=0;i<caps;i++){
   const a=i*span/caps-wide;
   bar(pt(a,top+.06,0),pt(a+span/caps-.023,top+.06,0),.151,mul(tile,1.06+.149*(i%2)))
  }
 }
 if(tower){
  block(0,2.65,-1.6,3.18,5.30,3.2,stone,STONE);
  entry(0,true);
  for(const s of [-1,1]){
   pennant(.953*s,4.821,.22,.515,1.913,[.519,.153,.207]);
   block(0,3.57+s*1.41,.039,3.26,.128,.201,mul(stone,.78),STONE)
  }
  for(let j=0;j<3;j++)block(0,2.762+j*.693,.051,.147,.441,.086,iron,3);
  for(const sign of [-1,1]){
   for(let j=0;j<2;j++)block(sign*1.49,2.64,-.14-j*2.93,.32,5.28,.37,stone,STONE);
  }
  for(let j=0;j<3;j++)block(-1.602,1.62+1.51*j,-1.55,.072,.64,.174,[.137,.17,.206],3);
  block(0,5.18,-1.6,3.61,.34,3.63,stone,STONE);
  block(0,5.57,-1.6,3.47,.52,3.51,oak);
  for(const k of [-1.5,-.75,0,.75,1.5]){
   block(k,5.54,.14,.38,.54,.25,stone,STONE);
   block(-1.74,5.54,k-1.6,.25,.54,.38,stone,STONE)
  }
  for(let j=0;j<4;j++){
   const corner=i=>[[-2,5.79,.4],[2,5.79,.4],[2,5.79,-3.6],[-2,5.79,-3.6]][i%4];
   const a=corner(j),b=corner(j+1),p=[0,8.32,-1.6];
   const n=unit([(a[0]+b[0])*.62,2,(a[2]+b[2]+3.2)*.62]);
   quad(point(...a),point(...b),point(...p),point(...p),n,paint(tile),ROOF,[0,0,4,3.24]);
   bar(a,p,.085);bar(a,b,.162)
  }
  block(0,8.42,-1.6,.12,.65,.12,trim);
  return
 }
 const width=inn?5.22:mill?5.1:4.85, half=width/2, depth=inn?3.45:3.12;
 const wall=inn?3.04:2.67, peak=inn?4.82:4.96, base=inn?.59:.51;
 const door=inn?-.401:mill?.81:.412;
 block(0,base/2,-depth/2,width+.13,base,depth+.12,stone,STONE);
 block(0,(wall+base)/2-.045,-depth/2,width,wall-base+.09,depth,lime,LIMEWASH);
 entry(door,false);
 if(!inn){
  if(!mill)windowBay(-1.214,1.33,.837,.945,true);
  windowBay(mill?1.923:1.705,1.327,.508,.805,false);
  for(const s of [-1,1]){
   const edge=s*(half-.045);
   bar([edge,1.868,.093],[edge-s*.663,wall-.105,.093],.119);
   block(s*half,.365,.022,.227,.709,.251,stone,STONE)
  }
 }
 const windowRect=inn?[169,448,229,506]:[215,899,296,968];
 for(const s of [-1,1]){
  for(let j=0;j<3;j++)block(s*half,wall*.5,-depth*j*.5,.135,wall,.16);
  for(let b of [base,wall-.04,wall*.593]){
   block(s*half,b,-depth*.5,.153,.123,depth+.205);
   if(b===base){
    const a=door+s*.608,edge=s*(half+.08);
    block((a+edge)*.5,b,.092,Math.abs(edge-a),.098,.12)
   }else if(s===1&&(b!==wall*.593||inn))block(0,b,.085,width+.17,.119,.151)
  }
  // Either gable can come into view as the camera passes the front door.
  for(const offset of [-.73,-.255]){
   const f=depth*offset;
   for(const b of inn?[.86,2.03]:[.95]){
    side(f,b,.68,.663,s*(half+.086),windowRect);
    block(s*(half+.15),b-.01,f,.29,.097,.79,trim);
    block(s*(half+.109),b+.68,f,.2,.08,.82);
    for(const sign of [-1,1])block(s*(half+.12),b+.32,f+sign*.355,.12,.713,.077)
   }
   for(const k of [-1,1])bar([s*(half+.04),wall-.12,f+k*.6],[s*(half+.04),wall-.62,f+k*.18],.10);
  }
 }
 roof(0,-depth/2,width+.56,depth+.64,wall,peak);

 // A shallow projection in front of the main ridge, with a sheltered entrance.
 if(inn){
  block(door,2.46,.19,1.94,1.29,.47,lime,LIMEWASH);
  block(door,3.031,.447,1.978,.134,.146);
  roof(door,-.49,2.37,2.34,3.05,4.59,true);
  glass(door,3.63,.637,.56,.46);
  block(door,3.348,.61,1,.1,.28,trim);
  block(door,1.803,.365,2.09,.148,.49);
  for(const a of [-1.872,1.545]){
   windowBay(a,1.136,.558,.578,true);
   windowBay(a,2.395,.596,.589,true)
  }
  for(const s of [-1,1])glass(door+.636*s,2.426,.47,.322,.654);
  pennant(door,3.041,.63,.658,1.105,[.149,.309,.431]);
  for(const s of [-1,1]){
   block(1.545+s*.735,1.793,.102,.106,2.381,.161);
   bar([1.54+s*.738,2.446,.118],[1.54+s*.338,2.941,.118],.099)
  }
  for(let s of [-1,1]){
   block(door+s*.91,2.46,.433,.138,1.32,.135);
   block(door+s*.8,.91,.238,.136,1.82,.15);
   bar([door+s*.8,1.3,.238],[door+s*.49,1.77,.238]);
   block(door+s*.495,1.846,.516,.49,.16,.24,trim)
  }
  // Inn sign hung on a bracket around the corner.
  bar([-half,2.51,-.38],[-half-.94,2.51,-.38],.084);
  bar([-half,2.18,-.38],[-half-.42,2.51,-.38],.069);
  for(let i of [-1,1])block(-half-.611+.189*i,2.362,-.38,.034,.286,.037);
  block(-half-.611,1.924,-.38,.66,.717,.088,trim);
  front(-half-.611,1.611,.558,.62,-.324,[317,269,374,339]);
  block(door,1.703,.356,2.112,.071,.55,trim);
  block(door,.071,.38,1.57,.142,.64,stone,STONE);
  block(door,.027,.79,1.74,.055,.32,stone,STONE);
  roof(1.476,-.64,1.32,1.13,3.53,4.38,true);
  glass(1.476,3.736,-.016,.329,.282);
  block(1.476,3.47,.014,.78,.101,.285,trim)
 }else{
  block(door,.06,.23,1.33,.12,.52,stone,STONE);
  for(let k of [-1,1])block(door+k*.65,1.25,.123,.126,2.51,.161);
  if(mill){
   front(-1.77,.0,2.02,2.41,.26,[749,775,964,1065]);
   for(let j=0;j<14;j++){
    const rim=k=>[-1.77+.87*Math.cos(k*Math.PI/7),1.13+.87*Math.sin(k*Math.PI/7),.36];
    bar(rim(j),rim(j+1),.132,trim);
    if(j%2===0)bar([-1.77,1.13,.36],rim(j),.105)
   }
  }
 }
 // Climbing vines hang in unequal strands from just one corner.
 const rand=plantRandom(width,depth);
 for(let j=0;j<5;j++){
  const x0=(inn?1:-1)*(half-.019-j*.144),len=4+Math.floor(rand()*10);
  for(let k=0;k<len;k++){
   const a=x0+.075*Math.sin(k*1.2+j),b=wall-.19-.096*k+.046*rand(),f=.193+.035*rand();
   const tint=paint(mul([.444,.615,.224],.664+.436*rand()));
   quad(point(a,b-.142,f+.046),point(a+.098,b-.027,f),point(a,b+.067,f),point(a-.099,b-.019,f),
    [0,.542,.841],tint,HERB)
  }
 }
 const stack=inn?-1.83:1.61;
 block(stack,peak-.74,-depth*.419,.57,2.05,.567,stone,STONE);
 block(stack,peak+.27,-depth*.419,.69,.178,.683,mul(stone,.84),STONE);
 block(stack,peak+.37,-depth*.419,.48,.04,.48,[.18,.139,.14],3)
}

// Rotate the local building once, including the surface normals. The two
// cottages face along the street and stand outside the walking area.
function cornerHouse(side,x,z,h){
 const start=geo.length;
 building(2,0,0,h,0,.85,true);
 for(let i=start;i<geo.length;i+=12){
  const a=geo[i],c=geo[i+2],nx=geo[i+3],nz=geo[i+5];
  geo[i]=x-side*c;geo[i+2]=z+side*a;
  geo[i+3]=-side*nz;geo[i+5]=side*nx;
 }
}
// Separate stream for foliage so tree detail never moves a lamp or a board.
function woodyPlant(kind,x,z,height,y,tone,seedId){
 const pine=kind===1, gold=kind===2;
 const near=z>-10.5&&z<8&&Math.abs(x)<22;
 const forestTrail=x< -26&&x> -44&&z> -13&&z<10;
 const far=z< -22||Math.abs(x)>27&&!forestTrail||z>21;
 const rand=plantRandom(seedId??x,seedId==null?z:kind);
 const lean=(rand()-.5)*.18,turn=rand()*Math.PI*2;
 const h=height, pt=(a,b,c)=>[x+h*(a+lean*b*b),y+h*b,z+h*(c+.044*Math.sin(turn)*b)];
 const tau=2*Math.PI,sin=Math.sin,cos=Math.cos;
 const wood=gold?[.61,.491,.364]:[.522,.328,.216];
 const palette=gold?[.982,.589,.183]:pine?[.238,.496,.402]:[.495,.698,.244];
 const color=mul(palette,.34+.66*tone);
 function limb(a,b,r1,r2){
  const axis=unit(plus(b,a,-1)),r=unit([axis[1],-axis[0],0]);
  const up=[-axis[2]*r[1],axis[2]*r[0],axis[0]*r[1]-axis[1]*r[0]];
  const vec=t=>plus(mul(r,cos(t)),up,sin(t));
  const count=near?7:5;
  for(let i=0;i<count;i++){
   const t=i*tau/count,v=vec(t),w=vec(t+tau/count);
   quad(plus(a,v,r1*h),plus(a,w,r1*h),plus(b,w,r2*h),plus(b,v,r2*h),vec(t+Math.PI/count),mul(wood,(.81+.202*rand())*tone),BARK,[0,0,1,Math.hypot(...plus(a,b,-1))]);
  }
 }
 // Sculpt lobes with several rings of unequal radius, then break their outline
 // with small sprays. The sprays inherit the outward normal of the lobe.
 function tuft(o,w,r,k,c){
  const n=near?(w<.1?6:8):far?5:6,rows=near?4:3;
  const slope=(rand()-.5)*.49;
  const spin=rand()*tau,loops=[];
  for(let j=0;j<=rows;j++){
   const row=[],f=j/rows;
   for(let i=0;i<n;i++){
    const a=spin+i*tau/n;
    const d=sin(Math.PI*f)*(.737+rand()*.314);
    let dy=-cos(Math.PI*f)*.777+d*slope*cos(a);
    if(j!==0&&j!==rows)dy+=(rand()-.5)*.331;
    // Recess the solid understory so the outside is defined by leaves.
    const core=near?.811:far?1:.901;
    const p=[o[0]+cos(a)*d*w*h*core,o[1]+dy*r*h*core,o[2]+sin(a)*d*k*h*core];
    row.push([p,unit([d*cos(a),dy*1.35,d*sin(a)])])
   }
   loops.push(row)
  }
  for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
   const m=(i+1)%n;
   const a=loops[j][i],b=loops[j][m],d=loops[j+1][m],e=loops[j+1][i];
   if(j>0)for(const [p,n] of [a,b,d])geo.push(...p,...n,0,0,LEAF,...c);
   if(j<rows-1)for(const [p,n] of [a,d,e])geo.push(...p,...n,0,0,LEAF,...c)
  }
  // Lay clusters tangentially across the crown. On the silhouette they
  // form small scallops, and from above they cover the top of the lobe.
  const count=near?(w<.141?12:27):far?5:12;
  for(let i=0;i<count;i++){
   const a=spin+i*2.39996,f=(i+.35)/count,u=f*1.76-.759;
   const d=Math.sqrt(1-u*u),dx=cos(a),dz=sin(a);
   const normal=unit([dx*d,u*1.32+.079,dz*d]);
   const across=[-dz,0,dx],up=[-dx*u,d,-dz*u];
   const tilt=(rand()-.5)*4.45;
   const offset=(v,s)=>[v[0]*h*w*s,v[1]*h*r*s,v[2]*h*k*s];
   const pos=plus(o,offset([dx*d,u+slope*d*dx,dz*d],.773+.281*rand()));
   const side=offset(plus(mul(across,cos(tilt)),up,sin(tilt)),(near?.393:.36)+rand()*.201);
   const out=offset(plus(mul(up,cos(tilt)),across,-sin(tilt)),.425+rand()*.254);
   const root=plus(plus(pos,out,-.84),offset(normal,-.217));
   const tip=plus(plus(pos,out,.823),offset(normal,near?.158:.128));
   spray(root,tip,side,normal,mul(c,.861+.203*f+.103*rand()),TWIG,rand,near)
  }
 }
 const twist=tau*rand();
 if(pine){
  const tiers=near?6:far?4:5,slant=rand()*.072-.036,breadth=.235+rand()*.081;
  limb(pt(0,-.032,0),pt(.021,.903,slant),.048,.007);
  if(near)for(let j=0;j<6;j++){
   const a=twist+tau*j/6;
   limb(pt(.003,.071,0),pt(cos(a)*.116,-.006,sin(a)*.116),.038,.008)
  }
  for(let j=0;j<tiers;j++){
   const f=j/(tiers-1),w=breadth*(1-.704*f)*(forestTrail?.871:1);
   const b=.237+.596*f,top=Math.min(1,b+.326-.048*f);
   const n=near?15:far?7:10,spin=twist+j*2.414;
   const center=pt(.021*f,b+.034,slant*f),peak=pt(.021*f,top,slant*f);
   const col=mul(color,.816+.431*f);
   const ring=[];
   for(let i=0;i<n;i++){
    const a=spin+tau*i/n,k=.633+.247*rand();
    const c=cos(a),s=sin(a),drop=.106*(rand()-.53);
    const edge=pt(.021*f+c*w*k,b+drop,slant*f+s*w*k);
    const normal=unit([c,.68,s]);
    ring.push([edge,normal]);
    const root=pt(.021*f+c*w*.115,b+.185-.049*f,slant*f+s*w*.115);
    const tip=pt(.021*f+c*w*(k+.33),b+drop-.081,slant*f+s*w*(k+.33));
    const side=mul([-s,(rand()-.5)*.49,c],h*w*(near?.381:.575));
    spray(root,tip,side,normal,mul(col,.85+rand()*.332),NEEDLE,rand);
    if(near){
     const v=plus(root,plus(tip,root,-1),.79);
     spray(plus(root,[0,.055*h,0]),plus(v,side,-.55),mul(side,.85),normal,mul(col,1.127),NEEDLE,rand)
    }
   }
   for(let i=0;i<n;i++){
    const [a,nor]=ring[i],b=ring[(i+1)%n][0];
    tri(a,b,peak,nor,mul(col,.907),LEAF);
    if(!far)tri(center,b,a,[0,-1,0],mul(col,.563),LEAF)
   }
  }
  return
 }
 const radius=gold?.037:.064;
 const root=pt(0,-.021,0),fork=pt(.045,.211,-.005),bend=pt(-.029,.383,-.023),top=pt(.051,.764,.021);
 if(near){
  // A continuously joined trunk with a flared base and a crook at the fork.
  let prev;
  for(const [dx,dy,dz,width] of [
   [0,-.02,0,1.68],[.006,.038,.001,1.21],[.023,.095,0,.96],[.041,.164,-.003,.86],
   [.045,.211,-.005,.84],[.037,.251,-.009,.79],[.002,.304,-.016,.76],
   [-.025,.351,-.021,.78],[-.029,.383,-.023,.73],[-.023,.44,-.014,.61],
   [.022,.562,.004,.48],[.051,.764,.021,.23]
  ]){
   const ring=[];
   for(let i=0;i<14;i++){
    const a=tau*i/14+twist+dy*.92;
    const r=radius*width*(1+.085*sin(a*5)+.044*sin(a*3));
    ring.push(pt(dx+r*cos(a),dy,dz+r*sin(a)))
   }
   if(prev)for(let i=0;i<14;i++){
    const m=(i+1)%14,a=tau*(i+.5)/14+twist+dy*.92;
    quad(prev[i],prev[m],ring[m],ring[i],unit([cos(a),.16,sin(a)]),mul(wood,tone*(.96+.044*cos(i*4))),BARK)
   }
   prev=ring
  }
 }else{
  limb(root,fork,radius*1.31,radius*.82);limb(fork,bend,radius*.83,radius*.67);limb(bend,top,radius*.67,.016)
 }
 if(near)for(let j=0;j<7;j++){
  const a=j*tau/7+twist;
  const reach=radius*(1.97+rand()*1.63);
  const toe=pt(cos(a)*reach,-.014,sin(a)*reach);
  const knee=pt(cos(a)*reach*.49,.029,sin(a)*reach*.49);
  limb(pt(.014,.086,0),knee,radius*.562,.017);
  limb(knee,toe,.019,.003)
 }
 // The silhouette comes from three or four interlocking masses. Small
 // clusters hug the lower edge, leaving space below to read the trunk.
 const spread=(gold?.962:1.035)*(.976+.136*rand())*(far?.747:forestTrail?.716:1);
 const count=near?9:far?4:6;
 for(let i=0;i<count;i++){
  const a=twist+i*2.39996,f=i/count;
  const R=(.241+rand()*.109)*(1.-.64*f)*spread;
  const lift=.039*sin(3*a)+.029*Math.max(0,sin(a));
  const at=pt(R*cos(a),.54+.287*f+rand()*.061+lift,R*sin(a));
  const joint=pt(R*cos(a)*.662,.428+.283*f+lift*.66,R*sin(a)*.662);
  if(near){
   const branch=plus(bend,plus(top,bend,-1),f*.57-.154);
   const elbow=plus(plus(branch,plus(joint,branch,-1),.48),[-.018*sin(a),-.028,.018*cos(a)],h);
   limb(branch,elbow,radius*.55,radius*.402);
   limb(elbow,joint,radius*.417,radius*.27);
   limb(joint,at,radius*.29,.014);
  }else limb(plus(bend,plus(top,bend,-1),f*.7),at,radius*.49,.009);
  const w=(.146+rand()*.069)*spread,light=.81+.239*f-.056*cos(a);
  if(near){
   for(let side of [-1,1]){
    const offset=plus(at,[-sin(a)*w*.61*side,-.056+.028*side,cos(a)*w*.61*side],h);
    tuft(offset,w*.72,.079+rand()*.014,w*.68,mul(color,light*(.82+rand()*.196)));
   }
  }
  tuft(at,w,.084+rand()*.036,w*.954,mul(color,light+.052))
 }
 tuft(pt(.02,.86,-.016),.224*spread,.124,.233*spread,mul(color,1.145));
 if(!far)tuft(pt(-.085,.763,-.056),.226*spread,.114,.218*spread,mul(color,1.084))
}

// The same local coordinates work for a brush in the editor and for the
// riverside. A local sequence keeps a change in a flower from moving a tree.
function plantRandom(x,z) {
 let seed=1+Math.floor(Math.abs((x+52.314)*78673+(z+31.59)*38611));
 return ()=>{seed=seed*16807%2147483647;return seed/2147483647}
}
const HERB=24,BLADE=25,BLOOM_HEAD=26;
// Interleave the fans at varying angles to keep the bank full in both views.
function sward(x,z,h,tint,rand,rows=7,y=0){
 const spin=rand()*6.28;
 for(let j=0;j<rows;j++){
  const a=spin+j*2.39996,c=Math.cos(a),s=Math.sin(a),f=Math.sqrt(j/rows);
  const foot=[x+c*f*h*2.21,y-.026,z+s*f*h*1.47];
  const lift=h*(1.32+rand()*.61)*(1-.46*f);
  const tip=plus(foot,[.17+c*.37,1,s*.44],lift);
  const side=mul([-s,.048,c],h*(.94+.51*rand()));
  spray(foot,tip,side,unit([.24*c,.96,.24*s]),mul(tint,.912+.173*rand()),BLADE,rand)
 }
}
function blossom(x,y,z,size,color,rand){
 const p=[x,y,z],top=[x+size*(rand()-.22)*.48,y+size,z+size*(rand()-.5)*.43];
 const radius=Math.min(size,.348)*(.099+rand()*.056);
 const side=[size*.026,0,size*.013];
 quad(plus(p,side,-1),plus(p,side),plus(top,side,.5),plus(top,side,-.5),
  [0,1,0],[.347,.473,.19],HERB);
 const phase=rand()*6.28,tilt=.41+rand()*.42;
 const petal=mul(color,.76+.19*rand());
 for(let i=0;i<5;i++){
  const a=i*1.25664+phase;
  const edge=[Math.cos(a)*radius,Math.sin(a)*radius*tilt,-Math.sin(a)*radius*(1.19-tilt)];
  const tangent=[-Math.sin(a)*radius*.54,Math.cos(a)*radius*.39,Math.cos(a)*radius*-.35];
  const tip=plus(top,edge);
  quad(top,plus(tip,tangent),plus(tip,edge,.24),plus(tip,tangent,-1),[0,.86,.5],mul(petal,.89+.19*rand()),BLOOM_HEAD)
 }
 const c=plus(top,[0,.21,.27],radius);
 tri(plus(c,[-.54,-.18,.18],radius),plus(c,[.51,-.16,.16],radius),plus(c,[0,.44,-.17],radius),[0,1,0],[1.23,.701,.128],BLOOM_HEAD)
}
// Woody shrubs. Separate branching stems from the individual crowns carried
// at their tips, so the underside can bend down as well as up.
function undergrowth(kind,x,z,h,y,tone,seedX=x,seedZ=z,rich=true){
 const rand=plantRandom(seedX,seedZ),flowers=kind===4;
 const warm=rand()>.49,seed=rand()*6.28;
 const tint=mul(warm?[.448,.612,.226]:[.254,.532,.282],tone);
 const height=h*(flowers?.495:.758),wood=[.29,.181,.119];
 const total=rich?7:5;
 const fruit=!flowers&&rand()>.42;
 const width=.78+.36*rand();
 const root=[x,y-.017,z];
 for(let i=0;i<total;i++){
  const a=seed+2.39996*i,c=Math.cos(a),s=Math.sin(a);
  const radial=Math.sqrt(i/total),reach=h*radial*(.461+.143*rand());
  const rise=height*(.707-.421*radial**2)*(.79+.33*rand());
  const fork=[x+c*reach*.29,y+rise*.565,z+s*reach*.249];
  const tip=[x+c*reach*width,y+rise,z+s*reach*.824];
  const side=[-s,0,c],along=[c,0,s];
  const r=h*(rich?.246:.279)*(.882+.371*rand());
  const color=mul(tint,(.903+.147*rand())*(1.068-.171*radial));
  // The main stems divide below the canopy.
  if(rich){
   const v=mul(side,.018*h);
   quad(plus(root,v,-1),plus(root,v),plus(fork,v,.71),plus(fork,v,-.71),unit(plus(along,[0,.5,0])),wood,HERB);
   const split=plus(fork,side,h*(rand()-.5)*.151);
   quad(plus(fork,v,-.71),plus(fork,v,.71),plus(tip,v,.35),plus(tip,v,-.35),unit(plus(along,[0,.8,0])),wood,HERB);
   if(i%2===0)spray(root,split,mul(side,r*.836),[0,1,0],mul(color,.701),SPRIG,rand)
  }
  const twist=rand()*Math.PI;
  for(let k=0;k<(rich?3:2);k++){
   const t=twist+k*(rich?Math.PI/3:Math.PI/2);
   const tangent=[Math.cos(t),0,Math.sin(t)];
   const n=unit([c*.65,.71+rand()*.41,s*.65]);
   const top=plus(tip,[-Math.sin(t)*.459,.87+.229*rand(),Math.cos(t)*.459],r);
   const low=plus(tip,[Math.sin(t)*.315,-.788,-Math.cos(t)*.315],r);
   spray(low,top,mul(tangent,r*(1.15+.3*rand())),n,color,SPRIG,rand)
  }
  // Bend the crown inwards. Avoid the bright horizontal rim left by a flat cap.
  const arc=[-s*.367,.9,c*.367];
  spray(plus(tip,arc,-r*.683),plus(tip,arc,r*1.154),
   mul(unit([c,.43*Math.sin(twist*3),s]),r*.982),unit([c*.422,.71,s*.422]),color,SPRIG,rand);
  if(rich&&fruit&&i>0&&rand()<.61){
   const at=plus(plus(tip,along,r*.812),[0,.31*r,0]);
   for(const [u,v] of [[-.124,0],[.055,.079],[.032,-.108]]){
    const p=plus(plus(at,side,u*r),[0,v*r,0]),red=[1.173,.267,.146];
    const d=h*.031;
    const upper=plus(p,[0,d,0]),lower=plus(p,[0,-d,0]);
    const around=[plus(p,along,d),plus(p,side,d),plus(p,along,-d),plus(p,side,-d)];
    for(let j=0;j<4;j++){
     tri(upper,around[j],around[(j+1)%4],[0,1,0],red,3);
     tri(lower,around[j],around[(j+1)%4],[0,.4,.916],mul(red,.621),3)
    }
   }
  }
 }
 if(flowers){
  const petal=rand()>.27?[1.263,1.217,.928]:[1.342,.751,.361];
  for(let i=0;i<(rich?7:4);i++){
   const f=Math.sqrt(rand()),a=seed+2.4*i;
   const u=x+h*(Math.cos(a)*f*.457+.071),v=z+h*Math.sin(a)*f*.319;
   blossom(u,y,v,height*(1.463-.572*f*f+.224*rand()),petal,rand)
  }
 }
 sward(x,z,h*.217,mul(tint,1.083),rand,rich?5:2,y)
}
// Four variations of each brush grow along the local axis of a branch.
// Red stores leaf value and alpha stores coverage. The masks are generated
// once, mip-filtered and shared by the main, reflection and shadow passes.
const SPRIG=32,NEEDLE=33;
function foliageBrushes(){
 const canvas=document.createElement('canvas'),size=192;
 canvas.width=canvas.height=size*4;
 const g=canvas.getContext('2d');
 for(let row=0;row<4;row++)for(let col=0;col<4;col++){
  const random=plantRandom(col+145,row+772),s=random()>.5?1:-1;
  g.save();g.translate(col*size,row*size);g.scale(size/192,size/192);
  g.beginPath();g.rect(3,3,186,186);g.clip();
  // Each tapered mark is asymmetric, with a folded half catching the light.
  const ink=k=>'rgb('+Math.round(Math.min(1,Math.max(.08,k))*255)+',0,0)';
  function leaf(x,y,dx,dy,w,light,curve=0,fold=false){
   const length=Math.hypot(dx,dy)||1,u=-dy/length,v=dx/length;
   const k=length*.012;
   function half(a,b){
    g.beginPath();g.moveTo(x,y);
    g.bezierCurveTo(x+dx*.25+u*(a+curve),y+dy*.25+v*(a+curve),
     x+dx*.65+u*(a*.86+curve),y+dy*.65+v*(a*.86+curve),x+dx,y+dy);
    g.quadraticCurveTo(x+dx*.48+u*(b+curve),y+dy*.48+v*(b+curve),x,y);
    g.fill()
   }
   g.fillStyle=ink(light);half(w,-w*1.29);
   if(fold){g.fillStyle=ink(light+.106+k*.036);half(w,.014)}
  }
  if(row===0){
   // Slender, bent grass. Keep several blades joined at the foot.
   for(let clump=0;clump<5;clump++){
    const cx=24+clump*34+random()*9,lean=(random()-.43)*s;
    for(let i=0;i<4;i++){
     const a=(i-1.5)*.34+lean*.61,dy=(59+random()*123)*(1-.38*Math.abs(a));
     leaf(cx+random()*18-9,189,a*43+lean*15,-dy,3.7+random()*4.7,.19+.71*random(),-a*15)
    }
   }
  }else if(row===3){
   // Firs carry sprays that hang from a centre line, tapering to a point.
   for(let i=0;i<4;i++){
    const base=95+(i-1.5)*8,dx=(i-1.5)*37+s*8,dy=-164+Math.abs(i-1.5)*32;
    leaf(base,186,dx,dy,6,.39);
    for(let j=0;j<10;j++){
     const f=.02+j*.089;
     for(const side of [-1,1]){
      const l=1-f*.63;
      leaf(base+dx*f,181+dy*f,dx*.29+side*(18+random()*25)*l,-l*(29+random()*46),7.5*l+2,.26+f*.29+random()*.24,-side*5)
     }
    }
   }
  }else if(row===1){
   // Each stroke is a leaf with a rounded back and a lighter folded edge.
   // The ink channel shades the lower leaves under the upper ones.
   function oval(x,y,phi,r,l){
    g.save();g.translate(x,y);g.rotate(phi);
    g.fillStyle=ink(l-.144);
    g.beginPath();g.ellipse(0,r*.166,r,r*.717,0,0,2*Math.PI);g.fill();
    g.fillStyle=ink(l);
    g.beginPath();g.ellipse(0,0,r,r*.724,0,0,2*Math.PI);g.fill();
    g.fillStyle=ink(l+.149);
    g.beginPath();g.moveTo(-r*.82,0);g.bezierCurveTo(-r*.213,-r,r*.65,-r*.658,r*.958,0);
    g.quadraticCurveTo(0,-r*.201,-r*.82,0);g.fill();g.restore()
   }
   // Cool half-tones below, broken scallops against the sky.
   for(let j=0;j<99;j++){
    const a=j*2.39996,d=Math.sqrt(random()),u=Math.cos(a)*d,v=Math.sin(a)*d;
    const x=96+u*73,y=98+v*72;
    const ph=random()*2.2-1.1;
    oval(x,y,ph,6.9+random()*8.4,.18-.216*v+.328*random())
   }
   for(let j=0;j<17;j++){
    const a=j*2.39996,d=Math.sqrt(random());
    const u=Math.cos(a)*d,v=Math.sin(a)*d;
    const x=96+u*64,y=88+v*59,l=.462-.235*v+.259*random();
    for(let i=0;i<3;i++){
     const phi=a+(i-1)*1.37;
     oval(x+Math.cos(phi)*14,y+Math.sin(phi)*14,phi,9.4+random()*6.67,l-.1+random()*.22)
    }
   }

  }else{
   const limbs=7;
   for(let i=0;i<limbs;i++){
    const a=(i-(limbs-1)*.5)/(limbs*.5),dx=61*a+random()*11-4;
    const dy=(-135+Math.abs(a)*49)*(.81+random()*.26),x=94+24*a;
    leaf(x,185,dx,dy,3,.25);
    for(let j=0;j<5;j++){
     const f=.068+j*.177,r=1-.23*f;
     for(const side of [-1,1]){
      const l=34*(random()*.48+.74)*r;
      leaf(x+dx*f,182+dy*f,side*l+dx*.214,-l*(.32+random()*.87),
       15*(.64+.68*random()),.206+random()*.399+f*.318,side*4,true)
     }
    }
    leaf(x+dx*.9,182+dy*.9,dx*.28,-36,12,.687+random()*.17,s*4,true)
   }
  }
  g.restore()
 }
 return canvas
}
function spray(from,to,side,normal,tint,kind,rand,curved=false){
 const i=Math.floor(rand()*4);
 const a=rand()>.5?i+.01:i+.99;
 const bottom=mul(side,.81);
 if(curved){
  // A raised central rib and two receding wings. The two halves share
  // the same atlas coordinates at the fold, even on mirrored sprays.
  const lift=.294*Math.hypot(...side);
  const base=plus(from,normal,.73*lift),tip=plus(to,normal,lift);
  const axis=unit(side);
  const n=s=>unit(plus(normal,axis,s*.29));
  quad(plus(from,bottom,-1),base,tip,plus(to,side,-1),n(-1),tint,kind,[a,0,i+.5,1]);
  quad(base,plus(from,bottom),plus(to,side),tip,n(1),tint,kind,[i+.5,0,i*2+1-a,1]);
  return
 }
 quad(plus(from,bottom,-1),plus(from,bottom),plus(to,side),plus(to,side,-1),
  normal,tint,kind,[a,0,i*2+1-a,1])
}

// A repeating bed of small hand-shaped strokes. Red carries short cut grass,
// green is a smooth height field, blue marks the occasional flowering spray.
// Draw through both seams so all mip levels can repeat, even on the town map.
function meadowTile(){
 const size=384,rand=plantRandom(193,637);
 const data=new Uint8ClampedArray(size*size*4);
 const index=(x,z)=>4*(((x+size)%size)+size*((z+size)%size));
 const weights=Array.from({length:256},()=>rand());
 const w=(x,y)=>weights[(x&15)+16*(y&15)];
 for(let z=0;z<size;z++)for(let x=0;x<size;x++){
  const i=index(x,z),u=x/24|0,v=z/24|0;
  const tx=x%24/24,tz=z%24/24;
  const a=tx*tx*(3-2*tx),b=tz*tz*(3-2*tz);
  data[i]=88+rand()*58;
  data[i+1]=255*((w(u,v)*(1-a)+w(u+1,v)*a)*(1-b)+(w(u,v+1)*(1-a)+w(u+1,v+1)*a)*b);
  data[i+3]=255
 }
 for(let i=0;i<5600;i++){
  const x=rand()*size|0,z=rand()*size|0;
  const light=rand(),lean=.55*Math.sin(z*.09+1.3*Math.sin(.044*x));
  const height=1.8+rand()*3.3;
  for(let j=-2;j<=2;j++){
   const dx=x+j+(rand()>.55?1:0),dz=z+(rand()*3|0);
   const h=Math.round(height*(.64+.54*rand())*(1-.133*Math.abs(j)));
   const side=j*.288+lean;
   data[index(dx,dz+1)]*=.78;
   const value=41+69*light+rand()*39;
   for(let k=0;k<=h;k++){
    const t=k/h,u=dx+Math.round(side*k*(.62+.48*t));
    const ink=value+83*t;
    data[index(u,dz-k)]=ink;
    if(k>0&&k<h)data[index(u+1,dz-k)]=ink*.81
   }
  }
 }
 for(let i=0;i<32;i++){
  const x=rand()*size|0,z=rand()*size|0;
  for(let k=0;k<7;k++){
   const a=x+Math.round((rand()-.5)*24),b=z+Math.round((rand()-.5)*13);
   const tint=168+rand()*87;
   const petals=rand()<.5?[[0,0],[0,-1],[-1,0],[1,0],[1,-1],[0,1]]:[[0,0],[-1,-1],[0,1],[1,1],[1,0],[2,-1]];
   for(const [u,v] of petals)data[index(a+u,b+v)+2]=tint
  }
 }
 return {size,data:new Uint8Array(data.buffer)}
}

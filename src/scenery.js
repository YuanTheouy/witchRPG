// Village geometry. Units in this file are local to each building or tree.
// Only the masonry, timber and small painted details need texture coordinates.
const ROOF=15, STONE=16, BARK=17, LEAF=18, TWIG=19, TIMBER=20;
const unit=v=>mul(v,1/Math.max(1e-6,Math.hypot(...v)));
const plus=(a,b,k=1)=>a.map((n,i)=>n+b[i]*k);
function tri(a,b,c,n,tint,id){
 for(const p of [a,b,c])geo.push(...p,...n,0,0,id,...tint)
}
function building(kind,x,z,height,y,tone,redTile=false){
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
  block(a,level+.074,.216,.132,.132,.028,[.38,.57,.64],27)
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
 block(0,(wall+base)/2-.045,-depth/2,width,wall-base+.09,depth,lime,3);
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
  block(door,2.46,.19,1.94,1.29,.47,lime,3);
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
 const far=z< -22||Math.abs(x)>33;
 const oak=!pine&&!gold;
 const rand=plantRandom(seedId??x,seedId==null?z:kind);
 const h=height, pt=(a,b,c)=>[x+h*a,y+h*b,z+h*c];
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
 function tuft(o,w,r,k,c,conifer=false){
  const middle=!near&&!far&&z> -16&&Math.abs(x)<22;
  const n=near?(w<.10?6:9):far?5:7,rows=conifer?3:near||middle?4:3;
  const spin=rand()*tau;
  const rings=[];
  for(let j=0;j<=rows;j++){
   const loop=[];
   for(let i=0;i<n;i++){
    const a=spin+i*tau/n;
    const f=j/rows;
    let d=conifer?[0,1,.56,0][j]:sin(Math.PI*f);
    d*=.934+rand()*.173;
    let dy=conifer?[-.38,-.79,.18,1][j]:-cos(Math.PI*f);
    if(j!==0&&j!==rows)dy+=(rand()-.5)*.246;
    const p=[o[0]+cos(a)*d*w*h,o[1]+dy*r*h,o[2]+sin(a)*d*k*h];
    const normal=unit([d*cos(a),conifer?(j===0?-.63:.48+f*.21):dy*1.27,d*sin(a)]);
    loop.push([p,normal]);
   }
   rings.push(loop)
  }
  for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
   const m=(i+1)%n;
   // Collapse the poles to single fans instead of duplicating empty triangles.
   const a=rings[j][i],b=rings[j][m],d=rings[j+1][m],e=rings[j+1][i];
   if(j>0)for(const [p,n] of [a,b,d])geo.push(...p,...n,0,0,LEAF,...c);
   if(j<rows-1)for(const [p,n] of [a,d,e])geo.push(...p,...n,0,0,LEAF,...c)
  }
  if((!near&&!middle&&z<8)||h<2.35)return;
  const sprays=!near?4:w<.14?9:19;
  for(let i=0;i<sprays;i++){
   const a=tau*rand(),u=rand()*1.72-.81;
   const d=conifer?.93-(u+.81)*.43:.927*Math.sqrt(1-u*u);
   const v=unit([cos(a)*d,conifer?.56:u,sin(a)*d]);
   const p=[o[0]+cos(a)*d*w*h,o[1]+u*r*h,o[2]+sin(a)*d*k*h];
   const angle=a+.45*(rand()-.5);
   const side=mul([-sin(angle),.26*sin(3*a),cos(angle)],(.013+.017*rand())*h);
   const out=mul([cos(a)*.79,conifer?-.98:u*.75+.55*rand()-.22,sin(a)*.79],(.011+.016*rand())*h);
   const t=plus(p,out);
   const root=plus(p,v,-h*.021);
   quad(plus(root,side,-1),plus(root,side),plus(t,side,.86),plus(t,side,-.86),v,mul(c,.889+.258*rand()),TWIG,[-1,-1,1,1])
  }
 }
 const twist=tau*rand();
 if(pine&&near){
  // Broad scalloped skirts overlap vertically. Alternate the azimuth of
  // their tips, keeping the little triangular pockets of deep shadow.
  limb(pt(0,-.025,0),pt(.009,.947,0),.057,.009);
  for(let j=0;j<5;j++){
   const f=j/4,b=.215+.538*f,w=.243-.138*f;
   const n=26-2*j,spin=twist+j*1.71;
   const fans=[[],[],[],[]],col=mul(color,.81+.36*f);
   for(let i=0;i<n;i++){
    const a=spin+tau*i/n,s=sin(a),c=cos(a),tip=i%2;
    const r=w*(.78+.25*tip)*(.938+rand()*.124);
    const drop=tip?-.036-rand()*.032:.016;
    const row=(k,rad,dy,shade,ny)=>{
     const p=pt(.01*f+c*rad,b+dy,s*rad);
     fans[k].push([p,unit([c,ny,s]),mul(col,shade)])
    };
    row(0,0,.045,.43,-2);row(1,r,drop,.7+.094*tip,.25);
    row(2,r*.64,.11+drop*.33,1.08+.081*tip,.61);
    row(3,0,.248+.049*(1-f),1.32,1.1);
    if(tip){
     const p=fans[1][i][0],a=fans[2][i][0],side=mul([-s,0,c],w*h*.134);
     quad(plus(p,side,-.24),plus(p,side,.24),plus(a,side),plus(a,side,-1),unit([c,.65,s]),mul(col,.895),TWIG,[-1,-1,1,1])
    }
   }
   for(let k=0;k<3;k++)for(let i=0;i<n;i++){
    const next=(i+1)%n,[a,b]=fans.slice(k,k+2);
    const emit=([p,v,t])=>geo.push(...p,...v,0,1,LEAF,...t);
    if(k){emit(a[i]);emit(a[next]);emit(b[i])}
    if(k<2){emit(a[next]);emit(b[next]);emit(b[i])}
   }
  }
  return
 }
 if(pine||far){
  const radius=pine?.238:.316;
  limb(pt(0,0,0),pt(.014,.79,.008),.044,.012);
  const tiers=far?3:5;
  for(let j=0;j<tiers;j++){
   const f=j/(tiers-1),w=radius*(1-.679*f)*(1+.122*sin(j*2.));
   tuft(pt(.033*f,.29+.609*f,.007),w,.163-.033*f,w*.89,mul(color,.75+.36*f),true)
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
 const spread=gold?.72:1.016;
 const count=near?9:6;
 for(let i=0;i<count;i++){
  const a=twist+i*2.39996,f=i/count;
  const R=(.246+rand()*.049)*(1.-.596*f)*spread;
  const lift=.018*sin(3*a)+.041*Math.max(0,sin(a));
  const at=pt(R*cos(a),.536+.297*f+rand()*.044+lift,R*sin(a));
  const joint=pt(R*cos(a)*.662,.428+.283*f+lift*.66,R*sin(a)*.662);
  if(near){
   const branch=plus(bend,plus(top,bend,-1),f*.57-.154);
   const elbow=plus(plus(branch,plus(joint,branch,-1),.48),[-.018*sin(a),-.028,.018*cos(a)],h);
   limb(branch,elbow,radius*.55,radius*.402);
   limb(elbow,joint,radius*.417,radius*.27);
   limb(joint,at,radius*.29,.014);
  }else limb(plus(bend,plus(top,bend,-1),f*.7),at,radius*.49,.009);
  const w=(.15+rand()*.062)*spread,light=.81+.23*f-.084*cos(a);
  if(near){
   for(let side of [-1,1]){
    const offset=plus(at,[-sin(a)*w*.61*side,-.056+.028*side,cos(a)*w*.61*side],h);
    tuft(offset,w*.72,.079+rand()*.014,w*.68,mul(color,light*(.82+rand()*.196)));
   }
  }
  tuft(at,w,.114+rand()*.034,w*.954,mul(color,light+.052))
 }
 tuft(pt(.022,.87,-.016),.203*spread,.143,.22*spread,mul(color,1.154));
 tuft(pt(-.085,.763,-.056),.211*spread,.147,.19*spread,mul(color,1.089))
}

// The same local coordinates work for a brush in the editor and for the
// riverside. A local sequence keeps a change in a flower from moving a tree.
function plantRandom(x,z) {
 let seed=1+Math.floor(Math.abs((x+52.314)*78673+(z+31.59)*38611));
 return ()=>{seed=seed*16807%2147483647;return seed/2147483647}
}
const HERB=24,BLADE=25,BLOOM_HEAD=26;
// Several short ribbons cross each patch in world space. Their lower edges
// are planted below the soil. Individual blades are cut out in the shader.
function sward(x,z,h,tint,rand,rows=7,y=0){
 const phase=rand()*Math.PI;
 for(let i=0;i<rows;i++){
  const a=i*2.4+phase,r=h*2.4*Math.sqrt(i/rows);
  const dx=x+r*Math.cos(a),dz=z+.67*r*Math.sin(a);
  const height=h*(.82+rand()*.41)*(1-.33*i/rows),w=h*(1.22+rand()*.71);
  const p=[dx,y-.018,dz],tip=[dx+height*(.14+rand()*.24),y+height,dz-.027];
  const side=[w*Math.cos(a+.9),0,w*Math.sin(a+.9)];
  quad(plus(p,side,-1),plus(p,side),plus(tip,side),plus(tip,side,-1),
    [.14,.93,.24],mul(tint,.856+.244*rand()),BLADE,[0,0,6+Math.floor(4*rand()),1])
 }
}
function blossom(x,y,z,size,color,rand){
 const p=[x,y,z],top=[x+size*(rand()-.22)*.48,y+size,z+size*(rand()-.5)*.43];
 const radius=size*(.087+rand()*.065);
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
function undergrowth(kind,x,z,h,y,tone,seedX=x,seedZ=z){
 const rand=plantRandom(seedX,seedZ),bush=kind===3;
 const pigment=mul(bush?[.39,.555,.22]:[.319,.518,.309],tone);
 // Overlapping, low fans, each a mound of leaves growing up from a stem.
 const detail=z<6&&z>-8&&Math.abs(x)<21;
 const n=detail?(h>.56?7:4):3;
 for(let i=0;i<n;i++){
  const a=rand()*.47+i*2.3999;
  const f=Math.sqrt(i/n);
  const p=[x+Math.cos(a)*f*h*.57,y-.027,z+Math.sin(a)*f*h*.413];
  const size=h*(.91-.49*f)*(.82+.22*rand())*(bush?1:.74);
  const crown=plus(p,[Math.cos(a)*.118,.81,Math.sin(a)*.118],size);
  const leaves=detail?6+Math.floor(rand()*2):5;
  const joints=[];
  for(let j=0;j<leaves;j++){
   const b=a+j*Math.PI*2/leaves,d=.27+.16*rand();
   joints.push(plus(p,[Math.cos(b)*d,.29+.28*rand(),Math.sin(b)*d],size))
  }
  for(let j=0;j<leaves;j++){
   const from=joints[j],to=joints[(j+1)%leaves];
   const normal=unit(plus(from,p,-1));normal[1]=.69;
   const col=mul(pigment,.82+rand()*.28);
   tri(p,to,from,normal,mul(col,.46),HERB);
   tri(from,to,crown,normal,col,HERB);
   if(!detail||j%3===1)continue;
   const angle=a+j*Math.PI*2/leaves;
   const side=mul([-Math.sin(angle),.15,Math.cos(angle)],size*(.132+rand()*.114));
   const base=plus(p,plus(from,p,-1),.55);
   const tip=plus(from,[.21*Math.cos(angle),.13+rand()*.24,.21*Math.sin(angle)],size);
   quad(base,plus(from,side),tip,plus(from,side,-1),normal,mul(col,1+rand()*.25),HERB,[0,0,1,1])
  }
  if(!bush&&(detail||i===0)){
   const tint=rand()<.74?[1.33,1.182,.987]:[1.29,.694,.351];
   blossom(p[0],p[1],p[2],size*(.99+.3*rand()),tint,rand)
  }
 }
 if(detail)sward(x,z,h*.175,pigment,rand,8,y)
}

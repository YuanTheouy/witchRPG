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
   bar(e,f,.157,oak);
   for(const end of [-wide,wide])bar(pt(end,eaves,s*half),pt(end,top,0),.13,trim);
   const a=s*(wide-.13),b=half-.11;
   tri(...[pt(a,eaves-.05,-b),pt(a,eaves-.05,b),pt(a,top-.06,0)].map(v=>point(...v)),
    cross?[0,0,s]:[s,0,0],paint(lime),3);
   bar(pt(a,eaves-.04,-b),pt(a,eaves-.04,b),.16);
   bar(pt(a,eaves,0),pt(a,top-.1,0),.135);
   for(let k of [-1,1])bar(pt(a,eaves,k*b*.75),pt(a,eaves+rise*.55,0),.092);
  }
  bar(pt(-wide-.08,top,0),pt(wide+.08,top,0),.166,trim)
 }
 if(tower){
  block(0,2.65,-1.6,3.18,5.30,3.2,stone,STONE);
  front(0,.012,3.17,5.25,.022,[980,202,1206,569]);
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
 const rect=inn?[151,313,660,544]:mill?[979,842,1350,1049]:[141,887,563,1046];
 front(0,.04,width-.11,wall-.03,.074,rect);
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
  front(door,1.823,1.90,1.25,.436,[245,288,454,399]);
  roof(door,-.49,2.37,2.34,3.05,4.59,true);
  front(door,3.35,.80,.667,.601,[293,174,405,256]);
  block(door,3.348,.61,1,.1,.28,trim);
  block(door,1.803,.365,2.09,.148,.49);
  for(let a of [-2.14,1.353]){
   block(a,.759,.165,.692,.147,.321,trim);
   block(a,2.053,.165,.72,.147,.321,trim);
   for(let b of [.834,2.126]){
    block(a,b,.197,.658,.087,.254,[.224,.388,.139],3);
    for(let j=0;j<6;j++){
     const mid=a-.273+.11*j;
     block(mid,b+.064*Math.sin(j*1.77),.327,.124,.135,.095,[.29,.457,.169],3);
     if(j%2===1)block(mid,b+.094,.365,.084,.075,.085,[1.08,.34,.202],3)
    }
   }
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
  front(door,.086,1.33,1.642,.181,[277,414,424,559]);
  block(door,.071,.38,1.57,.142,.64,stone,STONE);
  block(door,.027,.79,1.74,.055,.32,stone,STONE);
  roof(1.476,-.64,1.32,1.13,3.53,4.38,true);
  front(1.476,3.526,.545,.391,-.041,[534,172,590,230]);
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
 const wood=gold?[.61,.491,.364]:[.458,.304,.223];
 const palette=gold?[.915,.514,.162]:pine?[.244,.446,.315]:[.432,.577,.255];
 const color=mul(palette,.34+.66*tone);
 function limb(a,b,r1,r2){
  const axis=unit(plus(b,a,-1)),r=unit([axis[1],-axis[0],0]);
  const up=[-axis[2]*r[1],axis[2]*r[0],axis[0]*r[1]-axis[1]*r[0]];
  const vec=t=>plus(mul(r,cos(t)),up,sin(t));
  const count=near?7:5;
  for(let i=0;i<count;i++){
   const t=i*tau/count,v=vec(t),w=vec(t+tau/count);
   quad(plus(a,v,r1*h),plus(a,w,r1*h),plus(b,w,r2*h),plus(b,v,r2*h),vec(t+Math.PI/count),mul(wood,(.66+.42*rand())*tone),BARK,[0,0,1,Math.hypot(...plus(a,b,-1))]);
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
    d*=.84+rand()*.30;
    let dy=conifer?[-.38,-.79,.18,1][j]:-cos(Math.PI*f);
    if(j!==0&&j!==rows)dy+=(rand()-.5)*.47;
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
  const sprays=!near?12:conifer?22:w<.08?21:68;
  for(let i=0;i<sprays;i++){
   const a=tau*rand(),u=rand()*1.72-.81;
   const d=conifer?.93-(u+.81)*.43:.927*Math.sqrt(1-u*u);
   const v=unit([cos(a)*d,conifer?.56:u,sin(a)*d]);
   const p=[o[0]+cos(a)*d*w*h,o[1]+u*r*h,o[2]+sin(a)*d*k*h];
   const angle=a+.45*(rand()-.5);
   const side=mul([-sin(angle),.26*sin(3*a),cos(angle)],(.021+.023*rand())*h);
   const out=mul([cos(a)*.79,conifer?-.98:u*.75+.55*rand()-.22,sin(a)*.79],(.017+.025*rand())*h);
   const t=plus(p,out);
   const root=plus(p,v,-h*.021);
   quad(plus(root,side,-1),plus(root,side),plus(t,side,.86),plus(t,side,-.86),v,mul(c,.889+.258*rand()),TWIG,[-1,-1,1,1])
  }
 }
 const twist=tau*rand();
 if(pine&&near){
  // Stagger the whorls. Each sloping bough fans out into forked needles.
  limb(pt(0,-.02,0),pt(.014,.91,.008),.043,.009);
  for(let j=0;j<7;j++){
   const f=j/6,high=.345+f*.57,w=.23*(1-.78*f),count=11-j;
   const col=mul(color,.78+.373*f);
   tuft(pt(.014*f,high,.006*f),w*.72,.135-f*.071,w*.69,col,true);
   for(let i=0;i<count;i++){
    const a=twist+2.4*j+tau*(i+.25*rand())/count;
    const d=w*(.77+rand()*.4),s=sin(a),c=cos(a),fall=d*(.26+.34*rand());
    const start=pt(.011*f,high+.024,.006*f);
    const outer=plus(start,[c*d,-fall,s*d],h);
    const bough=mul(col,.85+.28*rand());
    const mid=plus(start,plus(outer,start,-1),.56);
    const side=mul([-s,0,c],h*d*.35);
    const top=plus(mid,[0,.042,0],h);
    const normal=unit([c,.65,s]);
    for(const sign of [-1,1]){
     const end=plus(mid,side,sign);
     tri(top,start,end,normal,bough,LEAF);
     tri(top,outer,end,normal,bough,LEAF);
     for(let l=0;l<5;l++){
      const root=plus(top,plus(outer,top,-1),l*.193);
      const tip=plus(plus(root,[d*c,-fall-.026,d*s],.29*h),side,sign*(1.03-.163*l));
      const span=mul([d*c,-fall,d*s],.118*h);
      quad(plus(root,span,-1),plus(root,span),plus(tip,span,.36),plus(tip,span,-.36),normal,mul(bough,1.09),TWIG,[-1,-1,1,1])
     }
    }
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
 const radius=gold?.028:.053;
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
    quad(prev[i],prev[m],ring[m],ring[i],unit([cos(a),.16,sin(a)]),mul(wood,tone*(.87+.147*cos(i*4))),BARK)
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
 const spread=gold?.646:1.116;
 const count=near?13:7;
 for(let i=0;i<count;i++){
  const a=twist+i*2.39996,f=i/count;
  const R=(.229+rand()*.146)*(1.-.325*f)*spread;
  // Open up the lower canopy around the fork, especially on the near side.
  const lift=oak?.032*Math.max(0.,sin(a))+.025*(1.-f):.0;
  const at=pt(R*cos(a),.495+.335*f+rand()*.098+lift,R*sin(a));
  const joint=pt(R*cos(a)*.712,.385+.29*f+lift*.548,R*sin(a)*.71);
  if(near){
   const branch=f<.23?plus(fork,plus(bend,fork,-1),.388+f):plus(bend,plus(top,bend,-1),f*.7-.204);
   const elbow=plus(plus(branch,plus(joint,branch,-1),.57),[-.023*sin(a),-.026,.023*cos(a)],h);
   limb(branch,elbow,radius*.492,radius*.424);
   limb(elbow,joint,radius*.431,radius*.284);
   limb(joint,at,radius*.29,.006);
   if(oak){
    const sprig=plus(joint,[-sin(a)*.099,.073+.022*cos(a*4),cos(a)*.099],h);
    limb(joint,sprig,.014,.005);
    tuft(sprig,.106,.069,.101,mul(color,.8+.22*f));
   }
  }else{
   // A distant crown still needs a physical connection to its trunk.
   limb(plus(bend,plus(top,bend,-1),f*.7),at,radius*.49,.009)
  }
  const w=(.117+rand()*.077)*spread;
  if(near){
   const offset=plus(at,[-sin(a)*w*.66,-.061,cos(a)*w*.66],h);
   tuft(offset,w*.64,.063,w*.61,mul(color,.71+.30*f));
  }
  tuft(at,w,(gold?.081:.049)+.061*rand(),w*(.73+.34*rand()),mul(color,.74+f*.32+rand()*.125))
 }
 tuft(pt(.068,.89,-.053),.203*spread,.132,.2*spread,mul(color,1.137));
 tuft(pt(-.06,.725,-.03),.161*spread,.116,.18*spread,mul(color,.832))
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
  const height=h*(.69+rand()*.63)*(1-.44*i/rows),w=h*(.95+rand()*.75);
  const p=[dx,y-.018,dz],tip=[dx+height*(.14+rand()*.24),y+height,dz-.027];
  const side=[w*Math.cos(a+.9),0,w*Math.sin(a+.9)];
  quad(plus(p,side,-1),plus(p,side),plus(tip,side),plus(tip,side,-1),
    [.14,.93,.24],mul(tint,.856+.244*rand()),BLADE,[0,0,9+Math.floor(6*rand()),1])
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
 if(detail)sward(x,z,h*.24,pigment,rand,8,y)
}

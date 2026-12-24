// Local Y is up, +Z is the character's front. Each piece is a closed or
// overlapping surface in the same rest pose. The vertex shader articulates it.
const MOON=0,SNOW=1,BLOOM=5;
const heights=[1.82,1.73,1.45,1.52,1.65,1.67];
const looks=[
 // hair, gown, trim, ribbon, iris, metal
 ['30283c','242138','8e3848','bf6260','793749','f3c980'],
 ['bcd3e6','344264','8dbbcc','5584a9','386389','e2fcff'],
 ['67403b','803939','f4dcae','923d37','623831','ffb345'],
 ['613349','402844','b77d85','d27e65','5f4232','ffd483'],
 ['563727','263854','84623f','557083','4a5555','e7bd84'],
 ['794033','354437','983746','9b3644','536532','ffcd64']
];
function makeFigure(style){
 const moon=style===MOON,snow=style===SNOW,flower=style===BLOOM;
 const [hair,dress,edge,bow,iris,gold]=looks[style];
 const witch=moon||snow||flower;
 const BODY=0,HEAD=1,FALL=2,HEM=3,BOW=4;
 const HAIR=1,SKIN=2,BRASS=3;
 const points=[],faces=[],tau=2*Math.PI;
 const cos=Math.cos,sin=Math.sin;
 const sub=(a,b)=>a.map((x,i)=>x-b[i]);
 const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
 const unit=v=>{const r=Math.hypot(...v)||1;return v.map(n=>n/r)};
 // Sample rings bottom to top, around the body from the positive Z axis.
 function patch(bone,col,mat,n,m,pos){
  const start=points.length/12;
  const rgb=col.match(/../g).map(h=>parseInt(h,16)/255);
  for(let j=0;j<=m;j++)for(let i=0;i<n;i++){
   const a=i*tau/n,v=j/m,k=start+j*n+i,l=start+j*n+(i+1)%n;
   const b=Math.min(.9998,Math.max(.0002,v)),p=pos(a,v);
   const du=sub(pos(a+.001,b),pos(a-.001,b));
   const dv=sub(pos(a,b+.0001),pos(a,b-.0001));
   points.push(...p,...unit(cross(du,dv)),bone,mat,style,...rgb);
   if(j<m)faces.push(k,l,k+n,l,l+n,k+n)
  }
 }
 function oval(bone,col,x,y,z,rx,ry,rz,angle=0,mat=0,n=10,m=7){
  patch(bone,col,mat,n,m,(a,v)=>{
   const b=(v-.5)*Math.PI,u=rx*sin(a)*cos(b),h=ry*sin(b);
   return [x+u*cos(angle)-h*sin(angle),y+h*cos(angle)+u*sin(angle),z+rz*cos(a)*cos(b)]
  })
 }
 function rings(bone,col,mat,n,rows,modify){
  patch(bone,col,mat,n,rows.length-1,(a,v)=>{
   const k=v*(rows.length-1),i=Math.min(rows.length-2,Math.floor(k));
   const [x,y,z,u,w]=rows[i].map((r,j)=>r+(rows[i+1][j]-r)*(k-i));
   const p=[x+u*sin(a),y,z+w*cos(a)];
   return modify?modify(p,a,v):p
  })
 }
 function thread(bone,col,r,path,mat=0){
  // Centreline plus a circular cross-section, in a plane facing local Z.
  patch(bone,col,mat,7,path.length-1,(a,v)=>{
   const k=v*(path.length-1),i=Math.min(path.length-2,Math.floor(k));
   const p=path[i].map((q,j)=>q+(path[i+1][j]-q)*(k-i));
   const u=unit(sub(path[i+1],path[i])),b=unit(cross(u,[0,0,1])),up=cross(b,u);
   return p.map((q,j)=>q+r*(sin(a)*b[j]+cos(a)*up[j]))
  })
 }
 const both=fn=>{fn(-1);fn(1)};
 // Ankle boots emerge on each stride. The hem is gathered near the waist.
 both(s=>{
  oval(s<0?5:6,'261d29',s*.119,.115,.045,.104,.112,.155);
  oval(s<0?5:6,'54313a',s*.119,.104,.098,.099,.084,.105)
 });
 const flare=flower?.404:style===4?.301:.365;
 const plait=(p,a,v)=>{
  const q=.029*cos(10*a)*(1-v);
  return [p[0]*(1+q),p[1]+.013*cos(6*a)*(1-v),p[2]*(1+q)]
 };
 rings(HEM,dress,0,50,[
  [0,.084,0,0,0],[0,.082,0,flare*.87,.306],[0,.106,0,flare,.347],
  [0,.157,0,flare*1.02,.35],[0,.25,0,flare*.884,.306],
  [0,.434,0,.237,.219],[0,.557,0,.181,.173],[0,.799,0,.224,.178],
  [0,.921,0,.137,.14],[0,.93,0,0,0]],plait);
 rings(HEM,moon?'6a3c50':edge,0,50,[[0,.129,0,flare*1.028,.358],[0,.15,0,flare*1.036,.36]],plait);
 if(style===2||flower){
  oval(HEM,flower?'823945':'ead4b5',0,.316,.211,.185,.218,.102)
 }
 oval(BODY,dress,0,.752,0,.256,.178,.205);
 oval(BODY,edge,0,.831,0,.27,.086,.224);
 oval(BODY,style===4?gold:'efe1ca',0,.844,.03,.228,.062,.223);
 oval(BODY,gold,0,.777,.219,.047,.061,.027,0,BRASS);
 both(s=>{
  const arm=s<0?7:8;
  // Joined hands sit just outside the robe and separate when walking.
  rings(arm,dress,0,14,[
   [.113*s,.37,.292,.064,.035],[.143*s,.424,.256,.112,.093],
   [.201*s,.524,.172,.082,.103],[.222*s,.68,.055,.094,.122],
   [.203*s,.783,0,.092,.099],[.176*s,.82,0,0,0]]);
  oval(arm,edge,s*.141,.408,.293,.088,.052,.065,s*.42);
  oval(arm,'f6cdb6',s*.068,.382,.339,.084,.083,.063,-s*.38);
  oval(arm,'ffdfc9',s*.088,.419,.375,.034,.039,.036);
  if(moon||snow)thread(BODY,edge,.016,[[s*.112,.436,.191],[s*.085,.6,.158],[s*.06,.77,.193]])
 });
 // Full face under the fringe. The eyes are shaded on this curved surface
 // using the rest coordinates, so they disappear naturally around the cheek.
 oval(HEAD,iris,0,1.272,.056,.459,.438,.443,0,SKIN,40,24);
 both(s=>oval(HEAD,'f5c8af',s*.427,1.184,.026,.061,.085,.063));
 const top=1.83,base=1.323;
 patch(HEAD,hair,HAIR,56,13,(a,v)=>{
  const h=cos(a),split=.5+.5*cos(5*a+.36);
  const edge=1.012+.38*Math.min(1,Math.max(0,(h-.22)/.56))+.022*split;
  const b=Math.asin((edge-base)/.51);
  const t=b+(Math.PI/2-b)*v;
  return [.522*sin(a)*cos(t),base+.506*sin(t),-.028+.544*h*cos(t)]
 });
 // Back and independently swinging side pieces. The cap, cheek locks and
 // long ends overlap in depth, leaving the face open even from above.
 const end=moon?.245:snow?.44:flower?.579:.72;
 rings(FALL,hair,HAIR,36,[
  [0,end+.028,-.285,.02,.01],[0,end,-.267,.307,.165],
  [0,end+.117,-.259,.416,.225],[0,.887,-.231,.456,.3],
  [0,1.159,-.198,.467,.34],[0,1.354,-.171,.413,.308],
  [0,1.51,-.183,.26,.18],[0,1.54,-.22,0,0]],(p,a,v)=>{
   const w=(1-v)**2;
   p[1]+=w*(.047*cos(a*7)+.028*sin(a*5));p[2]+=w*.048*sin(a*9);return p
  });
 both(s=>{
  const x=s*(snow?.438:moon?.392:.416),y=moon?.432:snow?.56:flower?.69:.802;
  rings(FALL,hair,HAIR,14,[
   [x*.91,y,.202,0,0],[x,y+.082,.189,.06,.07],
   [x*1.018,y+.232,.147,.09,.108],[s*.421,1.043,.149,.095,.155],
   [s*.41,1.234,.133,.109,.211],[s*.362,1.479,.081,.11,.204],
   [s*.31,1.574,.07,.064,.106]]);
  if(witch){
   const x0=flower?.397:.348;
   rings(HEAD,hair,HAIR,12,[
    [s*x0,.884,.311,0,0],[s*.349,1.035,.315,.053,.063],
    [s*.351,1.27,.303,.081,.108],[s*.294,1.461,.273,.078,.125],
    [s*.284,1.598,.226,.041,.052]]);
  }
  if(snow){
   for(let j=0;j<4;j++)
    oval(FALL,hair,s*(.393+.024*cos(j*3)),.54+j*.129,-.084,.126,.14,.15,s*.25,HAIR);
   oval(FALL,bow,s*.394,.444,-.084,.101,.041,.094);
   oval(FALL,hair,s*.406,.356,-.087,.078,.121,.082,s*.29,HAIR)
  }
  if(flower){
   oval(FALL,hair,s*.418,.881,-.089,.162,.204,.196,.22*s,HAIR);
   oval(FALL,hair,s*.475,.75,-.116,.117,.148,.138,-s*.53,HAIR);
  }
 });
 // Broad, tapered bangs. No painted-on silhouette or view-specific textures.
 const bangs=moon?[[-.28,-.301,1.206,.124],[-.115,-.154,1.256,.135],[.024,.034,1.172,.12],[.225,.284,1.234,.143]]:
  snow?[[-.24,-.312,1.182,.131],[-.072,-.166,1.265,.143],[.072,.016,1.214,.131],[.251,.33,1.177,.161]]:
  [[-.253,-.322,1.162,.125],[-.128,-.082,1.271,.169],[.026,.107,1.254,.149],[.237,.376,1.165,.123]];
 for(const [root,tip,y,w] of bangs){
  const z=x=>Math.sqrt(.519**2-x*x)-.003;
  rings(HEAD,hair,HAIR,14,[
   [tip,y,z(tip),0,0],[tip*.9+root*.1,y+.066,z(tip),w*.574,.04],
   [root,1.372,z(root)-.037,w,.094],[root*.9,1.507,z(root)-.086,w*.98,.09],
   [root*.7,1.621,z(root)-.144,w*.64,.042],[root*.55,1.682,z(root)-.228,0,0]])
 }
 // A split silk bow is anchored on the nape. Only its ends lag the turn.
 if(witch||style===3){
  const size=moon?1:snow?.87:.73;
  both(s=>{
   oval(HEAD,bow,s*.238*size,1.245,-.497,.251*size,.151*size,.089,s*.297);
   oval(HEAD,edge,s*.202*size,1.201,-.529,.136*size,.071*size,.062,s*-.25);
   rings(BOW,bow,0,10,[
    [s*.332*size,.585,-.599,.045,.022],[s*.237*size,.694,-.617,.092,.038],
    [s*.208*size,.94,-.631,.062,.04],[s*.092,1.235,-.558,.081,.042]]);
   thread(BOW,gold,.011,[[s*.167*size,.708,-.639],[s*.218*size,.69,-.656],[s*.297*size,.658,-.64]])
  });
  oval(HEAD,edge,0,1.216,-.564,.097,.089,.067);
  oval(HEAD,gold,0,1.219,-.624,.042,.044,.019,0,BRASS)
 }
 if(moon){
  // Off-centre crescent and a tiny gold drop, with a clear round crown.
  const path=[];
  for(let i=0;i<=16;i++){
   const a=1.04+4.34*i/16;
   path.push([-.377+.092*cos(a),1.398+.099*sin(a),.389+.069*cos(a)])
  }
  thread(HEAD,gold,.021,path,BRASS);
  oval(HEAD,gold,-.328,1.426,.452,.019,.042,.026,.22,BRASS);
  oval(HEAD,gold,-.452,1.187,.304,.027,.056,.022,0,BRASS);
  thread(HEAD,gold,.009,[[-.452,1.201,.304],[-.451,1.304,.319]]);
  both(s=>oval(HEAD,edge,s*.47,1.292,.219,.086,.038,.052,s*.21))
 }else if(flower){
  for(const [x,y,z,k] of [[-.364,1.372,.402,1.06],[-.46,1.241,.289,.65],[.437,1.237,.296,.53]]){
   for(let i=0;i<5;i++){
    const a=tau*i/5;
    oval(HEAD,'fff0c1',x+.066*k*sin(a),y+.066*k*cos(a),z,.042*k,.06*k,.037*k,-a)
   }
   oval(HEAD,gold,x,y,z+.021,.047*k,.048*k,.042*k,0,BRASS)
  }
  oval(HEAD,'6a8846',-.441,1.483,.298,.047,.128,.052,.74);
  oval(HEAD,'8ba44e',-.309,1.481,.395,.044,.086,.042,-.31)
 }else if(snow){
  const x=.414,y=1.366,z=.374;
  oval(HEAD,'588ab2',x,y,z-.04,.079,.084,.043);
  for(let i=0;i<6;i++){
   const a=i*tau/6;
   thread(HEAD,'e4ffff',.019,[[x,y,z],[x+.114*sin(a),y+.114*cos(a),z-.067*sin(a)]],BRASS)
  }
  oval(HEAD,'56a4c6',x,y,z,.046,.061,.047,0,BRASS);
  oval(HEAD,'f7fbff',.468,1.175,.269,.029,.048,.027,0,BRASS)
 }else if(style===4){
  oval(HEAD,'43546e',0,1.605,0,.519,.286,.523);
  oval(HEAD,edge,0,1.491,.028,.559,.069,.548);
  oval(HEAD,gold,0,1.54,.555,.053,.074,.029)
 }else if(style===2){
  oval(HEAD,dress,-.086,1.679,0,.487,.207,.449,.13);
  oval(HEAD,edge,-.042,1.584,0,.475,.058,.481,.114)
 }else oval(HEAD,hair,.302,1.658,-.215,.213,.22,.21,0,HAIR);
 return {points:new Float32Array(points),faces:new Uint16Array(faces)}
}

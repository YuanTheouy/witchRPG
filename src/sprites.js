// Local Y is up, +Z is the character's front. Each piece is a closed or
// overlapping surface in the same rest pose. The vertex shader articulates it.
const MOON=0,SNOW=1,BLOOM=5;
// The three witches share the residents' height range, including hair and hats.
const heights=[.96,.93,.87,.91,.99,.90,.98,.98,.90,.94];
const partySpacing=1.06;
const looks=[
 // hair, gown, trim, ribbon, iris, metal
 ['372841','34274f','a13f59','c95168','a85678','ffd07c'],
 ['aecde6','354775','79bcd7','4078a5','417fb3','c3fcff'],
 ['67403b','803939','f4dcae','923d37','623831','ffb345'],
 ['613349','402844','b77d85','d27e65','5f4232','ffd483'],
 ['563727','263854','84623f','557083','4a5555','e7bd84'],
 ['8b473b','275047','c95655','af4350','5c863f','ffcd64'],
 ['493344','2b455c','6297ae','477b97','5986ae','f8cf87'],
 ['422935','64283b','cf4641','aa3541','dd6b31','ffc479'],
 ['3b2739','35213c','9d3749','cf4340','dd593a','ffb764'],
 ['bc8276','522535','b13a4d','79243a','cc4531','ffd484']
];
// Style is the actor's slot. Clothing, haircut and ornament can be swapped
// independently without changing the party or combat IDs.
const wardrobe=/*WARDROBE*/[];
const originalHeights=heights.slice();
const expression=[1,.84,.93,1.12,.85,1.15];
const roleNames=['月亮魔女','雪魔女','旅店店员','驿道居民','北门居民','花魔女'];
function costume(i){
 return {name:roleNames[i],outfit:i,cut:i,pin:i,palette:looks[i].slice(),
  height:originalHeights[i],face:1,tempo:expression[i]}
}
function readCostume(raw){
 if(!raw||typeof raw.name!=='string'||!raw.name.trim()||[raw.outfit,raw.cut,raw.pin].some(x=>!Number.isInteger(x)||x<0||x>5)
  ||!Array.isArray(raw.palette)||raw.palette.length!==6||!raw.palette.every(c=>typeof c==='string'&&/^[0-9a-f]{6}$/i.test(c))
  ||!Number.isFinite(raw.height)||!Number.isFinite(raw.face)||!Number.isFinite(raw.tempo)
  ||raw.height<.78||raw.height>1.06||raw.face<.87||raw.face>1.1||raw.tempo<.7||raw.tempo>1.3)throw Error('人物数据不完整或参数超出范围');
 const {name,outfit,cut,pin,palette,height,face,tempo}=raw;
 return {name:name.trim().slice(0,12),outfit,cut,pin,palette:palette.slice(),height,face,tempo}
}
function makeFigure(slot,profile=wardrobe[slot]){
 const style=profile?.outfit??slot,cut=profile?.cut??style,pin=profile?.pin??style;
 const moon=style===MOON,snow=style===SNOW,flower=style===BLOOM;
 const [hair,dress,edge,bow,iris,gold]=profile?.palette??looks[style];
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
  const leg=s<0?5:6;
  rings(leg,'342534',0,10,[[s*.128,.064,0,.092,.109],[s*.13,.244,0,.093,.092],[s*.12,.455,0,.08,.08]]);
  oval(leg,'261d29',s*.131,.056,.057,.107,.054,.17);
  oval(leg,'754637',s*.131,.101,.083,.103,.076,.139);
  oval(leg,edge,s*.131,.182,.008,.098,.026,.11);
  oval(leg,gold,s*.131,.142,.132,.036,.021,.027,0,BRASS)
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
  oval(arm,'f6cdb6',s*.067,.382,.356,.078,.071,.064,-s*.38);
  oval(arm,'ffdfc9',s*.089,.421,.389,.034,.032,.031);
  if(moon||snow)thread(BODY,edge,.016,[[s*.112,.436,.191],[s*.085,.6,.158],[s*.06,.77,.193]])
 });
 // The contrasting yoke sits below the chin so the clasp remains readable
 // from the high street camera. The skirt and its embroidery share a joint.
 if(witch){
  const lining=moon?'6f476b':snow?'bce9f2':'a53b48';
  const silk=snow?'ebfcff':flower?'ffedc6':'efd7b1';
  const accent=moon?'f3b96a':snow?'defaff':'ffcc78';
  const facets=flower?8:moon?6:10;
  const edgeWave=(p,a,v)=>{
   const d=cos(facets*a);
   p[1]+=(.016+.007*flower)*d;
   const q=1+.033*cos(10*a)-.022*d;
   p[0]*=q;p[2]*=q;
   return p
  };
  // Contrasting petticoat, gathered overskirt and a continuous stitched border.
  rings(HEM,lining,0,60,[[0,.093,0,flare*.96,.342],[0,.16,0,flare*1.038,.363],
   [0,.201,0,flare*.98,.346]],plait);
  rings(HEM,dress,4,60,[[0,.184,0,flare*1.051,.37],[0,.258,0,flare*.954,.333],
   [0,.421,0,.254,.239],[0,.54,0,.176,.174]],edgeWave);
  rings(HEM,accent,3,60,[[0,.179,0,flare*1.059,.375],[0,.198,0,flare*1.041,.369]],edgeWave);
  for(let i=0;i<facets;i++){
   const a=(i+.5)*tau/facets;
   oval(HEM,accent,flare*.975*sin(a),.229,.348*cos(a),.015,.028,.015,0,BRASS,6,4)
  }
  both(s=>{
   const arm=s<0?7:8;
   oval(arm,silk,s*.136,.409,.31,.095,.058,.068,s*.41);
   oval(arm,lining,s*.167,.45,.256,.102,.048,.092,s*.44);
   oval(arm,accent,s*.23,.463,.303,.019,.021,.022,0,BRASS);
   // Cape shoulders with a curved contrast border across the chest.
   oval(BODY,snow?silk:dress,s*.185,.75,.056,.155,.142,.188,-s*.26);
   oval(BODY,silk,s*.112,.73,.217,.136,.083,.084,s*.45);
   thread(BODY,lining,.019,[[s*.04,.68,.277],[s*.162,.717,.289],[s*.26,.732,.236],[s*.302,.738,.152]]);
   oval(BODY,bow,s*.074,.666,.29,.083,.049,.055,s*.31);
   thread(BODY,edge,.021,[[s*.104,.504,.219],[s*.078,.566,.216],[s*.027,.658,.28]]);
   if(moon||flower)thread(BODY,accent,.01,[[s*.104,.545,.156],[s*.131,.583,.169],[s*.161,.669,.205]])
  });
  oval(BODY,accent,0,.662,.329,.056,.065,.033,0,BRASS);
  oval(BODY,moon?'ce494f':snow?'459ac7':'e18442',0,.667,.352,.032,.04,.018,0,BRASS);
  oval(BODY,'fff3df',-.009,.687,.372,.012,.015,.008,0,BRASS)
 }
 // Full face under the fringe. The eyes are shaded on this curved surface
 // using the rest coordinates, so they disappear naturally around the cheek.
 // The lower edge sweeps up toward each ear. The short chin sits forward
 // of the collar, with a shallow taper from the cheek to the jaw in profile.
 rings(HEAD,iris,SKIN,48,[
  [0,.879,.24,0,0],[0,.896,.225,.083,.072],
  [0,.935,.194,.163,.152],[0,.99,.138,.257,.254],
  [0,1.063,.092,.352,.337],[0,1.131,.066,.413,.396],
  [0,1.207,.056,.449,.432],[0,1.274,.056,.459,.443],
  [0,1.363,.056,.449,.434],[0,1.451,.056,.418,.405],
  [0,1.539,.056,.364,.351],[0,1.619,.056,.28,.272],
  [0,1.685,.056,.15,.147],[0,1.71,.056,0,0]],
  (p,a,v)=>{
   const jaw=Math.max(0,1-Math.abs(v*13-3.3)/3.3);
   p[1]+=.044*jaw*sin(a)**2;
   return p
  });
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
 const long=cut===MOON,braids=cut===SNOW,curls=cut===BLOOM;
 const end=long?.277:braids?.44:curls?.579:cut===3?.504:.72;
 rings(FALL,hair,HAIR,36,[
  [0,end+.028,-.285,.02,.01],[0,end,-.267,.307,.165],
  [0,end+.117,-.259,.416,.225],[0,.887,-.231,.456,.3],
  [0,1.159,-.198,.467,.34],[0,1.354,-.171,.413,.308],
  [0,1.51,-.183,.26,.18],[0,1.54,-.22,0,0]],(p,a,v)=>{
   const w=(1-v)**2;
   p[1]+=w*(.047*cos(a*7)+.028*sin(a*5));p[2]+=w*.048*sin(a*9);return p
  });
 both(s=>{
  const x=s*(braids?.438:long?.392:.416),y=long?.432:braids?.56:curls?.69:.802;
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
  if(braids){
   for(let j=0;j<4;j++)
    oval(FALL,hair,s*(.393+.024*cos(j*3)),.54+j*.129,-.084,.126,.14,.15,s*.25,HAIR);
   oval(FALL,bow,s*.394,.444,-.084,.101,.041,.094);
   oval(FALL,hair,s*.406,.356,-.087,.078,.121,.082,s*.29,HAIR)
  }
  if(curls){
   oval(FALL,hair,s*.418,.881,-.089,.162,.204,.196,.22*s,HAIR);
   oval(FALL,hair,s*.475,.75,-.116,.117,.148,.138,-s*.53,HAIR);
  }
 });
 // Broad, tapered bangs. No painted-on silhouette or view-specific textures.
 const bangs=long?[[-.28,-.301,1.206,.124],[-.115,-.154,1.256,.135],[.024,.034,1.172,.12],[.225,.284,1.234,.143]]:
  braids?[[-.24,-.312,1.182,.131],[-.072,-.166,1.265,.143],[.072,.016,1.214,.131],[.251,.33,1.177,.161]]:
  [[-.253,-.322,1.162,.125],[-.128,-.082,1.271,.169],[.026,.107,1.254,.149],[.237,.376,1.165,.123]];
 for(const [root,tip,y,w] of bangs){
  const z=x=>Math.sqrt(.519**2-x*x)-.003;
  rings(HEAD,hair,HAIR,14,[
   [tip,y,z(tip),0,0],[tip*.9+root*.1,y+.066,z(tip),w*.574,.04],
   [root,1.372,z(root)-.037,w,.094],[root*.9,1.507,z(root)-.086,w*.98,.09],
   [root*.7,1.621,z(root)-.144,w*.64,.042],[root*.55,1.682,z(root)-.228,0,0]])
 }
 // Hairline wisps break the round cap. They turn with the head rather
 // than with the trailing ends of the hair.
 if(witch){
  const sheen=moon?'674361':snow?'daf2fc':'bd6851';
  const s=braids?-1:1;
  rings(HEAD,hair,HAIR,10,[
   [-.04*s,1.79,-.018,.071,.05],[-.017*s,1.832,.038,.045,.033],
   [.038*s,1.87,.065,.029,.025],[.106*s,1.883,.077,.023,.018],
   [.176*s,1.865,.095,.018,.016],[.211*s,1.833,.119,0,0]]);
  both(sign=>{
   const high=flower?1.01:snow?.94:.92;
   rings(FALL,hair,HAIR,12,[
    [sign*(snow?.49:.537),high-.345,.11,0,0],
    [sign*.493,high-.247,.155,.057,.077],
    [sign*.477,high-.127,.185,.061,.081],
    [sign*.477,high+.05,.157,.052,.068],
    [sign*.449,1.275,.178,.064,.073],[sign*.406,1.465,.087,0,0]]);
   if(long||braids){
    const x=sign*.413;
    // A narrow jewelled tie and a bead at the end of each lock.
    oval(FALL,bow,x,.688,.245,.082,.029,.048,sign*.16);
    oval(FALL,gold,x,.684,.294,.026,.037,.019,0,BRASS)
   }
  });
  // A few tapered overlapping crown locks catch the light at different heights.
  for(const [u,delta] of [[-.87,.021],[-.53,.045],[-.24,-.031],[.12,.025],[.446,-.023],[.783,.01]]){
   const half=.16,top=1.245+delta;
   patch(HEAD,hair,HAIR,10,7,(a,v)=>{
    const t=top-(.94+delta*.4)*v;
    const sweep=u+.175*(1-v)+.18*(snow?-1:1)*v*v-half*sin(a)*sin(v*Math.PI);
    const bump=.028*cos(a)*sin(v*Math.PI);
    return [(.526+bump)*sin(sweep)*cos(t),1.323+(.508+bump)*sin(t),-.028+(.545+bump)*cos(sweep)*cos(t)]
   })
  }
  if(moon)both(s=>{
   thread(HEAD,sheen,.012,[[s*.457,1.063,.232],[s*.486,1.132,.191],[s*.493,1.218,.182]])
  })
 }
 // A split silk bow is anchored on the nape. Only its ends lag the turn.
 if(witch||cut===3){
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
 if(witch){
  // A short mantle floats clear of the sleeves, with two asymmetric tails.
  // Its two colours and clasp survive at the standard street pixel size.
  const silk=moon?'e5af63':snow?'e6f9ff':'ffc891';
  for(const s of [-1,1]){
   const d=flower?.422:moon?.335:.38;
   rings(BOW,edge,0,10,[
    [s*(d+.076),.276+.042*s,-.324,0,0],[s*d,.403,-.388,.088,.049],
    [s*.241,.639,-.289,.115,.062],[s*.18,.841,-.135,.097,.093]]);
   thread(BOW,silk,.013,[[s*(d+.021),.356+.035*s,-.381],[s*(d+.062),.435,-.393],[s*.295,.592,-.354]]);
  }
 }
 if(long||braids||curls){
  // Overlapping swept locks frame the back in three-quarter views.
  for(let i=-2;i<=2;i++){
   const x=i*.149,y=end+Math.abs(i)*.044+.036*sin(i*4.4);
   rings(FALL,hair,HAIR,11,[
    [x+.068,y,-.358,0,0],[x+.016,y+.117,-.41,.089,.097],
    [x,.828,-.455+.047*Math.abs(i),.129,.122],
    [x*.892,1.275,-.407,.127,.12],[x*.7,1.564,-.294,.041,.027]])
  }
 }
 if(profile?.circlet){
  // The circlet bends with the head. A split mantle falls from the
  // shoulders and leaves the brooch visible in the front silhouette.
  rings(HEAD,gold,BRASS,28,[[0,1.635,-.04,.455,.468],[0,1.699,-.04,.424,.441],
   [0,1.746,-.04,.417,.437]]);
  for(let i=0;i<8;i++){
   const a=tau*i/8,x=.392*sin(a),z=.397*cos(a)-.031;
   rings(HEAD,gold,BRASS,7,[[x,1.694,z,.092,.087],[x,1.787,z,.061,.063],[x,1.908+.061*(i%2===0),z,.002,.003]]);
   oval(HEAD,bow,x*1.08,1.757,z*1.14,.041,.06,.04,0,BRASS)
  }
  oval(HEAD,'72d4db',0,1.701,.438,.055,.069,.039,0,BRASS);
  both(s=>{
   oval(BODY,bow,s*.239,.598,-.111,.202,.394,.232,s*.271);
   oval(BODY,'f6e6cb',s*.224,.787,.122,.196,.093,.176,-s*.379);
   thread(BODY,gold,.025,[[s*.25,.812,.248],[s*.149,.741,.302],[0,.712,.326]],BRASS)
  });
  oval(BODY,gold,0,.691,.317,.076,.099,.053,0,BRASS);
  oval(BODY,'329aae',0,.698,.367,.042,.056,.023,0,BRASS)
 }else if(pin===MOON){
  // Off-centre crescent and a tiny gold drop, with a clear round crown.
  const path=[];
  for(let i=0;i<=16;i++){
   const a=1.04+4.34*i/16;
   path.push([-.364+.111*cos(a),1.408+.119*sin(a),.428+.081*cos(a)])
  }
  thread(HEAD,gold,.026,path,BRASS);
  oval(HEAD,'fff6bc',-.323,1.442,.502,.02,.052,.024,.22,BRASS);
  oval(HEAD,'fff6bc',-.323,1.442,.502,.045,.017,.024,.22,BRASS);
  oval(HEAD,gold,-.452,1.187,.304,.027,.056,.022,0,BRASS);
  thread(HEAD,gold,.009,[[-.452,1.201,.304],[-.451,1.304,.319]]);
  both(s=>oval(HEAD,edge,s*.47,1.292,.219,.086,.038,.052,s*.21))
 }else if(pin===BLOOM){
  for(const [x,y,z,k] of [[-.362,1.392,.443,1.29],[-.46,1.241,.327,.8],[.437,1.237,.316,.67]]){
   for(let i=0;i<5;i++){
    const a=tau*i/5;
    oval(HEAD,k>1?'ffd3ae':'fff0c1',x+.066*k*sin(a),y+.066*k*cos(a),z,.042*k,.06*k,.037*k,-a)
   }
   oval(HEAD,'df623e',x,y,z+.027,.054*k,.056*k,.041*k,0,BRASS);
   oval(HEAD,gold,x,y,z+.059,.031*k,.031*k,.025*k,0,BRASS)
  }
  oval(HEAD,'6a8846',-.441,1.483,.298,.047,.128,.052,.74);
  oval(HEAD,'8ba44e',-.309,1.481,.395,.044,.086,.042,-.31)
 }else if(pin===SNOW){
  const x=.369,y=1.397,z=.451;
  oval(HEAD,'356796',x,y,z-.056,.121,.127,.042);
  for(let i=0;i<6;i++){
   const a=i*tau/6;
   thread(HEAD,'e4ffff',.019,[[x,y,z],[x+.128*sin(a),y+.128*cos(a),z-.076*sin(a)]],BRASS);
   // Two short branches leave a dark notch between neighbouring ice crystals.
   both(s=>{
    const b=a+s*.84;
    thread(HEAD,'d2faff',.012,[[x+.074*sin(a),y+.074*cos(a),z-.043*sin(a)],
     [x+.074*sin(a)+.039*sin(b),y+.074*cos(a)+.039*cos(b),z-.043*sin(a)-.019*sin(b)]],BRASS)
   });
   oval(HEAD,'e6ffff',x+.128*sin(a),y+.128*cos(a),z-.075*sin(a),.018,.022,.018,0,BRASS)
  }
  oval(HEAD,'56a4c6',x,y,z+.021,.032,.043,.028,0,BRASS);
  thread(HEAD,bow,.009,[[.431,1.185,.318],[.437,1.259,.339],[.419,1.336,.397]]);
  oval(HEAD,'f7fbff',.431,1.185,.318,.032,.054,.029,0,BRASS)
 }else if(style>=6){
  // Fitted mantles, crested helmets and equipment on the same skeleton as the town.
  const guard=style===6,spear=style===7,scout=style===8;
  const metal=guard?'9eb5c2':'564456';
  const rim=guard?'d3e7ed':'ae8380';
  both(s=>oval(BODY,metal,s*.224,.727,.05,.159,.132,.186,-s*.42,BRASS));
  oval(BODY,edge,0,.834,.10,.36,.113,.261);
  oval(BODY,gold,0,.772,.354,.067,.062,.037,0,BRASS);
  if(guard||spear){
   oval(HEAD,metal,0,1.531,-.028,.575,.392,.582,0,BRASS,24,12);
   rings(HEAD,rim,BRASS,28,[[0,1.435,0,.555,.57],[0,1.489,0,.59,.592],[0,1.533,0,.568,.566]]);
   both(s=>{
    oval(HEAD,metal,s*.49,1.227,.123,.106,.258,.242,s*.086,BRASS);
    oval(HEAD,gold,s*.56,1.282,.177,.052,.059,.054,0,BRASS);
    thread(HEAD,gold,.019,[[0,1.51,.594],[s*.131,1.715,.485],[s*.12,1.855,.322],[0,1.92,0]],BRASS)
   });
   oval(HEAD,gold,0,1.528,.576,.077,.106,.046,0,BRASS);
   oval(HEAD,edge,0,1.945,-.195,.112,.126,.327);
   oval(HEAD,bow,0,1.884,-.452,.089,.109,.247);
  }else{
   oval(HEAD,dress,0,1.494,-.097,.586,.443,.585);
   rings(HEAD,edge,0,28,[[0,1.414,-.01,.565,.562],[0,1.475,-.01,.59,.61],[0,1.526,-.01,.581,.59]]);
   if(scout){
    oval(HEAD,dress,0,1.036,.304,.425,.143,.19);
    both(s=>oval(HEAD,bow,.345*s,1.792,-.02,.093,.257,.107,-s*.49));
   }else{
    rings(HEAD,dress,0,20,[[0,1.482,0,.692,.669],[0,1.533,0,.679,.651],
      [0,1.669,0,.539,.562],[.086,1.917,-.04,.386,.343],[.382,2.078,-.06,.135,.123],[.65,1.928,-.055,.009,.009]]);
    oval(HEAD,gold,.644,1.887,-.047,.061,.076,.062,0,BRASS);
   }
   oval(HEAD,gold,0,1.494,.599,.058,.082,.045,0,BRASS)
  }
  if(guard){
   rings(BODY,gold,BRASS,8,[[.034,.073,.463,.012,.016],[.034,.315,.463,.322,.088],[.034,.722,.463,.302,.085],[.034,.778,.463,.019,.02]]);
   oval(BODY,dress,.034,.462,.517,.248,.261,.072);
   oval(BODY,gold,.034,.473,.595,.049,.214,.017,0,BRASS);
   oval(BODY,gold,.034,.512,.593,.162,.036,.019,0,BRASS);
  }else if(scout){
   both(s=>thread(BODY,'f7d7aa',.036,[[s*.134,.373,.418],[s*.236,.394,.589],[s*.32,.544,.803]],BRASS))
  }else{
   const x=-.233;
   thread(BODY,'552835',.038,[[x,.07,.438],[x,1.554,.682]]);
   thread(BODY,gold,.025,[[x,.312,.486],[x,.685,.551]],BRASS);
   if(spear){
    rings(BODY,'d6ddec',BRASS,5,[[x,1.429,.656,.04,.041],[x,1.622,.691,.112,.121],[x,2.063,.787,0,0]]);
    oval(BODY,gold,x,1.429,.662,.067,.07,.071,0,BRASS);
    oval(BODY,edge,x,1.354,.665,.092,.064,.135)
   }else{
    oval(BODY,gold,x,1.572,.686,.132,.182,.13,0,BRASS);
    oval(BODY,'e84e53',x,1.638,.706,.105,.155,.105,0,BRASS)
   }
  }
 }else if(pin===4){
  oval(HEAD,'43546e',0,1.605,0,.519,.286,.523);
  oval(HEAD,edge,0,1.491,.028,.559,.069,.548);
  oval(HEAD,gold,0,1.54,.555,.053,.074,.029)
 }else if(pin===2){
  oval(HEAD,dress,-.086,1.679,0,.487,.207,.449,.13);
  oval(HEAD,edge,-.042,1.584,0,.475,.058,.481,.114)
 }else oval(HEAD,hair,.302,1.658,-.215,.213,.22,.21,0,HAIR);
 return {points:new Float32Array(points),faces:new Uint16Array(faces)}
}

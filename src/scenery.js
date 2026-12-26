// Village geometry. Units in this file are local to each building or tree.
// Window lead, carved boards and roof courses all use local texture coordinates.
const ROOF=15, STONE=16, BARK=17, LEAF=18, TWIG=19, TIMBER=20, LIMEWASH=40,CANVAS_CLOTH=41,LEADED=42,SHUTTER=43,MOON_CLOTH=44,TANKARD=45;
const unit=v=>mul(v,1/Math.max(1e-6,Math.hypot(...v)));
const plus=(a,b,k=1)=>a.map((n,i)=>n+b[i]*k);
function tri(a,b,c,n,tint,id){
 for(const p of [a,b,c])geo.push(...p,...n,0,0,id,...tint)
}
function building(kind,x,z,height,y,tone,redTile=false,tavern=false,style=null){
 const inn=kind===0, tower=kind===1, mill=kind===3;
 const scale=height/(tower?8.38:inn?5.42:5.62);
 const point=(a,b,c)=>[x+a*scale,y+b*scale,z+c*scale];
 const paint=c=>mul(c,tone);
 const oak=[.35,.234,.192],trim=[.533,.339,.217],lime=[.92,.806,.626],stone=[.63,.60,.556];
 const forge=style==='forge',granary=style==='granary',herbs=style==='herbalist';
 const weaver=style==='weaver',woods=style==='forester',hall=style==='guild'||style==='lodge';
 const tile=forge||style==='guild'?[.346,.408,.485]:herbs?[.329,.468,.465]:
  woods||granary||style==='lodge'?[.672,.368,.239]:tower?[.284,.367,.466]:kind===2&&!redTile?[.493,.393,.30]:[.702,.313,.213];
 const block=(a,b,c,w,h,d,color=oak,id=TIMBER)=>box(...point(a,b,c),w*scale,h*scale,d*scale,paint(color),id);
 const bar=(a,b,w=.105,col=oak)=>beam(point(...a),point(...b),w*scale,paint(col),TIMBER);
 // Unit UVs keep the leading and shutters attached to rotated houses.
 // A pane sits behind the projecting frame, on all four elevations.
 const brass=[1.19,.827,.357],iron=[.164,.158,.202],slate=[.202,.392,.411];
 const sash=herbs?[.227,.505,.443]:forge?[.544,.239,.171]:inn?[.174,.369,.4]:redTile?[.24,.405,.31]:[.357,.424,.528];
 const ledge=[.69,.462,.257],ebony=[.202,.138,.121];
 function face(a,b,f,w,h,col,id,side=0,back=false){
  const at=(u,v)=>point(a+(side?0:w*u),b+h*v,f+(side?w*u:0));
  quad(at(-.5,-.5),at(.5,-.5),at(.5,.5),at(-.5,.5),
   side?[side,0,0]:[0,0,back?-1:1],paint(col),id)
 }
 function glass(a,b,f,w,h){
  block(a,b,f,w+.146,h+.14,.13,ebony);
  face(a,b,f+.069,w,h,[.364,.494,.52],LEADED);
  block(a,b,f+.099,.037,h+.048,.05,oak);
  block(a,b+h*.166,f+.095,w+.048,.04,.047,trim);
  block(a,b+h*.5+.053,f+.05,w+.205,.08,.183,trim);
  block(a,b-h*.5-.055,f+.05,w+.25,.083,.24,ledge)
 }
 function windowBay(a,b,w,h,flowers){
  glass(a,b,.078,w,h);
  for(const s of [-1,1]){
   const dx=a+s*(w/2+.184);
   block(dx,b,.091,.215,h+.117,.083,mul(sash,.61));
   face(dx,b,.135,.187,h+.074,sash,SHUTTER);
   for(const t of [-1,1])block(dx,b+t*h*.332,.15,.226,.036,.029,iron)
  }
  const sill=b-h*.5-.069;
  if(!flowers)return;
  block(a,sill-.02,.245,w+.198,.17,.263,oak);
  block(a,sill+.052,.256,w+.262,.043,.297,ledge);
  const rand=plantRandom(a,b);
  // A low overhanging mass and distinct heads, with gaps to show the box.
  for(let j=0;j<11;j++){
   const k=a+(j/10-.5)*(w+.136),h=sill+.091+rand()*.09;
   const f=.396+.028*Math.sin(j*3);
   const leaf=paint(mul([.403,.605,.16],.74+rand()*.42));
   const l=j%4===0?.138:.067;
   quad(point(k-.084,h-.057,f),point(k,h-l,f+.052),point(k+.083,h-.04,f),point(k+.026,h+.044,f-.089),[0,.58,.81],leaf,HERB);
   if(j%3!==1)blossom(...point(k,h-.039,.411),(.168+rand()*.099)*scale,
    paint(j%4===0?[1.61,1.37,.72]:[1.582,.255,.195]),rand)
  }
 }
 // Deep reveals on the back and side walls replace flat atlas crops.
 function casement(a,b,f,w,h,s){
  const axis=s===0?-1:s;
  const strip=(u,v,d,l,r,t,col)=>block(a+(s?axis*d:u),b+v,f+(s?u:-d),s?t:l,r,s?l:t,col);
  strip(0,0,.088,w+.15,h+.147,.148,ebony);
  face(a+(s?s*.167:0),b,f-(s?0:.167),w,h,[.22,.355,.424],LEADED,s,!s);
  strip(0,0,.189,.047,h+.07,.058,oak);
  strip(0,.115,.185,w+.05,.044,.048,oak);
  strip(0,-h*.5-.07,.136,w+.286,.103,.286,trim);
  strip(0,h*.5+.057,.127,w+.249,.071,.208,trim)
 }
 function entry(a,wide){
  const w=wide?.535:.436,level=wide?1.30:1.155;
  const arch=(r,j,f)=>point(a+r*Math.cos(j*Math.PI/11),level+r*Math.sin(j*Math.PI/11),f);
  const cut=wide?.185:.139;
  for(let i=0;i<11;i++){
   const key=i===5,r=w+cut+(key?.037:0),f=key?.295:.251;
   const color=paint(mul(stone,(key?1.35:1.06+.117*(i%2))));
   tri(point(a,level,.079),arch(w,i,.079),arch(w,i+1,.079),[0,0,1],paint(iron),3);
   const lo=i+.023,hi=i+.977;
   quad(arch(w,lo,f),arch(r,lo,f),arch(r,hi,f),arch(w,hi,f),[0,0,1],color,3);
   const n=(i+.5)*Math.PI/11;
   for(const t of [-1,1]){
    const d=t<0?w:r;
    quad(arch(d,lo,.039),arch(d,hi,.039),arch(d,hi,f),arch(d,lo,f),
     [t*Math.cos(n),t*Math.sin(n),0],mul(color,.742),3)
   }
  }
  for(const s of [-1,1]){
   const k=a+s*(w+cut*.5);
   block(k,level*.5,.114,cut,level,.255,stone,STONE);
   block(k,level-.026,.174,cut+.064,.087,.207,mul(stone,1.139),STONE);
   block(k,.175,.143,cut+.046,.35,.243,mul(stone,.913),STONE)
  }
  block(a,level*.5,.053,2*w,level,.081,iron);
  if(tavern)block(a,.563,.103,.817,1.058,.014,[1.31,.657,.17],11);
  const hinge=geo.length;
  const boards=granary||woods?ledge:forge?ebony:herbs?sash:weaver?[.616,.256,.165]:
   inn?[.606,.26,.129]:slate;
  // The backing swings with the leaf, so light only shows when the door moves.
  block(a,level*.5,.124,2*w,level,.026,ebony);
  for(let i=0;i<9;i++){
   const dx=w*(i-4)/4.5,top=level+Math.sqrt(w*w-dx*dx)-.028;
   block(a+dx,top*.5,.152,w*.215,top,.054,mul(boards,.83+.095*(i%3)))
  }
  for(const b of [.364,level*.787]){
   block(a-w*.53,b,.206,w*.834,.055,.041,iron,3);
   for(let j=0;j<3;j++)block(a-w*(.809-j*.309),b,.235,.029,.03,.023,brass,3)
  }
  block(a+w*.589,.733,.199,.099,.233,.04,iron,3);
  block(a+w*.59,.761,.238,.076,.079,.071,brass,3);
  if(woods||granary||forge){
   // Braced plank doors on the working buildings.
   for(const h of [.223,1.326])block(a,h,.226,.801,.111,.061,forge?iron:oak);
   bar([a-.358,.263,.223],[a+.352,1.289,.223],.095,forge?iron:oak);
   for(const s of [-1,1])block(a+s*.327,1.324,.265,.041,.041,.027,brass,3);
   return
  }
  if(weaver||herbs){
   glass(a,1.18,.209,.366,.353);
   return
  }
  const diamond=(r,f,tint,id)=>quad(point(a-r,level+.056,f),point(a,level+.056-r,f),point(a+r,level+.056,f),
    point(a,level+.056+r,f),[0,0,1],paint(tint),id);
  diamond(.207,.196,ebony,3);
  diamond(.169,.204,brass,3);
  diamond(.146,.212,[.375,.498,.568],27);
  for(const s of [-1,1])bar([a-.083,level+.056+s*.083,.224],[a+.083,level+.056-s*.083,.224],.021,oak);
  if(tavern){
   for(let i=hinge;i<geo.length;i+=12){
    geo[i+8]+=100;geo[i+6]=x+(a-w)*scale;geo[i+7]=z+.144*scale
   }
  }
 }
 function pennant(a,b,f,w,h,cloth){
  const p=(u,v)=>point(a+u*w,b+v*h,f);
  bar([a-w*.75,b,f],[a+w*.75,b,f],.061,trim);
  quad(p(-.5,-.83),p(.5,-.83),p(.5,0),p(-.5,0),[0,0,1],paint(cloth),inn&&!hall?MOON_CLOTH:3);
  tri(p(-.5,-.829),p(.5,-.829),p(0,-1),[0,0,1],paint(cloth),3);
  for(const s of [-1,1]){
   const x=a+w*.437*s;
   bar([x,b,f+.012],[x,b-.84*h,f+.012],.024,brass);
   bar([x,b-.84*h,f+.012],[a,b-.975*h,f+.012],.024,brass)
  }
  if(inn&&!hall)return;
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
   const e=pt(-wide,eaves,s*half),f=pt(wide,eaves,s*half);
   // Sweep the lower courses outward at the drip edge. Keep continuous
   // UVs over the bends and end the last row just behind the fascia.
   const course=Math.max(4,Math.round(length*5.74))/5.74;
   const pitch=cross?.052:.097;
   const strips=[[0,0],[.61,.61+pitch*.55],[.86,.86+pitch*.47],[1,1]];
   for(let j=1;j<strips.length;j++){
    const [u,v]=strips[j-1],[q,r]=strips[j];
    const at=(x,t,k)=>pt(x,top-rise*k,t*s*half);
    const lean=s*rise*(r-v),run=half*(q-u);
    const norm=unit(cross?[lean,run,0]:[0,run,lean]);
    quad(...[at(-wide,q,r),at(wide,q,r),at(wide,u,v),at(-wide,u,v)].map(p=>point(...p)),
     norm,paint(tile),ROOF,[0,u*course,span,q*course]);
    for(const end of [-wide,wide]){
     bar(at(end,u,v),at(end,q,r),.142,oak);
     if(!cross||end===wide){
      const k=end+Math.sign(end)*.066;
      bar(at(k,u,v),at(k,q,r),.051,ledge)
     }
    }
   }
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

   const a=s*(wide-.13),b=half-.11;
   tri(...[pt(a,eaves-.05,-b),pt(a,eaves-.05,b),pt(a,top-.06,0)].map(v=>point(...v)),
    cross?[0,0,s]:[s,0,0],paint(lime),3);
   bar(pt(a,eaves-.04,-b),pt(a,eaves-.04,b),.16);
   bar(pt(a,eaves,0),pt(a,top-.1,0),.135);
   if(!cross){
    const side=s*(wide-.046);
    for(const k of [-1,1])bar(pt(side,eaves,k*b*.316),pt(side,top-rise*.41,k*b*.316),.081);
    bar(pt(side,eaves+rise*.463,-b*.467),pt(side,eaves+rise*.463,b*.467),.087)
   }
   for(let k of [-1,1])bar(pt(a,eaves,k*b*.75),pt(a,eaves+rise*.55,0),.092);
  }
  if(cross){
   const finial=pt(wide+.033,top+.051,0);
   block(...finial,.134,.343,.132,trim);
   block(...plus(finial,[0,.154,0]),.103,.098,.098,brass,3)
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
  // A projecting machicolation course supports the upper gallery.
  for(const b of [.381,2.122,4.857]){
   block(0,b,-1.6,3.434,.129,3.461,mul(stone,.757),STONE);
   block(0,b+.105,-1.6,3.392,.074,3.399,mul(stone,1.157),STONE)
  }
  for(let j=-2;j<=2;j++){
   block(j*.684,4.971,.109,.21,.308,.362,stone,STONE);
   block(j*.684,4.811,.06,.157,.219,.256,mul(stone,.81),STONE)
  }
  for(const s of [-1,1]){
   for(const b of [1.539,3.677]){
    block(s*1.61,b,-1.574,.193,.967,.469,ebony);
    face(s*1.71,b,-1.574,.303,.785,[.228,.442,.54],LEADED,s);
    block(s*1.717,b-.486,-1.574,.295,.127,.618,trim);
    block(s*1.742,b,-1.574,.071,.833,.066)
   }
   block(s*1.502,1.132,-.116,.395,2.27,.507,stone,STONE);
   block(s*1.5,2.311,-.102,.441,.144,.558,stone,STONE)
  }
  // A narrow glazed opening above the portcullis.
  block(0,3.448,.041,.552,1.618,.137,ebony);
  face(0,3.482,.117,.409,1.323,[.197,.328,.426],LEADED);
  for(const s of [-1,1]){
   bar([s*.339,4.191,.144],[0,4.562,.144],.128,stone);
   block(s*.304,3.456,.071,.093,1.524,.166,stone,STONE)
  }
  block(0,3.459,.152,.064,1.512,.064);
  block(0,2.648,.173,.87,.141,.372,stone,STONE);
  for(const b of [3.192,3.839])block(0,b,.157,.488,.069,.091,oak);
  for(const sign of [-1,1]){
   for(let j=0;j<2;j++)block(sign*1.49,2.64,-.14-j*2.93,.32,5.28,.37,stone,STONE);
  }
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
   // A triangular face gets a centred apex UV so the slate doesn't
   // stretch toward one edge or fold to zero width at the ridge.
   const col=paint(tile);
   for(const [pos,u,v] of [[a,0,3.24],[b,4,3.24],[p,2,0]])
    geo.push(...point(...pos),...n,u,v,ROOF,...col);
   bar(a,p,.085);bar(a,b,.162)
  }
  block(0,8.42,-1.6,.12,.65,.12,trim);
  block(0,8.633,-1.6,.175,.155,.169,brass,3);
  bar([-.393,8.501,-1.6],[.418,8.501,-1.6],.041,brass);
  tri(point(.487,8.501,-1.6),point(.26,8.642,-1.6),point(.26,8.386,-1.6),[0,0,1],paint(brass),3);
  return
 }
 const width=inn?5.22:mill?5.1:4.85, half=width/2, depth=inn?3.45:3.12;
 const wall=granary?2.96:inn?3.04:2.67,base=inn?.59:.51;
 const peak=woods?5.32:forge?4.21:granary?5.19:weaver?4.62:inn?4.82:4.96;
 const door=inn?-.401:mill?.81:.412;
 block(0,base/2,-depth/2,width+.13,base,depth+.12,stone,STONE);
 block(0,(wall+base)/2-.045,-depth/2,width,wall-base+.09,depth,forge?stone:lime,forge?STONE:LIMEWASH);
 entry(door,false);
 if(!inn){
  if(!herbs&&!forge&&(!mill||granary))windowBay(-1.214,1.33,.837,.945,!granary&&!weaver);
  windowBay(mill?1.923:1.705,1.327,.508,.805,false);
  for(const s of [-1,1]){
   const edge=s*(half-.045);
   bar([edge,1.868,.093],[edge-s*.663,wall-.105,.093],.119);
   block(s*half,.365,.022,.227,.709,.251,stone,STONE)
  }
 }
 // Rear walls are visible from the south and when placing rotated pieces.
 for(const b of inn?[1.137,2.382]:[1.49]){
  for(const s of [-1,1])casement(s*width*.24,b,-depth,.731,inn?.569:.81,0);
  block(0,b,-depth-.042,.159,inn?1.24:2.29,.138)
 }
 for(const b of [base,wall-.064,...(inn?[1.79]:[])])block(0,b,-depth-.065,width+.141,.132,.183);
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
    casement(s*half,b+.31,f,.625,.583,s);
   }
   for(const k of [-1,1])bar([s*(half+.04),wall-.12,f+k*.6],[s*(half+.04),wall-.62,f+k*.18],.10);
  }
 }
 roof(0,-depth/2,width+.56,depth+.64,wall,peak);

 // A shallow projection in front of the main ridge, with a sheltered entrance.
 if(hall){
  // A deep upper gallery, with the two ends cantilevered on carved braces.
  const lodge=style==='lodge';
  block(0,1.87,.265,width+.103,.212,.639,trim);
  block(0,2.422,.17,width,1.034,.386,lime,LIMEWASH);
  for(const s of [-1,1])windowBay(s<0?-1.76:1.348,1.123,.641,.621,true);
  for(let i=-2;i<=2;i++){
   const a=i*1.022;
   glass(a,2.443,.382,.61,.693);
   for(const s of [-1,1]){
    const u=a+s*.482;
    block(u,2.461,.415,.104,1.097,.112);
    bar([u,1.964,.449],[u-s*.223,2.201,.449],.073,trim)
   }
   if(!lodge||i===0)continue;
   bar([a,1.361,.069],[a,1.844,.505],.137)
  }
  for(const a of lodge?[0]:[-1.446,1.446]){
   const w=lodge?2.77:1.942;
   block(a,3.216,-.178,w-.39,.462,1.186,lime,LIMEWASH);
   roof(a,-.562,2.36,w,3.41,lodge?5.048:4.652,true);
   glass(a,3.603,.502,.573,.571);
   block(a,3.421,.455,w-.22,.108,.138);
   for(const s of [-1,1])bar([a+s*(w*.5-.223),2.99,.432],[a+s*(w*.5-.223),3.401,.432],.113);
  }
  block(0,3.025,.426,width+.185,.124,.168);
  for(const a of [-2.45,-1.029,.289,1.98]){
   block(a,.929,.437,.156,1.839,.179);
   block(a,.195,.437,.239,.394,.244,stone,STONE);
   bar([a,1.363,.437],[a-Math.sign(a)*.372,1.785,.437],.098,trim)
  }
  block(0,1.871,.615,width+.193,.121,.094);
  for(const a of [-2.478,-.503,2.478])pennant(a,2.959,.669,.507,1.308,lodge?slate:[.592,.168,.184]);
  block(door,.073,.259,1.37,.146,.528,stone,STONE)
 }else if(inn){
  block(door,2.46,.19,1.94,1.29,.47,lime,LIMEWASH);
  block(door,3.031,.447,1.978,.134,.146);
  roof(door,-.49,2.37,2.34,3.05,4.59,true);
  glass(door,3.63,.637,.56,.46);
  block(door,3.348,.61,1,.1,.28,trim);
  block(door,1.803,.365,2.09,.148,.49);
  for(const a of [-1.872,1.545]){
   block(a,1.815,.15,1.405,.086,.259,trim);
   for(const s of [-1,1]){
    block(a+.56*s,1.722,.162,.096,.181,.201,oak);
    block(a+.56*s,1.71,.269,.043,.045,.027,brass,3)
   }
   windowBay(a,1.136,.558,.578,true);
   windowBay(a,2.395,.596,.589,true)
  }
  for(const s of [-1,1])glass(door+.636*s,2.524,.47,.322,.612);
  pennant(door,3.036,.627,.63,1.055,[.124,.341,.354]);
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
  // Enamel tankard and brass rim on a projecting iron bracket.
  bar([-half,2.502,-.29],[-half-1.062,2.502,-.29],.07,iron);
  bar([-half,2.067,-.29],[-half-.537,2.497,-.29],.054,iron);
  const sx=-half-.623;
  for(const s of [-1,1])block(sx+.207*s,2.36,-.29,.03,.298,.03,brass,3);
  block(sx,1.873,-.29,.708,.789,.095,ebony);
  face(sx,1.873,-.238,.636,.716,[.384,.127,.13],TANKARD);
  for(const b of [1.479,2.261])block(sx,b,-.29,.776,.054,.151,ledge);
  // Paired entrance brackets and a copper rain skirt over the lintel.
  const verdigris=[.222,.404,.383];
  for(const s of [-1,1]){
   const x=door+s*.8;
   block(x,.267,.244,.225,.502,.244,stone,STONE);
   block(x,.538,.249,.206,.083,.224,ledge);
   block(x,1.551,.265,.192,.088,.227,ledge);
   bar([x,1.381,.29],[x,1.655,.576],.072,trim);
   block(x,1.343,.363,.081,.081,.051,brass,3)
  }
  const edge=(s,y,f)=>point(door+s*1.123,y,f);
  quad(edge(-1,1.796,.763),edge(1,1.796,.763),edge(1,2.083,.416),edge(-1,2.083,.416),
   unit([0,.347,.287]),paint(verdigris),ROOF,[0,0,2.246,.522]);
  block(door,1.759,.722,2.283,.096,.118,oak);
  block(door,1.802,.782,2.303,.038,.047,ledge);
  for(let i=-3;i<=3;i++)bar([door+i*.335,2.082,.426],[door+i*.335,1.811,.766],.033,verdigris);
  // On the river side a cage lantern silhouettes the left support.
  const left=door-.81;
  block(left,1.37,.566,.047,.567,.052,iron,3);
  block(left,1.154,.568,.137,.197,.141,[1.22,.654,.206],11);
  for(const b of [1.043,1.261])block(left,b,.567,.208,.044,.193,iron,3);
  for(const s of [-1,1])block(left+s*.073,1.15,.649,.021,.207,.022,iron,3);
  block(door,1.703,.356,2.112,.071,.55,trim);
  block(door,.071,.38,1.57,.142,.64,stone,STONE);
  block(door,.027,.79,1.74,.055,.32,stone,STONE);
  roof(1.476,-.64,1.32,1.13,3.53,4.38,true);
  glass(1.476,3.736,-.016,.329,.282);
  block(1.476,3.47,.014,.78,.101,.285,trim)
 }else{
  function dormer(a,high,w,rise){
   block(a,high-.192,-.318,w-.38,.408,.696,lime,LIMEWASH);
   roof(a,-.652,1.61,w,high,high+rise,true);
   glass(a,high+.123,.084,w*.303,.435);
   block(a,high-.205,.118,w-.36,.095,.249,trim);
   for(const s of [-1,1]){
    const u=a+s*(w*.5-.215);
    bar([u,high-.362,.066],[u,high+.014,.066],.084)
   }
  }
  if(granary){
   // Wide gable, paired loft doors, pulley and a hook over the loading sill.
   const a=-.411;
   block(a,3.183,-.396,2.592,1.017,1.543,lime,LIMEWASH);
   roof(a,-.579,2.37,2.994,3.608,5.222,true);
   for(const s of [-1,1]){
    block(a+s*1.206,3.116,.399,.137,1.053,.144);
    bar([a+s*1.154,3.634,.526],[a+s*.167,4.635,.526],.084,trim);
    block(a+s*.34,3.444,.512,.67,1.089,.093,trim);
    for(let j=0;j<4;j++)block(a+s*(.078+j*.165),3.444,.578,.151,1.06,.045,mul(ledge,.782+.076*(j%3)));
    bar([a+s*.062,2.979,.629],[a+s*.59,3.87,.629],.063);
    for(const b of [3.022,3.867])block(a+s*.34,b,.632,.68,.065,.073);
   }
   block(a,2.859,.417,2.77,.142,.625);
   block(a,4.352,.699,.169,.167,1.086,trim);
   block(a,4.352,1.175,.206,.213,.074,iron,3);
   block(a,3.854,1.092,.029,.939,.029,ebony);
   block(a,3.444,1.092,.149,.162,.091,brass,3);
   for(const s of [-1,1])bar([a+s*.956,2.433,.071],[a+s*.956,2.825,.582],.105)
  }else if(weaver){
   for(const s of [-1,1])dormer(s*1.203,3.05,1.52,.965)
  }else if(!forge&&!woods&&!herbs){
   dormer(mill?-.573:redTile?-.98:.427,mill?3.08:3.163,mill?1.395:1.668,mill?.82:.948)
  }
  // A shallow rain hood and its two short knee braces.
  const cover=redTile?[.293,.467,.418]:tile;
  const at=(s,b,c)=>point(door+s*.862,b,c);
  quad(at(-1,1.955,.574),at(1,1.955,.574),at(1,2.264,0),at(-1,2.264,0),
   unit([0,.574,.309]),paint(cover),ROOF,[0,0,1.724,.69]);
  block(door,1.909,.546,1.768,.091,.103,trim);
  for(const s of [-1,1])bar([door+s*.677,1.614,.12],[door+s*.677,1.95,.537],.082);
  block(door,.06,.23,1.33,.12,.52,stone,STONE);
  for(let k of [-1,1])block(door+k*.65,1.25,.123,.126,2.51,.161);
  if(herbs||weaver||forge){
   // Brass-framed trade boards. Only the actual tavern carries the tankard.
   const u=half-.23;
   bar([u,2.363,.078],[u,2.363,1.042],.065,iron);
   bar([u,2.051,.092],[u,2.376,.608],.043,iron);
   for(const s of [-1,1])block(u+s*.159,2.242,.891,.029,.244,.029,brass,3);
   block(u,1.838,.891,.574,.62,.068,ebony);
   face(u,1.838,.929,.508,.564,herbs?slate:forge?[.545,.175,.135]:[.227,.296,.469],3);
   for(const s of [-1,1]){
    block(u,1.838+s*.262,.949,.521,.026,.026,brass,3);
    block(u+s*.247,1.838,.949,.025,.525,.025,brass,3)
   }
   if(herbs){
    block(u,1.877,.96,.062,.248,.026,brass,3);
    block(u,1.997,.96,.119,.038,.026,brass,3);
    for(const s of [-1,1])bar([u,1.917,.961],[u+s*.13,1.709,.961],.047,brass);
    block(u,1.732,.959,.225,.08,.024,brass,3)
   }else if(weaver){
    for(const s of [-1,1])block(u,1.838+s*.135,.966,.298,.045,.024,brass,3);
    block(u,1.838,.96,.182,.246,.026,lime,3);
    bar([u-.101,1.748,.979],[u+.098,1.926,.979],.041,trim)
   }else{
    bar([u-.097,1.691,.964],[u+.072,1.948,.964],.064,brass);
    bar([u-.078,2.012,.964],[u+.187,1.851,.964],.111,brass)
   }
  }
  if(herbs){
   // An oriel with its own peaked copper roof, a three-light window and
   // small pots tucked between the brackets. Keep the doorway clear.
   const a=-1.311;
   block(a,1.354,.227,1.522,1.876,.552,lime,LIMEWASH);
   block(a,.536,.278,1.779,.198,.747,stone,STONE);
   for(let i=-1;i<=1;i++)glass(a+i*.465,1.461,.537,.332,.971);
   for(const s of [-1,1]){
    block(a+s*.727,1.413,.542,.126,1.637,.134);
    bar([a+s*.703,1.701,.603],[a+s*.405,2.09,.603],.079,trim)
   }
   block(a,.877,.623,1.807,.132,.49,trim);
   block(a,2.154,.528,1.89,.18,.39,trim);
   roof(a,-.416,2.651,2.169,2.291,4.225,true);
   block(a,2.276,.797,2.041,.115,.127);
   glass(a,2.87,.793,.543,.603);
   for(const s of [-1,1])bar([a+s*.783,2.353,.809],[a+s*.319,3.421,.809],.079);
   for(let j=-1;j<=1;j++){
    const u=a+j*.483;
    block(u,1.01,.719,.243,.186,.229,[.687,.312,.174],3);
    block(u,1.084,.719,.265,.057,.259,ledge);
    blossom(...point(u,1.122,.741),(.229+.08*(j===0))*scale,
     paint(j===0?[1.429,.971,.408]:[.91,.671,1.37]),plantRandom(j,41))
   }
  }else if(weaver){
   // A striped canvas on outriggers, cut into individual pointed scallops.
   const a=-1.304;
   for(let j=0;j<7;j++){
    const u=a+(j-3)*.294,cloth=j%2?lime:[.219,.537,.544];
    const at=(s,b,z)=>point(u+s*.147,b,z);
    quad(at(-1,1.954,1.047),at(1,1.954,1.047),at(1,2.436,.136),at(-1,2.436,.136),
     unit([0,.911,.482]),paint(cloth),CANVAS_CLOTH);
    face(u,1.891,1.047,.294,.139,cloth,CANVAS_CLOTH);
    tri(at(-1,1.825,1.047),at(0,1.711,1.047),at(1,1.825,1.047),[0,0,1],paint(cloth),3)
   }
   block(a,1.918,.998,2.211,.076,.077,trim);
   block(a,.761,.391,1.944,.124,.647,trim);
   for(const s of [-1,1]){
    const u=a+s*.926;
    bar([u,1.334,.106],[u,1.913,.974],.079);
    bar([u,.344,.122],[u,.719,.608],.076)
   }
   const rolls=[slate,brass,[.74,.234,.239],lime];
   for(let j=0;j<4;j++){
    const u=a+(j-1.5)*.387;
    block(u,.922,.466,.332,.195,.431,rolls[j],CANVAS_CLOTH);
    block(u,.711,.723,.328,.561-.067*j,.049,rolls[j],CANVAS_CLOTH)
   }
  }else if(forge){
   // Recessed hearth and iron hood on the solid stone end of the smithy.
   const a=-1.235;
   block(a,1.211,.124,1.72,1.491,.158,iron,3);
   block(a,.607,.297,1.951,.331,.659,stone,STONE);
   for(const s of [-1,1])block(a+s*.855,1.235,.241,.214,1.499,.464,stone,STONE);
   for(let i=0;i<10;i++){
    const h=.134+.193*Math.sin(i*4.631)**2;
    block(a+.128*(i-4.5),.774+h/2,.274,.124,h,.166,[1.45,.364,.068],11)
   }
   for(let j=0;j<5;j++)block(a,1.812+j*.134,.373,1.966-j*.207,.168,.903-j*.133,slate,3);
   block(a,1.746,.384,2.09,.129,.929,iron,3);
   block(a,.883,.574,.413,.181,.236,iron,3);
   block(a,1.01,.574,.583,.126,.238,iron,3);
   for(const s of [-1,1])block(a+s*.895,1.749,.855,.062,.069,.048,brass,3)
  }else if(woods){
   roof(door,-.554,2.751,2.461,2.335,4.788,true);
   block(door,2.329,.629,2.187,.178,.225);
   for(const s of [-1,1]){
    block(door+s*.935,1.174,.575,.138,2.318,.163);
    bar([door+s*.935,1.614,.573],[door+s*.439,2.281,.578],.127,trim);
    bar([door+s*.87,2.37,.67],[door+s*.072,3.827,.67],.114,trim)
   }
   glass(door,2.935,.628,.441,.617);
   for(let k=0;k<3;k++)for(let j=0;j<5-k;j++){
    const u=-2.281+.135*k+j*.263;
    block(u,.18+.221*k,.335,.241,.214,.597,oak);
    block(u,.18+.221*k,.637,.186,.172,.033,ledge)
   }
  }else if(mill&&!granary){
   // Two timber rims and the intervening paddles stay in perspective.
   const centre=-1.569;
   const at=(k,r,d)=>[centre+r*Math.cos(k*Math.PI/8),1.102+r*Math.sin(k*Math.PI/8),d];
   block(centre,1.102,.374,.26,.26,.731,oak);
   block(centre,1.102,.736,.161,.161,.061,iron,3);
   for(let j=0;j<16;j++){
    for(const f of [.188,.599])bar(at(j,.903,f),at(j+1,.903,f),.119,trim);
    if(j%2===0)bar(at(j,.049,.58),at(j,.856,.58),.101,oak);
    const p=(r,d)=>point(...at(j,r,d));
    quad(p(.817,.147),p(.817,.644),p(1.032,.644),p(1.032,.147),
     [-Math.sin(j*Math.PI/8),Math.cos(j*Math.PI/8),0],paint(mul(trim,.785+.23*(j%2))),TIMBER)
   }
  }
 }
 // Ivy collects under the edge of the roof and trails across one post.
 const rand=plantRandom(width,depth);
 for(let j=0;j<(inn?10:7);j++){
  const s=inn?1:-1,x0=s*(half-.048-j*.103);
  const len=Math.round(2+rand()*3+(j<4?(j===1?15:7):0));
  for(let k=0;k<len;k++){
   const a=x0+.038*Math.sin(k*.8+j),b=wall-.038-.078*k+.033*rand();
   const f=.238+.066*rand()+.04*Math.cos(k*1.94);
   const r=(.064+.068*rand())*(k===len-1?.71:1);
   const col=paint(mul([.456,.641,.139],.69+.57*rand()));
   const l=point(a-r,b,f),t=point(a,b+r*.74,f-.036);
   const m=point(a+r*(rand()-.53),b-r*1.29,f+.036),h=point(a+r,b+r*.21,f);
   tri(l,m,t,[-.24,.62,.747],col,HERB);
   tri(t,m,h,[.16,.55,.816],mul(col,.694),HERB)
  }
 }
 // Cast-iron flashing follows the roof slope. Narrow the stack into
 // its corbelled cap, leaving two open terracotta pots above the ridge.
 if(forge){
  for(const [b,w,h] of [[3.11,.871,2.66],[4.422,.967,.183],[4.871,.691,.794],[5.323,.844,.197]]){
   block(-1.236,b,-.817,w,h,w,stone,STONE)
  }
  block(-1.236,5.437,-.817,.629,.049,.616,iron,3);
  return
 }
 if(granary)return;
 const stack=hall?.379:inn?-1.878:weaver?0:style==='croft'?-1.644:1.613;
 const stackZ=-depth*.423;
 const chimney=mul(stone,1.02);
 block(stack,peak-.586,stackZ,.506,1.764,.536,chimney,STONE);
 const step=(peak-wall)/(depth*.5+.32);
 for(const s of [-1,1]){
  const lip=peak-.29*step-.077;
  bar([stack+s*.263,lip+.387*step,stackZ-.387],[stack+s*.263,lip-.35*step,stackZ+.35],.09,iron)
 }
 block(stack,peak-.719*step-.051,stackZ+.295,.594,.173,.126,iron);
 for(const [v,l,k] of [[.129,.586,.078],[.251,.664,.157],[.359,.71,.055]])
  block(stack,peak+v,stackZ,l,k,l,k>.1?chimney:mul(stone,.716),STONE);
 for(const s of [-1,1]){
  const a=stack+s*.151,b=peak+(s>0?.548:.483);
  block(a,peak+.399,stackZ,.167,(b-peak-.39)*2,.186,[.563,.263,.186],3);
  block(a,b,stackZ,.217,.068,.218,[.741,.386,.249],3);
  block(a,b+.033,stackZ,.131,.013,.123,iron,3)
 }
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
// Spread the roots around the bank while keeping the blades downwind.
function sward(x,z,h,tint,rand,rows=7,y=0){
 const spin=rand()*6.28;
 for(let j=0;j<rows;j++){
  const a=spin+j*2.39996,c=Math.cos(a),s=Math.sin(a),f=Math.sqrt(j/rows);
  const foot=[x+c*f*h*2.21,y-.026,z+s*f*h*1.47];
  const lift=h*(1.32+rand()*.61)*(1-.46*f);
  const tip=plus(foot,[.15+c*.058,1,s*.081],lift);
  const side=mul([1,.032,c*.32],h*(.76+.24*rand()));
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

// Four families of rooted grasses. Draw in texel space so tips, bent stems
// and flowers have a readable silhouette both close up and at walking scale.
// R = leaf value, G = seed heads, B = petals. Transparent texels stay black
// so the mip chain can be sampled with premultiplied coverage.
function grassBrushes(){
 const tile=48,size=tile*4,data=new Uint8Array(size*size*4);
 for(let patch=0;patch<16;patch++){
  const random=plantRandom(121+patch,849);
  const left=patch%4*tile,top=(patch>>2)*tile;
  const row=patch>>2,lean=(random()-.5)*.042;
  function dot(x,y,light,seed=0,petal=0){
   const u=Math.round(x),v=Math.round(y);
   if(u<2||u>45||v<2||v>46)return;
   const i=4*(left+u+(top+v)*size);
   data[i]=light;data[i+1]=seed;data[i+2]=petal;data[i+3]=255
  }
  // Bend the blade at the last third. Keep one shadow edge where two
  // leaves overlap and vary the length within a single tuft.
  function blade(x,h,bend,w,tone){
   for(let k=0;k<h;k++){
    const t=k/h,dx=bend*t*(.24+.76*t)+lean*k;
    const edge=Math.max(1,Math.round(w*(1-t*t)));
    for(let i=0;i<edge;i++){
     const value=tone+(t>.69?67:t>.27?36:0)-(i===0&&edge>1?34:0);
     dot(x+dx+i,46-k,value)
    }
   }
  }
  for(let j=0;j<3;j++){
   const x=10+13*j+3*(random()-.5);
   const length=(row===0?42:row===1?36:27)*(1-.16*Math.abs(j-1));
   for(let i=0;i<3;i++){
    const tilt=i-1;
    const h=Math.round(length*(.63+.408*random())*(1-.132*Math.abs(tilt)));
    blade(x+tilt*2.42,h,tilt*(1.11+random()*1.27),2+random()*1.32,72+random()*57)
   }
  }
  if(row>0){
   const count=row===3?3:2;
   for(let k=0;k<count;k++){
    const x=7+31*(k+.61*random())/count,h=42-Math.round(random()*10);
    const bend=.8+random()*2.6;
    let u=x;
    for(let j=0;j<h;j++){
     const t=j/h;
     u=x+bend*t*t*t;
     dot(u,46-j,112+82*t);dot(u+1,46-j,98+99*t);
     if(row!==3&&j>h-8&&j%2){
      const dir=j%4===1?1:-1;
      dot(u+dir,46-j,210,179);dot(u+dir*2,45-j,192,220)
     }
    }
    const v=46-h;
    if(row===3){
     for(const [a,b] of [[-1,-1],[1,-1],[-2,0],[2,0],[0,1],[0,-2],[-1,1],[1,1]]){
      dot(u+a,v+b,205,0,b<0?255:195)
     }
     dot(u,v,231,255);dot(u+1,v,209,202)
    }else{
     dot(u,v,215,250);dot(u+1,v,218,243);dot(u+1,v-1,206,222)
    }
   }
  }
  for(let j=0;j<4;j++)blade(5+random()*36,8+Math.round(random()*12),random()*3-1,2,53+random()*48)
 }
 return {size,data}
}

// Eight little stands of wheat, lit from the upper left. Keep transparent
// gutters for the mip chain. Draw the awns behind the paired spikelets.
const WHEAT=46;
function wheatBrushes(){
 const width=512,height=96,data=new Uint8Array(4*width*height);
 for(let tile=0;tile<8;tile++){
  const rand=plantRandom(412,tile);
  function dab(x,y,r,g,b){
   const u=Math.round(x),v=Math.round(y);
   if(u<2||u>61||v<2||v>94)return;
   const i=4*(u+tile*64+v*width);
   data[i]=r;data[i+1]=g;data[i+2]=b;data[i+3]=255
  }
  for(let j=0;j<5;j++){
   const x=6+11.2*j+rand()*3.9,h=46+Math.floor(rand()*22),bend=rand()*3;
   for(let i=0;i<h;i++){
    const k=i/h,u=x+bend*k*k;
    dab(u+1,94-i,124+60*k,68+59*k,24);
    dab(u,94-i,183+57*k,123+72*k,46+45*k);
   }
   for(let leaf=0;leaf<4;leaf++){
    const s=leaf%2?1:-1,start=4+leaf*9+rand()*4;
    for(let i=0;i<20;i++){
     const t=i/20,u=x+s*(4*t+9*t*t);
     for(let w=0;w<4-3.8*t*t;w++){
      dab(u+w,94-start-21*t+7*t*t*t,119+leaf*21+t*48,73+leaf*16+t*48,27+leaf*6)
     }
    }
   }
   const y=94-h,arc=1+rand()*3;
   const rachis=k=>x+bend+arc*k*k/400;
   for(let i=0;i<23;i++){
    dab(rachis(i),y-i,246,201,103);
    if(i>9)for(const s of [-1,1])dab(rachis(i)+s*(i-9)*.24,y-i,240,184,75)
   }
   for(let k=0;k<9;k++){
    const s=k%2?1:-1,u=rachis(k*2);
    for(let i=0;i<6;i++){
     const light=i>3?1:0;
     const r=u+s*(.11+i*.345),v=y-k*2-i;
     dab(r+s,v,182+45*light,102+51*light,35);
     dab(r,v,242+13*light,169+44*light,64+52*light);
     if(i>0&&i<5)dab(r-s,v,255,218+24*light,139+38*light)
    }
   }
  }
 }
 return {width,height,data}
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

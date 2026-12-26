// A seed witch's loft. The moon on the sill, the field through the
// window and the test crop on the bench belong to the same little farm.
function makeCottage(){
 const tau=2*Math.PI,sides=[-1,1],rng=plantRandom(-17.5,-20.86);
 const walnut=[.323,.161,.114],cedar=[.607,.329,.175],elm=[.823,.499,.261],
  lime=[.946,.799,.596],ash=[.62,.548,.501],coal=[.106,.077,.123],
  brass=[.882,.478,.155],gold=[1.147,.791,.308],paper=[1.119,1.028,.831],
  ink=[.193,.126,.225],violet=[.413,.249,.547],rose=[.758,.264,.308],
  teal=[.126,.427,.393],mint=[.253,1.273,.961],leaf=[.346,.618,.271],
  blue=[.228,.253,.49],flame=[1.681,1.195,.527];
 const METAL=55,GLASS=56,CLOTH=57,WICK=58,WINDOW=62,RUG=63,CROP=64,BREW=65;
 const front=[0,0,1],up=[0,1,0],lamps=[],shadows=[],blocks=[];
 const wood=(x,y,z,w,h,d,c=cedar)=>box(x,y,z,w,h,d,c,37);
 const rod=(a,b,w,c=walnut,id=37)=>beam(a,b,w,c,id);
 const rim=(x,y,z,w,h,d,c=gold)=>box(x,y,z,w,h,d,c,METAL);
 const block=(x,z,w,d)=>{
  blocks.push([x,z,w*.5+.212,d*.5+.212]);
  shadows.push([x,.019,z,w*.682+.172,d*.694+.165,.781])
 };
 function candle(x,y,z,h=.304){
  turned(x,y,z,.102,.112,.046,brass);
  turned(x,y+.046,z,.064,.058,h,paper,3,7);
  turned(x,y+h+.046,z,.017,.015,.064,coal,3,6);
  turned(x,y+h+.09,z,.051,.001,.158,flame,WICK,6);
  lamps.push([x,y+h+.123,z])
 }
 function vial(x,y,z,s,c){
  const jar=(a,h,r,R,t,id)=>turned(x,y+a*s,z,r*s,R*s,h*s,t,id,8);
  jar(0,.19,.089,.139,c,GLASS);jar(.19,.097,.139,.057,c,GLASS);
  jar(.287,.088,.057,.059,c,GLASS);jar(.375,.035,.081,.082,gold,METAL);
  jar(.41,.054,.046,.05,elm,37);jar(.093,.046,.119,.129,paper,3);
  rim(x-.048*s,y+.213*s,z+.114*s,.038*s,.074*s,.017,paper)
 }
 function herb(x,y,z,s,bloom){
  turned(x,y,z,.131*s,.208*s,.318*s,brass,3);
  turned(x,y+.27*s,z,.229*s,.229*s,.065*s,teal,3);
  turned(x,y+.335*s,z,.193*s,.193*s,.01,walnut,3);
  for(let j=0;j<12;j++){
   const a=j*2.4,r=.159+.214*rng(),k=x+s*Math.cos(a)*r,v=z+s*Math.sin(a)*r;
   const h=y+s*(.513+.485*rng()),base=[x,y+.308*s,z],tip=[k,h,v];
   rod(base,tip,.024*s,teal,3);
   const m=[(x+k)*.5,(base[1]+h)*.5,(z+v)*.5],d=[.094*s*Math.sin(a),.064*s,-.094*s*Math.cos(a)];
   quad(base,plus(m,d),tip,plus(m,mul(d,-1)),[0,.71,.71],j%2?leaf:teal,3);
   if(bloom&&j%3===1)turned(k,h,v,.069*s,.024*s,.122*s,bloom,3,6)
  }
 }
 function table(x,z,w,d){
  for(const f of sides)for(const g of sides){
   const a=x+f*(w*.5-.168),b=z+g*(d*.5-.142);
   wood(a,.409,b,.125,.811,.139,walnut);
   rim(a,.236,b,.155,.075,.164,brass)
  }
  wood(x,.684,z,w-.113,.239,d-.069,walnut);
  wood(x,.855,z,w,.11,d,elm);
  wood(x,.788,z,w+.02,.041,d+.016);
  for(const f of sides){
   wood(x+f*w*.225,.665,z+d*.5,w*.411,.161,.09);
   rim(x+f*w*.225,.664,z+d*.5+.051,.099,.067,.067)
  }
  block(x,z,w,d)
 }
 // Timber frame. Lower side walls allow a cutaway in either camera.
 wood(0,-.208,0,11.39,.371,10.14,walnut);
 for(let i=0;i<26;i++){
  let start=-5;
  for(const end of [-3.93+rng()*2,-.4+rng()*1.78,2.06+rng()*1.674,5]){
   wood((i-12.5)*.43,-.048,(start+end)/2,.421,.095,end-start-.023,mul(cedar,.84+rng()*.31));
   start=end
  }
 }
 wood(0,-.122,5.036,11.32,.231,.163,cedar);
 box(0,1.811,-4.939,11.144,3.622,.276,lime,3);
 tri([-5.51,3.595,-4.8],[5.51,3.595,-4.8],[0,6.093,-4.8],front,lime,3);
 for(const h of [.173,1.08,3.493])wood(0,h,-4.755,11.146,.168,.173,walnut);
 for(const s of sides){
  for(const a of [1.893,3.583,5.366])wood(s*a,1.802,-4.673,.171,3.6,.221,walnut);
  for(let i=0;i<5;i++){
   const z=-3.93+i*1.973,h=[3.47,2.752,1.592,1.077,.736][i];
   box(s*5.51,h*.5,z,.233,h,1.978,lime,3);
   wood(s*5.503,h,z,.374,.133,2.082,walnut);
   wood(s*5.462,h*.5,z+.946,.288,h+.174,.195,cedar);
   wood(s*5.4,.206,z,.186,.273,1.979,walnut)
  }
  for(const d of [-4.95,-4.39]){
   rod([0,6.16,d],[s*5.825,3.499,d],.253,walnut);
   rod([0,6.321,d],[s*5.851,3.667,d],.126,violet,3)
  }
  rod([s*1.89,3.51,-4.66],[s*1.89,5.171,-4.66],.16);
  rod([s*1.89,3.51,-4.66],[s*3.19,4.541,-4.66],.135);
  for(const i of [0,1,2,3,4,5]){
   const x=s*(.36+i*.983);
   wood(x,6.021-.457*Math.abs(x),-4.615,.093,.23,.901,cedar)
  }
  wood(3.33*s,.342,4.931,4.054,.679,.174,walnut);
  wood(3.33*s,.719,4.931,4.194,.126,.293,cedar);
  wood(1.279*s,.479,4.931,.251,.96,.282,cedar);
  rim(1.279*s,.931,4.931,.287,.066,.302);
  candle(1.279*s,.974,4.931)
 }
 box(0,.019,4.39,2.281,.043,1.14,violet,CLOTH);
 for(const s of sides)rim(0,.043,4.37+s*.458,2.254,.012,.042);
 // Embroidered moon and seed heads, woven in the fragment shader.
 turned(0,.002,.741,2.545,2.545,.017,violet,RUG,64);
 for(let j=0;j<84;j++){
  const a=j*tau/84;
  rod([2.52*Math.cos(a),.013,.741+2.52*Math.sin(a)],[2.627*Math.cos(a),.013,.741+2.627*Math.sin(a)],.036,j%3?brass:gold,CLOTH)
 }
 // Round window with curved wooden spars and hanging brass stars.
 const pane=(i,r)=>[r*Math.cos(tau*i/48),3.065+r*Math.sin(tau*i/48),-4.421];
 for(let i=0;i<48;i++){
  tri(pane(i,1.692),pane(i+1,1.692),pane(0,0),front,white,WINDOW);
  for(const [r,w,c] of [[1.741,.224,walnut],[1.626,.052,gold],[1.336,.063,cedar]])
   rod(pane(i,r),pane(i+1,r),w,c,c===gold?METAL:37);
  if(i%4===0)rod(pane(i,1.334),pane(i,1.641),.051)
 }
 for(const s of sides){
  wood(s*.608,3.065,-4.346,.067,3.081,.087,walnut);
  wood(0,3.065+s*.641,-4.346,3.063,.064,.087,walnut);
  const x=s*1.477;
  rod([x,5.399,-4.153],[x,3.881,-4.153],.022,brass,METAL);
  turned(x,3.404,-4.153,.019,.191,.28,gold);
  turned(x,3.684,-4.153,.191,.012,.238,gold)
 }
 wood(0,1.412,-4.291,3.649,.122,.572,elm);
 table(0,-3.88,3.781,1.229);
 for(const s of sides){
  candle(1.571*s,.91,-3.517,.391);
  candle(1.313*s,.91,-3.697,.225);
  herb(s*1.363,1.473,-4.25,.825,s>0?rose:paper);
  for(let j=0;j<3;j++)vial(s*(.761+j*.214),.911,-3.983,.66+j*.145,[mint,rose,violet][j]);
  const page=(a,z,h)=>[s*a,h,z];
  for(const [a,h,c] of [[.691,.976,ink],[.65,1.029,paper]]){
   quad(page(.012,-3.229,h-.04),page(a,-3.229,h+.065),page(a,-4.068,h+.065),page(.012,-4.068,h-.04),up,c,3);
   rod(page(.012,-3.225,h-.057),page(a,-3.225,h+.051),.053,c,3)
  }
  for(let j=0;j<6;j++)rod(page(.116,-3.941+j*.11,1.011),page(.43+.142*rng(),-3.941+j*.11,1.081),.022,j===0?rose:ink,3)
 }
 rim(-.069,1.006,-3.254,.067,.027,.523,rose);
 // Stone hearth, drying herbs, copper hood and a luminous kettle.
 const potX=-3.938,potZ=-2.344;
 block(potX,-3.244,2.586,3.228);
 box(potX,.087,-3.146,2.726,.174,3.025,ash,STONE);
 box(potX,1.11,-4.284,2.489,2.149,.723,coal,STONE);
 for(const s of sides)for(let j=0;j<6;j++)
  box(potX+s*1.077,.385+.311*j,-3.724,.539,.298,1.638,mul(ash,.769+.34*rng()),STONE);
 wood(potX,2.217,-3.655,2.91,.206,2.069,walnut);
 for(let i=0;i<7;i++)box(potX-.996+i*.332,2.487,-3.674,.315,.325,1.743,ash,STONE);
 for(const s of sides)quad([potX,2.62,-2.796],[potX+s*1.266,2.62,-2.796],
  [potX+s*.434,3.86,-3.819],[potX,3.86,-3.819],unit([0,1,1.217]),teal,37);
 for(let i=0;i<10;i++){
  const x=potX-.626+i*.141,z=-3.321+.173*Math.sin(7*i);
  turned(x,.236,z,.16,.002,.315+.572*rng(),i%2?flame:rose,WICK,6)
 }
 for(let i=0;i<7;i++){
  const a=potX-.986+i*.329,h=1.49+.35*rng();
  rod([a,2.268,-2.603],[a,h,-2.602],.026,brass);
  for(let j=-1;j<=1;j++)turned(a+j*.057,h-.323,-2.59,.093,.018,.338,i%2?leaf:violet,3,6);
  rim(a,h-.061,-2.59,.159,.052,.129)
 }
 for(const s of sides){
  rod([potX+s*.478,.386,potZ],[potX+s*.55,.172,potZ+.329],.096,coal,3);
  rod([potX+s*.692,.687,potZ],[potX+s*.692,1.01,potZ],.092,brass,METAL);
  rod([potX+s*.586,.592,potZ],[potX+s*.717,.747,potZ],.084,brass,METAL);
  rod([potX+s*.556,.763,potZ],[potX+s*.765,.942,potZ],.091,brass,METAL)
 }
 for(const [y,r,R,h,c] of [[.218,.364,.631,.248,ink],[.466,.631,.684,.222,coal],[.688,.684,.533,.312,ink],[.991,.581,.597,.084,brass],[1.069,.492,.505,.026,mint]])
  turned(potX,y,potZ,r,R,h,c,c===mint?BREW:METAL,16);
 turned(potX,.651,potZ,.691,.677,.052,brass,METAL,16);
 for(const s of sides){
  rod([potX,.464,potZ+.661],[potX+s*.13,.676,potZ+.687],.041,gold,METAL);
  rod([potX,.851,potZ+.604],[potX+s*.13,.676,potZ+.687],.041,gold,METAL)
 }
 herb(-4.864,.174,-1.887,1.043,paper);
 // The seed library. Shelves have individual book spines, labels and flasks.
 const palette=[teal,walnut,rose,violet,ink,blue,cedar];
 wood(3.719,1.739,-4.554,3.041,3.47,.177,walnut);
 for(const s of sides)wood(3.719+1.401*s,1.764,-4.231,.145,3.44,.816,cedar);
 for(let j=0;j<5;j++){
  const y=.185+j*.634;
  wood(3.719,y-.067,-4.153,2.94,.132,.943,elm);
  for(let i=0;i<14;i++){
   const x=2.517+.186*i,h=.391+.178*rng();
   if((j===2&&i<8)||(j===4&&i>=6)){
    if(i%2===0)vial(x+.073,y,-4.018,1.164,[rose,mint,violet,gold][(i/2)%4]);
    continue
   }
   box(x,y+h*.5,-4.107,.176,h,.53,palette[Math.floor(rng()*palette.length)],CLOTH);
   for(const f of [.207,.824])rim(x,y+f*h,-3.837,.15,.029,.024,f<.5?gold:paper)
  }
 }
 wood(3.719,3.361,-4.14,3.199,.173,1.003,walnut);
 herb(3,3.451,-4.201,.971,paper);herb(4.44,3.451,-4.218,.713,rose);
 block(3.719,-4.199,3.069,1.118);
 table(3.979,-1.387,2.291,1.331);
 const seedX=3.866,seedZ=-1.429;
 for(const [y,r,R,h,c] of [[.911,.349,.492,.416,teal],[1.327,.523,.523,.088,brass],[1.412,.467,.467,.027,walnut]])
  turned(seedX,y,seedZ,r,R,h,c,c===walnut?37:METAL,16);
 // Crop vertices share the same soil line. No uploads while the stalks grow.
 for(let i=0;i<13;i++){
  const a=i*2.4,x=seedX+Math.sin(a)*.294,z=seedZ+Math.cos(a)*.219;
  const top=2.207+.353*rng(),u=x+.188*Math.sin(a),v=z+.085*Math.cos(a);
  rod([x,1.439,z],[u,top,v],.027,leaf,CROP);
  for(const s of sides){
   rod([x,1.579,z],[x+s*.166,top-.211,z],.047,leaf,CROP);
   for(let j=0;j<4;j++)rod([u,top+.098*j,v],[u+s*.081,top+.098*j+.142,v],.058,gold,CROP)
  }
 }
 candle(4.809,.91,-1.141,.411);vial(3.187,.91,-1.137,1.093,rose);
 herb(4.813,.91,-1.73,.913,paper);
 // Quilt, headboard and a pair of jars on the bedside chest.
 sceneryPiece(()=>{
  wood(-4.159,.278,2.049,2.035,.467,3.171,walnut);
  box(-4.159,.576,2.049,1.952,.261,3.099,paper,CLOTH);
  wood(-4.159,.645,.48,2.072,1.274,.151);
  for(const s of sides){
   box(-4.159+s*.455,.774,1.042,.796,.18,.54,paper,CLOTH);
   for(const v of [.45,3.672]){
    const h=v<1?1.488:.841;
    wood(-4.159+s*.989,h*.5,v,.129,h,.133,walnut);
    turned(-4.159+s*.989,h,v,.115,.047,.147,brass)
   }
  }
  for(let i=0;i<5;i++)for(let j=0;j<6;j++){
   const x=-4.958+.399*i,z=1.572+.371*j;
   box(x,.721,z,.393,.141,.368,(i+j)%2?violet:blue,CLOTH);
   if((i+j)%2)for(const f of sides)rim(x,.796,z,f<0?.185:.051,.012,f<0?.051:.203,gold)
  }
  for(const v of [1.428,3.551])rim(-4.159,.802,v,2.024,.039,.062);
  wood(-4.383,.436,-.29,1.345,.866,.991);
  rim(-4.383,.671,.21,1.341,.055,.055,brass);
  candle(-3.998,.87,-.314,.485);vial(-4.621,.87,-.221,.956,mint)
 });
 block(-4.167,2.016,2.117,3.334);block(-4.383,-.29,1.345,.994);
 sceneryPiece(()=>{
  for(const [x,z,s] of [[4.737,.51,1.369],[4.964,1.597,.94],[4.859,2.531,1.615],[3.59,4.266,.97]]){
   turned(x,0,z,.272,.303,.396,cedar,37);
   herb(x,.401,z,s,s>1?violet:paper)
  }
  wood(4.027,.374,3.548,2.148,.747,1.182,walnut);
  wood(4.027,.79,3.548,2.211,.163,1.24,elm);
  for(const s of sides)rim(4.027+s*.724,.458,3.548,.112,.846,1.257,brass);
  for(let j=0;j<4;j++)box(3.924,.93+.122*j,3.63,.807-.052*j,.121,.542,palette[j],CLOTH);
  candle(3.184,.881,3.591);vial(4.754,.881,3.34,1.23,teal)
 });
 block(4.761,1.493,.87,3.072);block(4.027,3.64,2.148,1.662);
 const room=mesh();
 for(const args of shadows)shadow(...args);
 const ao=mesh();
 let sown=-Infinity;
 const growth=()=>sown===-Infinity?0:curve(time-sown,0,1.52);
 function ripen(){
  if(sown!==-Infinity)return '这一盆要留种。等明年，看看它能不能再早熟三天。';
  sown=time;
  return '一滴药露落进土里。麦苗抽出新穗，慢慢变成了金色。'
 }
 function fire(old){
  const halo=(x,y,z,d,c)=>card(x,y-d*.5,z,d,d,10,c,[-1,-1,1,1]);
  for(const [x,y,z] of lamps)halo(x,y,z+.046,1.352,[.187+.023*Math.sin(time*7+x),.116,.026]);
  halo(0,3.26,-4.081,5.33,[.123,.103,.067]);
  halo(potX,1.132,potZ+.104,2.268,[.021,.191,.147]);
  halo(potX,.564,-2.858,2.46,[.312,.098,.038]);
  for(let i=0;i<49;i++){
   const t=(time*(i<11?.511:.114)+.719*i)%1,k=Math.sin(Math.PI*t);
   if(i<11)halo(potX+.352*Math.sin(i*11+t*3),1.09+t*1.476,potZ+.172*Math.cos(i),.146*k,mint);
   else halo(2.931*Math.sin(i*21.23)+.126*Math.cos(time+i),.127+t*3.476,(.787*i%1)*5.69-4.044,.071,mul(paper,k))
  }
  const g=growth();
  if(g>0)for(let i=0;i<17;i++){
   const t=(time*.452+i*.556)%1,a=2.4*i+t*4;
   halo(seedX+.614*Math.sin(a),1.412+1.51*t,seedZ+.577*Math.cos(a),.137,mul(gold,1.497*g*Math.sin(Math.PI*t)))
  }
  return mesh(old)
 }
 const free=(x,z)=>Math.abs(x)<5.116&&z> -4.418&&z<4.741&&
  !(Math.abs(x)>1.029&&z>4.553)&&!blocks.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d);
 const home=tavernFloor(room,ao,fire,[],blocks,free);
 return Object.assign(home,{cottage:true,name:()=>'育种工坊',growth,
  go:(x,z)=>home.nav.route(player.x,player.z,clamp(x,-5,5),clamp(z,-4.34,4.689)),
  visits:{
   book:{walk:[0,-2.566],hit:[0,1.146,-3.63,1.169,.771],title:'田间手记',line:'今晨，北边田里的麦子比南田早熟了三天。再试一盆，这次只用一滴。'},
   pot:{walk:[-3.687,-1.134],hit:[potX,.949,potZ,1.007,.923],title:'药锅',line:'麦芽的甜香里混着一点薄荷味。锅沿的木勺里还剩一滴药露。'},
   sprout:{walk:[3.63,-.091],hit:[seedX,1.553,seedZ,1.142,1.137],title:'试种盆',act:ripen}
  }})
}

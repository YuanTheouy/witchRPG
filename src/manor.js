// Audience hall of the northeast keep. The porch, floor and tracking
// camera use the same units as the tavern. Z increases toward the gate.
function makeManor(){
 const rand=plantRandom(31,-26),tau=2*Math.PI,sides=[-1,1];
 const basalt=[.284,.309,.411],stone=[.643,.613,.604],cream=[.929,.832,.672],ink=[.086,.094,.169],
  oak=[.53,.288,.167],dark=[.264,.141,.128],gold=[1.04,.696,.257],brass=[.708,.398,.141],
  wine=[.702,.084,.158],velvet=[.433,.057,.14],blue=[.113,.217,.39],pine=[.113,.324,.244],
  sky=[.331,.689,1.127],aqua=[.339,.884,.984],amber=[1.29,.781,.278],pearl=[1.376,1.262,.896];
 const TILE=53,RUNNER=54,METAL=55,PANE=56,BROCADE=57,FLAME=58;
 const lamps=[],shades=[],blocks=[];
 const floorShadow=(x,z,w,d,a=.691,y=.029)=>shades.push([x,y,z,w,d,a]);
 function block(x,z,w,d){
  blocks.push([x,z,w*.5+.224,d*.5+.224]);
  floorShadow(x,z,w*.68+.245,d*.76+.196)
 }
 const wood=(x,y,z,w,h,d,c=oak)=>box(x,y,z,w,h,d,c,37);
 const ashlar=(x,y,z,w,h,d,c=stone)=>box(x,y,z,w,h,d,c,STONE);
 const trim=(x,y,z,w,h,d,c=gold)=>box(x,y,z,w,h,d,c,METAL);
 const line=(p,q,d,c=gold,id=METAL)=>beam(p,q,d,c,id);
 const face=[0,0,1];
 function turn(x,y,z,r,R,h,c,id=METAL,n=10){
  const p=(j,w,v)=>[x+Math.cos(j*tau/n)*w,y+v,z+Math.sin(j*tau/n)*w];
  for(let i=0;i<n;i++){
   const a=(i+.5)*tau/n;
   quad(p(i,r,0),p(i+1,r,0),p(i+1,R,h),p(i,R,h),unit([Math.cos(a),(r-R)/h,Math.sin(a)]),c,id);
   if(R>.001)tri(p(i,R,h),p(i+1,R,h),[x,y+h,z],[0,1,0],c,id)
  }
 }
 function diamond(x,y,z,w,h,c,id=METAL){
  quad([x-w,y,z],[x,y-h,z],[x+w,y,z],[x,y+h,z],face,c,id)
 }
 function ring(x,y,z,r,w,c,id=METAL,n=32){
  const pt=(j,d)=>[x+Math.cos(tau*j/n)*d,y+Math.sin(tau*j/n)*d,z];
  for(let j=0;j<n;j++)quad(pt(j,r-w),pt(j+1,r-w),pt(j+1,r),pt(j,r),face,mul(c,j%2?.946:1),id)
 }
 function candle(x,y,z,h=.247){
  turn(x,y,z,.082,.099,.044,brass);
  turn(x,y+.042,z,.048,.042,h,cream,3,7);
  turn(x,y+h+.042,z,.049,.002,.147,pearl,FLAME,6);
  lamps.push([x,y+h+.093,z])
 }
 function candles(x,y,z,h){
  turn(x,y,z,.253,.096,.163,brass);
  turn(x,y+.164,z,.052,.051,h-.21,gold);
  for(const k of [.23,.73])turn(x,y+k*h,z,.112,.08,.103,gold);
  for(const s of sides){
   line([x,y+h-.338,z],[x+s*.294,y+h-.144,z],.051);
   line([x+s*.294,y+h-.144,z],[x+s*.294,y+h,z],.041);
   candle(x+s*.294,y+h,z,.191+rand()*.092)
  }
  candle(x,y+h-.03,z,.41)
 }
 // A real radial tracery window. Lead follows the edges of the 16
 // alternating panes. The white lozenge repeats the one above the gate.
 function rose(x,y,z,r){
  const pt=(a,d,k=0)=>[x+r*d*Math.cos(a),y+r*d*Math.sin(a),z+k];
  for(let i=0;i<16;i++){
   const a=i*tau/16,b=a+tau/32,c=a+tau/16;
   const u=pt(a,.209),v=pt(b,.501),w=pt(a,.937),q=pt(a-tau/32,.501);
   tri(u,v,w,face,i%2?sky:amber,PANE);tri(q,u,w,face,i%2?aqua:pearl,PANE);
   tri(v,w,pt(c,.937),face,i%2?blue:sky,PANE);
   tri(u,v,pt(c,.209),face,aqua,PANE);
   for(const [p,t] of [[u,v],[v,w],[u,q],[q,w]])line(p,t,.029,ink,3);
   diamond(...pt(b,.727,.026),.046,.071,pearl,PANE);
   const m=pt(a,.981,.057);
   line(m,pt(c,.981,.057),.152,i%2?stone:cream,STONE)
  }
  ring(x,y,z+.053,r*1.11,.115,basalt,STONE);
  ring(x,y,z+.129,r*.929,.045,gold);
  ring(x,y,z+.049,r*.256,.056,gold);
  ring(x,y,z+.068,r*.217,r*.217,amber,PANE);
  diamond(x,y,z+.083,.124,.292,pearl,PANE);
  diamond(x,y,z+.086,.264,.097,pearl,PANE)
 }
 function lancet(x,width){
  const z=-4.898,r=width*.5,y=3.246;
  ashlar(x,2.139,z-.109,width+.163,2.482,.211,ink);
  for(const s of sides){
   const a=x+s*r;
   ashlar(a,2.129,z+.021,.098,2.336,.189,cream);
   line([a,y,z],[x,y+.843,z],.116,cream,STONE);
   for(let j=0;j<4;j++){
    const bottom=1.147+j*.518;
    const p=[x,bottom,z],q=[a-s*.069,bottom,z];
    const u=plus(q,[0,.483,0]),v=plus(p,[0,.483,0]);
    quad(p,q,u,v,face,j%2?sky:aqua,PANE);
    for(const [l,b] of [[p,u],[q,v]])line(l,b,.024,basalt,3);
    diamond((x+a)*.5,bottom+.23,z+.018,.079,.093,j%2?amber:pearl,PANE)
   }
   tri([x,y+.709,z],[a-s*.078,y-.046,z],[x,y-.046,z],face,sky,PANE)
  }
  trim(x,2.521,z+.018,.061,2.82,.057,ink);
  diamond(x,y+.224,z+.049,.131,.219,pearl,PANE);
  ashlar(x,1.057,z+.018,width+.312,.15,.418,cream)
 }
 function banner(x,y,z,w,h){
  // Pleats, gold selvage and a split tip, with the keep's diamond seal.
  const pt=(t,k)=>[x+w*t,y-h*k,z+.047*Math.cos(8*pi*t)];
  trim(x,y+.046,z,w+.329,.074,.123);
  for(let i=0;i<16;i++){
   const a=i/16-.5,b=a+.0625,p=pt(a,.968-.42*Math.abs(a)),q=pt(b,.968-.42*Math.abs(b));
   quad(p,q,pt(b,0),pt(a,0),unit([.622*Math.sin(i*pi/2),0,1]),i===1||i===14?gold:wine,BROCADE);
   line(p,q,.037,gold)
  }
  const cy=y-h*.386;
  for(const [size,c] of [[.338,gold],[.293,velvet],[.217,gold],[.148,blue]])diamond(x,cy,z+.081-.061*size,w*size,w*size*1.57,c);
  diamond(x,cy,z+.106,w*.061,w*.247,cream);
  for(const s of sides){
   diamond(x,cy+s*w*.686,z+.079,.061,.108,gold);
   trim(x+s*(w*.5+.159),y+.043,z,.078,.133,.139)
  }
 }
 function column(x,z,h){
  const r=h>2?.243:.186;
  ashlar(x,.245,z,r*2.71,.49,r*2.71,basalt);
  turn(x,.438,z,r*1.531,r*1.117,.153,cream,STONE);
  turn(x,.592,z,r,r*.87,h-.991,stone,STONE,12);
  for(const y of [.615,h-.483])turn(x,y,z,r*1.237,r*1.216,.074,gold);
  for(const s of sides)line([x+s*r*.615,.682,z+r*.792],[x+s*r*.536,h-.442,z+r*.722],.052,cream,3);
  turn(x,h-.398,z,r,r*1.648,.207,cream,STONE);
  ashlar(x,h-.099,z,r*3.391,.196,r*3.391,basalt);
  trim(x,h+.012,z,r*3.31,.047,r*3.31,brass)
 }
 // The room has a cut-away front, with all its depth built up from the
 // same floor plane. Nothing outside this footprint is drawn at rest.
 ashlar(0,-.291,0,15.984,.536,10.701,basalt);
 box(0,-.035,0,15.761,.067,10.39,white,TILE);
 box(0,.011,1.387,2.77,.017,6.934,white,RUNNER);
 for(let i=-15;i<=15;i++)wood(i*.087,.012,4.888,.038,.016,.123,cream);
 for(let j=0;j<3;j++)ashlar(0,-.061-.143*j,5.287+.281*j,2.614+.113*j,.142,.366,stone);
 ashlar(0,2.552,-5.263,15.917,5.34,.449,stone);
 ashlar(0,5.473,-5.261,5.516,1.232,.451,basalt);
 for(const s of sides){
  const x=s*7.739;
  ashlar(x,1.107,-2.831,.339,2.217,4.749);
  ashlar(x,.43,1.932,.339,.86,5.042,basalt);
  for(let i=0;i<5;i++)ashlar(x,2.48+i*.602,-3.096-i*.38,.366,.621,4.068-.768*i);
  for(const z of [-4.797,-2.13,1.216,4.93]){
   const h=z< -4?5.158:z< -1?2.673:1.447;
   sceneryPiece(()=>column(s*7.591,z,h))
  }
  for(const y of [.189,1.015,4.845,5.116]){
   ashlar(s*5.153,y,-4.991,4.91,.163,.288,basalt);
   trim(s*5.153,y+.086,-4.826,4.94,.039,.038,brass)
  }
  for(const u of [2.648,5.387])column(u*s,-4.831,5.164);
  for(let j=0;j<2;j++)lancet(s*(3.498+1.007*j),.843);
  banner(s*2.083,4.911,-4.322,.883,3.672);
  // Vault ribs behind the archive and the wall map.
  for(const t of sides){
   line([s*3.987+t*1.29,3.819,-4.641],[s*3.987,5.041,-4.641],.159,cream,STONE);
   line([s*3.987+t*1.039,3.77,-4.613],[s*3.987,4.793,-4.613],.051,brass)
  }
  for(let i=0;i<4;i++){
   const z=4.403-i*1.538;
   wood(s*7.513,.442,z,.137,.739,1.414,dark);
   trim(s*7.506,.863,z,.257,.062,1.512,brass)
  }
  // The low rail stops at the two entrance pillars.
  ashlar(s*4.563,.202,5.103,6.218,.424,.316,basalt);
  trim(s*4.528,.44,5.106,6.304,.067,.337,brass);
  for(let j=0;j<10;j++)diamond(s*(1.788+.593*j),.18,5.281,.113,.148,gold);
  column(s*1.423,5.102,1.221);
  turn(s*1.423,1.252,5.102,.105,.011,.224,gold);
  block(s*1.423,5.08,.371,.378)
 }
 for(const y of [5.829,6.084])ashlar(0,y,-4.998,5.676,.147,.338,cream);
 rose(0,4.047,-4.814,1.419);
 for(const s of sides){
  line([s*1.75,4.588,-4.704],[0,5.783,-4.704],.133,cream,STONE);
  line([s*1.72,.16,-4.705],[s*1.72,4.592,-4.705],.114,cream,STONE)
 }
 // Three shallow stone treads end at the foot of the lord's chair.
 for(let i=0;i<3;i++){
  const w=4.46-i*.328,z=-3.491-.137*i,d=3.019-.274*i,h=.153*(i+1);
  ashlar(0,h-.08,z,w,.155,d,i===2?cream:stone);
  trim(0,h-.02,z+d/2,w,.043,.056,brass);
  box(0,h+.005,z,2.77,.018,d+.03,white,RUNNER);
  box(0,h-.069,z+d/2+.035,2.77,.146,.02,wine,BROCADE)
 }
 block(0,-3.491,4.53,3.019);
 wood(0,1.471,-4.218,1.337,2.147,.238,dark);
 wood(0,1.469,-4.06,1.073,1.805,.116,wine);
 wood(0,.744,-3.892,1.291,.573,.714);
 box(0,1.014,-3.81,1.091,.144,.713,wine,BROCADE);
 trim(0,2.492,-4.124,1.549,.129,.34,brass);
 for(const s of sides){
  wood(s*.649,1.516,-4.01,.127,2.123,.225);
  trim(s*.649,1.516,-3.883,.056,1.99,.058);
  turn(s*.649,2.562,-4.011,.153,.014,.338,gold);
  wood(s*.612,.921,-3.573,.136,.84,.16,dark);
  trim(s*.612,1.321,-3.771,.192,.107,.663);
  line([0,2.7,-3.952],[s*.599,2.367,-3.952],.064);
  candles(s*1.609,.462,-3.113,1.318)
 }
 diamond(0,2.089,-3.963,.322,.403,gold);
 diamond(0,2.089,-3.945,.251,.329,blue);
 diamond(0,2.089,-3.916,.11,.247,cream);
 floorShadow(0,-3.107,.547,.252,.74,.486);
 // The archive sits in a deep recess. Vary the binding heights and add
 // two raised bands and an occasional spine label to each book.
 const bindings=[wine,blue,oak,pine,basalt,[.63,.37,.18],[.265,.086,.116]];
 function shelves(x){
  const z=-4.474;
  wood(x,1.695,z,1.849,3.369,.398,dark);
  for(const s of sides)wood(x+s*.895,1.714,z+.183,.129,3.32,.437);
  for(let i=0;i<6;i++){
   const y=.273+.597*i;
   wood(x,y,z+.25,1.91,.099,.548);
   trim(x,y+.021,z+.53,1.843,.03,.022,brass);
   if(i===5)break;
   for(let j=0;j<10;j++){
    const a=x+(j-4.5)*.16,h=.279+rand()*.197,d=.238+.13*rand(),b=z+.201+d*.5;
    const c=bindings[Math.floor(rand()*bindings.length)];
    wood(a,y+.061+h*.5,b,.145,h,d,c);
    for(const q of [.274,.846])trim(a,y+.056+h*q,b+d*.5,.127,.022,.017,brass);
    if(rand()>.497)wood(a,y+.063+h*.56,b+d*.5,.074,.092,.023,cream)
   }
  }
  for(let j=-1;j<=1;j++)trim(x+.647*j,3.496,z+.233,.077,.294,.092);
  wood(x,3.398,z+.177,2.108,.146,.712,dark);
  block(x,z+.156,1.975,.894)
 }
 shelves(-6.478);
 // A pair of shields, halberds and a heraldic hanging over the map.
 banner(6.489,4.691,-4.675,1.298,3.16);
 for(const s of sides){
  const x=6.474+s*.346;
  line([x,.036,-3.77],[x+s*.17,2.539,-4.232],.051,oak,37);
  diamond(x+s*.17,2.625,-4.232,.137,.297,cream);
  trim(x+s*.161,2.391,-4.223,.279,.053,.082,brass);
  diamond(x,1.116,-3.816,.432,.585,gold);
  diamond(x,1.116,-3.778,.389,.516,s<0?blue:wine,3);
  diamond(x,1.116,-3.742,.172,.273,gold);
  diamond(x,1.116,-3.721,.119,.213,ink,3)
 }
 wood(6.491,.284,-4.186,1.709,.54,.821);
 block(6.491,-4.013,1.766,.883);
 for(const s of sides){
  // Candle stands flank the central path. Each one can fade independently.
  const x=s*2.678;
  sceneryPiece(()=>{
   ashlar(x,.232,-1.714,.531,.464,.541,basalt);
   trim(x,.485,-1.714,.566,.061,.566);
   candles(x,.51,-1.714,.904)
  });
  block(x,-1.714,.558,.552)
 }
 function desk(x,z,w,d){
  for(const s of sides)for(const t of sides){
   const u=x+s*(w*.5-.151),v=z+t*(d*.5-.136);
   wood(u,.41,v,.149,.809,.149,dark);
   for(const y of [.107,.569])trim(u,y,v,.186,.076,.185,brass)
  }
  wood(x,.678,z,w-.102,.216,d-.062,dark);
  wood(x,.809,z,w,.129,d,oak);
  trim(x,.742,z,w+.018,.039,d+.018,brass);
  for(let j=-2;j<=2;j++)diamond(x+w*.175*j,.659,z+d*.5,.066,.055,brass);
  block(x,z,w,d)
 }
 // Ledger, wax seal, quill, a bundle of dispatches and a brass armillary.
 function folio(x,y,z,c){
  wood(x,y+.044,z,.467,.068,.319,cream);
  for(const h of [0,.087])wood(x,y+h,z,.507,.029,.349,c);
  wood(x,y+.043,z+.177,.504,.09,.043,c);
  for(const s of sides)trim(x+s*.173,y+.045,z+.201,.027,.083,.015)
 }
 desk(-4.957,-.65,3.115,1.342);
 for(let j=0;j<4;j++)folio(-5.97+.041*Math.sin(j*2.54),.896+.102*j,-.55,bindings[j]);
 for(const s of sides){
  const x=-4.896+s*.271;
  box(x,.894,-.422,.515,.034,.66,cream,3);
  for(let j=0;j<5;j++)wood(x,.912,-.608+j*.076,.273+.123*rand(),.011,.019,dark);
 }
 turn(-4.51,.921,-.214,.058,.047,.017,wine,3);
 turn(-4.067,.885,-.602,.116,.096,.173,ink,3);
 trim(-4.067,1.047,-.602,.218,.022,.196,brass);
 line([-4.067,1.039,-.602],[-3.872,1.563,-.693],.024,cream,3);
 for(let i=0;i<6;i++)line([-4+.025*i,1.223+.064*i,-.644],[-3.866+.015*i,1.296+.062*i,-.684],.046,cream,3);
 candle(-5.607,.883,-1.084,.342);
 wood(-4.974,.158,-1.86,1.664,.309,.909,dark);
 block(-4.974,-1.859,1.664,.909);
 turn(-3.812,.879,-1.031,.168,.066,.231,gold);
 for(const r of [.335,.301])ring(-3.812,1.413,-1.031,r,.024,gold);
 turn(-3.812,1.244,-1.031,.176,.236,.176,blue,3,14);
 turn(-3.812,1.419,-1.031,.236,.105,.164,blue,3,14);
 line([-4.124,1.121,-.91],[-3.523,1.707,-.91],.034);
 for(let j=0;j<18;j++){
  const p=k=>[-3.812+.31*Math.cos(tau*k/18),1.41+.085*Math.sin(tau*k/18),-1.031+.31*Math.sin(tau*k/18)];
  line(p(j),p(j+1),.022)
 }
 // Relief map. The river flows out of the high south and turns east.
 desk(4.97,-.656,3.176,1.998);
 box(4.97,.884,-.656,2.973,.029,1.688,[.749,.643,.437],59);
 for(const s of sides){
  trim(4.97+s*1.433,.908,-.656,.018,.013,1.607,brass);
  trim(4.97,.908,-.656+s*.792,2.878,.013,.018,brass);
  for(const t of sides)trim(4.97+s*1.38,.912,-.656+t*.738,.079,.018,.079,brass)
 }
 for(let i=0;i<8;i++){
  const point=(angle,r)=>[6.041+r*Math.sin(angle),.908,-.221+r*Math.cos(angle)];
  tri(point(tau*i/8-.47,.049),point(tau*i/8+.47,.049),point(tau*i/8,i%2?.098:.161),[0,1,0],i%2?wine:blue,3)
 }
 for(let i=0;i<4;i++){
  const x=4.317+i*.245;
  turn(x,.901,-.034,.211,.038,.208+.123*Math.sin(i*1.69),basalt,STONE,6);
  turn(x,1.027+.076*Math.sin(i*1.69),-.034,.087,.012,.103,cream,3,6)
 }
 for(let j=0;j<11;j++){
  const x=3.749+rand()*.475,z=-1.281+rand()*1.112;
  turn(x,.912,z,.087,.001,.144+rand()*.118,pine,3,6)
 }
 for(let i=0;i<12;i++){
  const p=k=>[5.109+.097*k+.117*Math.sin(k*.47),.912,-.052-.096*k];
  line(p(i),p(i+1),.04,[.217,.583,.679],3)
 }
 for(const [x,z] of [[4.751,-.875],[5.181,-.645],[5.807,-1.206]]){
  trim(x,1.066,z,.029,.352,.028);
  tri([x,1.224,z],[x,1.081,z],[x+.222,1.189,z],face,wine,3);
  wood(x,.954,z,.142,.103,.111)
 }
 for(const s of sides)candle(4.97+s*1.431,.901,-1.419,.243);
 wood(4.953,.159,-2.144,1.538,.317,.819,dark);
 block(4.953,-2.144,1.538,.819);
 // Matched side benches and bowls of flowers leave the aisle open.
 for(const s of sides){
  const x=s*4.413,z=2.411;
  sceneryPiece(()=>{
   wood(x,.32,z,2.19,.183,.593);
   box(x,.446,z,2.093,.109,.563,blue,BROCADE);
   for(const t of sides){
    wood(x+t*.89,.164,z,.173,.328,.437,dark);
    trim(x+t*1.03,.501,z,.073,.398,.581,brass)
   }
  });
  block(x,z,2.223,.651);
  const u=s*6.674,v=3.497;
  sceneryPiece(()=>{
   turn(u,0,v,.379,.269,.536,basalt,STONE);
   turn(u,.532,v,.223,.398,.409,blue,3);
   turn(u,.924,v,.426,.451,.087,gold);
   for(let j=0;j<24;j++){
    const a=j*2.39996,r=.149+.466*rand(),h=1.124+.552*rand();
    const tip=[u+Math.cos(a)*r,h,v+Math.sin(a)*r];
    const base=[u,.925,v],mid=plus(base,plus(tip,base,-1),.561);
    const leaf=[.132*Math.sin(a),.036,-.132*Math.cos(a)];
    quad(base,plus(mid,leaf),tip,plus(mid,leaf,-1),[0,1,0],mul(pine,.866+rand()*.761),3);
    if(j%3===0)turn(tip[0],h-.042,tip[2],.081,.038,.123,j%2?wine:cream,3,6)
   }
  });
  block(u,v,.82,.82);
  candles(s*6.501,0,1.681,1.195);
  block(s*6.501,1.681,.436,.436)
 }
 const patrons=[
  {x:0,z:-3.081,style:7,lift:.466,facing:0,
   costume:{outfit:4,cut:3,circlet:true,palette:['ded1b9','25365b','cc9956','92243a','45798b','ffd477']}},
  {x:-4.891,z:-1.782,style:3,lift:.314,facing:.143},
  {x:4.936,z:-2.101,style:4,lift:.318,facing:-.227}
 ].map(p=>({...p,dir:0,step:0}));
 const room=mesh();
 for(const args of shades)shadow(...args);
 const ao=mesh();
 function fire(old){
  const halo=(x,y,z,d,c)=>card(x,y-d*.5,z,d,d,10,c,[-1,-1,1,1]);
  for(const [x,y,z] of lamps)halo(x,y,z+.073,1.32,[.302+.04*Math.sin(time*8.1+x),.139,.032]);
  halo(0,4.13,-4.326,4.328,[.097,.146,.208]);
  for(const s of sides)halo(4*s,2.295,-4.422,3.803,[.048,.111,.185]);
  for(let j=0;j<68;j++){
   const f=(time*.112+.713*j)%1;
   halo(6.33*Math.sin(36.729*j)+.26*Math.sin(f*tau),.166+f*3.361,-4.028+(j*.567%1)*5.7,
    .087,mul([1.381,1.127,.701],Math.sin(f*pi)))
  }
  return mesh(old)
 }
 const hall=tavernFloor(room,ao,fire,patrons,blocks);
 return Object.assign(hall,{manor:true,name:()=>'议事厅',visits:{
  lord:{walk:[0,-1.328],hit:[0,1.114,-3.066,1.042,.859],title:'领主',line:'南坡还没凿通。林雾涨起来之前，得把粮食都运进城。'},
  ledger:{walk:[-4.909,.637],hit:[-4.952,1.038,-.943,1.618,.81],title:'书记官',line:'这册登记的是各家交来的小麦。渔获的账在下一册。'},
  relief:{walk:[4.921,.998],hit:[4.971,1.053,-.803,1.732,.922],title:'管事',line:'看这面小旗。圣山西边的小路一封，南来的车队就过不来了。'}
 }})
}

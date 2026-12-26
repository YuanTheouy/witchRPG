// The chapel faces the market. +Z points towards the altar, so the
// doorway, the floor and the three actors keep their world-space axes.
function makeChapel(){
 const tau=2*Math.PI,rand=plantRandom(20.5,22.06),sides=[-1,1];
 const shell=[.953,.876,.719],rock=[.676,.626,.577],slate=[.306,.302,.37],
  walnut=[.349,.168,.119],oak=[.639,.345,.168],honey=[.854,.502,.226],
  green=[.124,.41,.374],pine=[.079,.243,.252],blue=[.112,.225,.38],iron=[.109,.089,.129],
  gilt=[1.135,.749,.255],bronze=[.787,.43,.155],ivory=[1.22,1.091,.879],
  milk=[1.13,1.086,.942],flame=[1.54,1.222,.617],leaf=[.165,.397,.231];
 const METAL=55,GLASS=56,CLOTH=57,WICK=58,PAVING=60,SUNRISE=61;
 const lamps=[],shades=[],blocks=[],front=[0,0,-1];
 const wood=(x,y,z,w,h,d,c=oak)=>box(x,y,z,w,h,d,c,37);
 const stone=(x,y,z,w,h,d,c=rock)=>box(x,y,z,w,h,d,c,STONE);
 const trim=(x,y,z,w,h,d,c=gilt)=>box(x,y,z,w,h,d,c,METAL);
 const rod=(a,b,w,c=gilt,id=METAL)=>beam(a,b,w,c,id);
 function block(x,z,w,d){
  blocks.push([x,z,w*.5+.206,d*.5+.206]);
  shades.push([x,.018,z,w*.65+.195,d*.73+.184,.704])
 }
 function candle(x,y,z,h=.235,unlit=false){
  turned(x,y,z,.083,.101,.035,bronze);
  turned(x,y+.035,z,.05,.045,h,ivory,3,7);
  turned(x,y+h+.035,z,.012,.01,.051,walnut,3,5);
  if(unlit)return;
  turned(x,y+h+.061,z,.047,.003,.148,flame,WICK,6);
  lamps.push([x,y+h+.11,z])
 }
 function standard(x,y,z,h){
  turned(x,y,z,.238,.148,.137,bronze);
  turned(x,y+.132,z,.083,.049,h-.206,gilt,55,8);
  for(const t of [.215,.749,.914])turned(x,y+t*h,z,.127,.082,.092,gilt);
  turned(x,y+h-.088,z,.076,.207,.102,bronze);
  candle(x,y+h,z,.29)
 }
 function arch(x,y,z,r,w,c,id=STONE){
  const point=(j,d)=>[x+Math.cos(tau*j/32)*d,y+Math.sin(tau*j/32)*d,z];
  for(let i=0;i<16;i++){
   quad(point(i,r),point(i+1,r),point(i+1,r+w),point(i,r+w),front,mul(c,.897+.103*(i%2)),id);
   const a=point(i,r),b=point(i+1,r);
   quad(a,b,plus(b,[0,0,.159]),plus(a,[0,0,.159]),
    unit([-Math.cos((i+.5)*tau/32),-Math.sin((i+.5)*tau/32),0]),mul(c,.593),id)
  }
 }
 function roundel(x,y,z,r,c,id=METAL){
  const p=i=>[x+r*Math.cos(tau*i/24),y+r*Math.sin(tau*i/24),z];
  for(let i=0;i<24;i++)tri(p(i),p(i+1),[x,y,z],front,c,id)
 }
 // Eight petals repeat the copper and amber glass on the church front.
 function flower(x,y,z,r){
  roundel(x,y,z,r,gilt);
  roundel(x,y,z-.013,.884*r,iron,3);
  const point=(a,k)=>[x+r*k*Math.cos(a),y+r*k*Math.sin(a),z-.022];
  for(let i=0;i<8;i++){
   const a=i*tau/8;
   quad(point(a,.128),point(a-.346,.476),point(a,.847),point(a+.346,.476),
    front,i%2?[1.21,.503,.196]:[.249,.913,.926],GLASS)
  }
  roundel(x,y,z-.037,r*.17,flame,GLASS)
 }
 function windowBay(x,bottom,top,r,main){
  const z=4.816;
  const side=[.217,.577,.657],material=main?SUNRISE:GLASS;
  const point=i=>[x+r*Math.cos(i*tau/32),top+r*Math.sin(i*tau/32),z];
  for(let j=0;j<16;j++)tri(point(j),point(j+1),[x,top,z],front,side,material);
  quad([x-r,bottom,z],[x+r,bottom,z],[x+r,top,z],[x-r,top,z],front,side,material);
  for(const [d,w,dz,c,id] of [[-.031,.089,.112,iron,3],[.059,.173,.202,shell,STONE],[.222,.051,.187,bronze,METAL]]){
   arch(x,top,z-dz,r+d,w,c,id);
   for(const s of sides)box(x+s*(r+d+w*.5),(bottom+top)*.5,z-dz+.065,w,top-bottom,.13,c,id)
  }
  stone(x,bottom-.085,z-.092,2*r+.756,.173,.528,shell);
  trim(x,bottom-.182,z-.337,2*r+.502,.036,.041);
  if(main){
   for(const s of sides)for(const t of [.538,1.07]){
    const h=top+Math.sqrt(r*r-t*t)-bottom;
    box(x+s*t,bottom+.5*h,z-.033,.044,h,.061,iron,3)
   }
   for(const y of [bottom+.724,bottom+1.495,top,top+.659]){
    const w=2*Math.sqrt(r*r-Math.max(0,y-top)**2);
    box(x,y,z-.042,w,.034,.031,iron,3)
   }
  }else{
   flower(x,top,z-.086,r*.881);
   for(let j=0;j<4;j++){
    const y=bottom+j*.486,u=[x,y,z-.023],v=[x,y+.486,z-.023];
    for(const s of sides){
     const q=[x+s*r*.89,y+.243,z-.023];
     rod(u,q,.03,iron,3);rod(q,v,.03,iron,3)
    }
    roundel(x,y+.248,z-.066,.087,j%2?flame:[.88,.418,.188],GLASS)
   }
  }
 }
 function pillar(x,z,h){
  stone(x,.18,z,.601,.36,.611,slate);
  stone(x,.412,z,.528,.117,.534,shell);
  turned(x,.462,z,.218,.176,h-.584,rock,STONE,12);
  for(const y of [.524,h-.324,h-.153]){
   turned(x,y,z,.233,.259,.104,shell,STONE);
   turned(x,y+.111,z,.228,.227,.046,bronze)
  }
  stone(x,h,z,.621,.153,.641,shell)
 }
 // Cutaway nave with a stepped plinth, timber truss and stone corbels.
 stone(0,-.243,0,10.983,.438,10.593,slate);
 box(0,-.053,0,10.691,.105,10.287,shell,PAVING);
 for(let i=0;i<3;i++)stone(0,-.079-i*.123,-5.228-i*.276,2.475+.19*i,.135,.351);
 stone(0,2.59,5.187,10.822,5.221,.475);
 const peak=[0,7.312,4.949];
 tri([-5.41,5.2,4.949],[5.41,5.2,4.949],peak,front,shell,STONE);
 windowBay(0,1.864,4.299,1.544,true);
 for(const s of sides){
  windowBay(s*3.61,1.453,3.473,.671,false);
  pillar(2.064*s,4.579,5.076);pillar(5.046*s,4.608,4.831);
  for(const y of [.244,1.066,4.83,5.137]){
   if(y<2)stone(0,y,4.845,5.265,.13,.295,slate);
   wood(3.632*s,y,4.813,3.124,.124,.28,walnut);
   trim(3.632*s,y+.061,4.655,3.164,.037,.047,bronze)
  }
  rod([0,7.31,4.67],[s*5.664,5.083,4.67],.368,walnut,37);
  rod([0,7.241,4.452],[s*5.641,5.017,4.452],.049,bronze);
  rod([0,6.817,4.656],[s*4.52,5.109,4.656],.135,oak,37);
  rod([s*3.808,5.023,4.581],[s*5.067,4.196,4.581],.166,walnut,37);
  rod([s*2.092,4.587,4.451],[s*2.869,5.126,4.451],.117,oak,37);
  for(let i=0;i<4;i++)wood(s*(.57+i*.991),6.973-i*.379,4.599,.093,.389,.152);
  // Low side rails keep both side aisles visible from the street lens.
  const edge=s*5.206;
  stone(edge,.45,0,.339,.93,9.916,slate);
  wood(edge,.959,0,.416,.127,10.066);
  for(let j=0;j<5;j++)stone(edge,1.292+j*.616,2.373+j*.538,.342,.648,5.041-1.076*j);
  for(const [z,h] of [[2.05,2.464],[-.645,1.407],[-3.82,1.167]]){
   sceneryPiece(()=>{pillar(edge,z,h);if(z>1)candle(edge,h+.081,z,.244)})
  }
  for(let j=0;j<14;j++)wood(edge-s*.171,.562,-4.554+j*.701,.157,.791,.132,walnut);
  stone(s*3.318,.17,-5.031,4.112,.34,.342,slate);
  wood(s*3.318,.382,-5.031,4.108,.107,.362,walnut);
  for(let j=0;j<9;j++)trim(s*(1.562+.44*j),.18,-5.205,.075,.139,.032,bronze);
  for(const x of [1.317,5.161])pillar(s*x,-5.009,.853)
 }
 flower(0,6.588,4.497,.347);
 // Three tiers under the altar and a linen hanging edged in gold.
 for(let i=0;i<3;i++){
  stone(0,.064+i*.135,3.723+.116*i,4.836-.344*i,.132,2.348-.232*i,i===2?shell:rock);
  trim(0,.116+i*.135,2.543+.232*i,4.852-.344*i,.026,.047,bronze)
 }
 block(0,3.872,4.84,2.647);
 stone(0,.548,3.639,2.653,.278,.887,slate);
 stone(0,.951,3.649,2.485,.617,.746,shell);
 stone(0,1.269,3.649,2.864,.184,1.012,ivory);
 box(0,1.371,3.659,2.42,.038,1.033,milk,CLOTH);
 box(0,1.011,3.118,.938,.748,.049,green,CLOTH);
 for(const s of sides)trim(s*.414,1.009,3.084,.039,.726,.026);
 trim(0,.668,3.087,.914,.05,.034);
 trim(0,1.013,3.074,.067,.448,.046);trim(0,1.069,3.071,.323,.063,.039);
 // Gilt cross, pierced halo and the open book.
 const pt=(i,r)=>[r*Math.cos(i*tau/32),2.654+r*Math.sin(i*tau/32),4.036];
 for(let i=0;i<32;i++){
  rod(pt(i,.568),pt(i+1,.568),.049);
  if(i%2===0)rod(pt(i,.603),pt(i,.729),.03)
 }
 for(const [w,d,z,c] of [[.154,.154,4.029,walnut],[.077,.055,3.932,gilt]]){
  trim(0,2.291,z,w,1.794,d,c);trim(0,2.654,z,1.051,w,d,c)
 }
 roundel(0,2.654,3.875,.116,flame,GLASS);
 function book(x,y,z,k){
  for(const s of sides){
   const u=x+s*.194*k;
   wood(u,y,z,.386*k,.039*k,.529*k,walnut);
   box(u,y+.044*k,z,.363*k,.061*k,.488*k,ivory,3);
   for(let j=0;j<5;j++)box(u,y+.078*k,z+(.143-j*.064)*k,(j===4?.154:.246)*k,.008,.021*k,walnut,3)
  }
  box(x,y+.062*k,z-.127*k,.039*k,.034,.489*k,[.711,.131,.076],3)
 }
 book(0,1.438,3.46,1);
 for(const s of sides){
  standard(s*1.799,.403,3.413,1.214);
  for(let i=0;i<3;i++)candle(s*(.773+i*.192),1.391,3.753-.139*(i%2),.17+.1*i)
 }
 // Little white flowers around the chancel, above a glazed blue jar.
 function flowers(x,y,z,r){
  turned(x,y,z,.16,.29,.377,green,3);
  turned(x,y+.372,z,.29,.174,.247,pine,3);
  turned(x,y+.601,z,.184,.212,.064,gilt);
  const root=[x,y+.602,z];
  for(let j=0;j<26;j++){
   const a=j*2.39996,span=(.43+rand()*.66)*r,dx=span*Math.cos(a),dz=span*Math.sin(a);
   const h=y+.798+.66*rand(),tip=[x+dx,h,z+dz];
   const m=plus(plus(root,plus(tip,root,-1),.57),[0,.122,0]);
   const d=[Math.cos(a+1.57)*.106,0,Math.sin(a+1.57)*.106];
   quad(root,plus(m,d),tip,plus(m,d,-1),[0,1,0],mul(leaf,.68+rand()*.811),3);
   if(j%2===0){
    rod(root,tip,.014,pine,3);
    for(let i=0;i<5;i++){
     const q=i*tau/5,b=[.111*Math.cos(q),.118,.092*Math.sin(q)],f=[-.064*Math.sin(q),0,.064*Math.cos(q)];
     const mid=plus(tip,b,.592);
     quad(tip,plus(mid,f),plus(tip,b),plus(mid,f,-1),[0,.806,-.59],j%6?milk:[.853,.663,.985],3)
    }
    turned(tip[0],h+.048,tip[2],.045,.025,.063,gilt,55,5)
   }
  }
 }
 for(const s of sides){
  wood(s*3.574,.385,4.287,2.074,.774,.649,walnut);
  trim(s*3.574,.776,4.287,2.163,.068,.719,bronze);
  flowers(s*3.794,.811,4.24,.491);
  for(let i=0;i<3;i++)candle(s*(2.761+.167*i),.817,4.196,.201+.197*rand());
  block(s*3.656,4.344,2.312,.811)
 }
 // End panels, tenons and hymnals. Occlusion is per pew, including
 // the books resting on it, never across a whole bank of seats.
 function pew(x,z,row){
  wood(x,.391,z,2.399,.106,.473);
  wood(x,.663,z-.213,2.414,.439,.099,walnut);
  wood(x,.909,z-.214,2.448,.103,.157,honey);
  wood(x,.578,z-.279,2.268,.067,.095);
  wood(x,.187,z,2.252,.149,.095,walnut);
  for(let j=-3;j<=3;j++){
   const u=x+j*.311;
   wood(u,.732,z-.269,.055,.278,.055,oak);
   if(j%2===0)roundel(u,.734,z-.304,.036,bronze)
  }
  // A thin rail keeps the books accessible to the row behind.
  wood(x,.556,z-.335,2.235,.054,.132,honey);
  for(let j=0;j<row;j++){
   const a=x+(j-.47)*.916+.141*row;
   box(a,.688,z-.328,.217,.229,.057,ivory,3);
   box(a,.68,z-.362,.23,.232,.025,j?blue:pine,3);
   trim(a,.707,z-.382,.118,.02,.016)
  }
  for(const s of sides){
   const u=x+s*1.196;
   wood(u,.399,z,.14,.779,.551,walnut);
   wood(u,.851,z-.212,.187,.364,.196);
   turned(u,1.036,z-.21,.114,.069,.115,bronze,55,7);
   wood(u,.798,z,.208,.093,.577,honey);
   trim(u,.526,z-.286,.068,.32,.039,bronze);
   trim(u,.582,z-.287,.132,.06,.047,bronze)
  }
  for(let i=0;i<row;i++){
   const a=x+(x<0?-1:1)*(.57-i*.46);
   box(a,.503,z+.035,.262,.063,.317,ivory,3);
   for(const y of [.463,.545])box(a,y,z+.035,.29,.021,.36,i?blue:pine,3);
   trim(a,.56,z+.035,.034,.019,.157);trim(a,.56,z+.071,.12,.019,.039)
  }
 }
 for(const s of sides)for(let row=0;row<3;row++){
  const x=2.643*s,z=-.113-1.5*row;
  sceneryPiece(()=>pew(x,z,(row+(s<0?1:0))%3));
  block(x,z-.047,2.593,.662)
 }
 // Votive rack by the left wall. The visitor's candle keeps its own
 // flame across visits, with no effect on player stats or the clock.
 const taper=[3.559,1.197,2.389];
 let kindled=-Infinity;
 function light(){
  if(kindled!==-Infinity)return '你点的那盏灯还亮着。';
  kindled=time;
  return '你点亮了最前面的白蜡烛。'
 }
 sceneryPiece(()=>{
  const x=3.559;
  for(const s of sides){
   wood(x+s*.709,.37,2.817,.133,.72,.829,walnut);
   trim(x+s*.709,.198,2.819,.156,.052,.883,bronze)
  }
  for(let j=0;j<3;j++){
   const y=.733+.21*j,z=2.406+.322*j;
   wood(x,y-.167,z,1.964,.328,.346,walnut);
   trim(x,y,z,2.036,.055,.351,bronze);
   for(let i=-4;i<=4;i++){
    if(j===0&&i===0){candle(x,y+.031,taper[2],.379,true);continue}
    if((i+j*3)%5===2)continue;
    candle(x+i*.21,y+.035,z+.076*(rand()-.5),.084+.271*rand(),rand()<.274)
   }
  }
 });
 block(3.559,2.797,2.033,1.136);
 // On the right, a brass lectern and a bell pull beside the attendant.
 sceneryPiece(()=>{
  const x=-4.111,z=2.643;
  turned(x,0,z,.35,.253,.183,walnut,37);
  turned(x,.176,z,.168,.121,.714,oak,37);
  for(const y of [.231,.783])turned(x,y,z,.19,.183,.064,bronze);
  wood(x,.932,z,.943,.136,.658,walnut);
  book(x,1.028,z,.926);
  trim(x,.983,z-.336,.965,.045,.042);
  rod([-4.57,4.96,4.473],[-4.57,1.684,3.621],.039,honey,37);
  turned(-4.57,1.482,3.621,.131,.062,.209,gilt)
 });
 block(-4.111,2.634,.968,.72);
 block(-3.047,2.808,.402,.368);
 const patrons=[{x:-3.047,z:2.808,style:6,facing:2.923,step:0,dir:2,
  costume:{outfit:3,cut:3,pin:3,palette:['84624e','21454e','f5ecd5','dab773','509596','fed476']}}];
 const room=mesh();
 for(const args of shades)shadow(...args);
 const ao=mesh();
 function fire(old){
  const halo=(x,y,z,w,c)=>card(x,y-w*.5,z,w,w,10,c,[-1,-1,1,1]);
  for(const [x,y,z] of lamps)halo(x,y,z-.072,z<3.22?.811:1.16,[.157+.018*Math.sin(time*8+x),.067,.018]);
  if(kindled!==-Infinity){
   const [x,y,z]=taper;
   const k=curve(time-kindled,0,.348);
   turned(x,y,z,.059,.002,.194*k+.001,flame,WICK,7);
   halo(x,y+.075,z-.097,1.89,mul([.737,.377,.153],k))
  }
  halo(0,4.21,4.282,5.521,[.183,.149,.087]);
  for(const s of sides)halo(s*3.61,2.995,4.392,3.109,[.042,.113,.163]);
  for(let j=0;j<61;j++){
   const f=(time*.085+.5149*j)%1;
   halo(2.469*Math.sin(j*17.97)+.173*Math.cos(time+j),.131+3.124*f,3.379-(j*.779%1)*5.322,
    .079,mul([1.291,1.171,.731],Math.sin(Math.PI*f)))
  }
  return mesh(old)
 }
 const free=(x,z)=>Math.abs(x)<4.711&&z> -4.725&&z<4.382&&
  !blocks.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d);
 const roomPlan=tavernFloor(room,ao,fire,patrons,blocks,free);
 return Object.assign(roomPlan,{chapel:true,votive:()=>kindled===-Infinity?0:curve(time-kindled,0,.348),name:()=>'礼拜堂',
  go:(x,z)=>roomPlan.nav.route(player.x,player.z,clamp(x,-4.65,4.65),clamp(z,-4.66,4.21)),
  visits:{
   altar:{walk:[0,1.852],hit:[0,1.536,3.649,1.548,1.33],title:'祭台',line:'彩窗上，圣山的水穿过小镇，一直流到海里。'},
   wax:{walk:[3.535,1.546],hit:[3.559,.963,2.614,1.021,.736],title:'祈愿烛台',act:light},
   keeper:{walk:[-3.083,1.649],hit:[-3.511,.778,2.711,1.042,.747],title:'守堂人',line:'傍晚听见三声钟响，田里的人就知道该收工了。'}
  }})
}

// Both neighbourhoods use the town's timber, slate, plaster, masonry
// and leaded glass. Each house fades as a unit with its own additions.
function buildQuarters(plan,frustum,batch){
 const [,east]=plan.wards,sides=[-1,1],tau=Math.PI*2;
 const oak=[.51,.302,.176],beamWood=[.289,.178,.132],cedar=[.684,.448,.239],
  tin=[.354,.384,.389],iron=[.119,.14,.177],chalk=[.873,.834,.706],
  stone=[.57,.536,.474],lime=[.842,.723,.559],dark=[.104,.082,.083],
  gold=[1.058,.751,.294],copper=[.191,.448,.439],blue=[.234,.339,.474],
  pane=[.567,.496,.358],light=[1.38,.968,.458],rose=[.789,.241,.282];
 const wood=(x,y,z,w,h,d,c=oak)=>box(x,y,z,w,h,d,c,TIMBER);
 const bar=(a,b,w,c=beamWood,id=TIMBER)=>beam(a,b,w,c,id);
 const rock=(x,y,z,w,h,d,c=stone)=>box(x,y,z,w,h,d,c,STONE);
 const trim=(x,y,z,w,h,d,c=gold)=>box(x,y,z,w,h,d,c,3);
 const post=(x,z,y,h,r,R,c,id=3,n=10)=>frustum(x,z,y,h,r,R,n,c,id);
 const up=[0,1,0],face=[0,0,1];
 function piece(x,z,r,fn){batch(x,z,r,()=>sceneryPiece(fn))}
 function shade(x,z,w,d,alpha=.53){castShadows.push([x,.023,z,w,d,alpha])}
 function barrel(x,z,s){
  post(x,z,0,.411*s,.292*s,.357*s,oak,TIMBER);
  post(x,z,.411*s,.419*s,.357*s,.292*s,cedar,TIMBER);
  for(const h of [.134,.68])post(x,z,h*s,.068*s,.326*s,.326*s,tin);
  post(x,z,.831*s,.01,.293*s,0,oak,TIMBER)
 }
 function lantern(x,y,z){
  box(x,y,z,.172,.297,.171,light,11);
  for(const f of sides){
   trim(x,y+f*.162,z,.244,.052,.225,iron);
   trim(x+.077*f,y,z+.089,.021,.3,.019,iron)
  }
  post(x,z,y+.183,.12,.172,.037,iron,3,6);lanterns.push([x,y,z+.117])
 }
 // Shared yards, plank infill and patched, sagging ridgelines.
 function rowHouse([x,z,w,d,h],i){
  const seed=plantRandom(x,z),cx=z-d*.5,half=w*.5,e=h*.616;
  const wall=mul(lime,.697+.234*seed()),boards=mul(cedar,.838+.194*seed());
  const tile=[[.498,.323,.239],[.477,.399,.311],[.364,.383,.362],[.613,.319,.215]][i%4];
  const lean=(i%2?1:-1)*.09*d;
  rock(x,.214,cx,w+.065,.428,d+.064);
  box(x,(e+.367)*.5,cx,w,e-.367,d,wall,LIMEWASH);
  for(const y of [.41,e-.073])wood(x,y,cx,w+.087,.126,d+.094,beamWood);
  for(const f of sides){
   const a=x+f*half;
   for(const v of [z,z-d])wood(a,e*.5,v,.139,e+.04,.145,beamWood);
   bar([a,.465,z-d+.116],[a,e-.095,z-.103],.119);
   tri([a,e,z],[a,e,z-d],[a,h,cx+lean],[f,0,0],wall,LIMEWASH);
   wood(a,(h+e)*.5,cx+lean,.1,h-e,.124);
   if(i%3!==2)for(let k=0;k<4;k++){
    const u=x+f*(half-.169-k*.288);
    wood(u,(e+.435)*.5,z+.015,.279,e-.524,.071,mul(boards,.753+.335*seed()))
   }
   const v=cx+f*(d*.5+.315),drop=(h-e)*.11;
   const point=(u,t)=>[x+u*(half+.226),mix(h,e,t)-(1-u*u)*drop,cx+mix(lean,v-cx,t)];
   const n=unit([0,Math.abs(v-cx-lean),f*(h-e)]);
   for(let j=0;j<4;j++){
    const a=-1+j*.5,b=a+.5;
    quad(point(a,1),point(b,1),point(b,0),point(a,0),n,tile,ROOF,
     [j*w/4,0,(j+1)*w/4,Math.hypot(h-e,v-cx-lean)]);
    for(const t of [0,1])bar(point(a,t),point(b,t),t?.123:.153,t?beamWood:oak);
    if(f>0&&(i===2||i===4||i===5)&&j===(i===2?1:2)){
     const p=(u,t)=>plus(point(mix(a,b,u),t),mul(n,.044));
     for(let k=0;k<3;k++){
      const u=.034+k*.32,t=.652+.118*seed();
      quad(p(u,t),p(u+.304,t),p(u+.304,.197),p(u,.197),n,mul(boards,.73+seed()*.25),TIMBER)
     }
     bar(p(0,.325),p(1,.531),.061,beamWood)
    }
   }
   for(const end of sides)bar(point(end,0),point(end,1),.117,oak);
   for(const a of [-.66,.68])bar(point(a,.941),[x+a*(half+.226),e-.428,cx+f*d*.5],.081)
  }
  if(i===0||i===3||i===7){
   // Loose courses are held down by stones and a pair of old battens.
   for(const f of sides){
    const a=x+f*w*.284;
    bar([a,h+.012,cx+lean],[a,e-.031,z+.373],.056,cedar);
    for(let j=0;j<3;j++){
     const t=.186+.24*j;
     rock(a,mix(h,e,t)-.023,mix(cx+lean,z+.321,t),.238,.122,.182,mul(stone,.8+seed()*.41))
    }
   }
  }
  const door=x+(i%2?1:-1)*w*.164,ht=Math.min(1.522,e-.235);
  trim(door,ht/2,z+.062,.896,ht,.065,dark);
  for(let j=-2;j<=2;j++)wood(door+j*.148,.08+(ht-.117)/2,z+.122,.14,ht-.116,.057,mul(oak,.88+.27*seed()));
  for(const y of [.33,ht-.171])wood(door,y,z+.164,.778,.072,.056,beamWood);
  bar([door-.354,.291,z+.186],[door+.35,ht-.18,z+.186],.077,cedar);
  rock(door,.04,z+.245,.982,.08,.452);
  trim(door+.256,.751,z+.209,.072,.093,.069,gold);
  if(w>2.11){
   const a=x+(i%2?-1:1)*w*.231,b=e*.622;
   wood(a,b,z+.135,.783,.824,.115,beamWood);
   quad([a-.312,b-.321,z+.2],[a+.312,b-.321,z+.2],[a+.312,b+.321,z+.2],[a-.312,b+.321,z+.2],face,pane,LEADED);
   for(const f of sides){
    wood(a+f*.406,b,z+.214,.176,.713,.049,boards);
    wood(a,b+f*.421,z+.179,.961,.081,.241)
   }
   wood(a,b,z+.215,.051,.649,.037);wood(a,b,z+.215,.637,.062,.045);
   if(i%2)bar([a-.412,b-.257,z+.259],[a+.386,b-.161,z+.259],.093,boards);
   if(i===1||i===5||i===6){
    // Weathered lean-to canopy, stitched cloth and mismatched brackets.
    for(let k=0;k<6;k++){
     const u=door+(k-2.5)*.257,y=ht+.423;
     const v=z+.821-.022*Math.cos(k);
     quad([u-.128,y-.213,v],[u+.128,y-.213,v],[u+.128,y,z+.051],[u-.128,y,z+.051],
      [0,.962,.269],i===1?mul(copper,.72+.235*seed()):mul(boards,.711+.478*seed()),i===1?CANVAS_CLOTH:TIMBER);
     if(i===1)box(u,y-.257,v,.248,.119+seed()*.067,.033,mul(copper,.839),CANVAS_CLOTH)
    }
    for(const f of sides)bar([door+.689*f,ht-.174,z+.077],[door+.689*f,ht+.21,z+.833],.071)
   }
   if(i===1||i===2||i===6){
    wood(a,b-.461,z+.269,.886,.156,.303,boards);
    for(let k=-1;k<=1;k++){
     const q=a+k*.259;
     undergrowth(4,q,z+.28,.362,b-.382,.99,q,z,false);
     blossom(q,b-.322,z+.352,.242,k?rose:chalk,seed)
    }
   }
   const u=door+(i%2?-1:1)*.526;
   wood(u,ht+.192,z+.202,.091,.084,.404);
   lantern(u,ht-.085,z+.372);
   const ax=x+(i%2?-1:1)*(half-.296);
   barrel(ax,z+.484,.827);
   if(i%3===0)barrel(ax+(i%2?-.512:.512),z+.573,.636);
   if(i===0||i===3||i===5){
    const u=x+(i%2?1:-1)*(half-.204);
    for(let j=0;j<5;j++)wood(u,.094+.134*j,z+.241,.664-.06*seed(),.124,.435-.12*seed(),mul(boards,.827+.265*seed()))
   }
   if(i%3!==2){
    const chimney=x+half*.562;
    rock(chimney,h-.397,cx-.243,.404,1.568,.417);
    rock(chimney,h+.372,cx-.243,.511,.142,.534);
    post(chimney,cx-.243,h+.449,.281,.127,.104,oak)
   }
  }
 }
 // A windlass well. The path goes around both the crank and the rope.
 function well(x,z){
  post(x,z,.251,.033,.711,0,[.134,.286,.288]);
  for(let j=0;j<12;j++){
   const u=tau*j/12,p=(i,r,y)=>[x+r*Math.cos(i),y,z+r*Math.sin(i)];
   const v=u+tau/12-.015;
   for(const [h,b,r] of [[.015,.611,.735],[.609,.744,.819]]){
    const c=mul(b>.7?chalk:stone,.82+(j%3)*.093);
    quad(p(u,r,h),p(v,r,h),p(v,r,b),p(u,r,b),[Math.cos(u+.25),0,Math.sin(u+.25)],c,STONE);
    quad(p(u,r,b),p(v,r,b),p(v,.522,b),p(u,.522,b),up,c,3)
   }
  }
  for(const f of sides){
   wood(x+f*.64,1.074,z,.131,2.137,.154,beamWood);
   const peak=[x,2.421,z-.717],end=[x+f*1.058,1.902,z-.717];
   quad(end,plus(end,[0,0,1.434]),plus(peak,[0,0,1.434]),peak,unit([f*.492,1,0]),[.58,.282,.15],ROOF,[0,0,1.49,1.14]);
   bar(plus(end,[0,0,1.434]),plus(peak,[0,0,1.434]),.112);
   bar(end,plus(end,[0,0,1.434]),.079)
  }
  wood(x,1.436,z,1.734,.138,.151);
  for(let j=-3;j<=3;j++)trim(x+j*.061,1.436,z,.051,.214,.223,cedar);
  bar([x,1.435,z+.088],[x,.353,z+.088],.031,cedar);
  wood(x+.852,1.251,z,.056,.48,.08,beamWood);wood(x+.931,1.011,z,.246,.062,.081)
 }
 function laundry(x,z,len,phase){
  const p=t=>[x+len*t,2.105-.376*Math.sin(t*Math.PI),z+.529*t];
  for(const t of [0,1]){
   const [u,h,v]=p(t);
   wood(u,h/2,v,.094,h+.217,.091);
  }
  const colours=[chalk,copper,rose,[.976,.678,.267],blue];
  for(let j=0;j<6;j++){
   const l=j/6,r=(j+1)/6;
   bar(p(l),p(r),.028,beamWood);
   const a=p(l+.023),b=p(r-.015),c=colours[(j+phase)%5];
   const drop=(j+phase)%2?.749:.523;
   const corner=(u,f)=>{
    const q=p(mix(l+.023,r-.015,u));
    return plus(q,[0,-f*(drop+.045*u+.039*Math.sin(3.14*u)),.054*Math.sin(9.42*u)+.135*f])
   };
   for(let k=0;k<5;k++){
    const u=k/5,v=(k+1)/5;
    quad(corner(u,1),corner(v,1),corner(v,0),corner(u,0),face,mul(c,.788+.206*Math.sin(7*u)),CANVAS_CLOTH);
    if(j%2===0)quad(plus(corner(u,.88),[0,0,.011]),plus(corner(v,.88),[0,0,.011]),plus(corner(v,.8),[0,0,.011]),plus(corner(u,.8),[0,0,.011]),face,lime,3)
   }
   for(const q of [a,b])wood(q[0],q[1],q[2]+.01,.042,.119,.044,cedar)
  }
 }
 // Stone villas echo the castle's high slate roof and gilded finials.
 function villa([x,z,w,d,h],i){
  const tile=[blue,copper,[.492,.254,.189],[.253,.331,.464]][i];
  const start=geo.length;
  building(0,x,z,h,0,1.045,false,false,i===1||i===2?'lodge':'guild');
  // The riverfront houses have a lower roofline and planted galleries.
  for(let k=start;k<geo.length;k+=12){
   if(geo[k+8]===ROOF){
    for(let j=0;j<3;j++)geo[k+9+j]=tile[j]*1.164
   }else if(geo[k+8]===LIMEWASH&&i<2){
    for(let j=0;j<3;j++)geo[k+9+j]=chalk[j]*1.098
   }
  }
  if(i>=2){
   for(const f of sides){
    const a=x+f*1.621;
    rock(a,.428,z+.333,.231,.856,.433,chalk);
    lantern(a,1.298,z+.47);
    const y=h*.383;
    trim(a,y,z+.769,1.019,.156,.232,copper);
    for(let j=-2;j<=2;j++){
     const u=a+.191*j;
     undergrowth(4,u,z+.751,.374,y+.059,.936,u,z,false);
     blossom(u,y+.128,z+.823,.234,j%2?chalk:rose,plantRandom(u,z))
    }
   }
   return
  }
  const side=i%2?1:-1,u=x+side*(w*.5-.396),v=z-.262;
  const top=h*.742;
  post(u,v,0,top,.799,.748,chalk,STONE,12);
  for(const y of [.31,1.836,top-.17])post(u,v,y,.157,.846,.852,stone,STONE,12);
  for(const b of [1.145,top-.983])for(const a of [-.849,0,.849]){
   const p=(du,dy,r)=>[u+Math.sin(a)*r+Math.cos(a)*du,b+dy,v+Math.cos(a)*r-Math.sin(a)*du];
   const n=[Math.sin(a),0,Math.cos(a)];
   quad(p(-.216,-.41,.782),p(.216,-.41,.782),p(.216,.41,.782),p(-.216,.41,.782),n,pane,LEADED);
   for(const s of sides){
    bar(p(s*.238,-.437,.79),p(s*.238,.413,.79),.068,stone,3);
    bar(p(-.287,.439*s,.79),p(.287,.439*s,.79),.085,stone,3)
   }
   bar(p(0,-.424,.805),p(0,.418,.805),.036,iron,3)
  }
  for(let j=0;j<12;j++){
   const p=(n,r,y)=>[u+Math.sin(n*tau/12)*r,y,v+Math.cos(n*tau/12)*r];
   const a=(j+.5)*tau/12;
   for(const [r,R,y,t] of [[1.029,.767,top,top+.443],[.767,.037,top+.443,h+.764]])
    quad(p(j,r,y),p(j+1,r,y),p(j+1,R,t),p(j,R,t),unit([Math.sin(a),(r-R)/(t-y),Math.cos(a)]),tile,ROOF,[0,0,.529,t-y]);
   if(!(j%3))bar(p(j,.789,top+.425),p(j,.066,h+.747),.037,gold,3)
  }
  post(u,v,h+.731,.334,.094,.016,gold);
  const balcony=z+.842;
  rock(x,2.16,balcony-.275,w*.574,.152,.942,chalk);
  for(const y of [2.272,2.798])trim(x,y,balcony+.19,w*.523,.071,.064,y>2.6?gold:iron);
  for(let j=-7;j<=7;j++){
   const a=x+w*.0183*j;
   trim(a,2.517,balcony+.19,.033,.521,.041,iron);
   if(j%2)trim(a,2.579,balcony+.19,.062,.104,.067)
  }
  for(const s of sides){
   const a=x+s*w*.263;
   rock(a,1.127,balcony+.072,.166,2.22,.15,chalk);
   rock(a,.197,balcony+.072,.283,.39,.269);
   lantern(a,1.631,balcony+.231)
  }
 }
 // Two tiers of falling water, a brass lily and a compass in the paving.
 function fountain(x,z){
  const p=(a,r,h)=>[x+Math.sin(a)*r,h,z+Math.cos(a)*r];
  for(let j=0;j<24;j++){
   const a=j*tau/24,b=(j+1)*tau/24;
   const inlay=j%3===0?gold:chalk;
   quad(p(a,1.857,.021),p(b,1.857,.021),p(b,2.687,.021),p(a,2.687,.021),up,j%2?blue:stone,3);
   tri(p(a,1.896,.026),p(b,1.896,.026),p((a+b)/2,j%3===0?2.671:2.324,.026),up,inlay,3);
   bar(p(a,2.703,.027),p(b,2.703,.027),.047,brass,3);
   bar(p(a,1.438,.493),p(b,1.438,.493),.164,chalk,STONE)
  }
  for(const [y,h,r,R,c] of [[.002,.123,1.624,1.541,stone],[.123,.101,1.474,1.628,chalk],
   [.224,.203,1.421,1.486,stone],[.385,.022,1.375,0,water],[.407,.249,.542,.317,chalk],
   [.65,.44,.272,.177,stone],[1.077,.309,.202,.792,chalk],[1.386,.099,.842,.858,gold],
   [1.485,.016,.829,0,water],[1.494,.358,.157,.119,brass],[1.836,.34,.113,.022,gold]])
   post(x,z,y,h,r,R,c,c===water?66:c===stone?STONE:3,24);
  for(let j=0;j<8;j++){
   const angle=j*tau/8;
   const arc=(f,upper)=>upper?p(angle,.05+f*.664,1.892+f*(1.318-1.734*f)):p(angle,.743+f*.473,1.492+f*(.483-1.608*f));
   for(let k=0;k<8;k++)for(const high of [false,true])
    bar(arc(k/8,high),arc((k+1)/8,high),high?.034:.065,water,66);
   bar(p(angle,.038,1.671),p(angle,.239,1.986),.072,gold,3)
  }
 }
 const water=[.227,.671,.714],brass=[.77,.469,.209];
 // Low garden walls have full collision along their length. The gates
 // stay open toward both the main avenue and the river walk.
 function garden(x,z,width,tall){
  plan.block(x,z,width*.5+.092,.474);
  shade(x,z,width*.623,.75);
  piece(x,z,width+1,()=>{
   const rand=plantRandom(x,z);
   rock(x,.159,z,width,.318,.713);
   rock(x,.331,z,width+.087,.074,.786,chalk);
   for(const f of sides){
    const u=x+f*(width*.5-.08);
    rock(u,.407,z,.354,.814,.477);
    rock(u,.816,z,.439,.089,.539,chalk);
    if(tall)lantern(u,1.059,z);else post(u,z,.87,.236,.137,.031,gold)
   }
   for(let j=0;j<width*3;j++){
    const u=x-width*.5+.196+j*.291,v=z+.117*(rand()-.5);
    const size=.473+.134*rand();
    undergrowth(3,u,v,size,.342,1.151,u,z,false);
    for(let k=0;k<3;k++)blossom(u+.124*(k-1),.429,v+.161*rand(),size*.857,k===0?chalk:mul(rose,1.57),rand)
   }
   if(tall){
    for(let j=1;j<width*4;j++){
     const u=x-width*.5+j*.25;
     trim(u,.711,z-.269,.036,.778,.031,iron);
     post(u,z-.269,1.095,.15,.059,0,gold,3,4)
    }
    trim(x,.936,z-.269,width,.063,.051,iron)
   }
  })
 }
 for(const ward of plan.wards){
  const rich=ward===east;
  ward.houses.forEach((house,i)=>{
   const [x,z,w,d,h]=house;
   entrances.push([x,z,w*.5,h,x,z+1]);
   shade(x,z+.098,w*.66,.967);
   piece(x,z,Math.hypot(w,d)+1,()=>rich?villa(house,i):rowHouse(house,i))
  });
  const [x,z]=ward.centre;
  shade(x,z,rich?2.169:1.524,rich?1.976:1.246);
  piece(x,z,3,()=>rich?fountain(x,z):well(x,z))
 }
 for(const [x,z,len,i] of [[-25.317,-11.966,3.508,0],[-18.155,-7.509,3.592,2],[-31.679,-7.228,3.261,3]]){
  plan.block(x,z,.143,.143);plan.block(x+len,z+.529,.143,.143);
  piece(x,z,len+.65,()=>laundry(x,z,len,i))
 }
 for(const s of sides){
  garden(31+s*3.687,-26.571,2.811,true);
  garden(31+s*4.156,-23.629,2.023,false);
  garden(31+s*2.211,-17.418,1.597,false);
  garden(31+s*5.531,s>0?-17.171:-16.552,1.72,false);
  for(const v of [-25.561,-19.916]){
   const u=31+s*2.637;
   plan.block(u,v,.222,.222);
   piece(u,v,2,()=>{
    rock(u,.216,v,.414,.432,.399);
    trim(u,1.114,v,.115,1.456,.112,iron);
    for(const f of sides){
     bar([u,1.347,v],[u+.317*f,1.844,v],.063,iron,3);
     lantern(u+.317*f,2.067,v)
    }
    post(u,v,1.829,.466,.093,0,gold)
   })
  }
 }
}

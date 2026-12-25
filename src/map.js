// Four tileable 128px paintings: roof, sawn oak, limewash and masonry.
// The independent alpha plane carries a soft shadow pattern from the high
// canopy. Generate once, without consuming the town's placement RNG.
function townAtlas(){
 const size=256,data=new Uint8Array(size*size*4);
 const frac=x=>x-Math.floor(x),hash=(x,y)=>frac(Math.sin(x*147.81+y*31.43)*31257.37);
 const bell=d=>Math.exp(-d*d);
 for(let v=0;v<size;v++)for(let u=0;u<size;u++){
  const x=u%128,y=v%128,i=(v*size+u)*4;
  const a=hash(x,y),b=hash(x>>2,y>>1);
  let l=1,r=1,g=1,s=1;
  if(v<128&&u<128){
   // Eight texels across a scalloped tile. Stagger the drip edge and
   // continue into the preceding row at the two exposed corners.
   const row=y>>3,ty=y%8,off=(x+(row%2)*4)&127,tx=off%8;
   const side=Math.min(tx,7-tx);
   const gap=side===0?2:side===1?1:0;
   const seed=hash(off>>3,row),fleck=hash(off>>1,y>>1);
   const heat=hash(off>>3,row>>1);
   l=.702+.241*seed+.113*fleck+.11*(a-.47);
   if(ty<gap)l*=.61;
   else if(ty===gap)l*=.485;
   else if(ty===gap+1)l*=.762;
   else if(tx===0)l*=.621;
   else if(tx===1||ty===6)l+=.137;
   else if(ty===7)l+=.102;
   r=.968+.085*heat;g=.808+.339*heat;s=.826+.331*heat;
   if(seed>.928){r=.898;g=.979;s=1.14}
   if(seed<.102){r=.978;g=1.135;s=.895}
  }else if(v<128){
   const groove=x+.7*Math.sin(.098*y+x*.18)+1.34*Math.sin(.0491*y+x*.071);
   const knot=bell(Math.hypot(((x+11)%32-16)*.31,((y+7)%64-32)*.132));
   const line=Math.floor(groove+knot*4.35);
   l=.676+.325*hash(line,7)+.093*a+.119*hash(line,y>>4);
   if(frac(groove*.176+knot*.664)<.14)l*=.692;
   if(knot>.82)l*=.52;
   r=1.08;s=.901;
  }else if(u<128){
   const dust=hash(x>>3,y>>3);
   l=.809+.087*a+.121*b+.127*dust;
   if(dust<.23&&b<.23){l*=.69;s=.84}
   if((x+Math.floor(Math.sin(y*.43)*1.7)+(y>>2))%37===0&&dust<.36)l*=.734
  }else{
   const row=y>>3,off=(x+(row%2)*8)%128,X=off%16,Y=y%8;
   const seed=hash(off>>4,row);
   l=.674+.447*seed+.125*(a-.5)+.096*b;
   if(!X||!Y||((X===1||X===15)&&(Y===1||Y===7)))l*=.57;
   else if(Y===1&&a>.16)l+=.181;
   else if(Y===7||X===1)l*=.757;
   if(b>.84&&seed<.28){r=.75;g=.918;s=.69}
  }
  data[i]=Math.min(255,Math.round(183*l*r));
  data[i+1]=Math.min(255,Math.round(183*l*g));
  data[i+2]=Math.min(255,Math.round(183*l*s));
  const f=(u/256-.5)*10.5,t=v*Math.PI/128;
  const streak=f+.053*Math.sin(t*5)+.016*Math.sin(t*17);
  const opening=.347*bell(streak/1.986)+.505*bell((streak+.64)/.297)+.704*bell((streak-.37)/.154)
    +.467*bell((streak+1.872)/.245)+.274*bell((streak-2.41)/.52)+.417*bell((streak+2.377)/.09);
  const leaves=.737+.104*Math.sin(7*streak+t)+.12*Math.sin(17.4*streak-.2*Math.sin(t*7))+.133*Math.cos(3*t-1.47*streak);
  data[i+3]=Math.round(255*Math.min(1,opening*leaves))
 }
 return {size,data}
}

function makeMaterial(){
 const b=document.createElement('canvas');b.width=b.height=256;
 const g=b.getContext('2d');g.imageSmoothingEnabled=false;
 const rgb=(a,q)=>'rgb('+a.map(c=>Math.max(0,Math.round(c*q))).join(',')+')';
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 rect(0,0,128,128,'#716f25');
 for(let i=0;i<3850;i++){
  const x=rnd()*128|0,y=rnd()*128|0,q=range(.55,1.42),a=pick([[99,112,39],[119,128,38],[137,135,47],[91,98,29],[109,119,46]]);
  rect(x,y,2+(rnd()*3|0),1+(rnd()*3|0),rgb(a,q));rect(x+1,y,1,2,rgb(a,q*1.07));
 }
 for(let i=0;i<3500;i++){
  const x=rnd()*128|0,y=rnd()*128|0;
  rect(x,y,1,1+(rnd()*2|0),rgb([152,151,51],range(.43,1.36)));
 }
 g.save();g.beginPath();g.rect(128,0,128,128);g.clip();rect(128,0,128,128,'#363329');
 for(let y=0;y<128;y+=8)for(let x=128+(y%16?-8:0);x<256;x+=16){
  let c=pick([[140,132,115],[152,141,121],[118,115,102],[163,156,142],[122,117,109],[127,117,89]]),q=range(.65,1.25);
  let w=rnd()<.4?8:16;
  for(let xx=x;xx<x+16;xx+=w){
   rect(xx,y+1,w-1,6,rgb(c,q));rect(xx+1,y,w-3,7,rgb(c,q));rect(xx+1,y+6,w-2,1,rgb(c,q*.71));rect(xx+1,y+1,w-3,1,rgb(c,q*1.19));
   for(let i=0;i<13;i++)rect(xx+(rnd()*(w-2)|0),y+1+(rnd()*5|0),1+(rnd()*3|0),1,rgb(c,q*range(.63,1.34)));
  }
 }
 g.restore();
 rect(0,128,128,128,'#935e38');
 for(let x=0;x<128;x++){
  const a=pick([[149,111,79],[144,104,68],[158,129,92],[117,80,55]]),m=range(.84,1.06);
  for(let y=128;y<256;y+=8)rect(x,y,1,8,rgb(a,m*range(.92,1.06)));
  for(let q=0;q<6;q++)rect(x,128+(rnd()*124|0),1,2+(rnd()*9|0),rgb(a,m*range(.52,1.25)));
 }
 rect(128,128,128,128,'#57584a');
 for(let i=0;i<3000;i++){
  let x=128+(rnd()*128|0),y=128+(rnd()*128|0);
  let a=pick([[114,106,83],[110,113,103],[91,92,72],[143,132,89]]),q=range(.51,1.42);
  rect(x,y,1+(rnd()*9|0),3+(rnd()*6|0),rgb(a,q));rect(x,y,3,1,rgb(a,q*1.27));
 }
 return b
}
let geo=[];
function sceneryPiece(fn){
 const start=geo.length/12;
 fn();
 (geo.ranges??=[]).push([start,geo.length/12-start])
}
const white=[1,1,1],mul=(c,f)=>c.map(k=>k*f);
function quad(a,b,c,d,normal,color,id=3,uv=[0,0,1,1]){
 const [x,y,r,s]=uv;
 for(const [p,u,w] of [[a,x,s],[b,r,s],[c,r,y],[a,x,s],[c,r,y],[d,x,y]])geo.push(...p,...normal,u,w,id,...color)
}
function box(x,y,z,w,h,d,col,id=2){
 const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,f=z+d/2,k=z-d/2;
 const u=[0,0,Math.max(.085,w*.37),Math.max(.12,d*.37)],v=[0,0,w*.41,h*.41];
 quad([l,t,f],[r,t,f],[r,t,k],[l,t,k],[0,1,0],col,id,u);
 quad([l,b,f],[r,b,f],[r,t,f],[l,t,f],[0,0,1],col,id,v);
 quad([r,b,k],[l,b,k],[l,t,k],[r,t,k],[0,0,-1],col,id,v);
 for(let [x0,sg] of [[l,-1],[r,1]])quad([x0,b,f],[x0,b,k],[x0,t,k],[x0,t,f],[sg,0,0],mul(col,.83),id,[0,0,d*.4,h*.41]);
}
function beam(p,q,width,col,id=2){
 const d=q.map((v,i)=>v-p[i]),m=Math.hypot(...d),a=d.map(v=>v/m);
 const u=Math.abs(a[2])>.999?[1,0,0]:[-a[1],a[0],0].map(v=>v/Math.hypot(a[0],a[1]));
 const b=[-a[2]*u[1],a[2]*u[0],a[0]*u[1]-a[1]*u[0]];
 const F=(s,t,o)=>o.map((v,i)=>v+width*.5*(s*u[i]+t*b[i]));
 for(let s of [-1,1]){
  quad(F(s,-1,p),F(s,1,p),F(s,1,q),F(s,-1,q),mul(u,s),col,id,[0,0,width*.5,m*.35]);
  quad(F(-1,s,p),F(1,s,p),F(1,s,q),F(-1,s,q),mul(b,s),mul(col,.85),id,[0,0,width*.5,m*.35]);
 }
}
function card(x,y,z,w,h,id,color,uv=[0,0,1,1],wind=0){
 // Store a signed distance from the centre on small rock cutouts.
 // The vertex shader rotates them with the camera without rebuilding the map.
 if(id===14){
  const [u,v,r,s]=uv;
  for(const [sign,dy,a,b] of [[-1,0,u,s],[1,0,r,s],[1,h,r,v],[-1,0,u,s],[1,h,r,v],[-1,h,u,v]]){
   geo.push(x,y+dy,z,sign*w*.5,1,wind,a,b,id,...color)
  }
  return
 }
 const dx=w*.5*rightX,dz=w*.5*rightZ;
 quad([x-dx,y,z-dz],[x+dx,y,z+dz],[x+dx,y+h,z+dz],[x-dx,y+h,z-dz],[0,1,wind],color,id,uv)
}
const plantRects=[[0,10,512,552],[584,5,976,554],[1080,0,1504,555],[4,681,510,990],[536,674,986,995],[1014,696,1536,1002]];
const trees=[],beds=[],plants=[],architecture=[],castShadows=[],lanterns=[];
function shadow(x,y,z,w,d,a=.61,id=8){
 quad([x-w,y,z+d],[x+w,y,z+d],[x+w,y,z-d],[x-w,y,z-d],[0,1,0],[a,a,a],id,[-1,-1,1,1])
}
function plant(k,x,z,h,y=0,tone=1,skip=false){
 const [u,v,r,s]=plantRects[k],w=(r-u)/(s-v)*h,flip=rnd()>.5;
 const color=mul([range(.94,1.03),range(.94,1.03),range(.92,1.08)],tone);
 // Retain the scatter seed when a tree is supplied by the editor.
 if(skip)return;
 if(k<3)trees.push([k,x,z,h,y,tone]);
 else if(k===3||k===4)beds.push([k,x,z,h,y,tone]);
 else plants.push([x,y-.024-h*.068,z,w,h*1.068+.024,14,color,[(flip?r:u)/1536,v/1024,(flip?u:r)/1536,s/1024],0]);
 if(h>.44&&z>-19)castShadows.push([x,y+.022,z,w*.54,Math.min(w*.235,1.35),.46]);
}
const entrances=[];
function house(k,x,z,h,y=0,q=1,door=null){
 const w=k===1?3.18*h/8.38:k===0?5.22*h/5.42:4.85*h/5.62;
 if(door)entrances.push([x,z,w*.5,h,...door]);
 architecture.push([k,x,z,h,y,q]);
 for(let i=-2;i<=2;i++)castShadows.push([x+i*w*.155,y+.018,z-.12,w*.258,.606,.427]);
}
function lamp(x,y,z,h){
 box(x,y+h*.5,z,.136,h,.136,[.64,.62,.62]);box(x,y+h-.02,z,.32,.08,.30,[.24,.16,.11],3);
 box(x,y+h+.137,z,.205,.286,.205,[2.1,1.3,.42],11);box(x,y+h+.305,z,.33,.10,.33,[.20,.15,.12],3);
 box(x,y+h+.405,z,.16,.10,.16,[.57,.38,.19],3);
 for(let s of [-1,1])box(x+.10*s,y+h+.13,z+.112,.022,.33,.028,[.23,.12,.07],3);
 lanterns.push([x,y+h+.144,z+.16])
}
function fence(x1,x2,z0){
 const steps=Math.round((x2-x1)/1.3);
 for(let i=0;i<=steps;i++){
  const x=mix(x1,x2,i/steps);box(x,.43,z0,.15,.9,.14,[.59,.55,.51]);
  if(i!==steps)for(let y of [.36,.72])box(x+.5*(x2-x1)/steps,y,z0+.053,(x2-x1)/steps,.098,.085,[.85,.80,.7]);
 }
}
const bank=z=>4.1+Math.min(2.1,Math.max(0,(Math.abs(z)-1.52)*.35))+.26*Math.sin(z*1.07)+.14*Math.cos(1.8*z);
const edge=(z,s)=>s*bank(z)+(z< -2?.72*Math.sin((z+2)*.41):0);
const deck=x=>.076+Math.max(0,.23*(1-(x/4.5)**2));
// Shared by the demo and the editable template.
const grove=[
 [0,-8.05,-3.87,7.13,1],
 [1,-11.62,-5.52,6.3,0.8],
 [2,-7.22,-7,5.15,0.9],
 [1,6.81,-10,6.71,0.7],
 [2,12.63,-4.31,5.56,0.98],
 [1,13.63,-5.6,5.12,0.7],
 [0,-13.06,8.75,3.02,0.44],
 [1,11.74,9.7,3.4,0.49],
 [0,19.14,8.74,2.74,0.4],
 [2,-10.93,8.62,3.3,0.58],
 [1,-19.42,8.4,2.71,0.4],
 [0,7.24,10.2,3.63,0.53],
 [0,-6.66,10.67,3.8,0.48],
 [5,-5.65,3.23,1.15,0.95],
 [4,-7.23,1.9,0.88,1],
 [3,-4.91,-1.63,0.82,1],
 [5,6.04,-3.38,0.63,0.9],
 [4,5.27,1.94,0.8,1],
 [5,6.5,3.11,1.45,1],
 [2,-18.63,-3.5,6.2,0.95]
];
const streetFences=[[10.4,14.1,-2.25],[-17.1,-15.28,-2.35],[-12.88,-10.6,-2.35],[8,14.6,3.73],[-15.3,-9.4,3.67]];
const streetLights=[[9.48,-4.52,1.42],[-13.84,-5.6,1.54],[15.45,-4.13,1.58]];
const streetHouses=[
 [0,8.80,-5.16,4.83,[8.15,-3.8]],
 [1,15.95,-6.54,7.79,[16,-4]],
 [2,-15.2,-6.53,5.15,[-14,-4]]
];
const foregroundHouses=[[1,14.19,7.98,3.60],[-1,-15.07,8.04,3.62]];
function makeMap(plan=null){
 // River bed, terraced banks, rock faces and cobble road.
 for(let s of [-1,1]){
  for(let i=-30;i<29;i++){
   let z=i*.5,k=z+.5,a=edge(z,s),b=edge(k,s),x=58*s;
   quad([a,0,z],[x,0,z],[x,0,k],[b,0,k],[0,1,0],white,0);
   quad([a,-2,z],[b,-2,k],[b,0,k],[a,0,z],[-s,.1,0],white,9,[i*.132,0,(i+1)*.132,.64]);
   if(Math.abs(z)>1.43){
    const hh=range(.4,1.35);
    box(a+s*.017,-hh/2-.05,z,.38,hh,.64,[.9,.95,.82],1);
    box(a+s*.02,-.095,z,.42,.18,.60,[.72,.8,.6],0);
    if(rnd()<.53)plant(3,a+s*.3,z,range(.41,.88),.03);
    if(rnd()<.4)plant(5,a-s*.38,z,range(.43,1.33),-1.66,.7)
   }
  }
 }
 quad([-55,0,-15],[55,0,-15],[55,0,-74],[-55,0,-74],[0,1,0],white,0);
 quad([-24,-2,-15],[24,-2,-15],[24,0,-15],[-24,0,-15],[0,0,1],white,1,[0,0,12,.7]);
 for(let i=-11;i<11;i++){
  let z=-15+rnd(),x=i*1.4;
  plant(5,x,z,range(.65,1.55),-.21);
  plant(3,x,-15.2,range(.54,.97));
 }
 // Preserve the exact board colours from the old west-bank seed.
 if(plan){geo=[];castShadows.length=0;plants.length=0;beds.length=0}
 const ground=mesh();
 quad([-13,-1.7,16],[13,-1.7,16],[13,-1.7,-16],[-13,-1.7,-16],[0,1,0],white,4);
 const water=mesh();
 // Individual bridge boards with through bolts, beams, braces and ropes.
 for(let i=0;i<32;i++){
  const x=(i-15.5)*.28125,h=deck(x);
  box(x,h-.082,0,.267,.16,range(2.36,2.51),mul([1.04,1.03,.98],range(.91,1.09)));
  box(x-.105,h+.003,0,.022,.012,2.37,[.86,.73,.52],3);for(let s of [-1,1])box(x,h+.008,s*.945,.065,.041,.065,[.28,.22,.18],3);
 }
 // Keep the deck in the underlay. Posts and ropes can then fade in
 // front of an actor without exposing the river through the floor.
 const deckCount=geo.length/12;
 for(let s of [-1,1]){
  box(0,-.17,s*.9,8.94,.22,.244,[.63,.54,.48]);
  for(let x of [-4.2,-3.7,3.7,4.2]){
   box(x,-.28,s*1.067,.21,2.66,.228,[.84,.8,.76]);
   for(let y of [.82,.91,.36])box(x,y,s*1.067,.229,.051,.24,[.34,.26,.18],3);
  }
  for(let side of [-1,1]){
   beam([4.2*side,-1.1,s*1.06],[2.55*side,-.18,s*1.06],.189,[.83,.84,.88]);
   beam([4.12*side,.89,s*1.14],[5.13*side,.07,s*1.14],.13,[.91,.86,.82]);
  }
  for(let sg of [-1,1]){
   beam([sg*3.71,.96,s*1.095],[sg*2.89,.035,s*1.095],.12,[.65,.61,.62]);
   beam([sg*4.27,-.01,s*1.095],[sg*3.72,.99,s*1.095],.09,[.54,.50,.53]);
   for(let y of [.65,.71,.77,.82,.88])box(sg*3.72,y,s*1.068,.24,.039,.26,[.49,.32,.17],3)
  }
  for(let i=0;i<25;i++){
   const anchor=j=>[mix(-3.7,3.7,j/25),.73-Math.sin(j*pi/25)*(s>0?.53:.36),s*1.134];
   beam(anchor(i),anchor(i+1),.043,[.8,.59,.32],3);
  }
 }
 lamp(-4.34,deck(4.3),1.14,1.51);lamp(4.34,deck(4.3),-1.13,1.51);
 geo.ranges=[[deckCount,geo.length/12-deckCount]];
 const bridge=mesh();bridge.deckCount=deckCount;
 if(plan)return buildTown(plan,bridge);
 if(!sceneData)for(const [k,x,z,h,door] of streetHouses)house(k,x,z,h,0,1,door);
 house(3,-2.4,-16.63,4.45,.03,.91);house(2,4,-17.6,3.7);
 house(2,-9.8,-15.8,4.76,0,.78);house(1,-5.9,-22.4,7.8,0,.88);house(0,1.3,-24,5.23);house(2,8,-22,4.7);
 house(2,23.4,-6.3,4.82,0,.85);house(2,-24,-3.87,5.36);
 if(!sceneData){
  streetFences.forEach(a=>fence(...a));
  for(const [x,z,h] of streetLights)lamp(x,0,z,h)
 }
 const memo=seed;
 for(let i=0;i<24;i++){
  const x=range(-6.4,6.4),z=range(-14.7,-12.8);
  plant(5,x,z,range(1.17,2.02),-1.86,range(.66,.95));
  if(i%3===0)plant(4,x,-14.27,range(.67,1.54),-.48,.77)
 }
 for(let i=0;i<26;i++){
  let z=range(-11,-4),s=pick([1,-1]);plant(5,s*range(4.3,6.15),z,range(.53,1.65),-1.73,range(.66,.93))
 }
 for(let s of [-1,1])for(let i=0;i<10;i++)plant(5,s*range(4.05,5.33),range(2.2,5.5),range(.69,1.82),-1.74,.68);
 for(let i=0;i<11;i++){let z=range(-12.3,-9.7),x=range(-5.7,-3.7);plant(3,x,z,range(.52,1.2),-1.76,.69)}
 for(let x of [-3.44,-.4]){
  box(x,-1.02,-11,.181,1.7,.19,[.67,.59,.56]);
  box(x,-1.02,-13,.181,1.7,.19,[.67,.59,.56]);
 }
 for(let j=0;j<20;j++)box(-1.86,-.26,-11.12-j*.21,3.57,.12,.19,[.64,.67,.72]);
 for(let s of [-1,1]){
  for(let i=0;i<21;i++){
   const x=s*range(4.5,19),z=range(.7,1.53)*pick([1,-1]);
   if(z<0&&(Math.abs(x-8)<1||Math.abs(x+14)<1))continue;
   plant(3,x,z,range(.09,.29),.008,.84)
  }
 }
 for(let [x,z,h] of [[-3.4,-11,.4],[-.4,-11,.45],[-3.4,-13.4,.65],[-.4,-13.4,.72]])box(x,-.26+h/2,z,.19,h,.19,[.65,.57,.48]);
 for(let x of [-4.29,4.29]){
  for(let z of [-1.064,1.064]){
   box(x,.92,z,.255,.07,.261,[.15,.12,.1],3);
   for(let sign of [-1,1])box(x+.074*sign,.92,z+.14,.033,.035,.035,[.71,.64,.51],3)
  }
 }
 seed=memo;
 const fixtures=mesh();
 architecture.forEach(a=>sceneryPiece(()=>building(...a)));
 const buildings=mesh();
 // Draw the near side of the street separately so passing under an eave
 // never hides the group. These buildings stay outside the walkable area.
 if(!sceneData)foregroundHouses.forEach(a=>cornerHouse(...a));
 const corners=mesh();
 // Local and distant tree lines. Keep the sight line to the inn and to the river clear.
 for(let i=0;i<218;i++){
  let x=range(-46,46),z=range(-54,-24);
  plant(pick([0,1,1,1,1,1,2]),x,z,range(4.1,10.55)+Math.sin(x*.34)*1.5,0,.71);
 }
 for(let s of [-1,1]){
  for(let i=0;i<52;i++)plant(pick([1,1,0,2,1]),range(7.9,32)*s,range(-19,-10.5),range(4,9.4),0,.75);
  for(let i=0;i<18;i++)plant(pick([0,1,2]),range(19,31)*s,range(8.4,12.4),range(2.3,3.45),0,.39);
  for(let i=0;i<98;i++){
   let x=range(4.8,23.5)*s,z=range(-11.2,11.4);
   if(Math.hypot(x-7.96,z+3.06)<1.62||Math.abs(z)<1.64||Math.abs(x)<bank(z)+.18||(z<0&&((Math.abs(x-8.3)<1.31)||(Math.abs(x+14.1)<.94)||Math.abs(x-16)<1.14)))continue;
   plant(pick([3,3,3,3,3,4,4,5]),x,z,range(.22,.96),0,z>4?.77:1);
  }
 }
 for(const [k,x,z,h,q] of grove)plant(k,x,z,h,0,q,!!sceneData&&k<3);
 // Spread the grass in broad stands with small openings, leaving the lane readable.
 for(let i=0;i<610;i++){
  const x=range(-19,19),z=range(-10,8);
  if(Math.abs(z)<1.2+rnd()*.4||Math.abs(x)<bank(z)+.23||(z<0&&(Math.abs(x-8.4)<1.15||Math.abs(x+14)<1.1||Math.abs(x-16)<1)))continue;
  const stand=.5+.24*Math.sin(x*1.58+z)+.26*Math.sin(z*2.72-x*.53);
  const h=range(.09,.159)*(.52+stand*1.12);
  const tint=pick([[.454,.622,.283],[.638,.733,.347],[.544,.687,.316]]);
  const rand=plantRandom(x,z);
  if(stand>.29)sward(x,z,h,tint,rand,3+Math.floor(stand*5));
  if(stand>.63)sward(x+.34,z+.12,h*.87,tint,rand,6);
  if(rnd()>.92)blossom(x,0,z,h*1.59,pick([[1.38,1.32,.95],[1,.59,.17],[1.09,.81,.21]]),rand)
 }
 plant(1,19.63,-3.83,7.48,0,.6);plant(2,21.62,-3.26,5.1,0,.74);
 plant(4,5.45,2.31,.81,.025);plant(4,-5.11,1.93,.62,.025);
 plant(4,9.94,-3.4,.96,.021);plant(3,-6.42,-2.4,.7,.047);
 for(let i=0;i<35;i++){
  let x=pick([-1,1])*range(4.7,18.5),z=range(1.57,3.9)*pick([-1,1]);if(z<0&&Math.abs(x-8.25)<1.5)continue;
  let col=pick([[1.33,1.35,1.21],[1.27,.84,.51],[1.4,1.16,.44],[.86,.84,1.2]]);
  const rand=plantRandom(x,z);
  sward(x,z,.213,[.446,.582,.225],rand,14);
  for(let j=0;j<12;j++){
   const xx=x+range(-.38,.38),zz=z+range(-.21,.21),yy=range(.13,.32);
   if(j%3===0)blossom(xx,-.015,zz,yy+.089,col,rand);
  }
 }
 // Only the hand-placed fences have fixed positions in this scene.
 if(!sceneData)for(const [left,right,z] of streetFences){
  const rand=plantRandom(left,z);
  for(let x=left-.29;x<right+.3;x+=.125+rand()*.12){
   const patch=.5+.5*Math.sin(2.3*x+z);
   sward(x,z+rand()*.67-.31,.13+.16*patch,[.446,.593,.262],rand,6)
  }
 }
 // Frame the doorways, leaving a clear gap around each path.
 for(let [x,z,h,k] of [[6.65,-5.66,.92,4],[7.29,-5.45,.48,3],[10.32,-4.31,.57,4],[10.85,-3.88,.83,3],[11.56,-3.75,.58,4],[-10.12,-3.24,.85,4],[-9.18,-3.22,.56,3],[-6.98,-3.02,.65,3],[-8.22,-3.26,.29,3],[13.68,-7.1,.94,4],[17.41,-5.48,.84,4]]){
  plant(k,x,z,h,.01,.91)
 }
 // Soften the far edge of the hamlet and the end of the north street.
 for(let i=0;i<25;i++){
  const x=range(-7.3,7.2);
  plant(pick([3,4,4,5]),x,range(-16.5,-15.12),range(.41,1.23),.01,.79)
 }
 for(let [x,z,h,k] of [[-1.1,-20.2,6.6,1],[1.25,-19.9,4.9,0],[6.27,-17.9,6.9,1],[3.65,-16.14,1,4],[20.15,-6.91,5.4,0],[23.41,-2.89,5.7,1],[26,-6.92,7.9,1],[20.59,5.14,3.87,0],[-21.14,4.83,4.12,1]]){
  plant(k,x,z,h,0,.8)
 }
 for(const [x,z,h,k] of [[6.71,-4.94,.61,4],[7.2,-4.86,.31,3],[10.51,-4.86,.52,4],[11.11,-4.99,.56,3],[-8.91,-3.5,.62,4],[-7.56,-3.11,.49,3],[-8.44,-3.06,.26,3],[12.31,-3.83,.52,3],[13.04,-4.03,.66,4],[19.14,-3.65,.64,3]]){
  plant(k,x,z,h,.013,.916)
 }
 beds.forEach(a=>undergrowth(...a));
 trees.forEach(a=>sceneryPiece(()=>woodyPlant(...a)));
 plants.forEach(a=>card(...a));const vegetation=mesh();
 castShadows.forEach(a=>shadow(...a));const ao=mesh();
 return {ground,water,bridge,buildings,corners,fixtures,vegetation,ao}
}

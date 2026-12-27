// The full valley shares the bridge, house, character and vegetation builders
// with the workshop. Geometry is batched in local cells for street views.
function buildTown(plan,bridge){
 const {block,roads,channels,slope,homes,spans}=plan;
 const rand=plantRandom(124,52),tau=Math.PI*2;
 const wood=[.656,.403,.218],dark=[.315,.224,.192],plaster=[.952,.855,.693],stone=[.567,.578,.534];
 const built=[],plants=[],details=[],groundCells=[];
 const batch=(target,x,z,r,fn)=>target.push({x,z,r,fn});
 function packed(entries){
  const cells=new Map();
  for(const item of entries){
   const a=Math.floor(item.x/10)*10+5,b=Math.floor(item.z/10)*10+5,k=a+128*b;
   if(!cells.has(k))cells.set(k,{x:a,z:b,r:0,items:[]});
   const cell=cells.get(k);
   cell.r=Math.max(cell.r,Math.hypot(item.x-a,item.z-b)+item.r);cell.items.push(item)
  }
  const parts=[];
  for(const {x,z,r,items} of cells.values()){
   const start=geo.length/12;
   for(const item of items)item.fn();
   parts.push({x,z,r,start,count:geo.length/12-start})
  }
  const m=mesh();m.parts=parts;
  if(m.items)for(const part of parts)part.items=m.items.filter(o=>o.start>=part.start&&o.start<part.start+part.count);
  return m
 }
 // A regular height field keeps the shoreline watertight across cell seams.
 // Tessellation is fine enough to retain the old planks and rocky banks.
 const a=-70,b=-63,dx=.5,nx=251,nz=225;
 const terrain=new Float32Array(nx*nz);
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
  const x=a+dx*i,z=b+dx*j;
  const d=x< -12||z>28&&x<30?8:channels(x,z);
  const cliff=slope(x,z);
  terrain[j*nx+i]=d<0?Math.max(-2.88,d*(x>34?2.7:4.85)):cliff
 }
 const vertex=(i,j)=>[a+i*dx,terrain[j*nx+i],b+j*dx];
 // Cut only mixed coastal triangles at the zero of the same distance
 // field used by navigation. Both sides share the interpolated vertices,
 // so a sloping face never replaces half a cell of flat pasture.
 function shoreline(p,q,r){
  const pts=[p,q,r],dry=[],wet=[];
  for(let j=0;j<3;j++){
   const u=pts[j],v=pts[(j+1)%3];
   (u[1]<0?wet:dry).push(u);
   if((u[1]<0)===(v[1]<0))continue;
   const [a,b]=u[1]<0?[u,v]:[v,u];
   const da=channels(a[0],a[2]),db=channels(b[0],b[2]);
   const t=da/(da-db);
   const at=[mix(a[0],b[0],t),0,mix(a[2],b[2],t)];
   dry.push(at);wet.push(at)
  }
  for(const side of [wet,dry])for(let j=2;j<side.length;j++)
   face(side[0],side[j-1],side[j],side===wet?69:0)
 }
 function facet(p,q,r){
  const peak=Math.max(p[1],q[1],r[1]),low=Math.min(p[1],q[1],r[1]);
  const coast=p[0]>40&&p[2]> -42&&p[2]<33;
  if(coast&&low<0&&peak===0){shoreline(p,q,r);return}
  face(p,q,r,low<-.05?(coast?69:28):peak>.082?29:0)
 }
 function face(p,q,r,kind){
  const [x,y,z]=p,dx=q[0]-x,dz=q[2]-z,dy=q[1]-y,rx=r[0]-x,ry=r[1]-y,rz=r[2]-z;
  const n=unit([dy*rz-dz*ry,dz*rx-dx*rz,dx*ry-dy*rx]);
  tri(p,q,r,n,white,kind)
 }
 for(let k=0;k<nx-1;k+=20)for(let l=0;l<nz-1;l+=20){
  batch(groundCells,a+k*.5+5,b+l*.5+5,8,()=>{
   for(let i=k;i<Math.min(nx-1,k+20);i++)for(let j=l;j<Math.min(nz-1,l+20);j++){
    const p=vertex(i,j),q=vertex(i,j+1),r=vertex(i+1,j+1),s=vertex(i+1,j);
    if(Math.max(p[1],q[1],r[1],s[1])< -1.94)continue;
    if((i+j)%2){facet(p,q,s);facet(q,r,s)}else{facet(p,q,r);facet(p,r,s)}
   }
  })
 }
 // Extend the distant ground under the outer edge of the chart.
 quad([-124,-.21,75],[-70,-.21,75],[-70,-.21,-85],[-124,-.21,-85],[0,1,0],[.4,.61,.62],0);
 const fringe=mesh();
 const ground=packed(groundCells);
 quad([-14,-1.7,53],[128,-1.7,53],[128,-1.7,-77],[-14,-1.7,-77],[0,1,0],white,4);
 const water=mesh();
 function hut(k,x,z,h,door,style,i){
  const point=door||[x+(k===1?0:k===0?-.34:k===3?.67:.308),z+.89];
  const width=(k===1?3.18/8.38:k===0?5.22/5.42:4.85/5.62)*h;
  entrances.push([x,z,width/2,h,...point]);
  batch(built,x,z,6,()=>sceneryPiece(()=>{
   building(k,x,z,h,0,1,style==='granary'||style==='weaver',i===0,style)
  }));
  for(const s of [-1,1])castShadows.push([x+s*width*.274,.024,z+.018,width*.4,.656,.44])
 }
 homes.forEach(([k,x,z,h,door,style],i)=>hut(k,x,z,h,door,style,i));
 for(const [l,r,z] of plan.fences)fence(l,r,z);
 for(const [x,z,h] of [...streetLights,[20.85,-10.4,1.57],[18.61,-19,1.48],[32,3.7,1.74],
  [-8.22,11.37,1.42],[-.64,13.64,1.41],[-22.96,20.29,1.58],[5.1,19.69,1.88],[21.16,5.24,1.44],
  [23.95,-.49,1.54],[-25.4,5.83,1.44],[-34.21,-7.05,1.4]])lamp(x,0,z,h);
 // The bridge on the upper river and the bridge on the road north.
 for(const [l,r,b,t] of spans.slice(1,3)){
  const across=r-l>t-b,len=across?r-l:t-b,width=across?t-b:r-l;
  const pt=(u,y,v)=>across?[l+u,y,(b+t)/2+v]:[(l+r)/2+v,y,b+u];
  const planks=Math.ceil(len/.298);
  for(let j=0;j<planks;j++){
   const d=len/planks;
   box(...pt((j+.5)*d,-.042,0),across?d-.012:width+.218,.152,across?width+.218:d-.012,
    mul([.98,.947,.912],.85+rand()*.193),2)
  }
  for(const side of [-1,1]){
   const y=side*(width*.5+.04);
   beam(pt(0,-.14,y),pt(len,-.14,y),.213,dark,TIMBER);
   for(let j=0;j<5;j++){
    const u=(len-.278)*j/4+.14;
    box(...pt(u,-.846,y),.192,2.96,.192,wood,TIMBER);
    box(...pt(u,.618,y),.23,.09,.23,dark,TIMBER);
    if(j)beam(pt(u-(len-.278)*.25,.498,y),pt(u,.498,y),.062,wood,TIMBER)
   }
  }
 }
 // Keep the downstream riverbank and forest seeds stable after splitting off the pier.
 for(let i=0;i<42;i++)rand();
 const local=(x,z,r,fn)=>batch(built,x,z,r,fn);
 // The walking surface must also render in the ground-only view.
 buildHarbour(plan,frustum,local);
 const boardwalk=mesh();
 // A striped market with canvas awnings, wooden crates and fruit.
 function stall(x,z,col){sceneryPiece(()=>marketStall(x,z,col))}
 function marketStall(x,z,col){
  block(x,z,.991,.573);
  // Open on every side. The goods, rails and hems have real depth
  // so the stall also reads from the path behind it.
  const plank=(a,y,b,w,h,d,c=wood,id=TIMBER)=>box(x+a,y,z+b,w,h,d,c,id);
  const rand=plantRandom(x,z);
  for(const s of [-1,1]){
   for(const k of [-1,1]){
    plank(.777*s,.848,.318*k,.078,1.714,.084,dark);
    beam([x+.777*s,1.254,z+.318*k],[x+.522*s,1.576,z+.318*k],.061,wood,TIMBER)
   }
   plank(0,1.521,.536*s,1.984,.083,.067,dark);
   beam([x+.778*s,1.54,z-.62],[x+.778*s,1.914,z],.073,dark,TIMBER);
   beam([x+.778*s,1.54,z+.62],[x+.778*s,1.914,z],.073,dark,TIMBER)
  }
  plank(0,1.917,0,2.102,.094,.098,wood);
  plank(0,.325,0,1.703,.618,.766,dark);
  for(let i=-4;i<=4;i++)plank(i*.184,.321,0,.176,.586,.784,mul(wood,.65+.373*rand()));
  plank(0,.117,0,1.726,.081,.819);
  plank(0,.658,0,1.869,.093,.862);
  for(let j=0;j<7;j++){
   const u=x-.98+j*.28,v=u+.28,t=j%2?plaster:col;
   for(const s of [-1,1]){
    const pt=(a,q)=>[a,1.935-.39*q-.084*Math.sin(q*Math.PI),z+.62*q*s];
    for(let k=0;k<3;k++){
     const a=k/3,b=(k+1)/3,n=unit([0,.62,s*(.39+.25*Math.cos(Math.PI*(a+b)*.5))]);
     quad(pt(u,b),pt(v,b),pt(v,a),pt(u,a),n,t,CANVAS_CLOTH,[j/7,a,(j+1)/7,b])
    }
    plank(u-x+.14,1.468,.622*s,.279,.17,.045,t,CANVAS_CLOTH);
    plank(u-x+.14,1.375,.622*s,.226,.057,.042,t,CANVAS_CLOTH);
    plank(u-x+.14,1.352,.622*s,.157,.035,.04,t,CANVAS_CLOTH)
   }
  }
  const fruit=[[.92,.265,.151],[.967,.653,.177],[.563,.728,.192]];
  for(let j=-1;j<=1;j++){
   const a=.538*j;
   for(const s of [-1,1]){
    plank(a,.77,s*.326,.513,.122,.047);
    plank(a+s*.243,.77,0,.038,.147,.645,dark)
   }
   for(let k=-1;k<=1;k++)for(let i=-1;i<=1;i++){
    const u=x+a+i*.143,d=z+k*.173,h=.807+rand()*.027;
    const c=mul(fruit[j+1],.88+.24*rand());
    frustum(u,d,.713,h-.713,.057,.086,6,c,3);
    frustum(u,d,h,.068,.086,.046,6,mul(c,1.217),3);
    box(u,h+.067,d,.054,.029,.033,[.294,.433,.133],3)
   }
  }
 }
 stall(18.5,3.11,[.815,.245,.161]);stall(21.23,-2.94,[.184,.455,.481]);
 stall(23.73,-2.51,[.858,.435,.131]);stall(30.65,4.5,[.361,.577,.338]);
 function frustum(x,z,y,h,r,R,n,col,kind){
  const at=(j,y,d)=>[x+Math.sin(tau*j/n)*d,y,z+Math.cos(tau*j/n)*d];
  for(let j=0;j<n;j++)quad(at(j,y,r),at(j+1,y,r),at(j+1,y+h,R),at(j,y+h,R),
   unit([Math.sin(tau*(j+.5)/n),(r-R)/h,Math.cos(tau*(j+.5)/n)]),mul(col,.94+.071*Math.cos(j*1.7)),kind)
 }
 // Millrace beside the upstream crossing. Only the wheel rotates.
 const hub=[-6.3,.24,9.41];
 const spoke=(i,z,r)=>[hub[0]+r*Math.sin(i*tau/16),hub[1]+r*Math.cos(i*tau/16),hub[2]+z];
 beam([-8.96,.24,9.4],[-6.3,.24,9.4],.245,dark,TIMBER);
 beam(spoke(0,-.88,0),spoke(0,.72,0),.268,wood,TIMBER);
 for(let j=0;j<16;j++){
  for(const z of [-.46,.46]){
   beam(spoke(j,z,1.68),spoke(j+1,z,1.68),.158,dark,31);
   if(!(j%2))beam(spoke(j,z,0),spoke(j,z,1.68),.133,wood,31)
  }
  beam(spoke(j,-.55,1.782),spoke(j,.55,1.782),.24,wood,31)
 }
 block(-7.38,9.4,1.52,.77);
 // Paired trail markers lead the eye into the southern gap.
 for(const z of [23.61,28.48,33.2,38.69])for(const s of [-1,1]){
  const x=plan.south(z)+1.38*s;
  box(x,.263,z,.42,.53,.424,stone,STONE);
  box(x,.928,z,.18,.89,.182,dark,TIMBER);
  box(x,1.26,z,.277,.326,.276,[1.54,1.07,.287],11);
  frustum(x,z,1.428,.29,.339,.04,6,[.182,.38,.364],3);
  lanterns.push([x,1.268,z]);block(x,z,.295,.295)
 }
 const fixtures=mesh();

 // A stepped cataract on the north face of the holy mountain. Each
 // ribbon has its own travel coordinate for the current and foam.
 function falls(){
  // Water fans out after each lip and curls over the lower ledge.
  const knots=[[1.83,9.45,27.81,.68],[1.63,8.73,26.38,.84],[1.34,8.52,25.67,.81],
   [1.09,8.19,25.17,.87],[.855,7.26,24.84,1],[.642,5.7,24.69,1.21],
   [.438,3.65,24.63,1.32],[.23,3.38,24.06,1.56],[.09,3.39,23.67,1.23],
   [-.11,3.16,23.28,1.16],[-.247,2.73,22.991,1.19],[-.45,1.52,22.71,1.32],
   [-.576,.18,22.618,1.48],[-.694,-1.57,22.5,1.7],[-.83,-1.676,20.89,1.76]];
  const crag=plantRandom(391,112);
  function shelf(x,z,h,r){
   const ring=(i,y,d)=>[x+Math.sin(i*tau/8)*d*(1+.12*Math.cos(i*3.92699)),y,z+Math.cos(i*tau/8)*d*.86];
   for(let j=0;j<8;j++){
    const side=i=>ring(i,h+r*.093*Math.sin(i*2.356),r*.86);
    const n=unit([Math.sin(tau*(j+.5)/8),.27,Math.cos(tau*(j+.5)/8)]);
    quad(ring(j,-2,r*1.49),ring(j+1,-2,r*1.49),side(j+1),side(j),n,stone,29);
    tri(side(j),side(j+1),[x+.14*r,h+.28*r,z],[0,1,0],[.375,.552,.244],3)
   }
   if(r>.6&&h<6)undergrowth(3,x,z,.62,h+.22*r,.85)
  }
  for(const s of [-1,1])for(let j=0;j<16;j++){
   const f=j/16,z=23.21+5*f+(crag()-.5)*1.25,h=.76+8.05*f+1.1*crag();
   const x=-.29+f*2.158+s*(2.1+crag()*1.54);
   shelf(x,z,h,.57+crag()*.955)
  }
  shelf(0,24.94,3.21,1.63);
  for(const [x,z,h,r] of [[1,22.83,2.74,.45],[-1.44,23.42,3.29,.61],[-1.29,24.62,4.31,.79],[-.04,23.48,3.38,.299],
   [-2.15,22.14,.12,.89],[1.37,21.92,-.2,.677],[-2.08,20.82,-1.08,.52]])shelf(x,z,h,r);
  for(let j=0;j<knots.length-1;j++){
   const p=knots[j],q=knots[j+1];
   const at=(p,u)=>[p[0]+u*p[3]+.07*Math.sin(5*u+p[1]),p[1]+.087*Math.cos(u*7),p[2]+.139*Math.sin(u*11)+.115*Math.sin(6*u+p[1]*.46)];
   for(let i=-12;i<12;i++){
    const l=i/12,r=(i+1)/12;
    quad(at(q,l),at(q,r),at(p,r),at(p,l),[.08,.405,-.916],white,30,[l,j,r,j+1])
   }
  }
 }
 falls();
 // Along the water, cluster small outcrops in groups instead of fences.
 for(let i=0;i<385;i++){
  const j=Math.floor(rand()*(plan.river.length-1));
  const a=plan.river[j],b=plan.river[j+1],q=rand(),side=rand()<.5?-1:1;
  const dx=b[0]-a[0],dz=b[1]-a[1],d=(mix(a[2],b[2],q)+rand()*.41-.24)*side/Math.hypot(dx,dz);
  const x=mix(a[0],b[0],q)+d*dz,z=mix(a[1],b[1],q)-d*dx;
  if(x>44||plan.onDeck(x,z)||channels(x,z)>.52||roads(x,z)>.79||z>21)continue;
  const r=.29+rand()*.423;
  frustum(x,z,-2.05,1.947+r*.22,r*1.07,r*.71,6,stone,28);
  frustum(x,z,-.105+r*.22,.106,r*.72,.002,6,[.386,.501,.321],28)
 }
 const cascades=mesh();
 const trunks=[];
 function tree(kind,x,z,h,tone){
  const seed=rand()*9138,y=slope(x,z);
  block(x,z,h*.056+.195,h*.056+.195);
  // On the forest trail, keep a narrow corridor beneath the canopy.
  const type=x< -27&&z> -25&&(seed%1<.627||Math.abs(z+2)<2.42)?1:kind;
  batch(plants,x,z,h*.69,()=>sceneryPiece(()=>woodyPlant(type,x,z,h,y,tone,seed)));
  if(y<.06&&x> -49){
   trunks.push([x,z,h]);
   castShadows.push([x,.021,z,h*.254,h*.215,.46])
  }
 }
 for(const [k,x,z,h,q] of grove.slice(0,6))tree(k,x,z,h,q);
 for(const [k,x,z,h] of [[2,-32.46,-6.92,5.72],[1,-33.41,-14.35,5.37],[0,17.52,3.21,5.83],
  [0,-16.14,11.41,6.12],[2,-10.87,15.54,4.76],[1,5.46,20.65,5.57],[2,8.88,10.27,4.84],
  [2,25.8,-.88,5.62],[0,26.31,5.92,4.75],[1,28.39,-7.84,4.83],[2,14.48,-11.65,5.34],
  [2,31.94,13,4.56],[1,-18.61,23.05,4.42]])tree(k,x,z,h,1);
 landmarks(plan,frustum,local);
 buildQuarters(plan,frustum,local);
 gardens(plan,frustum,local);
 const occupied=new Set();
 for(let i=0;i<1820;i++){
  const x=-60+rand()*106,z=-46+rand()*84;
  const forest=x< -25||z< -21.2||z>21.1||x< -17&&z>12;
  const size=forest?3.66+rand()*4.15:2.59+rand()*3.6;
  if(!forest&&rand()>.239||x>41||channels(x,z)<1.16||roads(x,z)>.13||plan.solid(x,z,1.08)||plan.inPlot(x,z,1.17)||
     Math.abs(x)<19&&Math.abs(z)<6.84||Math.abs(x)<9&&z>16||x>21&&z< -18||x< -7&&x> -16&&z>19||x>16&&x<24&&z>16||slope(x,z)>2.38)continue;
  const cell=Math.floor(x/2.4)+Math.floor(z/2.4)*64;
  if(occupied.has(cell))continue;
  occupied.add(cell);
  const fir=rand()<(forest?.7:.304)?1:rand()>.292?0:2;
  const inPass=z>19&&Math.abs(x-plan.south(z))<4.4;
  const tone=.781+.229*rand();
  if(x> -28.16&&x<3&&z> -41.64&&z< -17||plan.wardAt(x,z))continue;
  if(x< -27.9&&x> -39.7&&z< -22.12&&z> -42.35||x>39.75&&Math.abs(z)<6.13)continue;
  tree(inPass?1:fir,x,z,inPass?size*.56:size,tone)
 }
 // Keep an opening from the dogleg to the front gate, with dense firs behind.
 for(const [kind,u,v,h] of [[1,-4.51,-4.3,7.6],[1,-2.17,-6.03,8.4],[1,.58,-5.43,7.1],
  [1,3.2,-5.7,8.5],[1,4.47,-2.38,6.61],[2,-4.92,.36,5.25],[1,-5.58,2.41,4.24],
  [0,4.63,1.02,4.64],[1,-4.24,5.19,5.62],[1,2.87,4.12,3.82],[2,-2.93,8.75,4.62]])
  tree(kind,cottageSite.x+u,cottageSite.z+v,h,.95);
 // Plant in drifts around moisture, trunks and field margins. Each clump
 // has a shared direction and tapers out into grass, leaving open lawns.
 const scatter=plantRandom(424,133);
 const near=(x,z)=>x> -21&&x<22&&z> -9&&z<8;
 function soil(x,z,edge){
  const i=plan.index(x,z),field=plan.field;
  return x<46&&z<32&&z> -42&&field[i]<edge&&field[i+1]>134&&!field[i+3]&&!plan.inPlot(x,z,.09)&&!plan.solid(x,z)
 }
 function grass(x,z,h,warm=false){
  if(!soil(x,z,121))return;
  const color=warm?[.578,.722,.291]:[.349,.612,.353];
  batch(details,x,z,1,()=>sward(x,z,h,color,plantRandom(x,z),near(x,z)?3:2))
 }
 function drift(x,z,length,angle,size,bloom=false){
  const rng=plantRandom(x,z),dx=Math.cos(angle),dz=Math.sin(angle);
  const count=Math.ceil(length/(size*.915));
  const focus=.19+.59*rng();
  for(let j=0;j<count;j++){
   const f=(j+.34+rng()*.27)/count;
   const a=(f-.5)*length,b=size*(rng()-.5)*.67;
   const u=x+dx*a-dz*b,v=z+dz*a+dx*b;
   const h=size*(.578+.427*Math.sin(f*Math.PI))*(.864+.291*rng());
   if(!soil(u,v,77))continue;
   const kind=bloom&&Math.abs(f-focus)<.275?4:3;
   const rich=near(u,v)||kind===4&&Math.abs(u)<24&&Math.abs(v)<16;
   castShadows.push([u,.019,v,h*.869,h*.717,.413]);
   batch(details,u,v,h*1.3,()=>undergrowth(kind,u,v,h,0,.985,u,v,rich));
   for(const sign of [-1,1]){
    const d=sign*(.52+.22*rng())*h;
    grass(u-dz*d,v+dx*d,h*(.168+.197*rng()),j%2===1)
   }
  }
 }
 // Keep the deck and the sight line through the west bridge clear.
 for(const row of [
  [-7.74,-2.88,2.07,.139,.912,1],[-7.116,-3.46,1.81,-.376,.692,1],
  [-5.54,-2.31,1.93,.92,.826],[-5.577,2.24,2.285,-.94,.854,1],
  [-11.576,-2.81,2.612,.083,.824,1],[-11.79,-1.87,1.611,-.083,.627,1],[-13.47,2.857,2.867,.21,.84],
  [-16.35,-2.86,2.81,.03,.711,1],[-18.61,-4.761,2.03,.98,.872],
  [5.65,2.41,2.58,.947,.883,1],[5.651,-2.125,2.54,-1.08,.793,1],
  [7.14,-4.76,1.49,-.13,.696],[11.864,-3.01,3.767,.116,.88,1],
  [13.416,-4.52,2.11,-.486,.856],[17.8,-5.981,2.19,.046,.729,1],
  [11.35,3.178,3.65,-.063,.694,1],[17.215,3.69,2.506,.465,.736],
  [-11.444,-4.734,1.591,.279,.69],[-12.489,-5.233,1.401,-.317,.613],
  [-11.984,-5.47,2.244,-.345,.855,1],[-9.667,3.184,2.28,-.185,.789,1],[-14.05,3.171,2.728,.234,.787],
  [20.4,21.31,4.79,0,.592,1],[-10.21,25.242,1.313,0,.717],
  [6.541,-5.341,1.415,.216,.701,1],[12.516,-1.885,2.423,.037,.639,1],
  [-7.61,2.171,1.868,.127,.754,1],[-5.018,-4.186,2.749,1.751,.579],[-5.222,-5.86,1.404,1.076,.641,1],[7.77,3.147,1.563,-.053,.821],
  [31.23,-25.14,5.42,0,.563],[37.491,-5.18,2.584,.76,.614,1]
 ])drift(...row);
 for(const [x,z,h] of trunks){
  const f=scatter()*tau;
  if(z< -31||x< -46||near(x,z)||scatter()<.28)continue;
  drift(x+.18*h*Math.sin(f),z-.18*h*Math.cos(f),1.2+scatter()*1.9,f,.598+scatter()*.391,scatter()<.218)
 }
 for(let j=0;j<130;j++){
  const i=2+Math.floor(scatter()*(plan.river.length-3));
  const a=plan.river[i],b=plan.river[i+1],t=scatter(),angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
  const offset=(mix(a[2],b[2],t)+.69+scatter()*.44)*(j%2?1:-1);
  const x=mix(a[0],b[0],t)-offset*Math.sin(angle),z=mix(a[1],b[1],t)+offset*Math.cos(angle);
  if(near(x,z)||j%3!==0)continue;
  drift(x,z,1.584+scatter(),angle,.735,scatter()<.42)
 }
 for(let i=0;i<221;i++){
  const x=-44+scatter()*84,z=-33+scatter()*62;
  if(!soil(x,z,69)||near(x,z))continue;
  drift(x,z,1.76+scatter()*1.57,scatter()*tau,.54+scatter()*.297,scatter()<.316)
 }
 // A few broken sprays of daisies rather than a flower on every bush.
 for(const [x,z,w] of [[-6.31,-2.071,.94],[-7.362,-2.21,.87],[-11.47,-1.667,.84],[-13.88,2.683,1.17],
  [-5.63,2.074,.85],[-8.64,2.936,.94],[6.06,-2.447,1.18],[10.21,-3.944,1.07],
  [13.08,-1.77,.86],[14.73,3.207,.97],[17.34,-4.21,1.33],[10.13,3.153,.98],[-16.32,-2.77,.75]]){
  const rng=plantRandom(x,z);
  const petal=rng()>.24?[1.38,1.29,.96]:[1.421,.743,.378];
  for(let j=0;j<12;j++){
   const u=x+w*(rng()-.5),v=z+(rng()-.5)*w*.57;
   if(!soil(u,v,95))continue;
   const height=.186+rng()*.262;
   batch(details,u,v,.81,()=>blossom(u,0,v,height,petal,plantRandom(u,v)));
   if(j%3===0)grass(u-.05,v,.164)
  }
 }
 // Small patches of bellflowers live between the tall, pale flowering shrubs.
 // Respect the same exclusions as the cut grass, including the wheat fields.
 const bells=plantRandom(741,12);
 for(let i=0;i<317;i++){
  const x=bells()*75-36,z=bells()*57-31;
  if(!soil(x,z,93)||plan.inPlot(x,z,.67))continue;
  const color=i%5===0?[1.268,.417,.235]:i%3===0?[.574,.621,1.41]:[1.39,1.088,.486];
  const n=3+Math.floor(bells()*4);
  for(let j=0;j<n;j++){
   const u=x+(bells()-.5)*.95,v=z+(bells()-.5)*.64;
   if(!soil(u,v,104))continue;
   const h=.134+bells()*.167;
   batch(details,u,v,.42,()=>blossom(u,0,v,h,color,plantRandom(u,v)));
   if(j%2===0)grass(u,v,h*.82)
  }
 }
 for(let j=0;j<4470;j++){
  const x=-44+scatter()*85,z=-34+scatter()*65;
  if(!soil(x,z,111))continue;
  const stand=.51+.247*Math.sin(x*1.526+z*.85)+.24*Math.sin(z*2.046-x*.712);
  if(stand<.68)continue;
  const h=(.107+scatter()*.157)*stand;
  for(let k=0;k<(near(x,z)?2:1);k++){
   grass(x+(scatter()-.5)*1.23,z+(scatter()-.5)*.72,h,stand>.739)
  }
 }
 const buildings=packed(built),vegetation=packed(plants.concat(details));
 for(const args of castShadows)shadow(...args);
 const ao=mesh();
 const surface=tex(null,plan.w,plan.h,false,true);
 // The render copy stores cultivated soil in alpha below 224. Keep the
 // mountain flag at 255 and leave the navigation texture untouched.
 const cover=plan.field.slice();
 for(const plot of plan.plots){
  for(let j=Math.floor((plot.b-1+48)*4);j<(plot.t+1+48)*4;j++){
   for(let i=Math.floor((plot.l-1+64)*4);i<(plot.r+1+64)*4;i++){
    const k=4*(j*plan.w+i)+3;
    const edge=wheatMargin(plot,(i+.5)/4-64,(j+.5)/4-48);
    cover[k]=Math.max(cover[k],Math.round(205*curve(edge,-.54,.56)))
   }
  }
 }
 G.texSubImage2D(G.TEXTURE_2D,0,0,0,plan.w,plan.h,G.RGBA,G.UNSIGNED_BYTE,cover);
 return {ground,fringe,water,bridge,buildings,vegetation,boardwalk,fixtures,corners:cascades,ao,surface}
}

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
  return m
 }
 // A regular height field keeps the shoreline watertight across cell seams.
 // Tessellation is fine enough to retain the old planks and rocky banks.
 const a=-70,b=-55,dx=.5,nx=251,nz=209;
 const terrain=new Float32Array(nx*nz);
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
  const x=a+dx*i,z=b+dx*j;
  const d=x< -12||z>28&&x<30?8:channels(x,z);
  const cliff=slope(x,z);
  terrain[j*nx+i]=d<0?Math.max(-2.88,d*(x>34?2.7:4.85)):cliff
 }
 const vertex=(i,j)=>[a+i*dx,terrain[j*nx+i],b+j*dx];
 function facet(p,q,r){
  const [x,y,z]=p,dx=q[0]-x,dz=q[2]-z,dy=q[1]-y,rx=r[0]-x,ry=r[1]-y,rz=r[2]-z;
  const n=unit([dy*rz-dz*ry,dz*rx-dx*rz,dx*ry-dy*rx]);
  const peak=Math.max(y,q[1],r[1]),low=Math.min(y,q[1],r[1]);
  const kind=low<-.05?28:peak>.082?29:0;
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
 function hut(k,x,z,h,door,i){
  const point=door||[x+(k===1?0:k===0?-.34:k===3?.67:.308),z+.89];
  const width=(k===1?3.18/8.38:k===0?5.22/5.42:4.85/5.62)*h;
  entrances.push([x,z,width/2,h,...point]);
  batch(built,x,z,6,()=>building(k,x,z,h,0,1,k===2&&i%3===0));
  for(const s of [-1,1])castShadows.push([x+s*width*.274,.024,z+.018,width*.4,.656,.44])
 }
 homes.forEach(([k,x,z,h,door],i)=>hut(k,x,z,h,door,i));
 for(const [l,r,z] of streetFences)fence(l,r,z);
 for(const [x,z,h] of [...streetLights,[20.85,-10.4,1.57],[18.61,-19,1.48],[32,3.7,1.74],[48,3.27,1.55],
  [-8.22,11.37,1.42],[-.64,13.64,1.41],[-22.96,20.29,1.58],[5.1,19.69,1.88],[21.16,5.24,1.44],
  [23.95,-.49,1.54],[-25.4,5.83,1.44],[-32.3,-7.05,1.4]])lamp(x,0,z,h);
 // The bridge on the upper river and the bridge on the road north.
 for(const [l,r,b,t] of spans.slice(1)){
  const across=r-l>t-b,len=across?r-l:t-b,width=across?t-b:r-l;
  const pt=(u,y,v)=>across?[l+u,y,(b+t)/2+v]:[(l+r)/2+v,y,b+u];
  const quay=l>30;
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
    if(j&&!quay)beam(pt(u-(len-.278)*.25,.498,y),pt(u,.498,y),.062,wood,TIMBER)
   }
  }
 }
 const boardwalk=mesh();
 // A striped market with canvas awnings, wooden crates and fruit.
 function stall(x,z,col){
  block(x,z,.991,.573);
  for(const s of [-1,1])for(const k of [-1,1])
   box(x+.717*s,.85,z+.318*k,.065,1.71,.076,dark,TIMBER);
  box(x,.34,z,.1+1.61,.68,.76,wood,TIMBER);
  for(let j=0;j<7;j++){
   const u=x-.98+j*.28,v=u+.28,t=j%2?plaster:col;
   for(const s of [-1,1])quad([u,1.54,z+.62*s],[v,1.54,z+.62*s],[v,1.93,z],[u,1.93,z],[0,.87,s*.47],t);
   box(u+.14,1.456,z+.611,.275,.19,.045,t,3);
   box(u+.14,.758,z+.217,.157,.202,.171,j%3?[.939,.364,.157]:[.624,.785,.226],3)
  }
 }
 stall(18.5,3.11,[.815,.245,.161]);stall(21.23,-2.94,[.184,.455,.481]);
 stall(23.73,-2.51,[.858,.435,.131]);stall(30.65,4.5,[.361,.577,.338]);
 // Lighthouse with a glazed lantern room and a weathered copper cap.
 function frustum(x,z,y,h,r,R,n,col,kind){
  const at=(j,y,d)=>[x+Math.sin(tau*j/n)*d,y,z+Math.cos(tau*j/n)*d];
  for(let j=0;j<n;j++)quad(at(j,y,r),at(j+1,y,r),at(j+1,y+h,R),at(j,y+h,R),
   unit([Math.sin(tau*(j+.5)/n),(r-R)/h,Math.cos(tau*(j+.5)/n)]),mul(col,.94+.071*Math.cos(j*1.7)),kind)
 }
 const lx=42.45,lz=-4.13;
 block(lx,lz,1.14,1.14);
 for(const [y,h,r,R,c,id] of [[0,.62,1.29,1.1,stone,STONE],[.62,2.36,1.04,.869,plaster,3],[2.981,.89,.883,.82,[.776,.234,.152],3],
  [3.87,1.43,.82,.72,plaster,3],[5.3,.225,1.079,1.079,dark,TIMBER],[5.525,1.04,.64,.64,[1.9,1.52,.74],11],
  [6.565,.8,1,.1,[.162,.394,.386],3],[7.365,.506,.105,0,wood,3]])frustum(lx,lz,y,h,r,R,12,c,id);
 for(let i=0;i<8;i++)box(lx+.69*Math.sin(i*tau/8),6.064,lz+.69*Math.cos(i*tau/8),.075,1.159,.073,dark,TIMBER);
 box(lx,.806,lz+1.024,.63,1.612,.189,dark,TIMBER);
 for(const y of [2.5,4.51])box(lx,y,lz+(y>3?.779:.927),.229,.355,.084,dark,TIMBER);
 lanterns.push([lx,6.02,lz]);
 function sailboat(x,z,k){
  const p=(a,b,c)=>[x+a*k,-1.7+b*k,z+c*k];
  for(const s of [-1,1]){
   quad(p(-1.63,.456,0),p(1.56,.462,0),p(1.154,.08,s*.428),p(-.885,.076,s*.482),[0,.64,s*.69],wood);
   beam(p(-1.47,.433,0),p(-.62,.418,.447*s),.093*k,dark,TIMBER);
   beam(p(-.62,.418,.447*s),p(1.56,.458,0),.093*k,dark,TIMBER)
  }
  beam(p(0,.22,0),p(0,3.442,0),.068*k,dark,TIMBER);
  tri(p(-1.32,.655,.029),p(-.059,3.235,.021),p(-.042,.61,.021),[-.17,.425,.873],plaster,3);
  tri(p(.133,2.868,0),p(.15,.657,0),p(1.177,.74,.146),[.28,.32,.918],[.935,.624,.275],3);
  tri(p(0,3.503,0),p(-.746,3.247,0),p(0,3.127,0),[0,.35,.9],[.83,.194,.115],3)
 }
 sailboat(51.16,-.24,1.14);sailboat(54.75,7.1,.91);sailboat(55.5,-15.2,1.41);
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
  frustum(x,z,-.105+r*.22,.18,r*.72,.002,6,[.41,.54,.314],3)
 }
 const cascades=mesh();
 function tree(kind,x,z,h,tone){
  const seed=rand()*9138;
  block(x,z,h*.056+.195,h*.056+.195);
  batch(plants,x,z,h*.57,()=>{
   if(Math.abs(x)<22&&z>-9.6&&z<7.8)woodyPlant(kind,x,z,h,0,tone,seed);
   else if(kind===1||x< -26||z< -21){
    // Scalloped tier silhouette kept at distance with four radial fans.
    const y=slope(x,z);
    frustum(x,z,y-.14,h*.643,h*.063,h*.023,6,[.438,.286,.159],BARK);
    const c=mul(kind===2?[.956,.555,.17]:kind===0?[.49,.652,.247]:[.234,.497,.389],tone);
    for(let k=0;k<4;k++){
     const r=h*(.244-k*.037),rise=h*(.331-.017*k);
     const base=y+h*(.185+.177*k);
     const pt=(i,u,v)=>[x+Math.sin(i*tau/14+k)*u,v,z+Math.cos(i*tau/14+k)*u];
     for(let i=0;i<14;i++){
      const foot=i=>pt(i,r*(i%2?.804:1),base+h*(i%2?.044:-.029));
      tri(foot(i),foot(i+1),[x,base+rise,z],unit([Math.sin((i+.5)*tau/14+k),.689,Math.cos((i+.5)*tau/14+k)]),mul(c,.798+.099*k),LEAF)
     }
    }
   }else woodyPlant(kind,x,z,h,0,tone,seed)
  });
  if(Math.abs(z)<27&&x> -46)castShadows.push([x,.023,z,h*.303,h*.194,.57])
 }
 for(const [k,x,z,h,q] of grove.slice(0,6))tree(k,x,z,h,q);
 for(const [k,x,z,h] of [[2,-18.52,-3.7,6.37],[1,-25.1,-7.12,6.18],[0,17.52,3.21,5.83],
  [0,-16.14,11.41,6.12],[2,-10.87,15.54,4.76],[1,5.46,20.65,5.57],[2,8.88,10.27,4.84],
  [2,25.8,-.88,5.62],[0,26.31,5.92,4.75],[1,28.39,-7.84,4.83],[2,14.48,-11.65,5.34],
  [2,31.94,13,4.56],[1,-18.61,23.05,4.42]])tree(k,x,z,h,1);
 const local=(x,z,r,fn)=>batch(built,x,z,r,fn);
 landmarks(plan,frustum,local);
 gardens(plan,frustum,local);
 const occupied=new Set();
 for(let i=0;i<1820;i++){
  const x=-60+rand()*102,z=-38+rand()*76;
  const forest=x< -25||z< -21.2||z>21.1||x< -17&&z>12;
  const size=forest?3.66+rand()*4.15:2.59+rand()*3.6;
  if(!forest&&rand()>.239||x>41||channels(x,z)<1.16||roads(x,z)>.13||plan.solid(x,z,1.08)||
     Math.abs(x)<19&&Math.abs(z)<6.84||Math.abs(x)<9&&z>16||x>21&&z< -18||x< -7&&x> -16&&z>19||x>16&&x<24&&z>16||slope(x,z)>2.38)continue;
  const cell=Math.floor(x/2.4)+Math.floor(z/2.4)*64;
  if(occupied.has(cell))continue;
  occupied.add(cell);
  const fir=rand()<(forest?.7:.304)?1:rand()>.292?0:2;
  const inPass=z>19&&Math.abs(x-plan.south(z))<4.4;
  const tone=.781+.229*rand();
  if(x> -18&&x<3&&z> -26.51&&z< -20.9)continue;
  tree(inPass?1:fir,x,z,inPass?size*.56:size,tone)
 }
 for(let i=0;i<3740;i++){
  const x=-48+rand()*91,z=-34+rand()*64;
  if(channels(x,z)<.08||roads(x,z)>.874||slope(x,z)>.08||plan.solid(x,z))continue;
  const q=rand();
  if(q<.107){
   const k=rand()>.38?3:4;
   batch(details,x,z,1,()=>undergrowth(k,x,z,.414+rand()*.453,0,.89))
  }else if(q>.365){
   batch(details,x,z,1,()=>{
    sward(x,z,.075+.135*rand(),[.506,.642,.282],rand,5);
    if(q>.953)for(let i=0;i<4;i++)blossom(x+rand()*.36,0,z+rand()*.21,.164+rand()*.195,[1.28,1.15,.761],rand)
   })
  }
 }
 for(const [x,z,h] of [[-5.36,1.86,.8],[5.29,1.98,.84],[-6.24,-2.31,.72],[10.73,-4.42,.84],[-9.06,-3.2,.67],[-7.301,-3.1,.77],[7.06,-4.7,.698]]){
  batch(details,x,z,1,()=>undergrowth(4,x,z,h,.01,1))
 }
 const buildings=packed(built),vegetation=packed(plants.concat(details));
 for(const args of castShadows)shadow(...args);
 const ao=mesh();
 const surface=tex(null,plan.w,plan.h,false,true);
 G.texSubImage2D(G.TEXTURE_2D,0,0,0,plan.w,plan.h,G.RGBA,G.UNSIGNED_BYTE,plan.field);
 return {ground,fringe,water,bridge,buildings,vegetation,boardwalk,fixtures,corners:cascades,ao,surface}
}

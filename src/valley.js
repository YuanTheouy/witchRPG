// One coordinate system for terrain, routes and the overhead chart.
// East is +X, south is +Z. Each watercourse knot carries a half-width.
// The cottage is a single landmark. Door projection, approach and
// geometry share the same origin, including the editor's offline build.
const witchDoorIcon='M2 17q11-4 20 0Q13 22 2 17ZM6 15l5-10 7-3-4 5 4 8M6 12l10-1M4 3v4m-2-2h4';
const cottageSite={
 x:-17.5,z:-20.86,sign:1,door:[-17.5,-20.65],step:-20.22,
 outside:[-17.5,-19.33],center:[-17.5,-19.33],pin:[-17.5,-18.13]
};
function valleyPlan(){
 const river=[[1.5,25,1.6],[-1,21.7,2.51],[-4.8,17.4,2.18],[-4.1,12.5,1.97],
  [-.57,6.8,2.86],[0,2,4],[0,-1.6,4.06],[-.6,-6.4,3.12],[1.45,-11.6,2.38],
  [7.3,-15.4,2.34],[13,-16.8,2.18],[19.75,-14.8,2.08],[25.5,-11.25,2.33],
  [30,-10.71,2.55],[35.2,-12.66,2.88],[42.5,-12.92,3.28],[49,-11,5.2]];
 const south=x=>-20.9+1.18*Math.sin((x-19)*.49);
 const sea=z=>44.65+1.32*Math.sin(.334*z)+1.77*Math.sin(z*.153+.42)+.34*Math.cos(z*.83);
 function channels(x,z){
  let best=90;
  for(let i=1;i<river.length;i++){
   const [u,v,r]=river[i-1],[a,b,q]=river[i],dx=a-u,dz=b-v;
   const f=clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz),0,1);
   const d=(x-u-f*dx)**2+(z-v-f*dz)**2;
   if(d<(best+5.3)**2)best=Math.min(best,Math.sqrt(d)-mix(r,q,f))
  }
  const rough=.145*Math.sin(1.69*x+.645*z)+.197*Math.sin(x*.76-z*1.18);
  return Math.min(sea(z)-x,best+rough)
 }
 // Two crossings besides West Bridge, plus the seaward end of the quay.
 const spans=[[-4.56,4.56,-.926,.926],[-8.1,.1,11.52,13.48],[18.8,20.72,-19.5,-10.38],[41.2,53.5,1.05,3.12]];
 const onDeck=(x,z)=>spans.some(([l,r,b,t])=>x>=l&&x<=r&&z>=b&&z<=t);
 const streets=[
  [1.06,[-21,0],[8,0],[19.8,0],[25.5,2],[51,2]],
  [.81,[-14,0],[-14,-5.25],[-9.69,-6.15]],[.98,[8.42,0],[8.42,-5]],[.93,[16,0],[16,-5]],
  [1,[19.75,0],[19.75,-19.6],[14,-22],[8.41,-21.07],[4.65,-19.24],[-.42,-18.7],[-7,-18.34],cottageSite.pin,[-27.69,-17.81]],
  [.77,[-21,0],[-26.2,-6],[-33,-8],[-37,-5],[-39.6,1.8],[-33,6.5],[-26,6],[-21,0]],
  [.94,[-19.35,0],[-19,5],[-16,9],[-11.55,12.5],[5,12.5],[11.5,9],[18,9],[19.8,0]],
  [.86,[5,12.5],[4,17.5],[3,20.25]],
  [.96,[18,9],[26,11.5],[31.5,9],[32,2],[32,-4.7],[36,-5.55],[41.5,-6.66]],
  [.75,[25.5,2],[24.65,-4.2],[20,-8.4],[12,-10.25],[6.2,-8.9],[5.1,-4.15],[6.6,0]],
  [.78,[-16,9],[-21,12.8],[-24,18.9],[-21.05,20.8],...Array.from({length:23},(_,i)=>[south(i+21),i+21])],
  [.75,[19.75,-19.6],[26,-19.7],[32,-21.9]],
  [.78,[-9.69,-6.15],[-9.52,-3.68],[-9.15,-1.64],[-8.1,0]],
  [.81,[9.6,0],[9.58,5.44],[12,9]],
  [.88,[31.5,9],[34.5,16.1],[30.3,20.1],[22.6,19.9],[19,16],[18,9]],
  [1.12,[26,-19.7],[31,-20.2],[31,-26.3]],
  [.83,[31,-20.2],[37.5,-21.6],[40.4,-25.6],[40.6,-31.5]],
  // Dirt headlands and two through paths link the mill road to the forest.
  [.79,[-21,0],[-19.14,-4.89],[-17.39,-9.04],cottageSite.pin,cottageSite.outside],
  [.72,[-9.69,-6.15],[-9.67,-11.16],[-9.57,-16.84],[-7,-18.34],[-7.12,-25.78],[-7,-33.44]],
  [.66,[-27.66,-33.51],[-7,-33.44],[7.88,-33.22],[8.41,-21.07]],
  [.62,[-27.66,-33.51],[-27.62,-25.65],[-27.69,-17.81],[-27.38,-10.61],[-26.2,-6]],
  [.53,[-27.62,-25.65],[-17.53,-25.76],[-7.12,-25.78],[7.96,-25.74]],
  [.56,[-27.38,-10.61],[-25.2,-9.03],[-17.39,-9.04]],
  [.56,[-21,-17.94],[-21.06,-25.68]],[.54,[-14,-17.91],[-14,-25.72]],
  [.71,[-39.6,1.8],[-47.5,-.53],[-45.4,-10.45],[-33,-8]],
  [.88,[-11.55,12.5],[-9.2,17.1],[-10.34,21.2],[-11.5,25.14]],
  [.93,[19,16],[20.5,19],[20.5,21.5]],
  [.7,[22.6,19.9],[23.15,24.75],[24.25,29.3],[38.2,29.3],[39.1,17.58],[34.5,16.1]],
  [.79,[32,2],[37.85,6.23],[39.55,12.45],[39.1,17.58]]
 ];
 const squares=[[...cottageSite.outside,1.33],[21.45,1.14,3.65],[32.1,2,2.36],[31,-23.6,2.53],[20.5,20.51,2.25],[-11.5,24,2.05],[-19.8,0,1.89],[3.82,19.38,1.92],[-11.65,12.5,1.93]];
 // Preserve the navigation footprint and door marker independently of
 // the roof and frontage. Neighbours share a craft tradition, not a mesh.
 const home=(style,k,x,z,h,door)=>[k,x,z,h,door,style];
 const homes=[
  streetHouses[0],streetHouses[1],
  home('mill',3,6.72,-10.91,4.38),
  home('lodge',0,-24.21,11.54,4.76),
  home('herbalist',2,-10.69,9.44,4.29),home('forester',2,-12.65,18.51,4.43),
  home('forge',3,-15.54,21.84,4.16),home('croft',2,4.27,8.73,4.35),
  home('weaver',2,14.26,7.15,4.53),home('herbalist',2,8.95,17.5,4.41),
  home('guild',0,15.46,16.4,5.11),home('weaver',2,22.94,-6.81,4.33),
  home('guild',0,28.95,-1.63,5.11),home('herbalist',2,32.97,-1.59,4.24),
  home('forge',2,28.41,7.95,4.52),home('croft',2,23.7,8.76,4.11),
  home('forester',2,25.17,17.8,4.85),home('granary',3,29.72,16.76,4.37),
  [1,16.31,-23.28,5.96],home('croft',2,9.93,-24.8,4.07),
  home('forge',2,24.45,-22.42,4.27),home('croft',2,-28,15.33,3.76),
  home('weaver',2,37.83,11.58,4.27),home('granary',3,36.68,-20.44,4.61),
  home('forester',2,38.19,-.94,4.04)
 ];
 // North of West Bridge the wheat runs right up to the cottage garden.
 // The two southern plots keep their original planting and landmarks.
 const fields=[
  [-26.58,-8.33,-32.28,-26.57,'wheat'],[-5.77,6.74,-32.31,-26.64,'wheat'],
  [24.65,31.86,21.53,28.26,'wheat'],[32.64,37.26,21.53,28.26,'wheat'],
  [-26.28,-21.87,-24.94,-18.96,'wheat'],[-13.22,-8.18,-24.9,-19.32,'wheat'],
  [-5.88,2.73,-24.92,-19.99,'wheat'],[-26.29,-18.71,-16.53,-10.26,'wheat'],
  [-16.16,-10.91,-16.83,-6.47,'wheat'],[-8.48,-5.12,-16.93,-10.07,'wheat']
 ];
 const pins=[
  // label, destination, label anchor, optional anchor height
  ['迷雾山脉',14,-22,3,-37,5],['迷雾森林',-34,-7,-36,-10,4],
  ['西桥',0,0,0,-1.45],['北门',16,-4,16,-7,5],
  ['市集',21.35,1.5,21,2.5,1],['近海渔港',49,2,49,.5],
  ['入海口',41.5,-6.66,45,-12.4],['水车桥',-4,12.5,-6.5,13],
  ['圣山',3.35,19.8,2,35.8,6],
  ['领主城堡',31,-22.5,31,-34.3,10.2],['矿洞',-11.5,23.32,-11,24.6,4],
  ['小教堂',20.5,19.81,19.5,23.49,6],['农田',-7,-28.45,-5.6,-30.6,1],
  ['魔女小屋',...cottageSite.pin,cottageSite.x,-23.22,5.4],
  ['南行小路',south(37.5),37.5,-26.1,32.4]
 ];
 const slope=(x,z)=>{
  const ridge=(x,z,a,b,w,d,h)=>h*Math.max(0,1-Math.hypot((x-a)/w,(z-b)/d));
  const noise=.74*Math.sin(x*1.137+z*.73)+.46*Math.sin(1.93*z-.44*x)+.51*Math.sin(2.01*x-.65*z);
  let h=Math.max(0,(-z-35.36)*.84+1.71*Math.cos(.77*x)+noise,(z-36.4)*.66+noise);
  for(const p of peaks)h=Math.max(h,ridge(x,z,...p));
  if(z< -20)h*=curve(-z,34.45,38.45);
  if(z>18){
   const gap=Math.abs(x-south(z));
   const base=curve(x,6.5,15)*9.5+(1-curve(x,-9,-5.2))*4.9;
   const barrier=Math.max(0,Math.min(4,(z-20.36-base)*.8));
   h=Math.max(h,barrier);
   h*=curve(gap,1.54,5.86);
   h*=curve(z,21.9+base,25.45+base)
  }
  if(x>38)h*=1-curve(x,38,45);
  return Math.max(0,h*(1+.105*noise)+Math.min(1,h)*noise*.65)
 };
 const peaks=[
  [-49,-42,15,13,13],[-38,-36,12,9,10],[-27,-42,14,12,15],[-17,-39,10,10,11],
  [-6,-46,16,14,16],[2,-40,10,7,12],[9,-44,13,11,15],[19,-43,11,8,11],[27,-44,10,11,13],[33,-39,7,6,8],
  [-36,33,13,10,11],[-28,30,9,12,7],[-12.4,29,10,10,11],[-5.5,33.2,11,13,14],
  [3.2,31.7,11.3,11.1,17.4],[10,29,11,10,11],[15.2,36,10,10,8],[22,38,11,12,10],[31,37,12,8,9],[38,36,8,10,8]
 ];
 // The roads and bank distance are baked once for ground shading and routing.
 const w=512,h=384,field=new Uint8Array(w*h*4);
 const index=(x,z)=>4*(clamp(Math.floor((x+64)*4),0,w-1)+w*clamp(Math.floor((z+48)*4),0,h-1));
 function road(x,z,r,dirt){
  const width=4*(r+1),u=Math.round((x+64)*4-.5),v=Math.round((z+48)*4-.5);
  for(let j=-Math.ceil(width);j<=width;j++)for(let k=-Math.ceil(width);k<=width;k++){
   const i=4*((j+v)*w+u+k);
   const val=clamp((1.75-Math.hypot(k,j)/4/r)*127.5,0,255);
   if(field[i]<val){field[i]=val;field[i+2]=dirt?255:0}
  }
 }
 for(const [r,...line] of streets)for(let i=1;i<line.length;i++){
  const [u,v]=line[i-1],[x,z]=line[i],n=Math.ceil(7*Math.hypot(x-u,z-v));
  const dirt=(x< -6&&u< -6&&Math.min(v,z)<-7)||Math.min(x,u)<-21||Math.max(v,z)>18||Math.min(v,z)<-17;
  for(let j=0;j<=n;j++)road(mix(u,x,j/n),mix(v,z,j/n),r,dirt)
 }
 for(const [x,z,r] of squares)road(x,z,r,false);
 for(const [k,x,z,h,door] of homes){
  const width=(k===1?3.18/8.38:k===0?5.22/5.42:k===2?4.85/5.62:5.1/5.62)*h;
  const depth=(k===1?3.2/8.38:k===0?3.45/5.42:3.12/5.62)*h;
  block(x,z-depth*.5,width/2+.21,depth*.5+.18);
 }
 // Spatial bins keep steering tests cheap in dense woodland.
 function block(x,z,rx,rz){
  const bins=block.bins??=new Map;
  for(let a=Math.floor((x-rx)/4);a<=Math.floor((x+rx)/4);a++)
   for(let b=Math.floor((z-rz)/4);b<=Math.floor((z+rz)/4);b++){
    const k=a+64*b;
    if(!bins.has(k))bins.set(k,[]);
    bins.get(k).push([x,z,rx,rz])
   }
 }
 function solid(x,z,pad=0){
  const bins=block.bins;
  for(let u=Math.floor((x-pad)/4);u<=Math.floor((x+pad)/4);u++)
  for(let v=Math.floor((z-pad)/4);v<=Math.floor((z+pad)/4);v++){
   const items=bins.get(u+64*v);
   if(items)for(const [a,b,w,h] of items)if(Math.abs(x-a)<w+pad&&Math.abs(z-b)<h+pad)return true
  }
  return false
 }
 // Reserve plots for planting without treating the crop as a wall.
 // Only solid landmarks interrupt a walk across the field.
 const inPlot=(x,z,pad=0)=>fields.some(([l,r,b,t])=>x>l-pad&&x<r+pad&&z>b-pad&&z<t+pad);
 const plots=fields.map(([l,r,b,t],i)=>{
  const stone=[l+.17,t-.155];
  const keeper=[0,2,6,7,8].includes(i)?[(l+r)*.5+.626,(b+t)*.5]:null;
  block(...stone,.316,.316);
  if(keeper)block(...keeper,.246,.246);
  return {l,r,b,t,stone,keeper}
 });
 block(cottageSite.x,cottageSite.z-2.06,3.244,2.396);
 block(31,-30,6.72,4.55);
 block(20.5,25.54,2.48,3.55);
 block(-11.5,26.74,2.53,1.08);
 for(const [l,r,z] of streetFences)block((l+r)/2,z,(r-l)/2+.17,.219);
 function roads(x,z){return field[index(x,z)]/127.5}
 // Green holds signed bank distance, alpha marks the mountain boundary.
 // Navigation samples this same field so edge checks don't re-evaluate
 // the entire channel and all ridges on every step.
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const x=(i+.5)/4-64,z=(j+.5)/4-48,k=(j*w+i)*4;
  const d=x< -12?8:x<30&&z>28?7:channels(x,z);
  field[k+1]=clamp(128+d*16,0,255);
  field[k+3]=z>18||z< -23?slope(x,z)>.115?255:0:0
 }
 function dry(x,z){
  if(x< -51||x>53.5||z< -35||z>40.5)return false;
  if(onDeck(x,z))return true;
  if(z>31.5&&Math.abs(x-south(z))>1.37)return false;
  const i=index(x,z);return field[i+1]>133&&!field[i+3]
 }
 const free=(x,z)=>dry(x,z)&&!solid(x,z);
 return {fields,plots,inPlot,river,sea,channels,onDeck,spans,south,streets,squares,homes,pins,slope,roads,field,w,h,index,block,solid,free}
}

// A shared half-unit navigation lattice. The cost favours existing streets,
// with exact swept checks near trunks, railings and the ends of bridges.
function valleyRoutes(plan){
 const width=223,size=width*165,X=i=>i%width*.5-54,Z=i=>Math.floor(i/width)*.5-38;
 const key=(x,z)=>Math.round((x+54)*2)+Math.round((z+38)*2)*width;
 const price=new Float32Array(size),links=new Uint8Array(size);
 const dirs=[1,width,width+1,width-1,-1,-width,-width-1,1-width];
 const gate=31.5;
 function open(x,z,closed,from){
  return (!closed||z<gate||z<=from)&&plan.free(x,z)
 }
 function clear(x,z,u,v,closed=false){
  const n=Math.ceil(Math.hypot(u-x,v-z)*23);
  for(let j=1;j<=n;j++)if(!open(mix(x,u,j/n),mix(z,v,j/n),closed,z))return false;
  return true
 }
 for(let i=0;i<size;i++){
  const x=X(i),z=Z(i);
  if(plan.free(x,z))price[i]=plan.onDeck(x,z)?1:1+1.6*clamp(1.19-plan.roads(x,z),0,1)
 }
 for(let i=0;i<size;i++)if(price[i]){
  for(let j=0;j<4;j++){
   const k=i+dirs[j];
   if(price[k]&&clear(X(i),Z(i),X(k),Z(k))){links[i]|=1<<j;links[k]|=1<<(j+4)}
  }
 }
 function nearest(x,z,closed,from,start=false){
  const u=clamp(x,-51,53.5),v=clamp(z,-35,40.5),center=key(u,v);
  let found=-1,dist=Infinity;
  for(let r=0;r<=10;r++){
   for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){
    if(Math.max(Math.abs(a),Math.abs(b))!==r)continue;
    const i=center+a+b*width;
    if(!price[i]||Math.abs(X(i)-u)>5.1)continue;
    const d=(X(i)-u)**2+(Z(i)-v)**2;
    if(d>=dist||closed&&Z(i)>=gate&&Z(i)>from)continue;
    if(start&&!clear(x,z,X(i),Z(i),closed))continue;
    dist=d;found=i
   }
   if(dist<((r+.33)*.5)**2)break
  }
  return found
 }
 function route(x,z,u,v,closed=false){
  if(![x,z,u,v].every(Number.isFinite)||closed&&v>=gate&&v>z)return null;
  const direct=open(u,v,closed,z)&&clear(x,z,u,v,closed);
  if(direct&&Math.hypot(u-x,v-z)<8)return [[u,v]];
  const start=nearest(x,z,closed,z,true),end=nearest(u,v,closed,z);
  if(start<0||end<0)return direct?[[u,v]]:null;
  const cost=new Float64Array(size).fill(Infinity),prev=new Int32Array(size).fill(-1);
  const heap=[];
  function push(i,d){
   cost[i]=d;
   const score=d+Math.hypot(X(i)-X(end),Z(i)-Z(end))*2;
   let n=heap.length;
   while(n>0){
    const j=(n-1)>>1;if(heap[j][0]<=score)break;
    heap[n]=heap[j];n=j
   }
   heap[n]=[score,i,d]
  }
  push(start,0);
  while(heap.length){
   const [,i,d]=heap[0],last=heap.pop();
   if(i===end)break;
   if(heap.length){
    let n=0;
    while(n*2+1<heap.length){
     let j=n*2+1;
     if(heap[j+1]?.[0]<heap[j][0])j++;
     if(heap[j][0]>=last[0])break;
     heap[n]=heap[j];n=j
    }
    heap[n]=last
   }
   if(d>cost[i])continue;
   for(let j=0;j<8;j++)if(links[i]&(1<<j)){
    const k=i+dirs[j];
    if(closed&&Z(k)>=gate&&Z(k)>Z(i))continue;
    const next=d+price[k]*(j%4>=2?Math.SQRT2:1);
    if(next<cost[k]){prev[k]=i;push(k,next)}
   }
  }
  if(!Number.isFinite(cost[end]))return direct?[[u,v]]:null;
  const steps=[];
  for(let i=end;i!==-1;i=prev[i])steps.push([X(i),Z(i)]);
  steps.reverse();
  if(open(u,v,closed,Z(end))&&clear(X(end),Z(end),u,v,closed))steps.push([u,v]);
  const out=[];
  for(let i=0;i<steps.length;i++){
   let k=i;
   while(k<i+8&&k+1<steps.length&&clear(x,z,...steps[k+1],closed))k++;
   i=k;[x,z]=steps[i];out.push([x,z])
  }
  return out
 }
 return {route,clear,open,gate}
}

// One coordinate system for terrain, routes and the overhead chart.
// East is +X, south is +Z. Each watercourse knot carries a half-width.
// The atlas, facade, collision and door handoff share the landmark sites.
const witchDoorIcon='M2 17q11-4 20 0Q13 22 2 17ZM6 15l5-10 7-3-4 5 4 8M6 12l10-1M4 3v4m-2-2h4';
const cottageSite={
 x:-33.6,z:-35.42,sign:1,
 get door(){return [this.x,this.z+.21]},get step(){return this.z+.64},
 get outside(){return [this.x,this.z+1.53]},get center(){return this.outside},
 get pin(){return [this.x,this.z+2.73]}
};
// Walkable footprints are inset from the timber edges and fenders.
const portSite={
 tower:[42.72,-3.9],pin:[44.55,2.06],deckY:.045,
 // Distance from the tower axis, tread width and top elevation.
 steps:[[1.588,1.186,.282],[1.782,1.323,.188],[1.976,1.46,.094]],
 pier:[41.6,50.48,.78,3.34],landing:[50.48,53.5,-1.64,5.76]
};
const keepSite={
 x:31,z:-34,sign:1,door:[31,-33.94],outside:[31,-32.31],center:[31,-32.31],
 step:-33.34,pin:[31,-30.5]
};
const valleyBounds={west:-56,east:53.5,north:-43,south:40.5};
function valleyPlan(){
 const river=[[1.5,25,1.6],[-1,21.7,2.51],[-4.8,17.4,2.18],[-4.1,12.5,1.97],
  [-.57,6.8,2.86],[0,2,4],[0,-1.6,4.06],[-.6,-6.4,3.12],[1.45,-11.6,2.38],
  [7.3,-15.4,2.34],[13,-16.8,2.18],[19.75,-14.8,2.08],[25.5,-11.25,2.33],
  [30,-10.71,2.55],[35.2,-12.66,2.88],[42.5,-12.92,3.28],[49,-11,5.2]];
 const south=x=>-20.9+1.18*Math.sin((x-19)*.49);
 // Widen only the headland. The harbour, river mouth and quays stay put.
 // A low rock spur carries the light clear of the headland.
 const sea=z=>44.65+2.08*(1-curve(Math.abs(z-portSite.tower[1]),.9,4.41))+4.8*curve(-z,14,27)+1.32*Math.sin(.334*z)+1.77*Math.sin(z*.153+.42)+.34*Math.cos(z*.83);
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
 const spans=[[-4.56,4.56,-.926,.926],[-8.1,.1,11.52,13.48],[18.8,20.72,-19.5,-10.38],portSite.pier,portSite.landing];
 const onDeck=(x,z)=>spans.some(([l,r,b,t])=>x>=l&&x<=r&&z>=b&&z<=t);
 const streets=[
  [1.06,[-21,0],[8,0],[19.8,0],[25.5,2],[51,2]],
  [.98,[8.42,0],[8.42,-5]],[.93,[16,0],[16,-5]],
  [1,[19.75,0],[19.75,-19.6],[16.71,-21.23],[9,-23.6],[4.65,-27.24],[-.42,-26.7],[-7,-26.34],[-17.5,-26.13],[-27.69,-25.81]],
  [.77,[-21,0],[-21.58,-4.11],[-21.26,-6.9],[-26,-7.69],[-32.88,-8.66],[-39,-8],[-43,-5],[-43.6,1.8],[-36,6.5],[-26,6],[-21,0]],
  [.94,[-19.35,0],[-19,5],[-16,9],[-11.55,12.5],[5,12.5],[11.5,9],[18,9],[19.8,0]],
  [.86,[5,12.5],[4,17.5],[3,20.25]],
  [.96,[18,9],[26,11.5],[31.5,9],[32,2],[32,-4.7],[36,-5.55],[41.5,-6.66]],
  [.75,[25.5,2],[24.65,-4.2],[20,-8.4],[12,-10.25],[6.2,-8.9],[5.1,-4.15],[6.6,0]],
  [.78,[-16,9],[-21,12.8],[-24,18.9],[-21.05,20.8],...Array.from({length:23},(_,i)=>[south(i+21),i+21])],
  // North bank. A divided avenue skirts the fountain on both sides.
  [1.04,[19.75,-19.6],[21.04,-22],[28.65,-22],[29.21,-23.8],[31,-24.37],[32.79,-23.8],[33.35,-22],[42.27,-22],[45.31,-23.51]],
  [1.04,[28.65,-22],[29.21,-20.2],[31,-19.63],[32.79,-20.2],[33.35,-22]],
  [1.21,[31,-24.37],keepSite.pin,keepSite.outside],
  [.79,[19.75,-19.6],[18.54,-25.39],[18.9,-29.31],[31,-29.45],[44.02,-29.51],[45.31,-23.51],[43.14,-20.97],[43.04,-17.61],[41.98,-16.92],[38.01,-16.581],[36.49,-16.49],[34.78,-16.38],[31,-16.06],[31,-19.63]],
  [.81,[26.35,-22],[27.31,-20.81],[27.31,-19.8],[27.37,-16.72],[31,-16.06]],
  [.76,[35.88,-22],[34.78,-19.84],[34.78,-16.38]],
  [.68,[31,-29.45],[39.91,-31.94],[41,-38.71],[45.72,-36.02],[44.02,-29.51]],
  [.78,[-9.69,-14.15],[-9.51,-9.33],[-9.52,-3.68],[-9.15,-1.64],[-8.1,0]],
  [.81,[9.6,0],[9.58,5.44],[12,9]],
  [.88,[31.5,9],[34.5,16.1],[30.3,20.1],[22.6,19.9],[19,16],[18,9]],
  // The well is in the middle of the shared yard. Keep two alleys
  // open to the fields, plus a continuous path to the forest loop.
  [.78,[-21.26,-6.9],[-19.47,-8.68],[-19.65,-11.14],[-19.66,-16.62],[-17.39,-18.71],[-17.5,-26.13],[-17.53,-33.76]],
  [.71,[-14,0],[-14.33,-5.18],[-17.53,-5.71],[-19.47,-8.68]],
  [.68,[-32.88,-8.66],[-32.27,-14.75],[-27.38,-18.61],[-25.2,-17.03],[-17.39,-18.71]],
  [.67,[-32.88,-8.66],[-30.13,-10.16],[-25.71,-10.71],[-21.51,-10.91],[-19.65,-11.14],[-15.66,-10.51],[-10.8,-10.02],[-9.51,-9.33]],
  [.58,[-25.71,-10.71],[-26.24,-14.15],[-26.16,-16.09],[-25.2,-17.03]],
  [.58,[-15.66,-10.51],[-15.64,-7.39],[-9.51,-9.33]],
  [.59,[-29.31,-8.26],[-28.55,-5.24],[-28.44,-1.91],[-21,0]],
  [.72,[-9.69,-14.15],[-9.67,-19.16],[-9.57,-24.84],[-7,-26.34],[-7.12,-33.78],[-7,-41.44]],
  [.66,[-27.66,-41.51],[-7,-41.44],[7.88,-41.22],[8.41,-29.07],[9,-23.6]],
  [.62,[-27.66,-41.51],[-27.62,-33.65],[-27.69,-25.81],[-27.38,-18.61]],
  [.53,[-27.62,-33.65],[-17.53,-33.76],[-7.12,-33.78],[7.96,-33.74]],
  // A single winding path branches off the western edge of the fields.
  [.512,[-27.69,-25.81],[-29.18,-26.58],[-29.89,-28.47],[-32.11,-29.19],[-33.38,-30.72],cottageSite.pin,cottageSite.outside],
  [.63,[40.81,2],[41.35,.31],[42.32,-.64],[42.72,-1.7]],
  [.71,[-43.6,1.8],[-53.46,-.53],[-52.4,-10.45],[-39,-8]],
  [.88,[-11.55,12.5],[-9.2,17.1],[-10.34,21.2],[-11.5,25.14]],
  [.93,[19,16],[20.5,19],[20.5,21.5]],
  [.7,[22.6,19.9],[23.15,24.75],[24.25,29.3],[38.2,29.3],[39.1,17.58],[34.5,16.1]],
  [.79,[32,2],[37.85,6.23],[39.55,12.45],[39.1,17.58]]
 ];
 const squares=[[...cottageSite.outside,1.12],[21.45,1.14,3.65],[32.1,2,2.36],[31,-31.6,2.53],[31,-22,3.64],[20.5,20.51,2.25],[-11.5,24,2.05],[-19.8,0,1.89],[3.82,19.38,1.92],[-11.65,12.5,1.93]];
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
  [1,16.31,-32.28,5.96],home('croft',2,12.35,-36.8,4.07),
  home('forge',2,14.57,-24.92,4.27),home('croft',2,-28,15.33,3.76),
  home('weaver',2,37.83,11.58,4.27),home('granary',3,11.67,-29.44,4.61),
  home('forester',2,38.19,-.94,4.04)
 ];
 // The northwest fields meet at the old cottage lane.
 // The two southern plots keep their original planting and landmarks.
 const fields=[
  [-26.58,-8.33,-40.28,-34.57,'wheat'],[-5.77,6.74,-40.31,-34.64,'wheat'],
  [24.65,31.86,21.53,28.26,'wheat'],[32.64,37.26,21.53,28.26,'wheat'],
  [-26.28,-18.48,-32.94,-26.96,'wheat'],[-16.56,-8.18,-32.9,-27.32,'wheat'],
  [-5.88,2.73,-32.92,-27.99,'wheat'],[-26.29,-18.71,-24.53,-18.26,'wheat'],
  [-16.16,-10.91,-24.83,-14.47,'wheat'],[-8.48,-5.12,-24.93,-18.07,'wheat']
 ];
 // Frontage X/Z, width, depth, ridge height. Each footprint and
 // doorstep is used by both the renderer and pathfinding.
 const tenements=[
  [-30.01,-11.91,3.62,2.86,3.91],[-23.57,-12.39,4.11,3.16,4.18],
  [-17.22,-12.01,3.24,2.127,3.68],[-12.99,-11.74,3.53,2.27,3.17],
  [-30.98,-3.4,3.331,2.709,3.64],[-25.27,-3.09,4.085,2.71,3.338],
  [-16.574,-2.897,2.83,1.815,3.112],[-12.38,-3.193,2.67,1.737,2.971],
  [-27.434,-14.146,1.731,1.91,2.676]
 ];
 const estates=[
  [23.43,-24.64,6.053,3.944,6.287],[38.571,-24.88,6.318,4.04,6.56],
  [23.66,-17.676,5.292,3.14,5.497],[39.166,-17.999,5.776,3.391,5.997]
 ];
 const wards=[
  {key:'west',name:'贫民区',houses:tenements,centre:[-21.61,-8.932],pin:[-21.36,-6.72],bounds:[-33.5,-10.51,-16.67,-1.18]},
  {key:'east',name:'富人区',houses:estates,centre:[31,-22],pin:[31,-19.12],bounds:[18.51,45.93,-29.25,-14.21]}
 ];
 const wardAt=(x,z)=>wards.find(({bounds:[l,r,b,t]})=>x>l&&x<r&&z>b&&z<t);
 const pins=[
  // label, destination, label anchor, optional anchor height
  ['迷雾山脉',14,-35.63,3,-43.92,5],['迷雾森林',-39,-8,-43,-12,4],
  ['西桥',0,0,0,-1.45],['北门',16,-4,16,-7,5],
  ['市集',21.35,1.5,21,2.5,1],['近海渔港',...portSite.pin,49,.5],
  ['入海口',41.5,-6.66,45,-12.4],['水车桥',-4,12.5,-6.5,13],
  ['圣山',3.35,19.8,2,35.8,6],
  ['领主城堡',...keepSite.pin,31,-41.38,9.2],['矿洞',-11.5,23.32,-11,24.6,4],
  ['小教堂',20.5,19.81,19.5,23.49,6],['农田',-7,-36.45,-5.6,-38.6,1],
  ['魔女小屋',...cottageSite.pin,cottageSite.x,cottageSite.z-1.87,5.4],
  [wards[0].name,...wards[0].pin,-22,-7.7,2.2],[wards[1].name,...wards[1].pin,30.5,-21.06,2.35],
  ['南行小路',south(37.5),37.5,-26.1,32.4]
 ];
 const slope=(x,z)=>{
  const ridge=(x,z,a,b,w,d,h)=>h*Math.max(0,1-Math.hypot((x-a)/w,(z-b)/d));
  const noise=.74*Math.sin(x*1.137+z*.73)+.46*Math.sin(1.93*z-.44*x)+.51*Math.sin(2.01*x-.65*z);
  let h=Math.max(0,(-z-43.36)*.84+1.71*Math.cos(.77*x)+noise,(z-36.4)*.66+noise);
  for(const p of peaks)h=Math.max(h,ridge(x,z<0?z+8:z,...p));
  if(z< -20)h*=curve(-z,42.45,46.45);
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
  const avenue=x>17&&u>17&&Math.min(v,z)<-15;
  const lane=(x< -14&&u< -14&&Math.min(v,z)<-1)||(x< -6&&u< -6&&Math.min(v,z)<-7);
  const dirt=!avenue&&(lane||Math.min(x,u)<-21||Math.max(v,z)>18||Math.min(v,z)<-17);
  for(let j=0;j<=n;j++)road(mix(u,x,j/n),mix(v,z,j/n),r,dirt)
 }
 for(const [x,z,r] of squares)road(x,z,r,false);
 road(...wards[0].centre,2.825,true);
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
 for(const {houses} of wards)for(const [x,z,w,d] of houses)block(x,z-d/2,w/2+.174,d/2+.193);
 block(...wards[0].centre,.954,.954);block(...wards[1].centre,1.534,1.534);
 block(keepSite.x,keepSite.z-4,6.72,4.55);
 block(20.5,25.54,2.48,3.55);
 block(-11.5,26.74,2.53,1.08);
 // The original fence by the west bridge now crosses two front doors.
 const fences=streetFences.filter(([l,,z])=>l>0||z>0);
 for(const [l,r,z] of fences)block((l+r)/2,z,(r-l)/2+.17,.219);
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
  if(x<valleyBounds.west||x>valleyBounds.east||z<valleyBounds.north||z>valleyBounds.south)return false;
  if(onDeck(x,z))return true;
  if(z>31.5&&Math.abs(x-south(z))>1.37)return false;
  const i=index(x,z);return field[i+1]>133&&!field[i+3]
 }
 const free=(x,z)=>dry(x,z)&&!solid(x,z);
 return {fences,wards,wardAt,fields,plots,inPlot,river,sea,channels,onDeck,spans,south,streets,squares,homes,pins,slope,roads,field,w,h,index,block,solid,free}
}

// A shared half-unit navigation lattice. The cost favours existing streets,
// with exact swept checks near trunks, railings and the ends of bridges.
function valleyRoutes(plan){
 const {west,east,north,south}=valleyBounds;
 const width=2*(east-west)+5,size=width*(2*(south-north)+5);
 const X=i=>i%width*.5+west-1,Z=i=>Math.floor(i/width)*.5+north-1;
 const key=(x,z)=>Math.round((x-west+1)*2)+Math.round((z-north+1)*2)*width;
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
  const u=clamp(x,west,east),v=clamp(z,north,south),center=key(u,v);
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

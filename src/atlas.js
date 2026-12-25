// The atlas raises the same camera. Its labels are world-space destinations,
// not teleports. Clicks and keyboard movement share a single pass boundary.
function townController(plan){
 const nav=valleyRoutes(plan),qs=new URLSearchParams(location.search);
 let year=qs.get('tide')==='high'?.5:0;
 const clockRate=1/360;
 let high=year===.5,cover=+high,stamp=0,turn=0,fast=false,manual=false;
 let arrival=null;
 const notes={
  '矿洞':'矿洞还没打通。等挖穿圣山，涨雾时也能往南走。',
  '农田':'魔女能催熟庄稼。封山前，镇民要把粮仓装满。',
  '近海渔港':'浮标外是海雾。渔船只在近岸下网。'
 };
 let active=qs.get('map')==='1',pull=+active,trail=[[0,0]];
 const riseAt=phase=>curve(-Math.cos(phase*2*Math.PI),.15,.57);
 const season=$('season'),chart=$('chart'),labels=$('labels');
 const buttons=plan.pins.map(([name,x,z])=>{
  const b=document.createElement('button');b.textContent=name;
  b.className='pin';b.dataset.site=name;b.onclick=()=>travel(x,z);labels.appendChild(b);
  return b
 });
 function message(text){
  $('dispatch').textContent=text;$('dispatch').hidden=false;
  stamp=time+3.28
 }
 function toggle(on){
  if(fight||on===active)return;
  endPat();hideHint();movingKeys.clear();
  if(on&&approach)approach=aim=null;
  active=on;
  if(on){document.body.classList.remove('hide');setLayer(3)}
  refresh()
 }
 function refresh(){
  document.body.classList.toggle('atlas',active);
  chart.lastElementChild.textContent=active?'返回街景':'全镇地图';
  chart.setAttribute('aria-pressed',String(active));
  season.lastElementChild.textContent=high?'涨雾期 · 南路封闭':'退雾期 · 南路可通';
  season.setAttribute('aria-pressed',String(high));
  buttons.at(-1).classList.toggle('sealed',high);
  buttons.at(-1).textContent=high?'南路封闭':'南行小路'
 }
 function changeTide(){
  const wet=riseAt(year)>.5;
  if(high!==wet){
   high=wet;
   if(high&&aim?.at(-1)[1]>=nav.gate){aim=null;fast=false}
   refresh();
   message(high?(player.z>=nav.gate?'雾已封路，请沿小路向北返回':'森林涨雾，南行小路暂时封闭'):'林雾退去，可以向南通行')
  }
 }
 function tide(){
  if(fight)return;
  year=high?0:.5;
  changeTide();hideHint()
 }
 function go(x,z){
  fast=false;arrival=null;
  if(high&&z>=nav.gate&&z>player.z){
   message('南行小路已被林雾覆盖，退雾后开放');return null
  }
  const path=nav.route(player.x,player.z,x,z,high);
  if(!path?.length){message('这里没有可走的路');return null}
  const target=plan.pins.find(p=>p[1]===x&&p[2]===z);
  if(target&&notes[target[0]])arrival=target;
  return path
 }
 function travel(x,z){
  goTo(x,z);
  if(aim){fast=true;toggle(false);can.focus({preventScroll:true})}
 }
 function tick(){
  year=(year+dt*clockRate)%1;
  changeTide();
  cover=mix(cover,riseAt(year),1-Math.exp(-dt*2.2));
  if(Math.abs(cover-riseAt(year))<.001)cover=riseAt(year);
  if(time>=stamp)$('dispatch').hidden=true;
  pull=clamp(pull+(active?1:-1)*dt*1.43,0,1);
  if(!aim){
   fast=false;
   if(arrival&&Math.hypot(player.x-arrival[1],player.z-arrival[2])<.08)message(notes[arrival[0]]);
   arrival=null
  }
  const south=player.z>15.3&&player.x> -16.4&&player.x<24;
  const look=manual!==south?1:0;
  // A held direction must not reverse when the view turns at the falls.
  if(!movingKeys.size)turn=clamp(turn+Math.sign(look-turn)*dt*.968,0,1)
 }
 function name(x,z){
  if(z>21&&x< -17)return '南行小路';
  if(z>19.5&&x< -7&&x> -17)return '圣山矿洞';
  if(x>16&&x<24&&z>17.85)return '小教堂';
  if(x>23&&z>19)return '南田';
  if(x>22&&z< -19.6)return '领主城堡';
  if(x> -21&&x<4&&z< -23.5)return '北郊农田';
  if(z>16.52&&x> -10&&x<15)return '圣山脚下';
  if(x< -26)return '迷雾森林';
  if(x>32&&z< -6&&z> -16)return '入海口';
  if(x>40)return '近海渔港';
  if(z< -19.25)return '迷雾山麓';
  if(z>9&&x<1&&x> -15)return '水车桥';
  if(z>9)return x< -15?'南山驿道':'南街';
  if(x>17.7)return z< -8?'北门石桥':'市集';
  if(z< -9)return '河湾';
  return x< -11?'松林驿道':x< -4.6?'西堤':x<4.6?'西桥':x<12?'旅店前街':'北门巷'
 }
 // If a follower cannot stand abreast, fall in along the leader's trail.
 function follow(f,i,x,z){
  if(!i&&Math.hypot(player.x-trail[0][0],player.z-trail[0][1])>.078){
   trail.unshift([player.x,player.z]);if(trail.length>91)trail.pop()
  }
  const visible=(u,v)=>nav.clear(f.x,f.z,u,v,high);
  if(Math.abs(player.z)<.56&&Math.abs(player.x)<5.8)z=i?-.1:.1;
  if(nav.clear(player.x,player.z,x,z,high)&&visible(x,z))return [x,z];
  // Spacing is measured along the path, independently of the frame rate.
  let k=0;
  for(let gap=0;k+1<trail.length&&gap<(i?1.32:.65);k++)
   gap+=Math.hypot(trail[k+1][0]-trail[k][0],trail[k+1][1]-trail[k][1]);
  if(!player.moving){
   for(const side of [1,-1]){
    const u=player.x+(i?-1:1)*.54,v=player.z+.73*side;
    if(nav.clear(player.x,player.z,u,v,high)&&visible(u,v))return [u,v]
   }
  }
  for(let j=k;j<trail.length;j++)if(visible(...trail[j]))return trail[j];
  return nav.route(f.x,f.z,...trail[k],high)?.[0]||[f.x,f.z]
 }
 function reset(){
  turn=0;manual=false;fast=false;arrival=null;trail=[[0,0]];
  townies[0].x=partySpacing;townies[1].x=-partySpacing;
  townies[0].z=.1;townies[1].z=-.1;
  lookX=lookZ=0;toggle(false);pull=0
 }
 function pin(x,z,h=0){
  const [u,v]=cameraCenter(),x0=x-u,z0=z-v,y=h-eye;
  const d=z0*rightX-x0*rightZ,q=reach/((reach-y*tilt-d*rise)*lens*scale);
  return [50+100*q*(rightX*x0+rightZ*z0)*can.height/can.width,50-100*q*(rise*y-tilt*d)]
 }
 function place(b,p){
  b.style.left=p[0].toFixed(3)+'%';b.style.top=p[1].toFixed(3)+'%'
 }
 function update(){
  const open=active&&pull>.956;
  labels.hidden=!open;
  if(!open)return;
  for(let i=0;i<buttons.length;i++){
   const [,,,x,z,h]=plan.pins[i];place(buttons[i],pin(x,z,h))
  }
  place($('position'),pin(player.x,player.z,.92));
  const south=$('southern');
  if(high)south.removeAttribute('points');
  else south.setAttribute('points',Array.from({length:22},(_,i)=>{
   const z=20.5+i;
   const [x,y]=pin(plan.south(z),z);return [x*10,y*10].join(',')
  }).join(' '));
  if(aim)$('course').setAttribute('points',[pin(player.x,player.z),...aim.map(([x,z])=>pin(x,z))].map(([x,y])=>[x*10,y*10].join(',')).join(' '));
  else $('course').removeAttribute('points')
 }
 $('townNav').hidden=false;
 season.onclick=tide;chart.onclick=()=>toggle(!active);
 $('reverse').onclick=()=>{manual=!manual;hideHint()};
 refresh();
 return {plan,nav,tick,update,name,follow,go,travel,tide,reset,toggle,
  get active(){return active},get zoom(){return curve(pull,0,1)},get cover(){return cover},
  get high(){return high},get speed(){return fast?6.45:3.8},
  get heading(){return Math.PI*curve(turn,0,1)},
  get passView(){return curve(lookZ,17,24)*curve(-lookX,13,19)},
  get fallsView(){
   const foot=curve(lookZ,14,19)*curve(lookX,-17,-11)*(1-curve(lookX,22,26));
   const keep=curve(-lookZ,16,22)*curve(lookX,21,29);
   return Math.max(foot,keep*1.83)
  },
  get framing(){
   const keep=curve(-lookZ,15,21)*curve(lookX,21,27);
   const chapel=curve(lookZ,14,19)*curve(lookX,12,18)*(1-curve(lookX,22,26));
   return keep*1.25+chapel*.624
  },
  get farm(){return curve(-lookZ,21,27)*(1-curve(Math.abs(lookX+7),4,13))},
  get harbour(){return curve(lookX,40,48)*(1-curve(Math.abs(lookZ),4,12))},
  clear:(x,z,u,v)=>nav.clear(x,z,u,v,high)}
}

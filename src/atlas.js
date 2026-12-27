// Settle the composition inland. The quay, tower and entire T-head
// share one pose, including the approaches along the two shore paths.
function harbourFraming(x,z){
 return curve(x,25,38)*(1-curve(-z,8.5,17.5))*(1-curve(z,10,23.5))
}
// The atlas raises the same camera. Its labels are world-space destinations,
// not teleports. Clicks and keyboard movement share a single pass boundary.
function townController(plan){
 const nav=valleyRoutes(plan),qs=new URLSearchParams(location.search);
 let year=qs.get('tide')==='high'?.5:0;
 const clockRate=1/360;
 let high=year===.5,cover=+high,stamp=0,turn=0,fast=false,manual=false;
 let arrival=null;
 const notes={
  '矿洞':'今日照常出矿。沿轨道进山，南线仍在施工。',
  '魔女小屋':'麦田尽头，循着林间的小路寻找金色的月牙。',
  '农田':'魔女能催熟庄稼。封山前，镇民要把粮仓装满。',
  '近海渔港':'浮标外是海雾。渔船只在近岸下网。'
 };
 let active=qs.get('map')==='1'&&qs.get('manor')!=='1'&&qs.get('chapel')!=='1'&&qs.get('cottage')!=='1',pull=+active,trail=[[0,0]];
 const riseAt=phase=>curve(-Math.cos(phase*2*Math.PI),.15,.57);
 const season=$('season'),chart=$('chart'),labels=$('labels');
 // Symbols follow place names so adding or reordering a pin can't change its meaning.
 const symbols={
  迷雾山脉:'M1 19 9 4l5 9 3-5 6 11ZM6 10l3 2 2-3',
  迷雾森林:'m9 2-6 9h3l-5 7h15l-4-7h3zM9 18v4m7-16 6 9h-3l4 4h-5',
  西桥:'M1 18q11-15 22 0M2 13q10-13 20 0M4 7v12m16-12v12M9 6v5m6-5v5',
  北门:'M2 21V5h5v16m10 0V5h5v16M7 8h10M7 21v-5a5 5 0 0 1 10 0v5M1 5l3-3 4 3m8 0 4-3 3 3',
  市集:'M3 10l2-6h14l2 6q-2 5-6 1-3 4-6 0-4 4-6-1ZM5 13v7h14v-7M9 4l-1 6m7-6 1 6',
  近海渔港:'M12 3v13M11 4l-8 9h8m2-6 7 6h-7M2 16h20l-4 5H6z',
  入海口:'M2 6q3-4 6 0t6 0 7 0M2 12q3-4 6 0t6 0 7 0M2 18q3-4 6 0t6 0 7 0',
  水车桥:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 1v22M1 12h22M4 4l16 16M4 20 20 4',
  圣山:'m2 21 8-13 4 7 2-3 6 9ZM16 2v7m-3-4h6',
  领主城堡:'M2 21V6h5v7h10V6h5v15Zm7-8V6l3-4 3 4v7m-5 8v-4h4v4',
  矿洞:'M2 21v-9l5-8h10l5 8v9ZM7 21v-8l3-4h4l3 4v8',
  小教堂:'M12 1v7M9 4h6M2 15l10-7 10 7M5 13v8h14v-8m-9 8v-5h4v5',
  魔女小屋:witchDoorIcon,
  贫民区:'M2 11l7-6 7 6M4 10v10h11V10M8 20v-6h3v6m2-12 4-3 5 5m-2-1v10h-3',
  富人区:'M2 8l10-5 10 5H2Zm2 2h16M5 11v7m5-7v7m4-7v7m5-7v7M2 21h20M4 19h16',
  农田:'M12 22V6m0 8Q4 14 4 7q8 0 8 7Zm0 5q8 0 8-8-8 1-8 8Zm0-10Q8 5 12 1q4 4 0 8Z',
  南行小路:'M3 21q15-8 6-11T12 3m5 0q-11 4-3 6t6 12ZM13 14l-2 2'
 };
 const buttons=plan.pins.map(([name,x,z])=>{
  const b=document.createElement('button');b.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+(symbols[name]||'M12 3v18M3 12h18')+'"/></svg><span></span>';
  b.lastElementChild.textContent=name;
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
  buttons.at(-1).lastElementChild.textContent=high?'南路封闭':'南行小路'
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
  if(z<0&&plan.inPlot(x,z,.12))return '北郊农田';
  const ward=plan.wardAt(x,z);
  if(ward)return ward.name;
  if(x>22&&z< -29.25)return '领主城堡';
  if(Math.abs(x-cottageSite.x)<3.66&&z>cottageSite.z-4.63&&z<cottageSite.z+3.91)return '魔女小屋';
  if(x> -28&&x<4&&z< -18)return '北郊农田';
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
 function startAt(pin){
  if(!pin||active)return;
  const [x,z]=pin;
  lookX=player.x=x;lookZ=player.z=z;trail=[[x,z]];
  for(const i of [0,1]){
   townies[i].x=x+partySpacing*(i?-1:1);
   townies[i].z=z
  }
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
 return {plan,nav,startAt,tick,update,name,follow,go,travel,tide,reset,toggle,
  atSouthEntrance(x,z){turn=1;manual=false;fast=false;arrival=null;trail=[[x,z]];pull=0},
  get active(){return active},get zoom(){return curve(pull,0,1)},get cover(){return cover},
  get high(){return high},get speed(){return fast?6.45:3.8},
  get heading(){return Math.PI*curve(turn,0,1)},
  get passView(){return curve(lookZ,17,24)*curve(-lookX,13,19)},
  get fallsView(){
   const foot=curve(lookZ,14,19)*curve(lookX,-17,-11)*(1-curve(lookX,22,26));
   const keep=curve(-lookZ,24,30)*curve(lookX,21,29);
   return Math.max(foot,keep*1.83)
  },
  get framing(){
   const keep=curve(-lookZ,23,29)*curve(lookX,21,27);
   const chapel=curve(lookZ,14,19)*curve(lookX,12,18)*(1-curve(lookX,22,26));
   return keep*1.25+chapel*.624
  },
  get streetViewWeight(){
   const west=curve(-lookZ,1,6)*(1-curve(-lookZ,12,17))*curve(-lookX,9,15)*(1-curve(-lookX,30,36));
   const east=curve(-lookZ,13,18)*(1-curve(-lookZ,23,27))*curve(lookX,18,23)*(1-curve(lookX,43,48));
   return .52*west+east
  },
  get cottageView(){
   return (1-curve(Math.abs(lookZ-cottageSite.z),4,10))*(1-curve(Math.abs(lookX-cottageSite.x),2.6,9.4))
  },
  get farm(){
   const north=curve(-lookZ,29,35)*(1-curve(Math.abs(lookX+7),15.1,23));
   // The southern pass rises immediately behind both fields. Ease into
   // the higher sight line well before entering the wheat, without yaw.
   const south=curve(lookZ,13,29)*curve(lookX,18,25)*(1-curve(lookX,37,44));
   return Math.max(north,south*1.926)
  },
  get harbour(){return harbourFraming(lookX,lookZ)},
  clear:(x,z,u,v)=>nav.clear(x,z,u,v,high)}
}

const $=id=>document.getElementById(id),view=$('view');
const key='witchRPG.atelier.v1',type='westbridge-wardrobe-v1';
const order=[0,5,1,2,3,4],roles=['队长','雪魔女位','旅店','驿道','北门','花魔女位'];
const modes={cut:['长直发','双编发','短发','及肩发','短鬓','双卷发'],
 pin:['弯月','冰晶','贝雷帽','发髻','便帽','山茶花'],
 outfit:['月纹披肩','雪绒斗篷','围裙','旅装','制服','花瓣裙']};
let api,library,assigned,selected=0,yaw=.1,night=false,closeUp=false;
const note=s=>$('state').textContent=s;
const current=()=>library[selected].look;
const roster=()=>assigned.map(i=>library[i].look);
const serial=()=>({type,library,assigned,roster:roster()});
function save(){
 try{localStorage.setItem(key,JSON.stringify(serial()));note('已存本机')}
 catch{note('本机未能保存，请导出角色库')}
}
function parse(raw){
 if(raw?.type!==type||!Array.isArray(raw.library)||raw.library.length<6||raw.library.length>128||
   !Array.isArray(raw.assigned)||raw.assigned.length!==6||
   !raw.assigned.every(i=>Number.isInteger(i)&&i>=0&&i<raw.library.length))throw Error('请选择人物工坊导出的角色库 JSON');
 const next=raw.library.map(({base,look})=>{
  if(!order.includes(base))throw Error('缺少角色原型');
  return {base,look:api.readCostume(look)}
 });
 library=next;assigned=raw.assigned.slice()
}
function menu(id,texts){
 for(const i of order)$(id).add(new Option(texts[i],i))
}
function entries(){
 const list=$('library');
 list.replaceChildren();
 $('count').textContent=library.length+' 人';
 library.forEach(({look},i)=>{
  const b=document.createElement('button'),chip=document.createElement('i');
  const label=document.createElement('span'),hint=document.createElement('small');
  const [hair,dress,edge]=look.palette;
  chip.style.background='linear-gradient(145deg,#'+hair+' 45%,#'+edge+' 46% 57%,#'+dress+' 58%)';
  label.textContent=look.name;
  hint.textContent=order.filter(k=>assigned[k]===i).map(k=>roles[k]).join(' · ')||'未出场';
  label.append(hint);b.append(chip,label);
  b.classList.toggle('chosen',i===selected);b.onclick=()=>select(i);
  list.append(b)
 });
 $('remove').disabled=assigned.includes(selected)||library.length<=6;
 $('remove').title=assigned.includes(selected)?'请先安排其他人替换这个位置':'移出角色库';
 $('copy').disabled=library.length>=128
}
function preview(){
 $('title').textContent=current().name;
 api.apply(library[selected].base,current())
}
function edited(){
 entries();preview();save()
}
function select(i){
 selected=i;const c=current();
 for(const k of ['name',...Object.keys(modes)])$(k).value=c[k];
 for(const input of document.querySelectorAll('[type=range]')){
  input.value=Math.round(c[input.id]*100);input.parentElement.nextElementSibling.textContent=input.value+'%'
 }
 c.palette.forEach((v,j)=>$('color'+j).value='#'+v);
 $('slot').value=assigned.indexOf(i)===-1?library[i].base:assigned.indexOf(i);
 entries();preview();
 const list=$('library'),b=list.children[i],area=list.getBoundingClientRect(),r=b.getBoundingClientRect();
 list.scrollTop+=Math.min(0,r.top-area.top)+Math.max(0,r.bottom-area.bottom);
 list.scrollLeft+=Math.min(0,r.left-area.left)+Math.max(0,r.right-area.right)
}
function download(file,body,mime){
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([body],{type:mime}));a.download=file;a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function init(){
 api=view.contentWindow.fitting;
 library=order.map(base=>({base,look:api.costume(base)}));
 assigned=api.roleNames.map((_,i)=>order.indexOf(i));
 try{const data=localStorage.getItem(key);if(data)parse(JSON.parse(data));note('本机角色库')}
 catch{note('未能读取本机草稿，请导入备份')}
 menu('slot',roles);
 for(const [k,values] of Object.entries(modes)){
  menu(k,values);
  $(k).onchange=()=>{current()[k]=+$(k).value;edited()}
 }
 $('name').onchange=()=>{current().name=$('name').value.trim()||current().name;$('name').value=current().name;edited()};
 ['头发','衣料','滚边','缎带','眼睛','金属'].forEach((label,i)=>{
  const el=document.createElement('label'),input=document.createElement('input');
  input.type='color';input.id='color'+i;
  el.append(input,label);$('colors').append(el);
  input.oninput=()=>{current().palette[i]=input.value.slice(1);edited()}
 });
 for(const [k,title,min,max] of [['height','身高',78,106],['face','头宽',87,110],['tempo','轻快度',70,130]]){
  const box=document.createElement('div'),label=document.createElement('label'),input=document.createElement('input'),out=document.createElement('output');
  box.className='sizes';input.type='range';input.min=min;input.max=max;input.id=k;
  label.append(title,input);box.append(label,out);$('ranges').append(box);
  input.oninput=()=>{current()[k]=+input.value/100;out.textContent=input.value+'%';preview();save()}
 }
 $('copy').onclick=()=>{
  const copy=structuredClone(library[selected]);copy.look.name=copy.look.name.slice(0,8)+'·'+(library.length+1);
  library.push(copy);select(library.length-1);save()
 };
 $('remove').onclick=()=>{
  if(assigned.includes(selected)||library.length<=6)return;
  library.splice(selected,1);assigned=assigned.map(i=>i>selected?i-1:i);
  select(Math.min(selected,library.length-1));save()
 };
 $('reset').onclick=()=>{const item=library[selected];item.look=api.costume(item.base);select(selected);save()};
 $('bind').onclick=()=>{
  const i=+$('slot').value;
  assigned[i]=selected;edited();if($('state').textContent==='已存本机')note('已安排在'+roles[i]+'出场')
 };
 $('modes').onclick=e=>{
  const k=e.target.dataset.key;if(!k)return;
  for(const b of $('modes').children)b.setAttribute('aria-pressed',b===e.target);
  if(k==='pet')yaw=0;api.action(k)
 };
 $('night').onclick=()=>{night=!night;api.light(night);$('night').textContent=night?'切至斜阳':'切至暮蓝'};
 $('zoom').onclick=()=>{closeUp=!closeUp;api.zoom(closeUp?.702:1);$('zoom').textContent=closeUp?'全身':'近景'};
 const stage=$('stage');
 stage.onpointerdown=e=>{
  if(e.target.closest('button'))return;
  e.preventDefault();
  const x=e.clientX,old=yaw;stage.setPointerCapture(e.pointerId);
  stage.onpointermove=ev=>{yaw=old+(ev.clientX-x)*.014;api.turn(yaw)}
 };
 stage.onlostpointercapture=()=>stage.onpointermove=null;
 stage.ondblclick=e=>{if(!e.target.closest('button'))api.turn(yaw=0)};
 $('loading').hidden=true;document.querySelector('main').inert=false;
 select(0)
}
$('import').onclick=()=>{if(api)$('file').click()};
$('file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;e.target.value='';
 try{
  if(file.size>1024*1024)throw Error('角色库超过 1 MB');
  parse(JSON.parse(await file.text()));select(0);save();
  if($('state').textContent==='已存本机')note('已导入 '+library.length+' 人')
 }catch(err){note(err instanceof SyntaxError?'文件格式无效':err.message)}
};
$('export').onclick=()=>{if(api)download('西桥角色库.json',JSON.stringify(serial(),null,2),'application/json')};
$('play').onclick=()=>{
 if(!api)return;
 const data=JSON.stringify(roster()).replaceAll('<','\\u003c');
 download('西桥换装试玩.html',runtime.replace('/*WARDROBE*/[]',()=>data),'text/html;charset=utf-8')
};
addEventListener('message',e=>{if(e.source===view.contentWindow&&e.data==='fitting-ready'&&!api)init()});
view.srcdoc=runtime.replace('<\/script>',()=>fittingCode+'\n<\/script>');

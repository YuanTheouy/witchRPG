const $=id=>document.getElementById(id),findAll=s=>Array.from(document.querySelectorAll(s));
const icons={
 down:'m6 9 6 6 6-6',undo:'M8 4 3 9l5 5M3 9h11a6 6 0 0 1 0 12',redo:'m16 4 5 5-5 5m5-5H10a6 6 0 0 0 0 12',
 folder:'M2 6V4h8l2 3h9v4M2 6v14h18l2-10H6l-4 10',
 download:'M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5',play:'M6 4v16l14-8z',stop:'M5 5h14v14H5Z',
 file:'M5 2h10l5 5v15H5zM15 2v6h5M9 12h7m-7 4h7',
 game:'M8 6h8c5 0 8 14 4 14l-5-4H9l-5 4C0 20 3 6 8 6Zm-1 4v4m-2-2h4m6 0h.1m2-2h.1',
 plus:'M12 5v14m-7-7h14',minus:'M5 12h14',
 box:'M3 7 12 2l9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
 pointer:'M4 3l6 18 3-8 8-3z',hand:'M8 12V5a1.5 1.5 0 0 1 3 0v6-8a1.5 1.5 0 0 1 3 0v8-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v7a7 7 0 0 1-13 4l-4-7c-1-3 1-4 3-2l2 3',
 brush:'M9 14 19 3a2 2 0 0 1 3 3L11 17m-2-3c-6-2-3 6-7 7 5 1 12-1 9-5Z',
 flag:'M5 22V3c6-4 8 4 15 0v10c-7 4-9-4-15 0',
 grid:'M3 3h18v18H3zM9 3v18m6-18v18M3 9h18M3 15h18',
 magnet:'M4 4v10a8 8 0 0 0 16 0V4h-5v10a3 3 0 0 1-6 0V4zM4 9h5m6 0h5',
 focus:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6m13-3a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
 layers:'M2 8 12 3l10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',
 plan:'M3 3h18v18H3zM11 3v8H3m13 0h5m-7 5v5',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 moon:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z',rain:'M6 15a4 4 0 1 1 0-8 6 6 0 0 1 12 1 3.5 3.5 0 0 1 0 7ZM9 18l-1 3m5-3-1 3m5-3-1 3',
 copy:'M8 8h13v13H8zM4 16H3V3h13v1',remove:'M3 6h18M6 6v15h12V6m-9 0V3h6v3m-5 4v7m4-7v7',
 rotate:'M20 11a8 8 0 1 1-2-5l2 2m0-6v6h-6',ok:'m4 12 5 5L20 6'
};
const icon=k=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'" '+(['play','stop'].includes(k)?'fill="currentColor"':'')+'/></svg>';
findAll('[data-i]').forEach(e=>e.insertAdjacentHTML('afterbegin',icon(e.dataset.i)));
const frame=$('game'),surface=$('surface'),savedKey='witchRPG.northbridge.workshop.1';
const clip=(x,a,b)=>Math.min(b,Math.max(x,a)),rnd=x=>Math.round(x*100)/100;
const sceneJSON=m=>JSON.stringify(m).replaceAll('<','\\u003c');
const buildGame=data=>runtime.replace('/*NORTHBRIDGE*/null',()=>sceneJSON(data));
let api,M,view,items,thumbs,focusId=1,tool='select',asset=null,catalog=true,cat=0,grid=false,snap=true;
let playing=false,drag=null,space=false,pointer=null,timer,brush='stone',radius=1,stampAngle=0;
let past=[],future=[],baseline;
const selected=()=>M.objects.find(o=>o.id===focusId);
const category=k=>['inn','cottage','mill','tower'].includes(k)?1:['rock','lamp','fence'].includes(k)?3:2;
const toast=msg=>{clearTimeout(timer);$('toast').textContent=msg;$('toast').hidden=false;timer=setTimeout(()=>$('toast').hidden=true,2800)};
const toggle=(id,on)=>$(id).classList.toggle('sel',on);
const nx=x=>clip(x,-22,22),nz=z=>clip(z,-11,11);
function normalise(m){
 const fail=()=>{throw Error('请选择西桥工坊导出的有效地图文件')};
 const finite=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b;
 if(m?.version!==1||!Array.isArray(m.objects)||m.objects.length>144||typeof m.name!=='string'||!m.name.trim()||m.name.length>32)fail();
 const ids=new Set();
 const objects=m.objects.map(o=>{
  if(!o||!Object.hasOwn(items,o.kind)||!Number.isSafeInteger(o.id)||o.id<1||o.id>1e8||ids.has(o.id)||!finite(o.x,-22,22)||!finite(o.z,-11,11)||!finite(o.size,.7,12)||!finite(o.yaw,0,360)||!finite(o.tone??1,.1,1.5))fail();
  ids.add(o.id);
  return {id:o.id,kind:o.kind,x:o.x,z:o.z,size:o.size,yaw:o.yaw,block:!!o.block,tiles:!!o.tiles,tone:o.tone??1}
 });
 if(objects.filter(o=>o.kind==='lamp').length>12)fail();
 const cells=(d,wall)=>{
  if(!d||typeof d!=='object'||Array.isArray(d))fail();
  let out={};for(const [k,v] of Object.entries(d)){
   if(!/^(0|[1-9]\d*)$/.test(k)||+k>=4608||(v!==1&&(wall||v!==2)))fail();
   out[k]=v
  }
  return out
 };
 if(!finite(m.start?.x,-20.5,20.5)||!finite(m.start?.z,-8.5,8.5))fail();
 return {version:1,name:m.name.trim(),objects,tiles:cells(m.tiles,false),walls:cells(m.walls,true),
 start:{x:m.start.x,z:m.start.z},dusk:!!m.dusk,rain:!!m.rain}
}
function saved(){
 try{
  localStorage.setItem(savedKey,JSON.stringify(M));
  $('saved').innerHTML=icon('ok')+'<span>已存本机</span>'
 }catch{$('saved').innerHTML='<span>请导出备份</span>'}
}
function commit(){
 if(JSON.stringify(M)===baseline)return;
 past.push(baseline);if(past.length>80)past.shift();
 future=[];baseline=JSON.stringify(M);saved();update()
}
function restore(back){
 if(drag)cancelDrag();
 const take=back?past:future;if(!take.length)return;
 (back?future:past).push(baseline);baseline=take.pop();M=JSON.parse(baseline);
 if(!selected())focusId=null;
 api.display(M);saved();update()
}
function replaceMap(next){
 M=next;focusId=M.objects[0]?.id;asset=null;tool='select';api.display(M);home();commit();update()
}
function apply(){
 api.display(M,false);commit();renderOverlay()
}
function changeTool(next,kind=null){
 if(drag)cancelDrag();
 tool=next;asset=kind;stampAngle=0;
 if(tool!=='select'&&tool!=='pan')focusId=null;
 update()
}
function home(){
 Object.assign(view,{x:3,z:-1.1,lens:18,mode:0});camera()
}
function camera(){
 api.reposition();toggle('plan',view.mode===1);toggle('oblique',!view.mode);
 $('zoomLevel').textContent=Math.round(1800/view.lens)+'%';
 renderOverlay();mini()
}
function focus(o){
 if(!o)return;
 view.x=o.x;view.z=nz(o.z-(category(o.kind)===1?1.5:0));camera()
}
function library(){
 const q=$('search').value.trim().toLowerCase();
 const area=$('items');area.replaceChildren();area.classList.toggle('list',!catalog);
 toggle('assets',catalog);toggle('layers',!catalog);$('cats').hidden=!catalog;
 $('search').placeholder=catalog?'搜索素材':'搜索场景物件';
 $('leftNote').innerHTML=icon('pointer')+(catalog?'点选后放置，或拖入场景':'点选物件以定位');
 const add=(kind,id)=>{
  const [name]=items[kind];
  if(q&&!(name+kind+' #'+id).toLowerCase().includes(q))return;
  const btn=document.createElement('button');btn.title=name;btn.dataset.kind=kind;
  btn.className=catalog?'card':'entry';
  btn.classList.toggle('sel',catalog?asset===kind:focusId===id);
  btn.innerHTML='<img draggable="false" alt="" src="'+thumbs[kind]+'">'+name+(catalog?'':'<small>#'+id+'</small>');
  if(catalog){
   btn.draggable=true;
   btn.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/plain',kind);e.dataTransfer.effectAllowed='copy'});
   btn.onclick=()=>asset===kind?changeTool('select'):changeTool('place',kind)
  }else btn.onclick=()=>{focusId=id;changeTool('select');focus(selected())};
  area.append(btn)
 };
 if(catalog){for(const kind in items)if(!cat||category(kind)===cat)add(kind)}
 else M.objects.forEach(o=>add(o.kind,o.id));
 if(!area.children.length)area.innerHTML='<small>没有匹配项</small>'
}
function inspector(){
 const o=selected(),p=$('properties'),tips=$('tips');
 const bind=(id,fn)=>$(id).onclick=fn;
 let help=[['拖动物件','左键'],['平移地图','右键拖动'],['调整缩放','滚轮'],['聚焦所选','F']];
 if(tool==='brush'){
  p.innerHTML='<h3>地表笔刷</h3><div id="palette"></div><div class="row cap">笔刷半径 <b id="radius"></b></div><input type="range" min=".5" max="3" step=".5" id="width" aria-label="笔刷半径">';
  for(const [key,label,color] of [['stone','石板路','#c9bc9d'],['grass','草地','#839d5a'],['erase','恢复原地面','#636c75'],['wall','禁止通行','#c47f76'],['unblock','清除禁行','#62bdbf']]){
   const b=document.createElement('button');
   b.classList.toggle('sel',key===brush);
   b.innerHTML='<i class="swatch" style="background:'+color+'"></i>'+label;
   b.onclick=()=>{brush=key;inspector();renderOverlay()};$('palette').append(b)
  }
  $('width').value=radius;$('radius').textContent=radius;
  $('width').oninput=()=>{radius=+$('width').value;$('radius').textContent=radius;renderOverlay()};
  help=[['连续绘制','按住左键'],['调整笔刷','[  ]'],['退出笔刷','Esc']]
 }else if(o||asset){
  const k=asset||o.kind,name=items[k][0];
  const top='<h3 class="row">'+(asset?'放置素材':'物件属性')+'<small>'+(asset?'待放置':'#'+String(o.id).padStart(3,'0'))+'</small></h3>'+
  '<div class="bar" id="identity"><img alt="" src="'+thumbs[k]+'"><div><b>'+name+'</b><small>'+['','建筑','植被','摆件'][category(k)]+'</small></div></div>';
  if(asset){
   p.innerHTML=top+'<div class="muted">在岸上单击放置。按住 Shift 可连续放置同一种素材。</div><br><button class="box" id="cancel">取消放置</button>';
   bind('cancel',()=>changeTool('select'));help=[['放置','左键'],['旋转预览','R'],['取消','Esc']]
  }else{
   const num=(id,prefix,step)=>'<label class="field">'+prefix+'<input aria-label="'+prefix+'" type="number" step="'+step+'" value="'+o[id]+'" id="prop-'+id+'"></label>';
   p.innerHTML=top+'<span class="cap">地面坐标</span><div class="fields">'+num('x','X',.1)+num('z','Z',.1)+'</div>'+
   '<div class="fields"><div class="flex"><label class="cap">'+(k==='fence'?'长度':'高度')+'</label>'+num('size','↕',.1)+'</div>'+
   '<div class="flex"><label class="cap">旋转角度</label>'+num('yaw','°',15)+'</div><button class="icon box" id="rotate" title="旋转 90° · R" style="align-self:end">'+icon('rotate')+'</button></div>'+
   '<div class="bar" id="checks"><label class="bar"><input id="solid" type="checkbox" '+(o.block?'checked':'')+'>阻挡通行</label>'+
   (k==='cottage'?'<label class="bar"><input type="checkbox" id="tiles" '+(o.tiles?'checked':'')+'>红瓦</label>':'')+'</div>'+
   '<div id="ops" class="bar"><button class="box" id="duplicate">'+icon('copy')+'复制</button><button id="deleteObj" class="box">'+icon('remove')+'删除</button></div>';
   for(const key of ['x','z','size','yaw']){
    const input=$('prop-'+key);
    input.onchange=()=>{
     const v=input.valueAsNumber;
     if(!Number.isFinite(v)){input.value=o[key];return}
     const old=o[key];
     o[key]=rnd(key==='x'?nx(v):key==='z'?nz(v):key==='size'?clip(v,.7,12):(v%360+360)%360);
     if((key==='x'||key==='z')&&!land(o.x,o.z)){o[key]=old;toast('请把物件放在河岸的陆地上')}
     input.value=o[key];apply()
    }
   }
   $('solid').onchange=e=>{o.block=e.target.checked;apply()};
   if($('tiles'))$('tiles').onchange=e=>{o.tiles=e.target.checked;apply()};
   bind('rotate',rotate);bind('duplicate',duplicate);bind('deleteObj',removeSelected)
  }
 }else{
  p.innerHTML='<h3>'+(tool==='start'?'设置出生点':'场景设置')+'</h3><p class="muted">'+(tool==='start'?'点击可通行的地面，设置试玩开始位置。':'选择场景里的物件来修改位置、大小和朝向。桥、河岸和远景为固定底图。')+'</p><div class="row"><small>出生点　'+M.start.x+' , '+M.start.z+'</small><button class="icon box" id="locate">'+icon('focus')+'</button></div>';
  bind('locate',()=>focus(M.start))
 }
 tips.innerHTML='<h3>快捷操作</h3>'+help.map(([a,b])=>'<div class="row">'+a+'<kbd>'+b+'</kbd></div>').join('')
}
function update(){
 $('undo').disabled=!past.length;$('redo').disabled=!future.length;
 $('mapName').value=M.name;$('count').textContent=M.objects.length;
 $('stats').textContent=M.objects.length+' 个物件';
 toggle('day',!M.dusk);toggle('dusk',M.dusk);toggle('rain',M.rain);toggle('grid',grid);toggle('snap',snap);
 findAll('[data-tool]').forEach(b=>b.classList.toggle('sel',b.dataset.tool===tool));
 surface.style.cursor=space||tool==='pan'?'grab':tool==='select'?'default':'crosshair';
 $('hint').textContent=playing?'点击地面或用方向键行走，按 Esc 返回编辑。':({select:'拖动选择的物件　·　R 旋转　·　⌘D 复制　·　Delete 删除',pan:'拖动平移视野　·　滚轮缩放　·　V 返回选择',place:'单击放置　·　Shift 连续放置　·　R 旋转　·　Esc 取消',brush:'按住左键绘制地面　·　红色网格禁止通行　·　Esc 退出',start:'单击可通行地面设置出生点'})[tool];
 library();inspector();renderOverlay();mini()
}
const project=(x,z,y=0)=>api.projectPoint(x,z,y);
const point=e=>{const r=surface.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
const ground=e=>api.unproject(...point(e));
const coord=(v,key)=>(key==='x'?nx:nz)(snap?Math.round(v*2)/2:rnd(v));
const land=(x,z)=>Math.abs(x)>4.7&&((x<api.edge(z,-1)-.22)||(x>api.edge(z,1)+.22));
function corners(o){
 const {x,z,c,s,w,d}=api.shape(o);
 return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+u*c*w-v*s*d,z+u*s*w+v*c*d])
}
// A top-down view can show only the edge of a plant card or the gap in a fence.
function planPoints(){
 return M.objects.map(o=>{
  const a=api.shape(o),[x,y]=project(a.x,a.z);
  return {id:o.id,x,y,small:['flower','rock','bush','lamp','fence'].includes(o.kind)}
 })
}
function selectAt(x,y){
 if(!view.mode)return api.pickAt(x,y);
 let found=0,best=10;
 for(const p of planPoints()){
  const d=Math.hypot(p.x-x,p.y-y);
  if(d<best){best=d;found=p.id}
 }
 return found||api.pickAt(x,y)
}
function renderOverlay(){
 if(!api||playing)return;
 const draw=[],color='#93ffdc';
 const pts=p=>p.map(([x,z])=>project(x,z).map(rnd).join(',')).join(' ');
 const poly=(p,style)=>draw.push('<polygon points="'+pts(p)+'" '+style+'/>');
 if(grid||tool==='brush'||view.mode===1){
  let d='';
  for(let x=-22;x<=22;x++)d+='M'+project(x,-11)+'L'+project(x,11);
  for(let z=-10;z<=10;z++)d+='M'+project(-22,z)+'L'+project(22,z);
  draw.push('<path d="'+d+'" stroke="#e2f9ff" stroke-opacity=".25" stroke-width=".8"/>')
 }
 if(tool==='brush'||grid||view.mode===1){
  const cells=[];
  for(const idx in M.walls){
   const x=idx%96/2-24,z=Math.floor(idx/96)/2-12;
   cells.push('M'+project(x,z)+'L'+project(x+.5,z)+'L'+project(x+.5,z+.5)+'L'+project(x,z+.5)+'Z')
  }
  draw.push('<path d="'+cells.join('')+'" fill="#ef615b88" stroke="#feabab" stroke-width=".55"/>')
 }
 if(view.mode===1&&tool==='select'){
  for(const p of planPoints()){
   const hue=p.id===focusId?color:p.small?'#f2d49e':'#f3f8fb';
   draw.push('<circle cx="'+p.x+'" cy="'+p.y+'" r="'+(p.small?5:3.2)+'" fill="'+hue+'" stroke="#192923" stroke-width="1.45"/>')
  }
 }
 const o=selected();
 if(!asset||!pointer)api.preview(null);
 if(o||asset&&pointer){
  const obj=o||{kind:asset,x:coord(pointer[0],'x'),z:coord(pointer[1],'z'),size:items[asset][1],yaw:stampAngle};
  if(asset)api.preview(land(obj.x,obj.z)?obj:null);
  const outline=corners(obj),shade=o||land(obj.x,obj.z)?color:'#ff9889';
  poly(outline,'fill="'+shade+'22" stroke="'+shade+'" stroke-width="1.65"');
  for(const pt of outline){
   const [x,y]=project(...pt);
   draw.push('<circle cx="'+x+'" cy="'+y+'" r="3.3" stroke="#1c3f38" stroke-width="1.1" fill="'+shade+'"/>')
  }
  const a=api.shape(obj),h=obj.kind==='fence'?.92:obj.size;
  const [x,top]=project(a.x,a.z,view.mode?0:h),bottom=project(a.x,a.z)[1];
  const y=view.mode?Math.min(...outline.map(p=>project(...p)[1]))-29:top-32;
  const label=items[obj.kind][0],w=label.length*13+26;
  if(bottom>0&&top<surface.clientHeight&&x>-5&&x<surface.clientWidth){
   draw.push('<g transform="translate('+x+','+Math.max(8,y)+')"><rect x="'+(-w/2)+'" width="'+w+'" height="24" rx="5" stroke="'+shade+'" stroke-width="1.25" fill="#142723f5"/><text y="16.5" text-anchor="middle" fill="'+shade+'" font-size="12">'+label+'</text></g>')
  }
 }
 if(tool==='start'||grid||view.mode===1){
  const [x,y]=project(M.start.x,M.start.z,.2);
  draw.push('<g transform="translate('+x+','+y+')" stroke="#fff2b6" stroke-width="2"><path d="M0 0v-30l18 6-18 7Z" fill="#e7ab61"/><ellipse rx="8" ry="4" fill="#eba65588"/></g>')
 }
 if(tool==='brush'&&pointer){
  const [x,z]=pointer;
  const tint={wall:'#ff8d7c',stone:'#ffe3ac',grass:'#acffbc'}[brush]||color;
  poly(Array.from({length:32},(_,i)=>[x+Math.cos(Math.PI*i/16)*radius,z+Math.sin(Math.PI*i/16)*radius]),'stroke="'+tint+'" fill="'+tint+'44" stroke-width="1.6"')
 }
 $('overlay').innerHTML=draw.join('')
}
function mini(){
 if(!api||playing)return;
 const c=$('mini'),g=c.getContext('2d');
 g.setTransform(11,0,0,11,264,119);
 g.fillStyle='#354c45';g.fillRect(-24,-11,48,22);
 const dot=(x,z,r,color)=>{g.fillStyle=color;g.beginPath();g.arc(x,z,r,0,Math.PI*2);g.fill()};
 g.fillStyle='#627058';g.fillRect(-24,-1,48,2);
 for(const [i,t] of Object.entries(M.tiles)){
  g.fillStyle=t===1?'#93886d':'#354c45';g.fillRect(i%96*.5-24,Math.floor(i/96)*.5-12,.5,.5)
 }
 for(let z=-11;z<11;z+=.15){
  const a=api.edge(z,-1),b=api.edge(z,1);
  g.fillStyle='#22404e';g.fillRect(a,z,b-a,.21)
 }
 g.fillStyle='#ad895e';g.fillRect(-4.55,-1.1,9.1,2.2);
 for(const o of M.objects){
  const a=api.shape(o);
  if(category(o.kind)===1||o.kind==='fence'){
   g.save();g.translate(a.x,a.z);g.rotate(o.yaw*Math.PI/180);g.fillStyle=o.id===focusId?'#a1f2cf':o.kind==='fence'?'#c7af85':'#bd795c';
   g.fillRect(-a.w,-a.d,2*a.w,2*a.d);g.restore()
  }else dot(a.x,a.z,Math.max(.26,a.w*1.8),o.id===focusId?'#a1f2cf':o.kind==='lamp'?'#ffd78d':o.kind==='maple'?'#b99a5e':'#629269')
 }
 dot(M.start.x,M.start.z,.52,'#ffde7d');
 const w=surface.clientWidth,h=surface.clientHeight;
 g.beginPath();for(const p of [[0,0],[w,0],[w,h],[0,h]])g.lineTo(...api.unproject(...p));
 g.closePath();g.fillStyle='#b2f1d111';g.fill();g.strokeStyle='#dbf7e8';g.lineWidth=.22;g.stroke()
}
function changeView(x,z){view.x=nx(x);view.z=nz(z);camera()}
function zoom(f,x=surface.clientWidth/2,y=surface.clientHeight/2){
 const [u,v]=api.unproject(x,y);view.lens=clip(view.lens*f,7,39);api.reposition();
 const [a,b]=api.unproject(x,y);changeView(view.x+u-a,view.z+v-b)
}
function room(k){
 if(M.objects.length>=144){toast('已放置 144 个物件');return false}
 if(k==='lamp'&&M.objects.filter(o=>o.kind==='lamp').length>=12){toast('最多可同时点亮 12 盏街灯');return false}
 return true
}
const newId=()=>Math.max(0,...M.objects.map(o=>o.id))+1;
function place(kind,x,z,repeat=false){
 if(!room(kind))return;
 x=coord(x,'x');z=coord(z,'z');
 if(!land(x,z))return toast('请把物件放在河岸的陆地上');
 const id=newId();
 M.objects.push({id,kind,x,z,size:items[kind][1],yaw:stampAngle,tiles:false,tone:1,block:!['lamp','flower','bush'].includes(kind)});
 if(!repeat){asset=null;tool='select';focusId=id}
 apply()
}
function removeSelected(){
 if(!selected())return;
 M.objects=M.objects.filter(o=>o.id!==focusId);focusId=null;apply()
}
function rotate(){
 const o=selected();if(o){o.yaw=(o.yaw+90)%360;apply()}
 else if(asset){stampAngle=(stampAngle+90)%360;renderOverlay()}
}
function duplicate(){
 const o=selected();if(!o||!room(o.kind))return;
 const id=newId(),w=api.shape(o).w*2+.5;
 const x=[o.x+w,o.x-w,o.x+.75,o.x-.75].find(x=>land(x,o.z)&&Math.abs(x)<=22);
 const copy={...o,id,x:rnd(x??o.x),z:nz(o.z+(x===undefined?1:0))};
 M.objects.push(copy);focusId=id;apply();
 const [px,py]=project(copy.x,copy.z);if(px<0||px>surface.clientWidth||py<0||py>surface.clientHeight)focus(copy)
}
function paintAt(x,z){
 const walls=brush==='wall'||brush==='unblock',data=walls?M.walls:M.tiles;
 for(let i=Math.max(0,Math.floor((x-radius+24)*2));i<=Math.min(95,Math.ceil((x+radius+24)*2));i++)
 for(let j=Math.max(0,Math.floor((z-radius+12)*2));j<=Math.min(47,Math.ceil((z+radius+12)*2));j++){
  const u=i/2-23.75,v=j/2-11.75;
  if(Math.hypot(u-x,v-z)>radius||Math.abs(u)>22||Math.abs(v)>11||(!walls&&!land(u,v)))continue;
  const key=j*96+i;
  if(brush==='erase'||brush==='unblock')delete data[key];else data[key]=brush==='grass'?2:1
 }
}
function stroke(p){
 const a=drag.last||p,n=Math.ceil(Math.hypot(a[0]-p[0],a[1]-p[1])/.28)||1;
 for(let j=1;j<=n;j++)paintAt(a[0]+(p[0]-a[0])*j/n,a[1]+(p[1]-a[1])*j/n);
 drag.last=p;api.paint();renderOverlay();mini()
}
function cancelDrag(){
 if(!drag)return;
 const id=drag.id;drag=null;
 if(surface.hasPointerCapture(id))surface.releasePointerCapture(id);
 M=JSON.parse(baseline);api.display(M);update()
}
function down(e){
 if(!api||playing||drag)return;
 surface.focus();const p=ground(e);pointer=p;
 let action=space||e.button===1||e.button===2?'pan':tool;
 if(action==='place')return place(asset,...p,e.shiftKey);
 if(action==='start'){
  const x=coord(p[0],'x'),z=coord(p[1],'z');
  if(!api.walkable(x,z))return toast('这里不能通行，请选择道路或空地');
  M.start={x,z};tool='select';api.resetSpawn();commit();update();return
 }
 if(action==='select'){
  focusId=selectAt(...point(e));update();
  if(!focusId)return
 }
 const o=selected();drag={id:e.pointerId,action,p,screen:point(e),x:o?.x,z:o?.z};
 surface.setPointerCapture(e.pointerId);
 if(action==='brush')stroke(p);
 if(action==='pan')surface.style.cursor='grabbing'
}
function move(e){
 if(!api||playing)return;
 const p=ground(e);pointer=p;
 $('coords').textContent='X '+p[0].toFixed(2)+'   Z '+p[1].toFixed(2);
 if(!drag){if(asset||tool==='brush')renderOverlay();return}
 if(drag.action==='pan'){changeView(view.x+drag.p[0]-p[0],view.z+drag.p[1]-p[1]);return}
 if(drag.action==='brush')return stroke(p);
 const o=selected();if(!o||Math.hypot(...point(e).map((a,i)=>a-drag.screen[i]))<3)return;
 const x=coord(drag.x+p[0]-drag.p[0],'x'),z=coord(drag.z+p[1]-drag.p[1],'z');
 if(!land(x,z)||o.x===x&&o.z===z)return;
 o.x=x;o.z=z;api.display(M,false);
 $('prop-x').value=x;$('prop-z').value=z;renderOverlay();mini()
}
function end(e){
 if(!drag)return;
 move(e);drag=null;surface.style.cursor=tool==='pan'||space?'grab':tool==='select'?'default':'crosshair';commit()
}
function enterPlay(on){
 if(!api||on===playing)return;
 if(on&&!api.walkable(M.start.x,M.start.z)){toast('出生点被挡住了，请先用旗帜工具另选位置');changeTool('start');return}
 if(drag)cancelDrag();
 playing=on;space=false;pointer=null;
 document.body.classList.toggle('playing',on);
 $('mapName').disabled=on;$('play').innerHTML=icon(on?'stop':'play')+(on?'返回编辑':'试玩');
 api.play(on);update();
 if(on)frame.contentWindow.focus();else{surface.focus();camera()}
}
function saveFile(type){
 if(type==='html'&&!api.walkable(M.start.x,M.start.z)){toast('请先将出生点改到可通行地面');return}
 const json=type==='json',data=json?JSON.stringify(M,null,2):buildGame(M);
 const url=URL.createObjectURL(new Blob([data],{type:json?'application/json':'text/html;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download=M.name.replace(/[\\/:*?"<>|]/g,'_')+'.'+type;a.click();
 setTimeout(()=>URL.revokeObjectURL(url),30000)
}
async function importMap(file){
 if(!file)return;
 try{
  if(file.size>1024*1024)throw Error('文件超过 1 MB，请选择地图 JSON');
  const next=normalise(JSON.parse(await file.text()));replaceMap(next);toast('已导入地图，可撤销')
 }catch(e){toast(e instanceof SyntaxError?'文件不是有效的 JSON 地图':e.message)}
}
function shortcuts(e){
 if(!api||e.target.matches('input,select,textarea'))return;
 const mod=e.metaKey||e.ctrlKey,k=e.code;
 if(playing){if(k==='Escape')enterPlay(false);return}
 if(k==='Escape'){if(drag)cancelDrag();else{focusId=null;changeTool('select')}hideMenus();return}
 if(drag)return;
 if(mod){
  const fn={KeyS:()=>saveFile('json'),KeyD:duplicate,KeyZ:()=>restore(!e.shiftKey),KeyY:()=>restore(false)}[k];
  if(fn){e.preventDefault();fn()}return
 }
 if(k==='Space'){e.preventDefault();space=true;surface.style.cursor='grab';return}
 const o=selected();
 if(o&&k.startsWith('Arrow')){
  e.preventDefault();const step=e.shiftKey?1:snap?.5:.1;
  const x=nx(rnd(o.x+step*((k==='ArrowRight')-(k==='ArrowLeft')))),z=nz(rnd(o.z+step*((k==='ArrowDown')-(k==='ArrowUp'))));
  if(land(x,z)){o.x=x;o.z=z;apply()}return
 }
 if(e.repeat)return;
 const fn={Delete:removeSelected,Backspace:removeSelected,KeyR:rotate,KeyF:()=>focus(o),KeyG:()=>$('grid').click(),KeyS:()=>$('snap').click(),KeyB:()=>changeTool('brush'),KeyH:()=>changeTool('pan'),KeyV:()=>changeTool('select'),Digit0:home,
 BracketLeft:()=>{radius=Math.max(.5,radius-.5);inspector();renderOverlay()},BracketRight:()=>{radius=Math.min(3,radius+.5);inspector();renderOverlay()}}[k];
 if(fn){e.preventDefault();fn()}
}
function hideMenus(){for(const p of findAll('.popup'))p.hidden=true}
function init(){
 api=frame.contentWindow.studio;items=api.kit;thumbs=api.thumbs;view=api.view;
 M=api.level;
 let restoreOK=true;
 try{
  const draft=localStorage.getItem(savedKey);
  if(draft)M=normalise(JSON.parse(draft))
 }catch{restoreOK=false;$('saved').textContent='请导出备份';toast('本机草稿未能读取，请用 JSON 备份恢复')}
 baseline=JSON.stringify(M);api.display(M);
 focusId=M.objects[0]?.id;home();update();if(restoreOK)saved();
 $('loading').hidden=true;
 $('mapName').onchange=e=>{M.name=e.target.value.trim()||M.name;e.target.value=M.name;api.environment();commit()};
 $('mapName').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
 $('search').oninput=library;
 $('assets').onclick=()=>{catalog=true;$('search').value='';library()};
 $('layers').onclick=()=>{catalog=false;$('search').value='';library()};
 findAll('#cats button').forEach((btn,i)=>btn.onclick=()=>{
  cat=i;findAll('#cats button').forEach(b=>b.classList.toggle('sel',b===btn));library()
 });
 findAll('[data-tool]').forEach(b=>b.onclick=()=>changeTool(b.dataset.tool));
 $('grid').onclick=()=>{grid=!grid;update()};$('snap').onclick=()=>{snap=!snap;update()};
 $('undo').onclick=()=>restore(true);$('redo').onclick=()=>restore(false);
 $('home').onclick=home;$('in').onclick=()=>zoom(.84);$('out').onclick=()=>zoom(1/.84);$('zoomLevel').onclick=()=>zoom(18/view.lens);
 $('oblique').onclick=()=>{view.mode=0;camera()};$('plan').onclick=()=>{view.mode=1;camera()};
 for(const id of ['day','dusk','rain'])$(id).onclick=()=>{
  if(id==='rain')M.rain=!M.rain;else M.dusk=id==='dusk';
  api.environment();commit()
 };
 $('play').onclick=()=>enterPlay(!playing);
 $('mini').onclick=e=>{const r=e.target.getBoundingClientRect();changeView((e.clientX-r.x)/r.width*48-24,((e.clientY-r.y)/r.height-.5)*238/11)};
 document.addEventListener('click',e=>{
  const m=e.target.closest('#more')?$('moreMenu'):e.target.closest('#exportMap')?$('exportMenu'):null;
  const open=m&&m.hidden;hideMenus();if(open)m.hidden=false
 });
 $('fresh').onclick=()=>{const m=api.initialMap();m.objects=[];m.tiles={};m.name='未命名地图';replaceMap(m);toast('已清空可编辑物件，可撤销')};
 $('original').onclick=()=>{replaceMap(api.initialMap());toast('已恢复西桥样板，可撤销')};
 $('openMap').onclick=()=>$('file').click();$('file').onchange=e=>{importMap(e.target.files[0]);e.target.value=''};
 $('json').onclick=()=>saveFile('json');$('html').onclick=()=>saveFile('html');
 surface.addEventListener('pointerdown',down);surface.addEventListener('pointermove',move);surface.addEventListener('pointerup',end);
 surface.addEventListener('pointercancel',cancelDrag);
 surface.addEventListener('pointerleave',()=>{pointer=null;if(!drag)renderOverlay()});
 surface.addEventListener('contextmenu',e=>e.preventDefault());
 surface.addEventListener('wheel',e=>{e.preventDefault();if(!drag)zoom(Math.exp(clip(e.deltaY,-130,130)*.0018),...point(e))},{passive:false});
 surface.addEventListener('dragover',e=>{e.preventDefault();e.dataTransfer.dropEffect='copy'});
 surface.addEventListener('drop',e=>{
  e.preventDefault();const k=e.dataTransfer.getData('text/plain');
  if(e.dataTransfer.files.length)return importMap(e.dataTransfer.files[0]);
  if(Object.hasOwn(items,k)){stampAngle=0;place(k,...ground(e))}
 });
 document.addEventListener('keydown',shortcuts);
 document.addEventListener('keyup',e=>{if(e.code==='Space'){space=false;if(!drag)surface.style.cursor=tool==='pan'?'grab':tool==='select'?'default':'crosshair'}});
 window.addEventListener('blur',()=>{space=false;if(drag)cancelDrag()});
 new ResizeObserver(()=>{if(api&&!playing)requestAnimationFrame(camera)}).observe(surface)
}
window.addEventListener('message',e=>{
 if(e.source!==frame.contentWindow)return;
 if(e.data==='studio-ready'&&!api)init();
 if(e.data==='return-to-editor')enterPlay(false)
});
frame.srcdoc=buildGame({}).replace('<\/script>',()=>viewportCode+'\n<\/script>');
setTimeout(()=>{if(!api)$('loading').textContent='场景未能加载，请使用启用 WebGL 2 的浏览器。'},12000);

'use strict';
(()=>{
const W=West,{skills,cond,sets,roles}=W,$=id=>document.getElementById(id),put=(id,h)=>$(id).innerHTML=h;
const B=(code,label,cls='',attr='')=>'<button type="button" data-c="'+code+'" class="'+cls+'" '+attr+'>'+label+'</button>';
const toggle=(c,t,on,cl='')=>B(c,t,cl,'aria-pressed="'+!!on+'"');
function options(items,v){return Object.entries(items).map(([k,lab])=>'<option value="'+k+'" '+(String(v)===k?'selected':'')+'>'+lab+'</option>').join('')}
const S=(code,opts,v,label,cls='')=>'<select class="'+cls+'" aria-label="'+label+'" data-v="'+code+'">'+(typeof opts==='string'?opts:options(opts,v))+'</select>';
const groups=[...new Set(Object.values(skills).map(z=>z.group))];
const portrait=(i)=>'<span class="portrait" style="--offset:'+(roles[i%4][i<4?4:5]*100/6)+'%" aria-hidden="true"></span>';
const names=i=>(i>=4?'敌·':'我·')+roles[i%4][0], short=i=>roles[i%4][1];
const cost=k=>skills[k].cost+(skills[k].phase==='act'?' AP':' PP');
const badge=(k,cmd)=>{let z=skills[k],cl='gems '+(z.group==='追加'?'extra':cost(k).includes('PP')?'PP':'');let txt=(z.group==='追加'?'◆':'')+cost(k);return cmd?B(cmd,txt,cl,'title="点此查看技能说明"'):('<span class="'+cl+'">'+txt+'</span>')};
const nums=(a,b)=>Object.fromEntries(Array.from({length:b-a+1},(_,i)=>[a+i,a+i]));
const frontText=a=>a?'敌方':'我方', txt=(x,n)=>Math.round(x/n*100)+'%';
let pair=[W.team(0),W.team(2)],slot=0,first=0,grab=-1,editing=true,details=-1,rate=2,auto=0,idx=0,farthest=0,result=null,frames=[],last='',lastId=-1;
let bookGroup='近战',editingRow=-1,toastId=0;
const storeKey='witch.westbridge.arena.v1',owner=()=>slot>>2,unit=()=>pair[owner()].units[slot%4];
let canSave=true;
const origins=[0,2];let guide=true;
function read(key){try{return localStorage.getItem(storeKey+key)}catch{canSave=false;return null}}
function write(key,value){try{localStorage.setItem(storeKey+key,value);return true}catch{canSave=false;return false}}
function encode(){return JSON.stringify({v:1,pair,first,origins})}
function decode(str){
 const d=JSON.parse(str);if(d.v!==1||!Array.isArray(d.pair)||d.pair.length!==2||![0,1].includes(d.first))throw Error('请使用本版本导出的两队配置');
 return {pair:d.pair.map(W.validate),first:d.first,origins:d.pair.map((v,i)=>{const found=sets.findIndex(q=>q[0]===v.title);return found>=0?found:Number.isInteger(d.origins?.[i])&&sets[d.origins[i]]?d.origins[i]:(i?2:0)})}
}
function replaceData(str){const d=decode(str);pair=d.pair;first=d.first;origins.splice(0,2,...d.origins);last='';slot=0;toSetup()}
const draft=read('.draft');if(draft)try{const d=decode(draft);pair=d.pair;first=d.first;origins.splice(0,2,...d.origins)}catch{}
function save(){write('.draft',encode())}
function toast(s){clearTimeout(toastId);$('toast').textContent=s;toastId=setTimeout(()=>put('toast',''),3000)}
const mode=()=>document.body.classList.toggle('battle',!editing);
function head(units,round){
 let html=pair.map((t,s)=>{
  const us=units.filter(a=>a.side===s),max=us.reduce((n,u)=>n+u.max,0),left=us.reduce((n,u)=>n+u.hp,0);
  const ix=sets.findIndex(v=>v[0]===t.title),items=Object.fromEntries(sets.map((v,i)=>[i,v[0]]));
  let opt=options(items,ix)+(ix<0?'<option selected disabled value="-1">自定义</option>':'');
  return '<div class="line '+(s?'right':'')+'"><span class="side '+(s?'bad':'')+'">'+frontText(s)+'</span>'+(editing?S('preset-'+s,opt,ix,frontText(s)+'预设'):'<span class="long">'+t.title+'</span>')+'<span><b>'+left+'</b><i> / '+max+'</i></span></div>';
 });
 put('teams',html[0]+'<div class="vs">'+(editing?'VS':'第 '+round+' 轮')+'</div>'+html[1])
}
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function field(units,f={},animate=false){
 const old={},oldActors=$('board').querySelectorAll('[data-id]');
 oldActors.forEach(n=>old[n.dataset.id]=n.getBoundingClientRect().left);
 const marked=units.filter(v=>v.hp&&v.aim).map(v=>v.aim);
 head(units,f.round||1);

 const grid=W.cells.map(x=>{
  const a=units.find(v=>v.hp&&v.x===x),aim=marked.includes(x),hit=a&&f.loss?.[a.id],target=a&&f.ids?.includes(a.id);
  const sel=editing&&a&&a.id===slot,turn=a&&f.actor===a.id;
  const cls=['tile',a?(a.side?'enemy':''):'blank',aim?'aim':'',sel?'sel':'',turn?'turn':'',hit>0?'hot':target?'target':''].join(' ');
  let title='第 '+x+' 格',body='<span class="pic">'+(x===7?'✧':'◇')+'</span>';
  if(a){
   const marks=(a.ready?(a.ready<=(f.round||1)?'◆':'◇'):'')+(a.shield?'▣'+a.shield:'');
   title+='　'+names(a.id)+'　生命 '+a.hp+'/'+a.max+'　速度 '+a.spd+'　AP '+a.ap+'　PP '+a.pp+(a.shield?'　护盾 '+a.shield:'')+(a.ready?'　第 '+a.ready+' 轮起可以追加':'');
   body='<span class="pic">'+portrait(a.id)+'</span><span class="name"><span class="long">'+roles[a.role][0]+'</span><span class="short">'+short(a.id)+'</span></span><span class="hp">'+Array.from({length:a.max},(_,i)=>'<i class="'+(i<a.hp?'':'off')+'"></i>').join('')+'</span><span class="resource">'+a.ap+'<i>'+a.pp+'</i></span><span class="marks">'+marks+(aim?'<b>◎</b>':'')+'</span>';
   if(hit)body+='<span class="float '+(hit<0?'plus':'')+'">'+(hit>0?'−':'+')+Math.abs(hit)+'</span>'
  }else{if(aim)body+='<span class="marks"><b>◎</b></span>';const gone=units.find(v=>v.x===x&&v.hp===0&&f.loss?.[v.id]>0);if(gone)body+='<span class="float">−'+f.loss[gone.id]+'</span>'}
  if(aim)title+='　有落箭';
  return B('tile-'+x,'<span class="num">'+x+'</span>'+body,cls,'title="'+title+'" aria-label="'+title+'" '+(a?'data-id="'+a.id+'"':''))
 }).join('');
 put('board',grid);
 if(animate&&!reduce&&f.actor>=0){
  const parent=$('board'),from=parent.querySelector('[data-id="'+f.actor+'"]');
  if(from)for(const t of f.ids){
   if(t===f.actor)continue;
   const to=parent.querySelector('[data-id="'+t+'"]')||parent.children[(f.units[t]?.x||1)-1];
   if(!to)continue;
   const ox=from.offsetLeft+from.offsetWidth/2,ex=to.offsetLeft+to.offsetWidth/2;
   const line=document.createElement('i');
   line.className='streak';line.style.cssText='left:'+Math.min(ox,ex)+'px;width:'+Math.abs(ox-ex)+'px;transform-origin:'+(ex>ox?'left':'right')+' center;color:'+(f.actor>=4?'#ff9d68':'#b5ffe0');
   parent.appendChild(line);line.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)',opacity:1,offset:.55},{transform:'scaleX(1)',opacity:0}],{duration:Math.max(180,650/rate),fill:'forwards'}).onfinish=()=>line.remove();
  }
 }
 if(animate&&!reduce)for(const el of $('board').querySelectorAll('[data-id]')){
  const id=+el.dataset.id,x=el.getBoundingClientRect().left;
  const dx=old[id]===undefined?0:old[id]-x,art=el.querySelector('.pic'),duration=Math.max(115,470/rate);
  if(Math.abs(dx)>3){art.style.zIndex=id===f.actor?3:2;art.animate([{transform:'translateX('+dx+'px)'},{transform:'translate('+dx*.5+'px,'+(id===f.actor?-18:9)+'px)'},{transform:'translate(0,0)'}],{duration,easing:'ease-in-out'})}
  else if(id===f.actor)art.animate([{transform:'translateY(0)'},{transform:'translateY(-7px)'},{transform:'translateY(0)'}],{duration});
  if(f.loss?.[id]>0)art.animate([{filter:'brightness(2)'},{filter:'brightness(1)'}],{duration});
 }
}
function top(){
 const u=W.init(pair);field(u);
 put('tips',guide&&pair[0].title==='桥头小队'&&pair[1].title==='突入阵'?'<div class="lesson"><b>首战 · 借箭</b><span>留意第二轮敌方的移形和落箭。试着只换两人的站位，让那支箭误伤敌人。</span>'+B('dismiss','收起','text')+'</div>':'');
 const prompt=grab===-1?'点角色，再点同侧格子调位。':names(grab)+'已选中，点同侧任一格完成换位。';
 put('readout','<div class="flex"><span>'+prompt+'</span><span class="key"><b>AP</b> 主动　<i>PP</i> 反应</span></div>');
 u.sort((a,b)=>b.spd-a.spd||(a.side^first)-(b.side^first)||(a.side?1:-1)*(a.x-b.x));
 put('bar','<div class="queue" title="首轮出手顺序"><small>首轮</small>'+u.map(v=>'<span class="'+(v.side?'r':'')+'">'+portrait(v.id)+v.spd+'</span>').join('')+'</div><div class="gap"></div>'+
 S('first',{0:'同速我方先',1:'同速敌方先'},first,'首轮同速方')+B('mirror','镜像<span class="long">对练</span>')+B('start','▶　开战','primary'));
}
function skillDropdown(current){
 return groups.map(g=>'<optgroup label="'+g+'">'+options(Object.fromEntries(Object.values(skills).filter(s=>s.group===g).map(z=>[z.id,z.name])),current)+'</optgroup>').join('');
}
function conditions(id,selected){
 let last='',markup='';
 for(let k of W.allowed(id)){
  let label=k==='any'?'默认':W.prior.includes(k)?'偏好 · 落空仍会选人':Object.keys(cond).indexOf(k)<Object.keys(cond).indexOf('dist1')?'发动条件':'必须满足';
  if(label!==last){markup+=(last?'</optgroup>':'')+'<optgroup label="'+label+'">';last=label}
  markup+='<option value="'+k+'" '+(k===selected?'selected':'')+'>'+cond[k]+'</option>'
 }
 return markup+'</optgroup>'
}
function edit(){
 const s=owner(),t=pair[s],u=unit(),i=slot%4;
 let html='<aside class="card sideNav"><div class="switch">'+toggle('side-0','我方编成',s===0)+toggle('side-1','敌方编成',s===1)+'</div>';
 html+='<div class="actors">'+t.units.map((a,j)=>{
  const id=j+s*4;
  return toggle('unit-'+id,portrait(id)+'<div><b>'+roles[j][0]+'</b><span class="subtxt">速 '+a.spd+'　'+a.ap+' / '+a.pp+'</span></div><div class="gap"></div><span class="small">第 '+(s?14-a.slot:a.slot)+' 格</span>',j===i,'actor '+(s?'red':''))
 }).join('')+'</div>';
 const desc=sets.find(v=>v[0]===t.title);
 html+='<div class="preset"><b>'+t.title+'</b><p>'+(desc?desc[1]:'可继续改战术，或从上方下拉框切换预设。')+'</p>'+B('reset','还原本队','text')+'<span class="small smhide">'+(canSave?'本机自动记忆':'请用导出保存')+'</span></div></aside>';
 const stat=(key,label,a,b)=>'<label>'+label+S('stat-'+key,nums(a,b),u[key],label)+'</label>';
 html+='<section class="card"><div class="flex editHead"><div class="line"><h2>'+names(slot)+'</h2>'+B('book','技能册','text')+'</div><div class="line stats">'+stat('hp','生命',5,10)+stat('spd','速度',8,24)+stat('ap','AP',2,6)+stat('pp','PP',0,4)+'</div></div>';
 const lacks=u.rules.some(r=>r.on&&skills[r.id].group==='追加')&&(!u.rules.some(r=>r.on&&r.id==='ready')||!u.pp);
 html+='<p>'+(lacks?'<strong class="red">追加需要启用「蓄势」并留有 PP。</strong>':!u.rules.some(r=>r.on&&skills[r.id].phase==='act')?'<strong class="red">没有启用主动技，角色会待机。</strong>':'同一时机从上到下尝试。两格条件可以放优先目标。点消耗标签查看说明。')+'</p>';
 html+='<div class="thead"><span>启用</span><span>消耗</span><span>技能</span><span>条件一</span><span>条件二</span><span>顺序</span></div>';
 html+=u.rules.map((r,j)=>{
  const q=skills[r.id],n=j+1;
  return '<div class="tr '+(r.on?'':'is-off')+'"><label class="check"><input aria-label="启用第 '+n+' 条" type="checkbox" data-v="on-'+j+'" '+(r.on?'checked':'')+'>'+n+'</label>'+
    badge(r.id,'info-'+j)+S('skill-'+j,skillDropdown(r.id),r.id,'技能 '+n,'skill')+'<div class="conditions">'+
    S('a-'+j,conditions(r.id,r.a),r.a,'第 '+n+' 条条件一','c1')+S('b-'+j,conditions(r.id,r.b),r.b,'第 '+n+' 条条件二','c2')+'</div><div class="actions">'+
    B('up-'+j,'↑','','aria-label="上移" '+(!j?'disabled':''))+B('down-'+j,'↓','','aria-label="下移" '+(n===u.rules.length?'disabled':''))+B('delete-'+j,'×','red','aria-label="删除第 '+n+' 条"')+'</div>'+
    (details===j?'<div class="hint">'+q.group+'　'+q.desc+(q.group==='追加'?' 需要上一轮或更早蓄势。':'')+'</div>':'')+'</div>'
 }).join('');
 html+='<div class="flex after">'+B('add','＋ 添加战术','',''+(u.rules.length>=10?'disabled':''))+'<small>'+u.rules.length+' / 10　◆ 需先蓄势</small>'+B('resetUnit','还原此人','text')+'</div></section>';
 put('panel',html)
}

function toSetup(){
 clearTimeout(auto);auto=0;editing=true;mode();details=-1;grab=-1;save();top();edit();
}
function changed(focus){
 pair[owner()].title='自定义';save();top();edit();
 if(focus)document.querySelector('[data-v="'+focus+'"]')?.focus({preventScroll:true})
}
function tile(x){
 if(!editing){const a=frames[idx].units.find(v=>v.x===x&&v.hp);if(a)showActor(a);return}
 const a=W.init(pair).find(v=>v.x===x);
 if(grab!==-1&&grab!==a?.id&&((grab<4&&x<=6)||(grab>=4&&x>=8))){
  if(a)pair[owner()].units[a.role].slot=unit().slot;
  unit().slot=owner()?14-x:x;grab=-1;changed();return
 }
 if(a){slot=a.id;grab=grab===slot?-1:slot;details=-1;top();edit()}
 else{grab=-1;top();toast('双方各有 6 个初始格，正中格开局留空。')}
}
function dialog(title,h){$('mtitle').textContent=title;put('mbody',h);if(!$('modal').open)$('modal').showModal();$('modal').scrollTop=0}
function book(add=false){
 editingRow=add?unit().rules.length:-1;
 dialog(add?'选择一招加入战术':'技能册 · 32 招','<div class="sub">'+groups.map((g,i)=>toggle('group-'+i,g,g===bookGroup)).join('')+'</div><p class="small">主动花 AP，反应花 PP。◆ 追加需提前蓄势，不能在准备当轮触发。</p>'+
 Object.values(skills).filter(z=>z.group===bookGroup).map(z=>'<section class="skillCard"><div class="flex"><div class="line">'+badge(z.id)+'<b>'+z.name+'</b></div>'+B('learn-'+z.id,'＋ 加入'+roles[slot%4][1]+'的战术','text',(!editing||unit().rules.length>=10)?'disabled':'')+'</div><p>'+z.desc+'</p></section>').join('')+
 (unit().rules.length>=10?'<p>战术栏已满。关闭后可在现有行直接替换技能。</p>':''))
}
function help(){
 dialog('西桥对练 · 玩法','<h3>先开战，再改动一处</h3><p>四人全上。默认让桥头小队对上突入阵。观察第二轮的移形和落箭。只换两人的位置，能不能让对方的箭误伤自己人？结算后能回到编成改一条，再战同一支队伍。更换上方敌阵可换一道题。</p><h3>站位与出手</h3><p>点棋盘上的人，再点己方另一格调位。开局双方各占六格，中间空一格。开战后全部十三格都可进入。按速度从快到慢，每轮每人一次主动机会。同速的阵营优先权每轮交换，阵营内靠前者先行动。</p><h3>每条战术两个条件</h3><p>同一触发时机只用第一条可执行的战术。两个硬条件必须同时命中同一人。优先条件依次打破并列，找不到首选仍会选合法目标。仍并列选近者，再选面向敌阵的一侧。范围技按条件选中心或方向。</p><h3>蓄势与自动追加</h3><p>蓄势是花 1 AP 的主动，附带 1 护盾。必须同时配置能花 PP 的追加。◇ 正在准备，◆ 表示已就绪。下轮起有一次追加机会，直至用掉，再次蓄势可再用。普通防护无须准备。一次换位先整体落位，先检查被移走者再检查施术者。只按最终落点触发，沿途伤害另算。位移反应和受击反应都能继续触发反应。</p><h3>伤害与胜负</h3><p>◎ 是迟发箭的落点，▣ 是护盾，最多 2 点，先结算代挡或格挡再扣护盾。血条每段 1 生命，金色为 AP，蓝色为 PP。两项整场不回满。回放时点人看详情。全灭立即结束。双方行动用尽，或第 3 轮起整轮都待机，按剩余生命比例比胜负。完全相同算平局。</p><h3>公平试验</h3><p>两边技能和资源规则相同。可用镜像复制我方，交换同速先手交叉测试。双方属性均可自由调节，自定义数值不受总预算限制。还原本队会恢复本次挑选的预设。</p>')
}
function library(){
 dialog('编成与反馈','<p>保存双方站位、属性、战术与首轮同速顺序。存档仅保存在当前浏览器，跨设备请导出。</p>'+
 [1,2,3].map(i=>'<div class="flex split"><b>记录 '+i+'</b><span class="small">'+(read('.save'+i)?'已有记录':'空')+'</span><div class="line">'+B('save-'+i,'保存')+B('load-'+i,'读取','',read('.save'+i)?'':'disabled')+'</div></div>').join('')+
 '<h3 class="split">复现一场对战</h3><p>可以直接把导出的配置文件和你觉得不合理的轮次发给我。</p><div class="line">'+B('export','导出配置','primary')+B('import','导入配置')+'</div><input id="file" hidden type="file" accept="application/json,.json"><p class="status" id="libstatus"></p>')
}
function showActor(a){
 const rules=pair[a.side].units[a.role].rules;
 dialog(names(a.id)+'　·　第 '+a.x+' 格','<p>生命 '+a.hp+' / '+a.max+'　护盾 '+a.shield+'　速度 '+a.spd+'　AP '+a.ap+'　PP '+a.pp+'</p><p>'+(a.ready?'第 '+a.ready+' 轮起可追加。':'')+(a.aim?'瞄准第 '+a.aim+' 格。':'')+'</p>'+rules.map((r,i)=>'<div class="skillCard"><div class="line">'+badge(r.id)+'<b>'+(i+1)+'　'+skills[r.id].name+'</b><small>'+(r.on?cond[r.a]+' / '+cond[r.b]:'未启用')+'</small></div><p>'+skills[r.id].desc+'</p></div>').join(''))
}

const titleOf=k=>skills[k]?.name||({release:'落箭',pass:'待机',damage:'伤害',begin:'布阵'})[k]||k;
function replay(){
 const raw=result.events;
 frames=[{round:1,root:0,actor:-1,title:'战前',msg:'双方就位。',units:W.snapshot(W.init(pair)),loss:{},ids:[],key:'begin'}];
 for(const e of raw){
  const prev=frames.at(-1);
  if(e.key==='damage'&&prev.root===e.root){
   const t=e.ids[0];prev.loss[t]=(prev.loss[t]||0)+e.amount;
   prev.ids=[...new Set([...prev.ids,t])];prev.msg+=' '+e.msg;prev.units=e.units;continue;
  }
  const f={...e,title:titleOf(e.key),ids:e.ids.slice(),loss:{}};
  for(let a of e.units){const diff=prev.units[a.id].hp-a.hp;if(diff)f.loss[a.id]=diff}
  frames.push(f)
 }
}
const final=()=>idx===frames.length-1;
function stop(){clearTimeout(auto);auto=0}
function begin(){
 stop();editing=false;mode();grab=-1;lastId=-1;
 put('tips','');result=W.run(pair,{first});replay();farthest=0;idx=0;go()
}
function go(){
 if(final()){idx=0;farthest=0}
 const advance=()=>{idx++;const e=frames[idx];if(final())stop();else auto=setTimeout(advance,(e.key==='pass'?570:1370)/rate);paint(true)};
 advance()
}
function controls(){
 put('bar',B('prev','上一步','',idx===0?'disabled':'')+B('play',auto?'Ⅱ　暂停':final()?'↻　回放':'▶　继续','primary')+B('next','下一步','',final()?'disabled':'')+
 B('rate',rate+'×')+B('end','结算','',final()?'disabled':'')+
 '<span class="gap"></span>'+B('setup','返回编成')+'<span class="long">'+B('library','导出配置','text')+'</span>')
}
function paint(motion=false){
 farthest=Math.max(farthest,idx);
 const f=frames[idx];field(f.units,f,motion);

 const isEnd=final(),side=f.actor>=4?1:0;
 put('readout','<div class="msg"><strong>'+(idx?names(f.actor)+' · '+f.title:'准备开战')+' <small class="gold">'+(skills[f.key]?cost(f.key):'')+'</small></strong><span>'+f.msg+'</span></div>');
 controls();
 const score=[0,1].map(s=>f.units.filter(v=>v.side===s).reduce((n,v)=>n+v.hp,0));
 const outcome=result.winner===-1?'平局':result.winner?'我方败北':'我方胜利';

 const lead=score.map((n,i)=>'<div class="flex"><b>'+pair[i].title+'</b><span>'+n+' / '+result.initial[i]+'　'+txt(n,result.initial[i])+'</span></div><div class="statsbar"><span class="'+(i?'opp':'')+'" style="width:'+(100*n/result.initial[i])+'%"></span></div>').join('');
 let info='<section class="card result"><div class="flex"><h2>'+(isEnd?outcome:'第 '+f.round+' 轮')+'</h2><small>'+(isEnd?result.round+' 轮 · '+result.end:auto?'自动行动':'暂停回看')+'</small></div><div class="mb">'+lead+'</div>';
 if(isEnd){
  const t=result.tally;
  info+='<p>按剩余生命比例判定。双方合计位移 '+t.displaced+' 人次，追加 '+t.extra+' 次，其中被动接力 '+t.chain+' 次。</p>';
  if(last&&lastId!==result)info+='<p>上次　'+last+'</p>';
  const arrow=frames.findIndex(v=>v.key==='release'&&v.actor>=4);
  if(arrow>0)info+='<div>'+B('view-'+arrow,'↶ 回看第 '+frames[arrow].round+' 轮敌方落箭','text')+'</div>';
  const line=pair[0].title+' 对 '+pair[1].title+'　'+result.left.join(' / ')+'　'+outcome;
  if(lastId!==result){last=line;lastId=result}
  info+='<div class="line mb">'+B('setup','调整战术','primary')+B('reverse','交换同速先手')+'</div>'+B('library','保存或导出本局编成','text')
 }else{
  info+='<p>金色 AP　蓝色 PP　◎ 瞄准格<br>◇ 准备中　◆ 可追加　▣ 护盾</p><p>点战场上的角色可查看剩余资源和战术。点击行动记录能回到那一步。</p>';
 }
 const r=f.actor>=0&&pair[side].units[f.actor%4].rules[f.idx];
 const why=f.why||[];
 if(f.actor>=0)info+='<div class="split"><div class="flex"><b>'+names(f.actor)+' · '+f.title+'</b>'+B('fix-'+f.actor,'修改战术','text')+'</div>'+
 (r?'<p>第 '+(f.idx+1)+' 条　'+cond[r.a]+' / '+cond[r.b]+'</p>':'')+
 (why.length?'<details><summary>为什么跳过前 '+why.length+' 条？</summary>'+why.map(v=>'<p>'+v+'</p>').join('')+'</details>':'')+'</div>';
 info+='</section>';
 let log='<section class="card"><div class="flex"><h2>行动记录</h2><small>已展开 '+farthest+' 步　·　点行回看</small></div><div class="report">';
 for(let n=farthest;n>0;n--){
  const q=frames[n];log+=B('view-'+n,portrait(q.actor)+'<span class="'+(q.actor>=4?'red':'')+'"><b>'+names(q.actor)+'</b><br>'+q.title+'</span><span>'+q.msg+'</span><small>第 '+q.round+' 轮<br>'+(skills[q.key]?cost(q.key):'')+'</small>','row '+(idx===n?'sel':''));
 }
 put('panel',info+log+'</div></section>');
 const report=document.querySelector('.report'),row=report?.querySelector('.sel');
 if(row&&report)report.scrollTop=Math.max(0,row.getBoundingClientRect().top-report.getBoundingClientRect().top-50);
}
function pause(){if(auto){stop();paint()}}
function editAction(action,i){
 const u=unit(),r=u.rules;
 if(action==='info'){details=details===i?-1:i;edit();return}
 if(action==='up'&&i>0)[r[i-1],r[i]]=[r[i],r[i-1]];
 if(action==='down'&&i<r.length-1)[r[i+1],r[i]]=[r[i],r[i+1]];
 if(action==='delete')r.splice(i,1);
 details=-1;changed();
}
document.addEventListener('change',async e=>{
 const el=e.target;
 if(el.id==='file'&&el.files.length){
  try{if(el.files[0].size>65000)throw Error('文件过大');replaceData(await el.files[0].text());$('modal').close();toast('已导入双方编成')}
  catch(err){$('libstatus').textContent='导入失败，请检查配置文件。'}return
 }
 if(!el.dataset.v||!editing)return;
 const [k,j]=el.dataset.v.split('-'),v=el.value;
 if(k==='preset'){
  origins[j]=Number(v);pair[j]=W.team(+v);if(+j===owner())slot=+j*4;toSetup();return
 }
 if(k==='first'){first=+v;save();top();return}
 if(k==='stat')unit()[j]=Number(v);
 else{
  const r=unit().rules[j];
  if(k==='skill'){
   r.id=v;details=Number(j);
   for(const key of ['a','b'])if(!W.allowed(v).includes(r[key]))r[key]='any'
  }else if(k==='on')r.on=el.checked;
  else r[k]=v;
 }
 changed(el.dataset.v)
});
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-c]');if(!el)return;
 const [k,val]=el.dataset.c.split('-'),n=Number(val);
 if(k==='close'){$('modal').close();return}
 if(k==='help'){pause();help();return}
 if(k==='library'){pause();library();return}
 if(k==='save'){
  const key='.save'+n;if(read(key)&&!el.dataset.confirm){el.dataset.confirm=1;el.textContent='确认覆盖';return}
  const ok=write(key,encode());library();$('libstatus').textContent=ok?'已保存记录 '+n:'本机存储不可用，请导出。';return
 }
 if(k==='load'){
  try{replaceData(read('.save'+n));$('modal').close();toast('已载入记录 '+n)}
  catch{$('libstatus').textContent='读取失败，当前编成已保留。'}return
 }
 if(k==='export'){
  const url=URL.createObjectURL(new Blob([encode()],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='西桥战术-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),8000);return
 }
 if(k==='import'){$('file').click();return}
 if(k==='book'){pause();book();return}
 if(k==='group'){bookGroup=groups[n];book(editingRow!==-1);return}
 if(k==='learn'){
  if(!editing){$('modal').close();toast('返回编成后再添加技能');return}
  const r=unit().rules;if(!skills[val]||r.length>=10)return;
  r.push(W.entry(val));details=r.length-1;$('modal').close();changed();
  $('panel').querySelectorAll('.tr')[details]?.scrollIntoView({block:'nearest'});return
 }
 if(k==='tile'){if(!editing)pause();tile(n);return}
 if(k==='setup'||k==='fix'){if(k==='fix')slot=n;toSetup();return}
 if(!editing){
  if(k==='view'||k==='next'||k==='prev'||k==='end'){
   stop();idx=k==='view'?n:k==='end'?frames.length-1:idx+(k==='prev'?-1:1);paint(k!=='end');return
  }
  if(k==='play'){if(auto)pause();else go()}
  if(k==='rate'){rate=rate===1?2:rate===2?4:1;controls()}
  if(k==='reverse'){first=1-first;save();begin()}
  return
 }
 if(k==='start'){begin();return}if(k==='dismiss'){guide=false;put('tips','');return}
 if(k==='side'||k==='unit'){slot=k==='side'?4*n+(slot%4):n;grab=-1;details=-1;top();edit();return}
 if(k==='reset'){pair[owner()]=W.team(origins[owner()]);toSetup();return}
 if(k==='resetUnit'){pair[owner()].units[slot%4]={...W.team(origins[owner()]).units[slot%4],slot:unit().slot};details=-1;changed();return}
 if(k==='mirror'){pair[1]=structuredClone(pair[0]);origins[1]=origins[0];toSetup();toast('敌方已复制我方的站位、属性与战术');return}
 if(k==='add'){book(true);return}
 if(['info','up','down','delete'].includes(k))editAction(k,n)
});
toSetup();
})();

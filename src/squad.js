// Edits only affect the next encounter. The report reads immutable event data.
const book=$('book');
let sheet='',bookActor='knight',undoPlan=null,bookNote='';
const squadKey='west-bridge-tactics-2';
let readNote='';
const copyPlan=p=>JSON.parse(JSON.stringify(p));
function options(labels,chosen,keys=Object.keys(labels)){
 return keys.map(k=>'<option value="'+k+'"'+(k===chosen?' selected':'')+'>'+clean(labels[k])+'</option>').join('')
}
const skillSide=s=>s.phase==='turn'?'ap':'pp';
const price=s=>'<em class="'+skillSide(s)+'">'+skillSide(s).toUpperCase()+' '+s.cost+'</em>';
function moveName(id,k){
 const n=B.value(id,k);
 return B.skills[k].name+(n?'  '+n:'')
}
function moveMenu(chosen){
 return ['ap','pp'].map(pool=>{
  const keys=Object.keys(B.skills).filter(k=>!B.skills[k].enemy&&skillSide(B.skills[k])===pool);
  const labels=Object.fromEntries(keys.map(k=>[k,B.skills[k].name+'　'+B.skills[k].cost+' '+pool.toUpperCase()]));
  return '<optgroup label="'+(pool==='ap'?'主动 · 轮到自己时':'被动 · 响应事件')+'">'+options(labels,chosen,keys)+'</optgroup>'
 }).join('')
}
const commandMarks={
 up:'m5 14 7-7 7 7',down:'m5 10 7 7 7-7',copy:'M9 9h11v12H9zM5 16H3V3h11v2',remove:'M5 7h14m-12 0 1 14h8l1-14m-7-3h4m-2 6v8'
};
function actButton(action,name,title,disabled=false){
 if(commandMarks[action])name='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+commandMarks[action]+'"/></svg>';
 return '<button data-op="'+action+'" title="'+title+'" aria-label="'+title+'"'+(disabled?' disabled':'')+'>'+name+'</button>'
}
function tacticRow(id,r,i){
 const s=B.skills[r.key],list=squadPlan.rules[id],pool=skillSide(s);
 const control=(field,label,body)=>'<select data-field="'+field+'" aria-label="第 '+(i+1)+' 条 · '+label+'">'+body+'</select>';
 const allowed=B.filters(r.key),prefs=allowed.filter(B.isPreference);
 const filter=k=>control(k,k==='c1'?'条件一':'条件二',
  options(B.conditions,r[k],['any'])+
  (prefs.length?'<optgroup label="优先选择 · 找不到仍出手">'+options(B.preferences,r[k],prefs)+'</optgroup>':'')+
  '<optgroup label="必须满足 · 否则跳过">'+options(B.conditions,r[k],allowed.filter(c=>c!=='any'&&!B.isPreference(c)))+'</optgroup>');
 const stat=fight.roster.units[id],costly=stat[pool]<s.cost;
 const impossible=[r.c1,r.c2].some(c=>c==='pp3'&&stat.pp<3||c==='pp2'&&stat.pp<2||c==='ap2'&&stat.ap<2);
 const notes=costly?'点数上限不足':impossible?'条件超过点数上限':'';
 const n=B.value(id,r.key);
 return '<div class="program '+pool+(r.on?'':' off')+'" data-line="'+i+'">'+
  '<button class="switch" data-op="toggle" aria-label="切换第 '+(i+1)+' 条指令" aria-pressed="'+r.on+'" title="启用或停用第 '+(i+1)+' 条">'+(i+1)+'</button>'+
  '<div class="move">'+skillIcon(r.key)+control('key','技能',moveMenu(r.key))+'</div>'+
  filter('c1')+filter('c2')+
  '<div class="rowActions">'+actButton('up','↑','上移',i===0)+actButton('down','↓','下移',i===list.length-1)+
  actButton('copy','⧉','复制本条',list.length>=B.limit)+actButton('remove','×','移除本条')+'</div>'+
  '<small>'+(!r.on?'<b>已停用</b>　':'')+'<em class="'+pool+'">'+B.windows[s.phase]+'</em>　'+
  (notes?'<b>'+notes+'</b>　':'')+(n?(s.heal?'回复 ':'威力 ')+n+'　':'')+s.info+'</small></div>'
}
function lineupStats(id){
 const s=fight.roster.units[id];
 return '<span class="numbers">生命 '+s.max+'　速度 '+s.speed+'　<em class="ap">AP '+s.ap+'</em>　<em class="pp">PP '+s.pp+'</em></span>'
}
function skillSheet(){
 const id=bookActor,list=squadPlan.rules[id];
 return '<div class="planning"><div class="allies" role="group" aria-label="选择队员">'+squadPlan.order.map((k,i)=>
  '<button class="'+k+'" data-actor="'+k+'" aria-pressed="'+(id===k)+'">'+portrait(k)+
  '<span><i>第 '+(i+1)+' 位</i><b>'+who(k)+'</b></span></button>').join('')+'</div>'+
  '<div class="instructions"><div class="spec">'+lineupStats(id)+'<label>饰品 <select id="charm" aria-label="饰品">'+options(B.charms,squadPlan.charms[id])+'</select></label></div>'+
  '<p class="guide">从上到下执行首条可用指令。先筛选必须满足的条件，再按偏好选人。两项都选优先时，第二项用于打破并列。点序号可停用。</p>'+
  '<div class="columns"><span>顺序</span><span>技能与消耗</span><span>条件一</span><span>条件二</span><span>调整指令</span></div>'+
  list.map((r,i)=>tacticRow(id,r,i)).join('')+
  (!list.length?'<p>没有指令，本人会待机。</p>':'')+
  '<div class="spec"><button class="add" data-op="add" '+(list.length>=B.limit?'disabled':'')+'>＋ 添加指令　'+list.length+'/'+B.limit+'</button>'+
  '<span class="guide">AP 用于主动技，PP 用于被动技。整场不自动补充。</span></div></div></div>'+
  '<div class="bookFoot">'+(bookNote?'<p class="notice" role="status">'+clean(bookNote)+'</p>':'')+
  '<div>'+actButton('reset','还原此人','还原此人技能和饰品')+actButton('undo','撤销','撤销上一次编辑',!undoPlan)+'</div>'+
  '<div>'+actButton('read','读取','读取这台设备上的编成')+actButton('save','保存编成','把当前队伍、饰品和指令保存到本机')+'</div></div>'
}
function intelSheet(){
 const enemy=B.dangers[squadPlan.mode];
 return '<div class="sequence"><b>行动顺序</b>'+turnOrder()+'</div>'+
 '<p>速度高的先出手，每轮每人至多一次主动技。双方都无法再行动时，比较两队剩余生命比例。击倒全队直接获胜。</p>'+
 '<div class="enemies">'+enemy.order.map((id,i)=>'<section class="boon"><h3>'+portrait(id)+'<span>'+['前','中','后'][i]+'排</span>'+who(id)+'</h3>'+lineupStats(id)+
  enemy.rules[id].map((r,j)=>{
   const s=B.skills[r.key];
   const criteria=[r.c1,r.c2].filter(k=>k!=='any').map(B.describe);
   return '<p><b>'+skillIcon(r.key)+(j+1)+'　'+moveName(id,r.key)+'</b>　'+price(s)+'<small>'+B.windows[s.phase]+(criteria.length?' · '+criteria.join(' · '):'')+'</small>'+s.info+'</p>'
  }).join('')+'</section>').join('')+'</div>'+
 '<p class="guide">目标在行动时重新选择。同速时我方先，同一侧按队列从前到后。每次吟唱或单体攻击前最多一人打断或防护，命中后每人最多响应一次。被动技不会再触发被动技。</p>'
}
function traceText(rows){
 return rows.map(t=>'<span class="'+(t.used?'accepted':'declined')+'">'+t.n+'　'+B.skills[t.key].name+'　'+clean(t.why)+'</span>').join('')
}
function logSheet(){
 const {reel:r,previous:prev}=fight;
 const recap=v=>v.formation.map(id=>clean(shortName(id))).join(' → ')+'　'+v.steps.at(-1).key+'　'+v.score[0]+'% / '+v.score[1]+'%';
 const summary=f=>names[f.id]+' · '+f.key+'　'+effectText(f,true);
 const steps=r.steps.slice(1,-1);
 let diff='',at=-1;
 if(prev&&prev.mode===squadPlan.mode){
  const old=prev.reel.steps.slice(1,-1);
  at=steps.findIndex((f,i)=>!old[i]||summary(f)!==summary(old[i]));
  diff='上局 '+recap(prev.reel)+'。'+(at>=0?'第 '+(at+1)+' 步开始不同。上次'+(old[at]?clean(summary(old[at])):'已结束')+'。':
    old.length===steps.length?'两次行动与效果一致。':'本次更早结束。')
 }
 const edit=id=>B.heroes.includes(id)?'<button data-revise="'+id+'">修改'+who(id)+'战术</button>':'';
 const misses=steps.flatMap(f=>f.skips.flatMap(s=>s.trace.filter(t=>B.heroes.includes(s.id)&&t.why.startsWith('PP')).map(t=>({f,id:s.id,t}))));
 // Surface the costliest missed response, then the earliest at that cost.
 const first=misses.sort((a,b)=>B.skills[b.t.key].cost-B.skills[a.t.key].cost)[0];
 let hint='';
 if(first){
  const {f,id,t}=first;
  const spent=steps.slice(0,steps.indexOf(f)).filter(v=>v.id===id&&v.pool==='pp').map(v=>v.key+' −'+v.cost);
  hint='<div class="boon"><b>'+who(id)+'未能使用'+B.skills[t.key].name+'</b>　'+t.why+
    '<p>此前 PP 消耗　'+(spent.join('　')||'无')+'</p>'+edit(id)+'</div>'
 }
 return '<p><b>'+B.dangers[squadPlan.mode].title+'　'+recap(r)+'</b></p>'+(diff?'<p>'+diff+'</p>':'')+
  '<div class="vitals">'+r.formation.map(id=>{
   const s=r.units[id];
   return '<div>'+portrait(id)+'<b>'+who(id)+'</b><span>'+s.hp+' / '+s.max+'</span><meter aria-label="剩余生命" value="'+s.hp+'" max="'+s.max+'"></meter></div>'
  }).join('')+'</div>'+hint+
  '<p class="guide">展开行动查看判定过程。点击修改战术会返回编成。</p>'+
  steps.map((f,i)=>{
   const paid=f.pool?'<em class="'+f.pool+'">'+f.pool.toUpperCase()+' '+f.before[f.id][f.pool]+' → '+f.after[f.id][f.pool]+'</em>':'';
   return '<details class="entry'+(i===at?' differs':'')+'"'+(i===at?' open':'')+'><summary>'+skillIcon(f.skill)+'第 '+f.round+' 轮　'+
    clean(summary(f))+'　'+paid+(f.notes.length?'<small>'+clean(f.notes.join(' · '))+'</small>':'')+
    '</summary><div class="trace">'+(traceText(f.trace)||'未设置主动指令')+edit(f.id)+
    f.skips.map(s=>'<div>未触发 · '+who(s.id)+'</div>'+traceText(s.trace)+edit(s.id)).join('')+'</div></details>'
  }).join('')
}
function renderBook(){
 $('sheets').innerHTML=sheet==='skills'?skillSheet():sheet==='intel'?intelSheet():logSheet()
}
function openBook(which){
 if(!fight||(which==='log'?!finished():fight.phase!=='ready'))return;
 sheet=which;bookNote=readNote;readNote='';
 bookActor=squadPlan.order[fight.selected>=0?fight.selected:0];
 if(fight.selected>=0){fight.selected=-1;duelUI()}
 $('bookTitle').textContent={skills:'战术配置',intel:'敌方行动',log:'战斗记录'}[which];
 book.dataset.sheet=which;renderBook();book.showModal();book.scrollTop=0
}
$('bookClose').onclick=()=>book.close();
book.onclose=()=>{sheet='';can.focus({preventScroll:true})};
function refreshProgram(){
 fight.roster=B.init(squadPlan);
 fight.frame.f.before=fight.frame.f.after=fight.roster.units;
 renderBook();duelUI()
}
$('sheets').onclick=e=>{
 const b=e.target.closest('button');
 if(!b||b.disabled)return;
 if(sheet==='log'&&b.dataset.revise&&finished()){
  editOnReady=b.dataset.revise;book.close();regroup();return
 }
 if(sheet!=='skills'||fight?.phase!=='ready')return;
 bookNote='';
 if(b.dataset.actor){bookActor=b.dataset.actor;renderBook();book.scrollTop=0;return}
 const op=b.dataset.op,id=bookActor,list=squadPlan.rules[id];
 const i=Number(b.closest('[data-line]')?.dataset.line);
 if(op==='read'||op==='save'){
  try{
   if(op==='save'){
    localStorage.setItem(squadKey,JSON.stringify(squadPlan));bookNote='已保存到本机'
   }else{
    const raw=localStorage.getItem(squadKey)??localStorage.getItem('west-bridge-tactics-1');
    const saved=B.readPlan(JSON.parse(raw),squadPlan.mode);
    if(saved){
     undoPlan=copyPlan(squadPlan);squadPlan=saved.plan;
     if(saved.omitted)readNote='旧编成中有 '+saved.omitted+' 条已占满两格，保留原条件，未带入额外偏好。原存档仍保留。';
     editOnReady=id;book.close();regroup();return
    }
    bookNote='没有可读取的编成'
   }
  }catch{bookNote='浏览器无法读写本机存档'}
  renderBook();return
 }
 if(op==='undo'){
  if(!undoPlan)return;
  const swapped=undoPlan.order.join()!==squadPlan.order.join();
  const mode=squadPlan.mode;squadPlan=undoPlan;squadPlan.mode=mode;undoPlan=null;
  if(swapped){editOnReady=id;book.close();regroup();return}
 }else{
  undoPlan=copyPlan(squadPlan);
  if(op==='reset'){
   squadPlan.rules[id]=B.plan().rules[id];squadPlan.charms[id]='none'
  }else if(op==='add'&&list.length<B.limit)list.push(B.rule('hit'));
  else if(op==='toggle')list[i].on=!list[i].on;
  else if(op==='copy'&&list.length<B.limit)list.splice(i+1,0,{...list[i]});
  else if(op==='remove')list.splice(i,1);
  else if(op==='up'||op==='down'){
   const j=op==='up'?i-1:i+1;
   if(j>=0&&j<list.length)[list[i],list[j]]=[list[j],list[i]]
  }
 }
 refreshProgram()
};
$('sheets').onchange=e=>{
 if(sheet!=='skills'||fight?.phase!=='ready')return;
 const field=e.target.dataset.field,value=e.target.value,id=bookActor;
 bookNote='';undoPlan=copyPlan(squadPlan);
 let focus='#charm';
 if(field){
  const i=+e.target.closest('[data-line]').dataset.line,r=squadPlan.rules[id][i];
  r[field]=value;
  if(field==='key'){
   const allowed=B.filters(value);
   for(const k of ['c1','c2'])if(!allowed.includes(r[k]))r[k]='any';
  }
  focus='[data-line="'+i+'"] [data-field="'+field+'"]'
 }else if(e.target.id==='charm')squadPlan.charms[id]=value;
 refreshProgram();book.querySelector(focus)?.focus({preventScroll:true})
};
window.addEventListener('scene-ready',()=>{
 const q=new URLSearchParams(location.search);
 if(q.get('battle')==='1'&&enabledDuel()){
  if(B.heroes.includes(q.get('edit')))editOnReady=q.get('edit');
  challenge()
 }
},{once:true});
can.addEventListener('pointerdown',e=>{
 if(fight?.phase!=='ready'||e.button!==0||book.open)return;
 const rect=can.getBoundingClientRect();
 const i=fight.roster.formation.findIndex(id=>{
  const {x,y,radius}=headScreen(team[id],rect);
  return Math.abs(e.clientX-x)<Math.max(15,radius*1.3)&&e.clientY>y-radius*1.55&&e.clientY<y+radius*2.3
 });
 if(i>=0)pickSeat(i)
});

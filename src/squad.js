// The battle editor is scoped to the current visit to town. Never mutate
// a running battle, or expose a future result while editing.
let sheet='',bookActor='knight';
const book=$('book');
const activeSkill=(id,k)=>B.skills[k]+(k==='pass'?'':' '+B.value(id,k));
function options(list,chosen,show){
 return Object.keys(list).map(k=>'<option value="'+k+'"'+(k===chosen?' selected':'')+'>'+clean(show?show(k):list[k])+'</option>').join('')
}
function menu(key,label,list,show){
 return '<label>'+label+'<select data-rule="'+key+'">'+options(list,squadPlan.rules[bookActor][key],show)+'</select></label>'
}
function skillSheet(){
 const id=bookActor,r=squadPlan.rules[id],hero=B.stats[id],idx=squadPlan.order.indexOf(id);
 const hint={hit:'单体，消耗破甲多打 10。',bolt:'优先破甲目标，消耗破甲多打 10。',heal:'治疗生命比例最低的伤员。',sweep:'攻击全体，数值为每人的伤害。',smash:'单体，留下破甲供强击或雷枪利用。',pass:'不行动，也不传递能力。'};
 const keys=r.when==='always'?[r.skill]:[...new Set([r.skill,r.other])];
 const desc=keys.map(k=>'<p><b>'+B.skills[k]+'</b>　'+hint[k]+'</p>').join('');
 const selectSkill=(key,label)=>menu(key,label,B.skills,k=>activeSkill(id,k));
 const dest=idx<2?' → '+who(squadPlan.order[idx+1]):idx===2?' · 队尾无人接力':' · 候补未出战';
 return '<div class="allies">'+squadPlan.order.map(k=>'<button class="'+k+'" data-actor="'+k+'" aria-pressed="'+(id===k)+'">'+who(k)+'</button>').join('')+'</div>'+
  '<div class="boon"><b>'+hero.gift+dest+'</b>　'+hero.hint+'<small>生命 '+hero.hp+'</small></div>'+
  '<div class="choices">'+menu('when','条件',B.conditions)+selectSkill('skill',r.when==='always'?'出招':'满足时')+
  (r.when==='always'?'':selectSkill('other','否则'))+
  (keys.some(k=>['hit','bolt','smash'].includes(k))?menu('aim','单体目标',B.targets):'')+'</div>'+
  desc+'<div class="bookFoot"><button data-reset>恢复初始编成</button><span>每轮一次。没有目标就待机。</span></div>'
}
function intelSheet(){
 const p=squadPlan,order=B.dangers[p.mode],units=fight.roster.units;
 return '<p>双方交替出手，每轮从队首走到队尾。倒下者跳过，六轮内击倒全部对手即获胜。</p>'+
 order.order.map((id,i)=>{
  const ids=B.threatened(p,id,units),[skill,aim]=order.moves[id];
  return '<div class="boon"><small>生命 '+units[id].max+'</small><b>'+(i+1)+'　'+who(id)+'　'+skill+'</b><p>'+aim+'　→　'+ids.map(who).join('、')+'</p></div>'
 }).join('')+'<p>按出手当时的状态选目标，同血量先打靠前者。这里只列当前威胁。</p>'+
 '<p>我方出招后，能力传给身后下一位还站着的同伴。队尾不会回传。攻击和治疗都可传递，待机不传递。</p>'
}
function logSheet(){
 const {reel:r,previous:prev}=fight;
 const recap=v=>v.formation.map(id=>clean(shortName(id))).join(' → ')+'　'+v.round+' 轮，'+v.survivors.length+' 人生还，'+v.steps.at(-1).key;
 const summary=f=>names[f.id]+' · '+f.key+'　'+effectText(f,true)+(f.gift?'　'+f.gift.key+' → '+names[f.gift.to]:'');
 const steps=r.steps.slice(1,-1);
 let diff='',at=-1;
 if(prev){
  if(prev.mode!==squadPlan.mode)diff='上次敌阵不同，本次单独记录。';
  else{
   const old=prev.reel.steps.slice(1,-1);
   at=steps.findIndex((f,i)=>!old[i]||summary(f)!==summary(old[i]));
   diff='上局 '+recap(prev.reel)+'。'+(at>=0?'第 '+(at+1)+' 步开始不同。上次'+(old[at]?clean(summary(old[at])):'已结束')+'。':
    old.length===steps.length?'两次行动与效果一致。':'本次更早结束。');
  }
 }
 return '<p><b>'+B.dangers[squadPlan.mode].title+'　'+recap(r)+'</b></p>'+
  (diff?'<p>'+diff+'</p>':'')+
  '<p>'+squadPlan.order.slice(0,3).map(id=>who(id)+' '+r.units[id].hp+'/'+r.units[id].max).join('　')+'</p>'+
  steps.map((f,i)=>{
   const title=clean(summary(f)),notes=[f.reason,f.aim,...f.notes].filter(Boolean).join(' · ');
   return '<div class="entry'+(i===at?' differs':'')+'"><i>'+f.round+'</i><div>'+title+(notes?'<small>'+clean(notes)+'</small>':'')+'</div></div>'
  }).join('')
}
function renderBook(){
 $('sheets').innerHTML=sheet==='skills'?skillSheet():sheet==='intel'?intelSheet():logSheet()
}
function openBook(which){
 if(!fight||(which==='log'?!finished():fight.phase!=='ready'))return;
 sheet=which;
 bookActor=squadPlan.order[fight.selected>=0?fight.selected:0];
 $('bookTitle').textContent={skills:'编成与技能',intel:'敌方行动',log:'战斗记录'}[which];
 renderBook();book.showModal();book.scrollTop=0
}
$('bookClose').onclick=()=>book.close();
book.onclose=()=>{sheet='';can.focus({preventScroll:true})};
$('sheets').onclick=e=>{
 const b=e.target.closest('button');
 if(!b||sheet!=='skills')return;
 if(b.dataset.actor)bookActor=b.dataset.actor;
 if(b.hasAttribute('data-reset')){
  squadPlan=B.plan();book.close();regroup();return
 }
 renderBook()
};
$('sheets').onchange=e=>{
 const k=e.target.dataset.rule;
 if(sheet!=='skills'||fight?.phase!=='ready'||!k)return;
 squadPlan.rules[bookActor][k]=e.target.value;
 renderBook();duelUI();book.querySelector('[data-rule="'+k+'"]')?.focus({preventScroll:true})
};
window.addEventListener('scene-ready',()=>{
 if(new URLSearchParams(location.search).get('battle')==='1'&&enabledDuel())challenge()
},{once:true});
// The same two taps can be made on the figures, the cards, or both.
can.addEventListener('pointerdown',e=>{
 if(fight?.phase!=='ready'||e.button!==0||book.open)return;
 const rect=can.getBoundingClientRect();
 const i=fight.roster.formation.findIndex(id=>{
  const {x,y,radius}=headScreen(team[id],rect);
  return Math.abs(e.clientX-x)<Math.max(15,radius*1.3)&&e.clientY>y-radius*1.55&&e.clientY<y+radius*2.3
 });
 if(i>=0)pickSeat(i)
});

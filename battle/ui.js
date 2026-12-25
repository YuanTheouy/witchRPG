(function(){"use strict";

const C=Combat,D=Content,$=q=>document.querySelector(q);
const modal=$("#modal"),uid="witchRPG.lab.rules.2";
const icons={
  guide:"M12 6C8 3 5 3 2 4v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-3-1-6-1-10 2v15",
  restart:"M3 4v6h6M3 10a9 9 0 1 1 1 7",
  sword:"M4 20 19 5M15 4h5v5M4 14l6 6M4 4h5l5 5M4 4v5l5 5m5 0 6 6m0-6-6 6",
  edit:"m15 5 4 4M4 20l5-1L21 7l-4-4L5 15Z",
  close:"m5 5 14 14M5 19 19 5",plus:"M4 12h16M12 4v16",above:"m6 15 6-6 6 6",below:"m6 9 6 6 6-6",
  play:"M6 4v16l14-8Z",pause:"M6 4h4v16H6zM15 4h4v16h-4z",step:"M4 5v14l11-7ZM19 5v14",
  formation:"M2 4h8v7H2zM14 4h8v7h-8zM2 15h8v6H2zM14 15h8v6h-8z",
  rules:"M3 6h4m4 0h10M3 12h11m4 0h3M3 18h4m4 0h10M7 4h4v4H7zM14 10h4v4h-4zM7 16h4v4H7z",
  book:"M4 3h16v18H4zM8 3v18m3-13h6m-6 4h5m-5 4h4",
  clock:"M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 6v6l4 2",
  info:"M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 11v6m0-10v.3",
  drop:"M12 2C10 6 5 10 5 14a7 7 0 0 0 14 0c0-4-5-8-7-12zM8 14q0 3 3 3",
  eye:"M2 12Q12-3 22 12 12 27 2 12ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
  storm:"M14 2 4 14h7L9 22l11-13h-7zM4 6l-2 3m18 6 2-3",
  lance:"M4 20 15 9m-5 1 7-7 5-1-1 5-7 7-1-4zM4 11l-2 5m11 5 4-3",
  bolt:"M20 10a6 6 0 1 1-12 0 6 6 0 1 1 12 0ZM11 10a3 3 0 0 1 3-3M3 16l4-4m-4 9 6-6m0 6 4-4",
  shield:"M12 2 3 6q0 12 9 16 9-4 9-16zM12 6v12M6 9h12",
  bow:"M3 6q12-3 15 15L3 6Zm3 12L21 3h-6m6 0v6",
  aid:"M9 3h6v6h6v6h-6v6H9v-6H3V9h6z",
  blade:"m4 20 6-6m-6-1 7 7m-3-7L18 3h3v4L11 17",
  settings:"m8 5 2-3h4l2 3 4 1 2 4-2 3 1 4-3 3-4-1-2 3-4-1-1-3-4-2-1-4 2-3V6zM15 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0",
  route:"M4 4l5-2 6 3 6-2v16l-6 2-6-3-6 3V4zM9 2v16m6-13v16",
  sound:"M3 9v6h4l6 5V4L7 9zM16 8q5 4 0 8m3-11q7 7 0 14",
  quiet:"M3 9v6h4l6 5V4L7 9zM17 10l5 5m0-5-5 5"
};
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="${['play','pause'].includes(k)?'currentColor':'none'}" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[k]||icons.sword}"/></svg>`;
const btn=(cmd,label,cls="",extra="")=>`<button data-do="${cmd}" class="${cls}" ${extra}>${label}</button>`;
const ico=(cmd,k,label,cls="",disabled=false)=>btn(cmd,icon(k),"ico "+cls,`title="${label}" aria-label="${label}" ${disabled?"disabled":""}`);
const skillIcon=k=>{
  const [glyph,hue]=({storm:["storm","#c7a0ff"],lance:["lance","#93afff"],bolt:["bolt","#80d3ff"],aid:["aid","#8ce5bf"],cover:["shield","#8fc6fb"],counter:["sword","#ffa58b"],chase:["bow","#9bdba7"],shot:["bow","#e8cc90"],interrupt:["bow","#9ce5f5"]})[k]||["blade","#f8b87e"];
  return `<span class="emblem" style="--hue:${hue}">${icon(glyph)}</span>`;
};
const cost=sk=>`<span class="cost ${sk.phase==="turn"?"":"react"}">${sk.cost} ${sk.phase==="turn"?"AP":"RP"}</span>`;
const itemIcons={};
function itemIcon(key){
  if(!itemIcons[key]){
    const c=document.createElement("canvas");c.width=c.height=24;
    const g=c.getContext("2d");
    const r=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
    if(key==="water"){
      r(4,7,16,11,"#84604c");r(6,17,12,4,"#ad7650");r(3,6,18,4,"#9e9db2");
      for(let x=6;x<=17;x+=4)r(x,9,2,10,"#dda260");
      r(5,5,14,4,"#269bc9");r(6,5,11,1,"#9bf2ff");r(7,7,3,1,"#b6ecff");r(4,10,16,2,"#78788a");r(5,11,14,1,"#e5d7b1");
      r(5,17,14,2,"#9391a2");r(6,17,11,1,"#fff2cc");r(3,8,2,6,"#cdc7d2");r(19,8,2,6,"#aaa8cd");r(10,14,3,1,"#744231");
      r(16,2,2,2,"#8cdcfc");r(4,3,1,2,"#75dffc");
    }else if(key==="bomb"){
      r(6,9,13,11,"#51425e");r(4,11,17,7,"#695579");r(8,7,8,14,"#847091");r(9,6,6,3,"#d4994f");r(10,6,4,2,"#fada86");
      r(11,3,2,3,"#af817a");r(13,3,4,1,"#fff9c2");r(16,2,2,4,"#ff9952");r(15,3,5,1,"#ffc359");
      r(7,10,4,2,"#d4b3ee");r(6,12,2,2,"#dac5ff");r(8,18,8,2,"#41345e");r(10,14,6,1,"#fff4c3");r(12,12,1,5,"#ffe193");
    }else{
      const red=key==="potion";
      r(8,5,8,6,"#8b85a3");r(6,10,12,10,"#b3aec7");r(4,12,16,6,"#d5dded");r(8,20,8,2,"#8c889d");
      r(9,2,6,4,"#c27f5a");r(10,2,4,2,"#ffc279");r(7,5,10,2,"#efe2ad");
      r(10,8,4,4,"#dce7fa");r(7,11,10,8,red?"#bc3652":"#3064a7");r(5,12,14,5,red?"#e74964":"#4f9be2");
      r(7,17,10,1,red?"#fe7787":"#6ac9ff");r(8,11,7,1,red?"#ff95ab":"#93f6ff");r(6,13,2,3,"#fff6ec");r(10,8,1,2,"#fff");
      if(red){r(11,12,2,5,"#fff1bd");r(10,13,5,2,"#fff1bd")}
      else{r(12,12,2,2,"#a7f2ff");r(11,14,2,2,"#d6faff")}
    }
    itemIcons[key]=c.toDataURL();
  }
  return `<img alt="" src="${itemIcons[key]}">`;
}
function load(){
  try{
    const c=JSON.parse(localStorage.getItem(uid));
    if(c?.formation?.length===6&&C.party.every(id=>c.formation.includes(id)&&c.actors[id].rules.every(r=>D.skills[r.skill])))return {...D.fresh(),actors:c.actors,formation:c.formation};
  }catch{}
  return D.fresh();
}
let cfg=load(),s=C.create(cfg),member="witch",tab="rules",running=false,timer=0,speed=1,review=-1,openLog=-1,toastTimer;
let previous=null,frozen=false,volume=false,soundCtx,edit=null,spot=null,sandbox=false;
function save(){
  if(sandbox)return;
  try{localStorage.setItem(uid,JSON.stringify({formation:cfg.formation,actors:cfg.actors}))}catch{notice("无法写入本地存储，本次编辑仍有效")}
}
function notice(msg){
  const t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2600);
}
function chime(hz=580){
  if(!volume)return;
  try{
    soundCtx??=new AudioContext();
    const o=soundCtx.createOscillator(),g=soundCtx.createGain();o.type="triangle";o.frequency.value=hz;
    o.connect(g);g.connect(soundCtx.destination);g.gain.setValueAtTime(.035,soundCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(.0001,soundCtx.currentTime+.22);o.start();o.stop(soundCtx.currentTime+.23);
  }catch{}
}
function stop(){clearTimeout(timer);running=false}
function reset(next=cfg,keep=true){
  if(keep&&s.ended&&s.seq)previous={seq:s.seq,round:s.round,hp:C.party.map(id=>s.units[id].hp),ended:s.ended,history:s.history};
  if(s.ended&&next===cfg){next.focus=next.protect="";next.banMagic=false}
  if(!keep)previous=null;
  stop();cfg=next;s=C.create(cfg);frozen=false;review=-1;openLog=-1;tab="rules";save();render();
}
const name=id=>D.team[id]?.name||D.guards[id]?.name||"道具";
const portrait=id=>`<img class="portrait" alt="" style="--tint:${D.team[id]?.color+'55'}" src="${Art.sprite(id,true)}">`;
const seen=()=>s.history[review];
const units=()=>seen()?.after||s.units;
const asRound=()=>seen()?.round||s.round;
const byId=id=>units()[id];
function render(f){
  $("#top").innerHTML=ico("sound",volume?"sound":"quiet",volume?"关闭音效":"开启音效","flat")+btn("defaults",icon("restart")+(sandbox?"退出演练":"重置编队"),"flat reset")+btn("guide",icon("guide")+"演练指南","guide");
  stage(f);order();controls();panel();
}
function stage(f){
  const board=units(),state={round:asRound()};
  const subtitle=s.ended?{win:"胜利",loss:"战败",limit:"僵持",avoid:"已绕行"}[s.ended]:running?"自动战斗":frozen?"暂停中":"准备中";
  const scene=$("#scene");
  const actor=seen()?.id||((frozen&&!s.ended)?C.lead(s)?.id:member);
  const small=scene.clientWidth<600;
  const positions=[],dense=new Set();
  for(const start of [0,3]){
    const slots=cfg.formation.slice(start,start+3);
    const full=slots.every(Boolean);
    const heights=full?[39,59,79]:[43,slots[2]?51:69,78];
    if(full)slots.forEach(id=>dense.add(id));
    for(let i=0;i<3;i++)positions.push([start?(small?13:15):(small?37:34)+i,heights[i]]);
  }
  const where=id=>board[id].friend?positions[board[id].pos]:[[72,43],[87,60],[72,77]][board[id].pos];
  let pieces="",arcs="";
  for(const u of Object.values(board)){
    const [x,y]=where(u.id),selected=actor===u.id&&u.hp>0;
    const effects=f?.effects.filter(e=>e.id===u.id)||[];
    const total=effects.reduce((a,b)=>a+(b.amount||0),0);
    const float=effects.length?`<span class="impact ${total>=0?"plus":""}">${total?(total>0?"+":"")+total:effects[0].element}</span>`:"";
    const tags=(C.wet(state,u)?"<span>潮湿</span>":"")+(C.broken(state,u)?'<span class="crack">破甲</span>':"")+(u.chant?'<span class="cast">吟唱</span>':"")+(u.stopped?"<span>沉默</span>":"");
    const cls=`figure ${dense.has(u.id)?"dense":""} ${selected?"selected":""} ${!u.hp?"dead":""} ${u.friend?"":"enemy"} ${effects.length?"hurt":""} ${f?.id===u.id||f?.chain.some(c=>c.actor===u.id)?"act":""}`;
    pieces+=btn("unit:"+u.id,`<span class="pad"></span>${selected?'<span class="marker"></span>':""}<img alt="" src="${Art.sprite(u.id)}"><span class="states">${u.hp?tags:""}</span><span class="namebox"><span class="row">${u.name}<small>${u.hp}/${u.max}</small></span><span class="hp"><i style="--w:${100*u.hp/u.max}%"></i></span></span>${float}`,cls,`style="--x:${x}%;--y:${y}%;--d:${-x*.1}s;z-index:${selected?5:Math.floor(y/25)}" title="${u.name} · ${u.friend?("AP "+u.ap+"  RP "+u.rp):u.intent}"`);
  }
  if(f)for(const [i,e] of f.effects.entries()){
    if(!board[e.source])continue;
    const [a,b]=where(e.source),[x,y]=where(e.id);
    const X=x*6,Y=(y-10)*3,A=a*6,B=(b-10)*3;
    const col=({"雷":"#f4dcff","魔":"#97e6ff","物":"#fff0c3","愈":"#9fffd5","焰":"#ff996b"})[e.element]||"#fbdd95";
    let path=`M${A} ${B} `;
    if(e.element==="雷")for(let j=1;j<10;j++)path+=`L${A+(X-A)*j/10} ${B+(Y-B)*j/10+(j%2?1:-1)*(8+j%4*3)} `;
    arcs+=`<path style="animation-delay:${i*.045}s" stroke="${col}" stroke-width="${e.element==="雷"?3:1.7}" d="${path}L${X} ${Y}"/>`;
  }
  let foot="";
  if(seen())foot=`<div class="msg row"><span>回看 #${review+1} · ${name(seen().id)} / ${seen().action}</span>${btn("live","返回当前","small")}</div>`;
  else if(s.prompt)foot=`<div class="msg row"><span>${s.prompt.text}</span><div class="flex">${s.prompt.kind==="bomb"?btn("decline","不用","small")+btn("accept","使用","gold small"):btn("start","继续","gold small")}</div></div>`;
  else if(s.ended)foot=`<div class="msg">${s.ended==="win"?"✦ 战斗胜利":s.ended==="avoid"?"已从暗道绕过哨关":s.ended==="loss"?"全队倒下":"达到轮次上限"}　·　${s.seq} 次行动　·　${C.party.filter(id=>s.units[id].hp).length} 人存活</div>`;
  else if(frozen){
    const last=s.history.at(-1);
    foot=`<div class="msg">${last?name(last.id)+" · "+last.action+(last.chain.length?"　→　"+last.chain.map(v=>name(v.actor)+" · "+D.skills[v.key].name).join("　→　"):""):"等待出手"}　<span class="muted">下个行动　${C.lead(s).name}</span></div>`;
  }else foot=`<div class="flex">${btn("formation",icon("formation")+"调整站位")}${btn("prepare",icon("route")+"战前调查",(cfg.elite||cfg.scout||cfg.focus||cfg.protect||cfg.banMagic)?"lit":"")}</div>${btn("pipe",icon("drop")+(cfg.pipe?"水管已开启":"打开水管"),cfg.pipe?"lit":"")}`;
  scene.innerHTML=`<div class="stageTop"><div><div class="location">${icon("sword")}雾林哨关</div><div class="status"><i></i>${sandbox?"样例演练":cfg.elite?"精锐挑战":"歼灭全部守卫"}　·　${Object.values(board).some(v=>!v.friend&&v.hp&&C.wet(state,v))?"潮湿":"干燥"}</div></div><div class="round">${seen()?"回看中":subtitle}<span class="division"></span>第 <b>${String(state.round).padStart(2,"0")}</b> 轮</div></div>${pieces}<svg class="fx" viewBox="0 0 600 300" preserveAspectRatio="none">${arcs}</svg><div class="stageFoot">${foot}</div>`;
}
function order(){
  const q=seen()?.queue||s.queue;
  const show=(!q.length||s.ended&&!seen())?s.order:q;
  $("#order").innerHTML=`<div><h4><span>${icon("clock")}</span> 行动顺序</h4><small>${q.length&&!s.ended?"从左向右执行":"本轮速度顺序"}</small></div><div class="turns">${show.map(id=>btn("unit:"+id,portrait(id)+`<span>${name(id)}</span>`,"turn "+(D.guards[id]?"enemy":""),`title="${name(id)} · 速度 ${byId(id).speed}"`)).join('<span class="tick">›</span>')}</div>`;
}
function controls(){
  const bag=seen()?.bag||s.bag;
  const label=review>=0?"返回当前":s.ended?"重新整备":running?"暂停战斗":frozen?"继续战斗":"开始战斗";
  $("#controls").innerHTML=`<div class="equipment"><h4>战斗道具 ${btn("options",icon("rules")+"干涉设置","flat")}</h4><div class="slots">${Object.entries(D.items).map(([id,it])=>btn("item:"+id,itemIcon(id)+`<small>${bag[id]}</small>`,"slot",`title="${it.name} · ${it.note}" aria-label="${it.name}" ${(!bag[id]||s.ended||seen())?"disabled":""}`)).join("")}</div></div>
  <div class="tools">${frozen&&!s.ended?ico("retry","restart","恢复战前状态"):""}${btn("speed",speed+"×","speed",'title="切换速度"')}${btn("step",icon("step")+"单步","",s.ended||seen()||s.prompt?.kind==="bomb"?"disabled":"")}${btn("start",icon(s.ended?"restart":running?"pause":"play")+label,"gold start",s.prompt?.kind==="bomb"&&review<0?"disabled":"")}</div>`;
}

function diffNote(){
  if(!previous)return "";
  const d=C.compare(s.history,previous.history);
  if(!d)return '<div class="good">两场的行动与伤害一致</div>';
  const summary=f=>f?name(f.id)+f.action+f.chain.map(c=>" + "+D.skills[c.key].name).join("")+" "+f.effects.reduce((sum,e)=>sum+(e.amount||0),0):"战斗已结束";
  return '<div class="diff">首次分歧 · 第 '+d.index+' 次行动<br>'+summary(d.old)+" → "+summary(d.now)+"</div>";
}
function panel(){
  $("#tabs").innerHTML=btn("rules",icon("rules")+"战术编排",tab==="rules"?"active":"")+btn("logs",icon("book")+"战斗日志"+(s.history.length?` <small>${s.history.length}</small>`:""),tab==="logs"?"active":"");
  const el=$("#inspector");
  if(tab==="logs"){
    const n=s.history.length;
    if(!n){
      el.innerHTML=`<div class="empty">${icon("book")}<b>${s.ended?"已绕过敌人":"尚未产生战斗记录"}</b><p>${s.ended?"沿已调查的暗道通过，未消耗道具。":"点「单步」查看首次选招的判断过程。"}</p></div>`;return;
    }
    let compare="";
    if(s.ended){
      const hp=C.party.map(id=>s.units[id].hp);
      compare=`<div class="comparison">本次 · ${s.round} 轮 / ${s.seq} 次行动　剩余生命 ${hp.join(" · ")}${previous?`<br>上次 · ${previous.round} 轮 / ${previous.seq} 次行动　剩余生命 ${previous.hp.join(" · ")}`:""}<br><small>魔女 / 骑士 / 猎人 / 旅人　${previous?"":"再战可对比上次结果"}</small></div>`;
    }
    const rows=s.history.map((f,i)=>{
      const damage=f.effects.reduce((t,e)=>t+(e.amount||0),0);
      const label=f.id==="item"?itemIcon(f.item):portrait(f.id);
      const title=f.action+(f.chain.length?" +"+f.chain.length:"");
      return `<div class="entry ${openLog===i?"active":""}">${btn("log:"+i,`<small>${String(i+1).padStart(2,"0")}</small>${label}<b>${name(f.id)}</b> ${title}<span class="${damage<0?"bad":"good"}">${damage>0?"+":""}${damage||""}</span>${icon(openLog===i?"above":"below")}`,"entryhead "+(D.guards[f.id]?"enemy":""),`aria-expanded="${openLog===i}"`)}
      ${openLog===i?`<div class="logbody"><div class="row" style="padding:4px 10px 0"><small>第 ${f.round} 轮 · ${f.kind==="item"?"道具结算":"行动与反应"}</small>${btn("replay:"+i,icon("eye")+"回看这一步","flat small")}</div>${f.lines.map(l=>`<div class="line"><span class="${l.type}">${l.type==="skip"?"×":l.type==="pass"?"✓":"·"}</span><span class="${l.type}">${l.text}</span></div>`).join("")}</div>`:""}</div>`;
    });
    el.innerHTML=compare+(s.ended?diffNote():"")+`<div class="sectionHead"><strong>行动记录</strong><small>最新在前 · 点开查看判断</small></div><div class="logs scroll">${rows.reverse().join("")}</div>`;
    return;
  }
  const a=byId(member),rules=cfg.actors[member].rules;
  const inactive=frozen?'disabled title="请重新整备后修改"':"";
  el.innerHTML=`<div class="portraits">${C.party.map(id=>{
    const bad=cfg.actors[id].rules.some(r=>r.on&&C.missing(byId(id),D.skills[r.skill]));
    return btn("unit:"+id,`<img alt="" src="${Art.sprite(id,true)}">${name(id)}${bad?"<i>!</i>":""}`,"person "+(member===id?"current":""));
  }).join("")}</div>
  <div class="sheet"><div class="row"><div class="flex"><h3>${a.name}</h3><small>${D.weapons[a.weapon].name}</small></div>${btn("gear",icon("edit")+"装备与属性","small",inactive)}</div>
  <div class="attributes"><span>力量 <b>${a.power}</b></span><span>魔力 <b>${a.magic}</b></span><span>速度 <b>${a.speed}</b></span><span>AP <b class="ap">${a.ap}/2</b></span><span>RP <b class="rp">${a.rp}/${a.rpMax}</b></span></div></div>
  <div class="sectionHead"><strong>战术优先级</strong><small>${frozen?"战斗配置锁定":"从上到下判断 · 点击编辑"}</small></div>
  <div class="rules scroll">${rules.map((r,i)=>{
    const sk=D.skills[r.skill],miss=C.missing(a,sk),reaction=sk.phase!=="turn";
    const target=r.target==="event"?"":` → ${D.targets[r.target]}`;
    const desc=(reaction?D.phases[sk.phase]+" · ":"")+C.describe(r)+target+(r.reserve?" · 保留 "+r.reserve+(reaction?" RP":" AP"):"");
    return `<div class="rule ${miss?"warn":""} ${r.on?"":"off"}"><span class="rnum">${i+1}${skillIcon(r.skill)}</span>${btn("edit:"+i,`<span class="flex"><b>${sk.name}</b>${cost(sk)}${!r.on?'<small>已停用</small>':""}</span><span class="sub">${desc}</span>${miss?`<span class="bad">${miss}</span>`:""}`,"edit",`title="${sk.desc}"`)}<div class="shift">${ico("up:"+i,"above","上移"+sk.name,"",frozen||!i)}${ico("down:"+i,"below","下移"+sk.name,"",frozen||i===rules.length-1)}</div></div>`;
  }).join("")}
  ${frozen?btn("retry","重新整备并修改战术","add"):btn("edit:new",icon("plus")+"添加战术","add")}
  </div>
  <div class="hint"><span>${icon("info")}</span>${frozen?"本次试演保留战前配置。重试会恢复生命、点数和道具。":"每次只执行首条可用指令。主动消耗 AP，反应消耗 RP。无可用主动指令时自动普攻。"}</div>`;
}
function dialog(title,html,wide=false){
  modal.className=wide?"wide":"";
  modal.innerHTML=`<div class="dialogtop row"><h2>${title}</h2>${ico("close","close","关闭","flat")}</div><div class="body">${html}</div>`;
  if(!modal.open)modal.showModal();
}
const field=(key,label,opts,val)=>`<label class="field">${label}<select id="${key}">${Object.entries(opts).map(([k,v])=>`<option value="${k}" ${String(val)===k?"selected":""}>${v}</option>`).join("")}</select></label>`;
const check=(key,label,val)=>`<label class="check"><input id="${key}" type="checkbox" ${val?"checked":""}>${label}</label>`;
const tail=(cmd,label="确认",left="")=>`<div class="tail">${left}<div class="grow"></div>${btn("close","取消","flat")}${btn(cmd,label,"gold")}</div>`;
const dict=(keys,fn)=>Object.fromEntries(keys.map(k=>[k,fn(k)]));
const names=ids=>dict(ids,name);
const changes=x=>["power","magic","armor","speed","rp"].map((k,i)=>x[k]?["力量","魔力","护甲","速度","RP"][i]+(x[k]>0?"+":"")+x[k]:"").filter(Boolean).join("  ");
function gear(){
  const a=cfg.actors[member],v=edit||a;
  const copy=C.copy(cfg);Object.assign(copy.actors[member],v);
  const stat=C.stats(copy,member);
  dialog("装备与属性 · "+name(member),`<p>所有成员共用技能库。更换武器会保留原有指令，无法发动的技能将标明原因。</p>
    ${field("weapon","武器",dict(Object.keys(D.weapons),k=>D.weapons[k].name+"　"+changes(D.weapons[k])),v.weapon)}
    ${field("charm","饰品",dict(Object.keys(D.charms),k=>D.charms[k].name+"　"+changes(D.charms[k])),v.charm)}
    <div class="box">力量 ${stat.power}　魔力 ${stat.magic}　护甲 ${stat.armor}　速度 ${stat.speed}　RP ${stat.rpMax}</div>
    <h4>技能基础效果</h4>${a.rules.map(r=>{const sk=D.skills[r.skill],miss=C.missing(stat,sk);return `<div class="line"><b>${sk.name}</b><span class="${miss?"bad":"heal"}">${miss||(sk.stat?`基础${sk.kind==="heal"?"治疗":"伤害"} ${C.amount(stat,sk)}`:"额外减伤 5")}</span></div>`}).join("")}${tail("equip","确认装备")}`);
}
function ruleFields(){
  const r=edit.rule,sk=D.skills[r.skill],options=C.options(r.skill);
  const a=byId(member),miss=C.missing(a,sk);
  const limit={wetCount:3,enemies:3,hp:100,selfHP:100,ap:2,rp:3}[r.cond];
  const v=limit?`<label class="field">阈值 ${limit===100?"(%)":""}<input type="number" min="1" max="${limit}" step="1" id="threshold" value="${r.value}"></label>`:r.cond==="ally"?field("threshold","保护对象",names(C.party.filter(id=>id!==member)),r.value):"";
  return `<div class="box">${cost(sk)}　<b>${D.phases[sk.phase]}</b>　${sk.stat?`基础${sk.kind==="heal"?"治疗":"伤害"} ${C.amount(a,sk)}`:""}<br>${sk.desc}${miss?`<br><span class="bad">⚠ ${miss}，战斗中会跳过。</span>`:""}</div>
    <div class="${v?"duo":""}">${field("cond","使用条件",dict(options.cond,k=>D.conditions[k]),r.cond)}${v}</div>
    <div class="duo">${field("target","目标选择",dict(options.target,k=>D.targets[k]),r.target)}
    ${field("reserve","使用后保留 "+(sk.phase==="turn"?"AP":"RP"),{0:"不保留",1:"至少 1 点",2:"至少 2 点"},r.reserve)}</div>
    ${r.reserve+sk.cost>(sk.phase==="turn"?2:a.rpMax)?'<small class="bad">所需点数高于上限，此规则当前无法执行。</small>':""}${check("enabled","启用这条规则",r.on)}`;
}
function ruleDialog(){
  dialog((edit.idx<0?"添加战术":"编辑第 "+(edit.idx+1)+" 条指令")+" · "+name(member),`<div class="chooser">${Object.entries(D.skills).map(([k,sk])=>btn("skill:"+k,skillIcon(k)+sk.name,edit.rule.skill===k?"lit":"",`title="${sk.desc}"`)).join("")}</div><div id="ruleFields">${ruleFields()}</div>${tail("apply","保存战术",edit.idx<0?"":btn("remove","移除","flat bad"))}`,true);
}
function formation(){
  const row=i=>`<div class="formation">${edit.slice(i,i+3).map((id,j)=>btn("slot:"+(i+j),id?`<img src="${Art.sprite(id)}" alt="">${name(id)}`:"＋ 空位",spot===i+j?"lit":"")).join("")}</div>`;
  dialog("调整站位",`<p>先点一名队员，再点空位或另一名队员来交换。三列在战场上按从上到下排列。</p>
  <h4>前排　<small>近战优先，中路最先承受斩击</small></h4>${row(0)}<h4>后排　<small>受到前排保护，仍可能遭受突袭</small></h4>${row(3)}
  ${tail("setFormation","保存站位")}`);
}
function prepare(){
  dialog("战前调查",`<p>雾林哨关 · 三名守卫站在同一排。改变环境或发出临时命令，都不会改写队员的战术。</p>
    ${check("elite","精锐守卫 · 每名敌人生命 +35，威力 +7",cfg.elite)}
    ${check("pipe","开启水管 · 敌方全体潮湿两轮，不耗水桶",cfg.pipe)}
    ${check("scout","沿山勘察 · 查明敌方意图并找到绕行小径",cfg.scout)}
    <div class="box" id="intel" ${cfg.scout?"":"hidden"}>${C.foes.map(id=>name(id)+"　"+D.guards[id].intent.replace("19 点","按威力计算的")).join("<br>")}<br>${btn("avoid",icon("route")+"从暗道绕过本场战斗","small")}</div>
    <h4>临时指令</h4>
    <div class="duo">${field("focus","集火（合法目标内优先）",{"":"按原战术",...names(C.foes)},cfg.focus)}
    ${field("protect","掩护对象（覆盖指定同伴）",{"":"按原战术",...names(C.party)},cfg.protect)}</div>
    ${check("banMagic","禁用魔法技能（包括治疗术）",cfg.banMagic)}
    ${tail("prep","确认整备")}`);
}
function options(){
  dialog("道具与暂停",`<p>默认手动干涉。打开道具栏时暂停，使用道具不占角色行动。</p>
    ${field("pauseBefore","每次指定队员选招前暂停",{"":"不暂停",...names(C.party)},cfg.pauseBefore)}
    ${check("pauseEmpty","骑士 RP 耗尽时暂停",cfg.pauseEmpty)}
    ${check("askBomb","敌人吟唱时，询问是否使用沉默炸弹",cfg.askBomb)}
    ${check("autoHeal","每次行动后，友军生命低于 20% 时自动用药",cfg.autoHeal)}
    <div class="box">自动用药优先治疗生命比例最低的存活队员。每种道具只有一份，重试后恢复。</div>
    ${tail("saveOptions","应用设置")}`);
}
function useDialog(key){
  const item=D.items[key],legal=C.available(s,key);
  let html=`<div class="itemline">${itemIcon(key)}<p>${item.note}</p></div>`;
  if(!legal.length)html+='<div class="box">当前没有合法目标，道具不会消耗。</div>';
  else if(key==="water"||key==="bomb")html+=`<div class="box">目标　${legal.map(u=>u.name).join("、")}</div>${tail("use:"+key,"立即使用")}`;
  else html+=`<h4>选择一名队员</h4><div class="choices">${legal.map(u=>btn("use:"+key+":"+u.id,portrait(u.id)+`<div>${u.name}<small>${key==="potion"?"生命 "+u.hp+"/"+u.max:"RP "+u.rp+"/"+u.rpMax}</small></div>`)).join("")}</div>`;
  dialog(item.name+"　×"+s.bag[key],html);
}
function guide(){
  dialog("演练指南",`<p>在 12 轮内击败三名守卫。选队员编辑指令，点「单步」按速度结算一次行动及其反应。「战斗日志」会记录选择、跳过原因和伤害。</p>
    <div class="box">每轮队员恢复 2 AP 与各自的 RP。剩余 AP 可在队尾再行动。反应按速度触发，不再触发追射。守卫甲优先攻击前排中路，乙突袭魔力最高者，丙先吟唱再攻击全体。</div>
    <h4>六个可复现的演练</h4><p>点选后载入独立样例并回到战前。样例中的修改不会覆盖个人编队。「退出演练」可恢复个人编队。</p>
    <div class="choices">${D.examples.map(([title,desc],i)=>btn("sample:"+i,`<div><b class="warm">0${i+1}　${title}</b><small>${desc}</small></div>`)).join("")}</div>
    <h4>快捷键</h4><p>空格　开始 / 暂停 / 继续　　　→　单步　　　Esc　关闭弹窗</p>`,true);
}

function advance(){
  if(s.ended)return;
  frozen=true;tab="logs";review=-1;
  const f=C.step(s);
  if(f){
    openLog=s.history.length-1;
    chime(s.ended==="win"?880:f.chain.length?690:D.guards[f.id]?196:392);
  }
  if(s.ended||s.prompt)stop();
  render(f);
  if(running)timer=setTimeout(advance,1450/speed);
}
function play(one=false){
  if(review>=0){review=-1;render();return}
  if(s.ended){
    reset();return;
  }
  if(!one&&running){stop();render();return}
  if(s.prompt?.kind==="bomb")return;
  if(s.prompt)C.answer(s);
  stop();running=!one;advance();
}
function pauseForEdit(){
  if(running){stop();render()}
}
function setCurrentItem(key,id){
  modal.close();const f=C.useItem(s,key,id);
  if(!f)return;
  frozen=true;tab="logs";review=-1;
  openLog=s.history.length-1;chime(520);render(f);
}
function checkValue(){
  const inp=$("#threshold");
  if(inp?.type==="number"&&!inp.checkValidity()){inp.reportValidity();return false}
  if(inp)edit.rule.value=inp.type==="number"?Number(inp.value):inp.value;
  return true;
}
modal.addEventListener("change",e=>{
  const {id,value,checked}=e.target;
  if(id==="scout")$("#intel").hidden=!checked;
  if(["weapon","charm"].includes(id)){edit[id]=value;gear()}
  if(id==="cond"){
    edit.rule.cond=value;
    edit.rule.value=value==="ally"?C.party.find(k=>k!==member):["hp","selfHP"].includes(value)?50:1;
    $("#ruleFields").innerHTML=ruleFields();
  }
  if(id==="target")edit.rule.target=value;
  if(id==="reserve"){checkValue();edit.rule.reserve=+value;$("#ruleFields").innerHTML=ruleFields()}
  if(id==="enabled")edit.rule.on=checked;
  if(id==="threshold")checkValue();
});
function dispatch(cmd,p,z){
  const rules=cfg.actors[member].rules,index=Number(p);
  if(["options","item","guide","defaults","unit","rules","log","replay","logs"].includes(cmd))pauseForEdit();
  switch(cmd){
    case "close":modal.close();break;
    case "sound":volume=!volume;chime();render();break;
    case "guide":guide();break;
    case "defaults":
      if(sandbox){sandbox=false;member="witch";reset(load(),false);break}
      dialog("恢复初始编队",`<p>将替换本地保存的装备、站位与战术，并结束当前演练。</p>${tail("confirmDefaults","恢复默认")}`);break;
    case "confirmDefaults":modal.close();member="witch";reset(D.fresh(),false);break;
    case "sample":modal.close();sandbox=true;member=index===4?"traveler":index===3?"knight":"witch";reset(D.sample(index),false);notice(D.examples[index][1]);break;
    case "rules":case "logs":tab=cmd;panel();break;
    case "unit":{
      const a=byId(p);
      if(a.friend){member=p;tab="rules";render()}
      else dialog(a.name,`<div class="flex">${portrait(p)}<strong>生命 ${a.hp}/${a.max}　速度 ${a.speed}　护甲 ${a.armor}</strong></div><div class="box">${a.intent}<br>基础威力 ${a.power}${a.chant?" · 正在吟唱":""}${a.stopped?" · 已被打断":""}</div><p>潮湿会增加雷电伤害。破甲会移除护甲并使受到的物理伤害增加 3 点。</p>`);
      break;
    }
    case "prepare":prepare();break;
    case "pipe":cfg.pipe=!cfg.pipe;reset();break;
    case "prep":
      for(const k of ["pipe","scout","elite","banMagic"])cfg[k]=$("#"+k).checked;
      for(const k of ["focus","protect"])cfg[k]=$("#"+k).value;
      modal.close();reset();break;
    case "avoid":modal.close();s.ended="avoid";frozen=true;tab="logs";render();break;
    case "options":options();break;
    case "saveOptions":
      for(const k of ["pauseEmpty","autoHeal","askBomb"])s.cfg[k]=cfg[k]=$("#"+k).checked;
      s.cfg.pauseBefore=cfg.pauseBefore=$("#pauseBefore").value;
      modal.close();render();break;
    case "formation":edit=cfg.formation.slice();spot=null;formation();break;
    case "slot":
      if(spot===null){if(!edit[index])return;spot=index}
      else{[edit[spot],edit[index]]=[edit[index],edit[spot]];spot=null}
      formation();break;
    case "setFormation":cfg.formation=edit.slice();modal.close();reset();break;
    case "gear":edit={weapon:cfg.actors[member].weapon,charm:cfg.actors[member].charm};gear();break;
    case "equip":Object.assign(cfg.actors[member],edit);modal.close();reset();break;
    case "up":case "down":{
      const pos=index+(cmd==="up"?-1:1),y=$(".rules").scrollTop;
      [rules[index],rules[pos]]=[rules[pos],rules[index]];reset();$(".rules").scrollTop=y;break;
    }
    case "edit":
      if(frozen){const r=rules[index];dialog(name(member)+" · "+D.skills[r.skill].name,`<div class="box">${D.skills[r.skill].desc}<br>${C.describe(r)} → ${D.targets[r.target]}</div>${tail("retry","回到战前编辑")}`);break}
      edit={idx:p==="new"?-1:index,rule:p==="new"?D.rule("attack"):C.copy(rules[index])};ruleDialog();break;
    case "skill":{
      const r=edit.rule,opts=C.options(p);
      if(r.skill!==p){
        if(D.skills[r.skill].phase!==D.skills[p].phase||!opts.cond.includes(r.cond)){r.cond="always";r.value=1;r.reserve=0}
        r.skill=p;
        if(!opts.target.includes(r.target))r.target=opts.target[0];
      }
      ruleDialog();break;
    }
    case "apply":case "remove":{
      const i=edit.idx,scroll=$(".rules").scrollTop;
      if(cmd==="apply"){
        if(!checkValue())return;
        if(i===-1)rules.push(edit.rule);else rules[i]=edit.rule;
      }else rules.splice(i,1);
      modal.close();reset();$(".rules").scrollTop=i<0?$(".rules").scrollHeight:scroll;break;
    }
    case "start":play();break;
    case "step":play(true);break;
    case "speed":speed=speed===4?1:speed*2;controls();break;
    case "retry":modal.close();reset();break;
    case "decline":case "accept":
      C.answer(s,cmd==="accept");openLog=s.history.length-1;render();break;
    case "item":useDialog(p);break;
    case "use":setCurrentItem(p,z);break;
    case "log":{
      const top=$(".logs").scrollTop;
      openLog=index===openLog?-1:index;panel();$(".logs").scrollTop=top;
      $(".entry.active")?.scrollIntoView({block:"nearest"});break;
    }
    case "replay":review=index;stage();order();controls();break;
    case "live":review=-1;stage();order();controls();break;
  }
}
document.addEventListener("click",e=>{
  const btn=e.target.closest("button[data-do]");
  if(btn&&!btn.disabled)dispatch(...btn.dataset.do.split(":"));
  else if(e.target===modal){
    const r=modal.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
  }
});
document.addEventListener("keydown",e=>{
  if(modal.open||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.code==="Space"||e.code==="ArrowRight"){e.preventDefault();if(e.code==="Space"||!s.ended)play(e.code==="ArrowRight")}
});
Art.landscape($("#world"));
$("#ambient").innerHTML=Array.from({length:25},(_,i)=>`<i class="spark" style="left:${i*23%96}%;top:${38+i*19%55}%;animation-delay:${-i*.79}s"></i>`).join("");
render();
})();

// Headless, deterministic combat. Nothing here reads the DOM or uses timers.
const Combat=((D)=>{
  const copy=x=>JSON.parse(JSON.stringify(x));
  const gearName={bow:"弓类武器",shield:"剑与盾"};
  const party=Object.keys(D.team), foes=Object.keys(D.guards);
  function stats(cfg,id){
    const base=D.team[id],a=cfg.actors[id],w=D.weapons[a.weapon],ch=D.charms[a.charm];
    const add=k=>(base[k]||0)+(w[k]||0)+(ch[k]||0);
    return {...base,power:add("power"),magic:add("magic"),speed:add("speed"),armor:add("armor"),rpMax:add("rp"),weapon:a.weapon};
  }
  function missing(u,s){
    if(!s.gear)return "";
    return (s.gear==="bow"?D.weapons[u.weapon].bow:u.weapon===s.gear)?"":"需要"+gearName[s.gear]+"，当前为"+D.weapons[u.weapon].name;
  }
  function amount(u,s){return s.stat?Math.floor(u[s.stat]*s.scale)+s.base:0}
  // Compare the first different action, ignoring inserted item records but including
  // target changes, reaction choices, and changes in actual damage / healing.
  function compare(history,previous){
    const turns=h=>h.filter(f=>f.kind==="turn");
    const signature=f=>f&&JSON.stringify([f.id,f.action,f.chain,f.effects]);
    const now=turns(history),old=turns(previous);
    for(let i=0;i<Math.max(now.length,old.length);i++){
      if(signature(now[i])!==signature(old[i]))
        return {index:i+1,now:now[i],old:old[i]};
    }
    return null;
  }
  function describe(r){
    const suffix=["hp","selfHP"].includes(r.cond)?" "+r.value+"%":
      ["ap","rp","wetCount","enemies"].includes(r.cond)?" "+r.value:"";
    return (r.cond==="ally"?(D.team[r.value]?.name||"队友")+"遇袭":D.conditions[r.cond]+suffix);
  }
  function options(id){
    const sk=D.skills[id],p=sk.phase;
    let cond=["always","selfHP","hp","wetCount","enemies","selfFront","selfBack","front","back","ap","rp"];
    if(sk.side!=="friend")cond.push("broken","wet","dry");
    if(p==="hit")cond.push("lightning","magicHit");
    if(p==="threat")cond.push("ally");
    let target=sk.side==="friend"?["ratio","low","self"]:["low","ratio","high","first","wet","broken","caster"];
    if(["damaged","cast","threat"].includes(p))target=["event"];
    return {cond,target};
  }
  function create(cfg=D.fresh()){
    const units={};
    for(const id of party){
      const a=stats(cfg,id);
      units[id]={...a,id,hp:a.max,friend:true,pos:cfg.formation.indexOf(id),ap:2,rp:a.rpMax};
    }
    for(const [pos,id] of foes.entries()){
      const a={...D.guards[id]};
      if(cfg.elite){a.max+=35;a.power+=7;a.intent=a.intent.replace("19 点","26 点")}
      units[id]={...a,id,hp:a.max,pos,friend:false,ap:1,rp:0,wet:cfg.pipe?2:0,broken:0};
    }
    const order=Object.keys(units).sort((a,b)=>units[b].speed-units[a].speed);
    const s={cfg:copy(cfg),units,round:1,order,queue:order.slice(),bag:{},history:[],ended:"",prompt:null,seq:0,checked:-1};
    for(const id of Object.keys(D.items))s.bag[id]=1;
    return s;
  }
  const list=(s,ids)=>ids.map(i=>s.units[i]).filter(u=>u.hp>0);
  const wet=(s,u)=>u.wet>=s.round;
  const broken=(s,u)=>u.broken>=s.round;
  const lead=s=>s.units[s.queue[0]];
  const percent=u=>100*u.hp/u.max;
  function available(s,key){
    if(!s.bag[key]||s.ended)return [];
    if(key==="water")return list(s,foes);
    if(key==="bomb")return list(s,foes).filter(u=>u.chant);
    return list(s,party).filter(u=>key==="potion"?u.hp<u.max:u.rp<u.rpMax);
  }
  function select(s,u,r,ev){
    const sk=D.skills[r.skill],resource=sk.phase==="turn"?"ap":"rp";
    const result={why:"",targets:[]},fail=why=>({...result,why});
    if(!r.on)return fail("规则已停用");
    const miss=missing(u,sk);
    if(miss)return fail(miss);
    if(s.cfg.banMagic&&sk.stat==="magic")return fail("临时指令禁止魔法");
    if(u[resource]<sk.cost)return fail(resource.toUpperCase()+" 不足 "+u[resource]+"/"+sk.cost);
    if(u[resource]-sk.cost<r.reserve)return fail("仅余 "+u[resource]+" "+resource.toUpperCase()+"，施放后无法保留 "+r.reserve+" 点");
    const enemy=list(s,foes),ally=list(s,party);
    let pool=ev.ids?list(s,ev.ids):(sk.side==="friend"?ally:enemy);
    if(sk.kind==="heal")pool=pool.filter(a=>a.hp<a.max);
    if(sk.kind==="cover"&&s.cfg.protect&&ev.ids[0]!==s.cfg.protect)return fail("本场只保护"+D.team[s.cfg.protect].name);
    if(!pool.length)return fail(sk.kind==="heal"?"没有受伤的存活队友":"没有合法目标");
    if(sk.kind==="cover"&&s.cfg.layout==="line"&&Math.abs(pool[0].pos-u.pos)!==1)return fail("只能掩护相邻队友");
    const n=Number(r.value);
    switch(r.cond){
      case "wetCount":{const count=enemy.filter(v=>wet(s,v)).length;if(count<n)return fail("潮湿敌人 "+count+"/"+n);break}
      case "enemies":if(enemy.length<n)return fail("存活敌人 "+enemy.length+"/"+n);break;
      case "broken":pool=pool.filter(v=>broken(s,v));if(!pool.length)return fail("没有破甲目标");break;
      case "wet":pool=pool.filter(v=>wet(s,v));break;
      case "dry":pool=pool.filter(v=>!wet(s,v));break;
      case "front":pool=pool.filter(v=>v.pos<3);break;
      case "back":pool=pool.filter(v=>v.pos>=3);break;
      case "selfFront":if(u.pos>=3)return fail("自身位于后排");break;
      case "selfBack":if(u.pos<3)return fail("自身位于前排");break;
      case "hp":pool=pool.filter(v=>percent(v)<=n);break;
      case "selfHP":if(percent(u)>n)return fail("自身生命 "+Math.ceil(percent(u))+"% ＞ "+n+"%");break;
      case "ap":case "rp":if(u[r.cond]<n)return fail(r.cond.toUpperCase()+" 仅有 "+u[r.cond]+"/"+n);break;
      case "lightning":if(ev.element!=="雷")return fail("本次并非雷电伤害");break;
      case "magicHit":if(!["魔","雷"].includes(ev.element))return fail("本次并非魔法伤害");break;
      case "ally":if(!s.cfg.protect)pool=pool.filter(v=>v.id===r.value);break;
    }
    if(r.target==="self")pool=pool.filter(v=>v===u);
    if(!pool.length)return fail("无符合「"+describe(r)+"」的目标");
    const scores={low:v=>v.hp,high:v=>-v.hp,ratio:percent,wet:v=>wet(s,v)?0:1,broken:v=>broken(s,v)?0:1,caster:v=>v.chant?0:1,first:v=>v.pos};
    const score=scores[r.target]||scores.first;
    pool.sort((a,b)=>score(a)-score(b)||a.pos-b.pos);
    const focused=sk.side!=="friend"&&pool.find(v=>v.id===s.cfg.focus);
    const target=focused||pool[0];
    result.targets=[target];
    if(["storm","sweep"].includes(sk.kind)){
      result.targets.push(...enemy.filter(v=>v!==target&&Math.floor(v.pos/3)===Math.floor(target.pos/3)).sort((a,b)=>Math.abs(a.pos-target.pos)-Math.abs(b.pos-target.pos)).slice(0,2));
    }
    result.why=(focused?"本场集火":D.targets[r.target])+" → "+target.name;
    return result;
  }
  function makeFrame(s,id,kind="turn"){
    return {id,kind,round:s.round,action:"",lines:[],effects:[],before:copy(s.units),chain:[]};
  }
  function line(f,type,text){f.lines.push({type,text})}
  function hurt(f,target,value,source,element){
    const dmg=Math.min(target.hp,Math.max(1,value));
    target.hp-=dmg;
    f.effects.push({id:target.id,amount:-dmg,source:source.id,element});
    line(f,"damage",target.name+" −"+dmg+" 生命 · "+target.hp+"/"+target.max+(target.hp?"":" · 倒下"));
  }
  function heal(f,v,value,src){
    const h=Math.min(value,v.max-v.hp);v.hp+=h;
    f.effects.push({id:v.id,amount:h,source:src,element:"愈"});
    line(f,"heal",v.name+" +"+h+" 生命 · "+v.hp+"/"+v.max);
  }
  function decide(s,u,ev,f){
    const rules=s.cfg.actors[u.id].rules;
    for(let i=0;i<rules.length;i++){
      const r=rules[i],sk=D.skills[r.skill];
      if(sk.phase!==ev.phase)continue;
      const sel=select(s,u,r,ev);
      const note=u.name+" #"+(i+1)+" "+sk.name;
      if(!sel.targets.length){line(f,"skip",note+" 跳过 · "+sel.why);continue}
      line(f,"pass",note+" · "+(sk.kind==="cover"&&s.cfg.protect?"指定保护"+D.team[s.cfg.protect].name:describe(r))+" · "+sel.why);
      return {key:r.skill,targets:sel.targets};
    }
    if(ev.phase==="turn"){
      const r=D.rule("attack","always","first"),v=select(s,u,r,ev);
      line(f,"pass","无主动规则命中，普攻兜底 · "+v.why);
      return {key:"attack",targets:v.targets};
    }
  }
  function apply(s,u,pick,f){
    const {key,targets}=pick,sk=D.skills[key],r=sk.phase==="turn"?"ap":"rp";
    u[r]-=sk.cost;
    if(sk.phase==="turn")f.action=sk.name;
    else f.chain.push({actor:u.id,key});
    line(f,"use",u.name+" · "+sk.name+" → "+targets.map(t=>t.name).join("、")+" · "+r.toUpperCase()+" "+(u[r]+sk.cost)+" → "+u[r]);
    const base=amount(u,sk);
    if(sk.kind==="cover")return;
    if(sk.kind==="heal"){heal(f,targets[0],base,u.id);return}
    for(const v of targets){
      let value=base,mods=[];
      if(sk.element==="物"){
        if(broken(s,v)){value+=3;mods.push("破甲 +3")}
        else if(v.armor){value-=v.armor;mods.push("护甲 −"+v.armor)}
      }
      if(sk.element==="雷"&&wet(s,v)){
        const add=sk.kind==="storm"?10:6;value+=add;mods.push("潮湿 +"+add);
      }
      if(key==="lance"&&broken(s,v)){value+=10;mods.push("破甲 +10")}
      if(sk.kind==="stop"){v.chant=false;v.stopped=true}
      hurt(f,v,value,u,sk.element);
      if(mods.length)f.lines.at(-1).text+="（基础 "+base+"，"+mods.join("，")+"）";
      if(sk.kind==="break"&&v.hp){v.broken=s.round+1;line(f,"state",v.name+" 破甲，至第 "+v.broken+" 轮结束")}
    }
  }
  // Each trigger is offered once per eligible ally. A reaction cannot emit another hit trigger.
  function react(s,ev,f,except){
    for(const id of s.order){
      const u=s.units[id];
      if(!u.friend||!u.hp||u===except||!ev.ids.some(v=>s.units[v].hp))continue;
      if(ev.phase==="damaged"&&u!==ev.defender)continue;
      const pick=decide(s,u,ev,f);
      if(!pick)continue;
      apply(s,u,pick,f);
      if(["cast","threat"].includes(ev.phase))return u;
    }
  }
  function allyTurn(s,u,f){
    const pick=decide(s,u,{phase:"turn"},f);
    apply(s,u,pick,f);
    const sk=D.skills[pick.key];
    if(sk.element)react(s,{phase:"hit",ids:pick.targets.map(v=>v.id),element:sk.element},f,u);
  }
  function enemyTurn(s,u,f){
    u.ap=0;
    let pool=list(s,party);
    if(u.ai==="chant"){
      if(u.stopped){u.stopped=false;f.action="施法落空";line(f,"skip","上轮吟唱被打断，失去本次行动");return}
      if(!u.chant){
        u.chant=true;f.action="吟唱";
        line(f,"state","守卫丙开始吟唱 · 下次行动对全体造成 "+u.power+" 点伤害");
        react(s,{phase:"cast",ids:[u.id]},f);
        return;
      }
      u.chant=false;f.action="烈焰风暴";line(f,"use","吟唱完成 · 全体魔法伤害");
      for(const v of pool)hurt(f,v,u.power,u,"焰");
      return;
    }
    const hunt=u.ai==="hunt";
    const rank=v=>s.cfg.layout==="line"?v.pos:(v.pos>=3?10:0)+Math.abs(v.pos%3-1);
    pool.sort((a,b)=>(hunt?b.magic-a.magic:rank(a)-rank(b))||a.pos-b.pos);
    // The line encounter's spear is an area attack. Cover only intercepts single hits.
    if(u.ai==="pierce"){
      f.action="贯阵突刺";
      line(f,"use","长枪贯穿队首两人，第二人承受一半威力");
      for(const [i,v] of pool.slice(0,2).entries()){
        hurt(f,v,Math.floor(u.power/(i+1))-v.armor,u,"物");
        if(v.hp)react(s,{phase:"damaged",ids:[u.id],defender:v},f);
      }
      return;
    }
    const target=pool[0];f.action=hunt?"突袭":"斩击";
    line(f,"use",(hunt?"突袭魔力最高者":"斩击前排，优先中路")+" → "+target.name);
    const cover=react(s,{phase:"threat",ids:[target.id]},f,target);
    const actual=cover||target;
    line(f,"state","攻击 "+u.power+" · 护甲 −"+actual.armor+(cover?" · 掩护 −5":""));
    hurt(f,actual,u.power-actual.armor-(cover?5:0),u,"物");
    if(actual.hp)react(s,{phase:"damaged",ids:[u.id],defender:actual},f);
  }
  function record(s,f){
    f.after=copy(s.units);f.bag=copy(s.bag);f.queue=s.queue.slice();
    s.history.push(f);return f;
  }
  function useItem(s,key,id,automatic=false){
    const possible=available(s,key);
    if(!possible.length)return null;
    const target=id?possible.find(t=>t.id===id):possible[0];
    if(!target)return null;
    const f=makeFrame(s,"item","item");f.action=D.items[key].name;f.item=key;
    s.bag[key]--;
    line(f,"use",(automatic?"自动使用":"手动使用")+" · "+f.action+" ×1");
    if(key==="water"){
      possible.forEach(v=>{v.wet=s.round+1;f.effects.push({id:v.id,element:"水"})});
      line(f,"state",possible.length+" 名敌人潮湿，至第 "+(s.round+1)+" 轮结束");
    }else if(key==="bomb"){
      target.chant=false;target.stopped=true;line(f,"state",target.name+" 的吟唱被打断，下次行动落空");
      f.effects.push({id:target.id,element:"默"});
      if(s.prompt?.kind==="bomb")s.prompt=null;
    }else if(key==="potion")heal(f,target,D.items[key].value,"item");
    else{target.rp+=D.items[key].value;line(f,"state",target.name+" RP +1");f.effects.push({id:target.id,element:"RP+"})}
    return record(s,f);
  }
  function checkPause(s){
    if(s.ended||s.prompt)return s.prompt;
    if(s.checked!==s.seq){
      s.checked=s.seq;
      const u=lead(s);
      if(s.cfg.pauseBefore===u.id)s.prompt={kind:"before",text:u.name+" 即将行动，可先使用道具。"};
    }
    return s.prompt;
  }
  function answer(s,yes=false){
    const m=s.prompt;s.prompt=null;
    if(m?.kind==="bomb"&&yes)useItem(s,"bomb");
  }
  function step(s){
    if(s.ended||checkPause(s))return null;
    const u=lead(s),f=makeFrame(s,u.id);
    s.queue.shift();
    if(u.friend)allyTurn(s,u,f);else enemyTurn(s,u,f);
    s.seq++;
    if(u.ap&&u.hp)s.queue.push(u.id);
    s.queue=s.queue.filter(id=>s.units[id].hp);
    if(!list(s,foes).length)s.ended="win";
    else if(!list(s,party).length)s.ended="loss";
    const spent=s.cfg.pauseEmpty&&f.before.knight.rp>0&&s.units.knight.rp===0&&s.units.knight.hp;
    if(!s.ended&&!s.queue.length&&s.round>=12)s.ended="limit";
    record(s,f);
    if(!s.ended&&s.cfg.autoHeal&&s.bag.potion){
      const v=list(s,party).filter(a=>percent(a)<20).sort((a,b)=>percent(a)-percent(b))[0];
      if(v)useItem(s,"potion",v.id,true);
    }
    if(!s.ended&&!s.queue.length){
      s.round++;s.queue=s.order.filter(id=>s.units[id].hp);
      for(const id of s.queue){
        const v=s.units[id];v.ap=v.friend?2:1;v.rp=v.rpMax||0;
      }
    }
    if(!s.ended){
      if(s.cfg.askBomb&&u.chant&&s.bag.bomb)s.prompt={kind:"bomb",text:"守卫丙正在吟唱，是否使用沉默炸弹？"};
      else if(spent)s.prompt={kind:"empty",text:"骑士 RP 已耗尽，本轮无法再掩护。"};
      else checkPause(s);
    }
    if(s.ended)line(f,"state",{"win":"全部守卫已击败","loss":"全队倒下","limit":"达到 12 轮上限"}[s.ended]);
    return f;
  }
  return {copy,create,step,compare,missing,amount,options,stats,select,describe,checkPause,answer,useItem,available,party,foes,lead,wet,broken};
})(typeof module!=="undefined"?require("./data.js"):Content);
if(typeof module!=="undefined")module.exports=Combat;

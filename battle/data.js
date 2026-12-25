// 数据表可同时由本地网页、Node 测试程序加载。数值均为试玩参数。
const Content = (() => {
  const team = {
    witch:   {name:"魔女", color:"#bc9aff", max:36, power:3, magic:10, speed:18, rp:2, weapon:"staff"},
    knight:  {name:"骑士", color:"#83cafa", max:66, power:8, magic:2, speed:8, rp:1, weapon:"shield"},
    hunter:  {name:"猎人", color:"#80dbad", max:39, power:7, magic:3, speed:13, rp:2, weapon:"bow"},
    traveler:{name:"旅人", color:"#ffba7b", max:43, power:6, magic:6, speed:10, rp:2, weapon:"sword"}
  };
  const guards = {
    a:{name:"守卫甲",max:68,speed:16,power:18,armor:3,ai:"strike",intent:"斩击中路前排，优先攻击中间一列"},
    b:{name:"守卫乙",max:58,speed:15,power:20,armor:2,ai:"hunt",intent:"突袭魔力最高的队员，无视前排阻挡"},
    c:{name:"守卫丙",max:62,speed:12,power:19,armor:1,ai:"chant",intent:"吟唱一轮，下次行动对全体造成 19 点伤害"}
  };
  const weapons = {
    staff:{name:"星辉杖",power:0,magic:5,armor:0,range:true},
    shield:{name:"剑与盾",power:2,magic:0,armor:4},
    bow:{name:"猎弓",power:4,magic:0,armor:0,range:true,bow:true},
    greatbow:{name:"重弓",power:7,magic:0,armor:0,range:true,bow:true,speed:-5},
    sword:{name:"长剑",power:5,magic:0,armor:1}
  };
  const charms = {
    none:{name:"无饰品"},power:{name:"狼牙坠",power:4},magic:{name:"紫晶戒",magic:4},
    armor:{name:"铁护符",armor:3},speed:{name:"羽饰",speed:5},rp:{name:"月纹章",rp:1}
  };
  // phase 决定触发窗口，kind 是结算器，stat / scale / base 决定数值。
  const skills = {
    storm:{name:"连锁闪电",phase:"turn",cost:2,kind:"storm",stat:"magic",scale:0.9,base:2,element:"雷",desc:"雷击目标及最多两名相邻敌人。潮湿者额外受到 10 点伤害。"},
    lance:{name:"雷枪",phase:"turn",cost:2,kind:"hit",stat:"magic",scale:1.55,base:3,element:"雷",desc:"单体雷击。破甲额外 +10，潮湿额外 +6。"},
    bolt:{name:"魔力弹",phase:"turn",cost:1,kind:"hit",stat:"magic",scale:0.75,base:2,element:"魔",desc:"单体魔法，无视护甲。"},
    smash:{name:"碎甲斩",phase:"turn",cost:1,kind:"break",stat:"power",scale:0.85,base:1,element:"物",desc:"命中后破甲至下一轮结束。破甲目标失去护甲，物理受伤 +3。"},
    shot:{name:"贯穿箭",phase:"turn",cost:2,kind:"hit",gear:"bow",stat:"power",scale:2,base:4,element:"物",desc:"弓系重击，攻击一名敌人。"},
    aid:{name:"治疗术",phase:"turn",cost:1,kind:"heal",side:"friend",stat:"magic",scale:1.1,base:6,desc:"恢复一名受伤队友的生命，无法复活。"},
    swing:{name:"横扫",phase:"turn",cost:2,kind:"sweep",stat:"power",scale:0.95,base:2,element:"物",desc:"对目标所在一排造成物理伤害。"},
    attack:{name:"普通攻击",phase:"turn",cost:1,kind:"hit",stat:"power",scale:1,base:0,element:"物",desc:"使用武器进行单体攻击。没有可用主动指令时会自动使用。"},
    cover:{name:"掩护",phase:"threat",cost:1,kind:"cover",gear:"shield",side:"friend",desc:"同伴受到单体攻击前，代为承受，额外减伤 5。"},
    counter:{name:"反击",phase:"damaged",cost:1,kind:"hit",stat:"power",scale:1.3,base:3,element:"物",desc:"自己遭到近战攻击并存活后，反击攻击者。"},
    chase:{name:"追射",phase:"hit",cost:1,kind:"hit",gear:"bow",stat:"power",scale:1,base:2,element:"物",desc:"其他队员主动攻击命中后，追击本次命中的一名存活敌人。每次行动最多一次。"},
    interrupt:{name:"破咏箭",phase:"cast",cost:1,kind:"stop",gear:"bow",stat:"power",scale:0.6,base:1,element:"物",desc:"敌人开始吟唱时打断施法，并造成物理伤害。"}
  };
  const phases={turn:"主动",hit:"友军命中后",threat:"同伴遇袭前",damaged:"受近战攻击后",cast:"敌方吟唱时"};
  const conditions={
    always:"无额外条件",wetCount:"潮湿敌人数 ≥",broken:"目标已破甲",wet:"目标潮湿",dry:"目标干燥",
    lightning:"受到雷电伤害",magicHit:"受到魔法伤害",ally:"指定同伴",selfHP:"自身生命 ≤",hp:"目标生命 ≤",
    front:"目标在前排",back:"目标在后排",selfFront:"自身在前排",selfBack:"自身在后排",enemies:"存活敌人数 ≥",ap:"自身 AP ≥",rp:"自身 RP ≥"
  };
  const targets={low:"生命最低",ratio:"生命比例最低",high:"生命最高",wet:"潮湿优先",broken:"破甲优先",first:"从左到右",caster:"吟唱者优先",self:"自己",event:"事件目标"};
  const items={
    water:{name:"水桶",note:"浸湿所有存活敌人，持续至下一轮结束。",aim:"row"},
    potion:{name:"小型药水",note:"为一名存活队员恢复 24 生命。",aim:"heal",value:24},
    bomb:{name:"沉默炸弹",note:"打断正在吟唱的敌人，使其下次行动落空。",aim:"cast"},
    ether:{name:"月光露",note:"为一名队员恢复 1 RP，不超过上限。",aim:"rp",value:1}
  };
  const rule=(skill,cond="always",target="low",value=1,reserve=0)=>({skill,cond,target,value,reserve,on:true});
  const formation=["","knight","traveler","witch","","hunter"];
  function fresh(){
    const lists={
      witch:[rule("storm","wetCount","wet",3),rule("lance","broken"),rule("bolt")],
      knight:[rule("cover","ally","event","witch"),rule("counter","always","event",1,1),rule("smash","always","high")],
      hunter:[rule("chase","lightning","low"),rule("shot")],
      traveler:[rule("aid","hp","ratio",45),rule("smash","always","high")]
    };
    const actors={};
    for(const [id,u] of Object.entries(team))actors[id]={weapon:u.weapon,charm:"none",rules:lists[id]};
    return {actors,formation:formation.slice(),pipe:false,scout:false,elite:false,focus:"",protect:"",banMagic:false,
      autoHeal:false,askBomb:false,pauseBefore:"",pauseEmpty:false};
  }
  const examples=[
    ["条件回退","直接单步。敌方干燥且没有破甲，检查魔女的前两条指令为何被跳过。"],
    ["水桶引雷","魔女选招前暂停。点水桶，再单步。观察连锁闪电和猎人追射。"],
    ["优先级覆盖","已将魔力弹提至首位。泼水再单步，试着把它下移后重试。"],
    ["保留反应点","连续单步三次。骑士先放弃反击，再掩护魔女。将反击的保留值改为 0 对照。"],
    ["普通人追射","旅人已装备猎弓和追射。先单步，再用狼牙坠或长剑对照伤害与武器限制。"],
    ["探索联动","已打开战前水管。直接单步，比较连锁闪电与剩余水桶。"]
  ];
  function sample(index){
    const c=fresh();
    if(index===1||index===2)c.pauseBefore="witch";
    if(index===2)c.actors.witch.rules.unshift(c.actors.witch.rules.pop());
    if(index===4){
      c.actors.traveler.weapon="bow";c.actors.traveler.rules.unshift(rule("chase","lightning"));
      c.pipe=true;
    }
    if(index===5)c.pipe=true;
    return c;
  }
  return {team,guards,weapons,charms,skills,phases,conditions,targets,items,rule,examples,fresh,sample};
})();
if(typeof module!=="undefined")module.exports=Content;

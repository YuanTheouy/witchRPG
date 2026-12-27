'use strict';
function westWidthView(W,L,data,root,custom,first,onExit,fromEditor){
 let mode=L.mode('rear'),which=fromEditor?3:0,series,at=0,timer=0,rate=1,stats='counter',teams,lead;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const b=(id,txt,on=false,style='',disabled=false)=>'<button type="button" class="'+style+'" data-w="'+id+'" '+(on?'aria-pressed="true"':'')+(disabled?' disabled':'')+'>'+txt+'</button>';
 const by=id=>root.querySelector('#w'+id);
 const full=id=>(id<4?'我·':'敌·')+W.roles[id%4][0];
 const skill=f=>W.skills[f.key]?.name||({start:'布阵',pass:'待机',release:'落箭'})[f.key]||f.key;
 const now=()=>series.rows[at],end=()=>at===series.rows.length-1;
 document.body.classList.add('comparing');
 root.hidden=false;
 root.innerHTML='<div class="wTop"><div><h1>西桥 · 战场宽度实验</h1><small id="wTeams"></small></div><div class="wCases" id="wCases"></div>'+b('exit','返回编成')+'</div>'+
  '<div class="wModes" id="wModes"></div>'+
  '<div class="wPair" id="wPair" aria-live="polite"></div>'+
  '<div class="wTicker" id="wTicker"></div><div id="wControls" class="wControls"></div>'+
  '<div class="wRead" id="wRead"></div><section class="card wData" id="wData"></section>';
 function reload(){
  clearTimeout(timer);timer=0;
  const x=L.matchup(W,which,custom,first);teams=x.pair;lead=x.first;
  series=L.compare(W,teams,mode,lead);at=Math.max(0,series.focus);
  by('Teams').textContent=teams[0].title+'　对　'+teams[1].title+'　·　同速'+(lead?'敌方':'我方')+'先手';
  by('Cases').innerHTML=L.cases.map((c,i)=>b('case-'+i,c.title,which===i)).join('');
  by('Modes').innerHTML='<b>对照场</b>'+['tight','rear','gap','deep','far'].map(id=>b('mode-'+id,L.mode(id).short,id===mode.id)).join('');
  paint();summary()
 }
 function paths(f,m){
  const cx=x=>((17-m.n)/2+x-.5)*60;
  const lines=f.locks.map((v,j)=>{
   const x=cx(f.units[v.source].x),y=cx(v.cell),h=4+22*j/Math.max(2,f.locks.length);
   const hot=v.source===f.source||f.locks.length===1;
   const col=v.source<4?'#72e6c6':'#ff9a81';
   const d=x===y?'M '+x+' 31 c 23 -27 -23 -32 0 -6':'M '+x+' 31 V '+h+' H '+y+' V 25';
   return '<g opacity="'+(hot||f.source===undefined?1:.54)+'"><path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="'+(hot?3:2)+'" stroke-linejoin="round" stroke-dasharray="6 3"/><circle r="3" cx="'+x+'" cy="30" fill="'+col+'"/><path d="M '+(y-6)+' 24 h 12 l -6 8 z" fill="'+col+'"/></g>';
  }).join('');
  return '<svg class="wPaths" viewBox="0 0 1020 34" preserveAspectRatio="none" aria-hidden="true">'+lines+'</svg>'
 }
 function stage(f,m,wait,result,key){
  const units=f.units,side=id=>units.filter(a=>a.side===id).reduce((sum,a)=>sum+a.hp,0);
  const finished=end();
  let board='';
  for(let pos=1;pos<=17;pos++){
   const x=pos-(17-m.n)/2;
   if(x<1||x>m.n){board+='<span class="wVoid"></span>';continue}
   const a=units.find(u=>u.hp&&u.x===x),aim=f.locks.filter(v=>v.cell===x),shooter=f.locks.some(v=>v.source===a?.id);
   const pad=m.pad>0&&Math.min(x,m.n+1-x)<=m.pad;
   const gap=m.n>13&&!m.pad&&Math.abs(x-(m.n+1)/2)<=(m.n-13)/2;
   const lost=a?f.loss[a.id]:0;
   const moved=f.changes.find(([id])=>id===a?.id);
   const classes=[a?(a.side?'enemy':'ally'):'empty',pad||gap?'added':'',a&&a.id===f.actor&&!wait?'acting':'',shooter?'shooting':'',aim.length?'redCell':'',a&&f.ids.includes(a.id)&&!wait?'tagged':'',moved&&f.key==='divert'?'exchanged':''].join(' ');
   let desc='第 '+x+' 格'+(a?'　'+full(a.id)+'　生命 '+a.hp+' / '+a.max+'　盾 '+a.shield+'　AP '+a.ap+'　PP '+a.pp:'　空位');
   if(aim.length)desc+='　被'+aim.map(s=>full(s.source)).join('、')+'瞄准';
   if(a?.aim)desc+='　瞄准第 '+a.aim+' 格';
   const role=a?W.roles[a.role]:null;
   board+='<button class="wUnit '+classes+'" data-w="cell-'+key+'-'+x+'" title="'+desc+'" aria-label="'+desc+'"><small>'+x+'</small>'+
    (a?'<span class="portrait" data-hero="'+a.id+'" style="--offset:'+role[a.side?5:4]*100/6+'%"></span>'+
    '<span class="wName"><span class="long">'+full(a.id)+'</span><span class="short">'+role[1]+'</span></span>'+
    '<i class="hp">'+Array.from({length:a.max},(_,j)=>'<i class="'+(j>=a.hp?'off':'')+'"></i>').join('')+'</i>'+
    (moved&&f.key==='divert'&&!wait?'<b class="wSwitch">↔'+moved[1]+'</b>':'')+
    (lost&&!wait?'<b class="wLoss">'+(lost>0?'−':'+')+Math.abs(lost)+'</b>':''):'<span class="wMark">'+(aim.length?'◎':pad||gap?'＋':'·')+'</span>')+'</button>'
  }
  const action=f.actor<0?'开局':full(f.actor)+' · '+skill(f);
  const msg=wait?'本场停在上一步，等另一场结算。':f.msg;
  const z=W.skills[f.key];
  const badge=!wait&&z?'<em>'+(z.phase==='act'?z.cost+' AP':'PP '+(units[f.actor].pp+z.cost)+' → '+units[f.actor].pp)+'</em>':'';
  const mark=finished?'<b>'+(result.winner===0?'我方胜':result.winner===1?'敌方胜':'平局')+'</b>':'';
  return '<section class="wStage" data-width="'+m.n+'"><div class="wHeading"><b><i>'+key+'</i> '+m.title+'</b><small>'+m.hint+'</small><span class="gap"></span>'+mark+'<span class="wScore">我 '+side(0)+'　<span>敌 '+side(1)+'</span></span></div>'+
   '<div class="wGrid">'+paths(f,m)+board+'</div><div class="wEvent"><strong>'+(wait?'同步等待':action)+'</strong>'+badge+'<span>'+msg+'</span></div></section>'
 }
 function controls(){
  const row=now();
  const ticker=by('Ticker');
  if(!ticker.firstChild)ticker.innerHTML='<b></b><input aria-label="回放进度" type="range" data-range="yes" min="0"><small></small>';
  ticker.firstChild.textContent='第 '+row.round+' 轮';
  ticker.lastChild.textContent=at+' / '+(series.rows.length-1);
  const slider=ticker.querySelector('input');slider.max=series.rows.length-1;slider.value=at;
  by('Controls').innerHTML=b('start','开局')+b('prev','上一步',false,'',!at)+b('play',timer?'Ⅱ 暂停':end()?'↻ 重播':'▶ 播放',false,'primary')+b('next','下一步',false,'',end())+
   b('speed',rate+'×')+'<span class="gap"></span>'+b('diff',series.choice<0?'首次差异':'首次变招',series.focus===at,'',series.focus<0)+b('pp','换影',false,'',series.pp<0)+b('end','结算',end())
 }
 function readout(){
  let s='上方固定 13 格。两场按每轮的行动顺序同步，点角色查看资源。';
  if(!at)s=mode.hint+'。阵容与技能保持一致。'+(mode.pad<0?'':'浅色加号标明扩出的区域。');
  if(series.focus<0)s='这一组的出招、目标和结算相同。换一个布局，或返回编成调整站位再试。';
  if(at===series.focus){
   const a=now().a,c=now().b;
   s=which<3&&mode.id===L.cases[which].id?L.cases[which].why:
    series.choice<0?'技能与目标相同，但伤害、护盾或移动距离有差异。':
    now().waitA||now().waitB?'两场的反应次数不同，一边先结束了这次行动。':
    skill(a)===skill(c)?'两场选择了相同的招式，但出手人或目标有变化。':
    '上方使出「'+skill(a)+'」，下方使出「'+skill(c)+'」。退一步查看出手前的站位。'
  }
  if(end())s=[series.left,series.right].map((v,i)=>{
    const r=v.result;return (i?'B':'A')+'　'+r.left.join(' ∶ ')+'　位移 '+r.tally.displaced+' 人次 · 碰撞 '+r.tally.crashes+' 次 · 换影 '+r.tally.counters+' 次'
  }).join('　　　 ');
  by('Read').textContent=s
 }
 function paint(motion=false){
  const row=now(),box=by('Pair');
  const old=[...box.querySelectorAll('.wStage')].map(el=>Object.fromEntries([...el.querySelectorAll('[data-hero]')].map(p=>[p.dataset.hero,p.getBoundingClientRect().left])));
  box.innerHTML=stage(row.a,L.modes[0],row.waitA,series.left.result,'A')+stage(row.b,mode,row.waitB,series.right.result,'B');
  if(motion&&!reduce)box.querySelectorAll('.wStage').forEach((el,j)=>el.querySelectorAll('[data-hero]').forEach(p=>{
   const d=old[j]?.[p.dataset.hero]-p.getBoundingClientRect().left;
   if(Math.abs(d)>2){p.style.zIndex=2;p.animate([{transform:'translateX('+d+'px)'},{transform:'translate('+(d/2)+'px,-9px)'},{transform:'none'}],{duration:390/rate,easing:'ease-in-out'})}
  }));
  controls();readout()
 }
 function summary(){
  const rows=data[stats],stock=stats==='stock';
  const body=['tight','base','rear','gap','deep','far'].map(id=>{
   const r=rows[id],m=L.mode(id),avg=k=>(r[k]/r.n).toFixed(2),pct=k=>(r[k]*100/r.n).toFixed(1)+'%';
   return '<tr class="'+(mode.id===id?'wOn':id==='base'?'wBase':'')+'"><th>'+m.short+'</th><td>'+avg('move')+'</td><td>'+avg('bump')+'</td><td>'+avg('cut')+'</td><td>'+avg('idle')+'</td><td>'+(stock?'—':pct('react'))+'</td><td>'+(id==='base'?'基准':pct('outcome'))+'</td></tr>'
  }).join('');
  by('Data').innerHTML='<div class="flex"><h2>每种布局 11,520 场</h2><div>'+b('stock','原预设',stock)+b('counter','换影 · 默认',stats==='counter')+b('moon','换影 · 月优先',stats==='moon')+'</div></div>'+
   '<table><thead><tr><th>布局</th><th>位移</th><th>碰撞</th><th>穿阵</th><th>待机</th><th>换影率</th><th>胜负变化</th></tr></thead><tbody>'+body+'</tbody></table>'+
   (stock?'<p>原预设未装备换影。</p>':'<p class="wNote">双方月魔女使用换影，'+(stats==='moon'?'优先交换敌方月魔女':'目标不限，默认取最近的合法敌人')+'。同一支箭触发至少两次换影的对局，13 格有 <b>'+rows.base.double+'</b> 场，'+mode.short+' 有 <b>'+rows[mode.id].double+'</b> 场。</p>')+
   '<p>前四列为场均值，位移按人次计。换影率统计至少发生一次换影的对局。胜负变化包括胜、平、负之间的变化，均与 13 格同一局对照。</p>'+
   '<details><summary>实验方法与限制</summary><p>五套预设两两配对，每队在原有四个站位上尝试所有排列，双方轮流同速先手。每种布局共 10 × 24 × 24 × 2 场。三套战术独立统计。三个演示都选自双方月魔女带默认换影且出现胜负变化的对局。统计表开关只影响表格，不改回放。</p><p>11 格从每队后方起去掉第一个空位，可能改变队内距离。其他尺寸保留队内距离。后场型把新增格均分到两边，拉开型扩展中线。换影没有距离限制。率值只反映这些编成与规则。15 格后场有 '+(100*rows.rear.edge/rows.rear.n).toFixed(1)+'% 的对局用到新格，17 格后场有 '+(100*rows.deep.last/rows.deep.n).toFixed(1)+'% 的对局触及最外层。</p></details>'
 }
 function stop(){clearTimeout(timer);timer=0}
 function tick(){
  if(end()){stop();return}
  at++;timer=end()?0:setTimeout(tick,delay());paint(true)
 }
 function delay(){return (now().a.shot||now().b.shot?1700:1080)/rate}
 root.oninput=e=>{
  if(e.target.dataset.range){stop();at=+e.target.value;paint()}
 };
 root.onclick=e=>{
  const btn=e.target.closest('[data-w]');if(!btn)return;
  const [cmd,v]=btn.dataset.w.split('-');
  if(['stock','counter','moon'].includes(cmd)){stats=cmd;summary();return}
  if(cmd==='cell'){stop();controls();by('Read').textContent=v+'　'+btn.title;return}
  if(cmd==='exit'){stop();root.hidden=true;root.innerHTML='';root.onclick=root.oninput=null;document.body.classList.remove('comparing');onExit();return}
  if(cmd==='case'){which=+v;mode=L.mode(L.cases[which].id);reload();return}
  if(cmd==='mode'){mode=L.mode(v);reload();return}
  const playing=!!timer;stop();
  if(cmd==='play'&&!playing){if(end())at=0;timer=setTimeout(tick,delay())}
  if(cmd==='speed'){rate=rate===1?2:rate===2?4:1;if(playing)timer=setTimeout(tick,delay())}
  if(cmd==='diff')at=series.focus;
  if(cmd==='pp')at=series.pp;
  if(cmd==='start')at=0;
  if(cmd==='end')at=series.rows.length-1;
  if(cmd==='prev')at=Math.max(0,at-1);
  if(cmd==='next')at=Math.min(series.rows.length-1,at+1);
  paint(cmd==='prev'||cmd==='next')
 };
 reload()
}

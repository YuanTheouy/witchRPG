const reels=[Reel.create(false),Reel.create(true)];
let reel=reels[0],clock=0,playing=true,muted=true,noHud=false,prev,fadeTimer;
const icon=v=>'<svg viewBox="0 0 24 24"><path d="'+v+'"/></svg>';
const changeLength=1.86;
let changing=false;
function paint(t,summary=0,phaseOffset=0){
  shot=Reel.at(reel,t);
  if(changing&&t<reel.clash){
    const base=Reel.at(reel,reel.clash);
    shot={...base,f:{...base.f,key:'换位',blows:[],after:base.f.before},dt:t-reel.clash+changeLength,t,
      label:'调整队列',note:reel.far?'魔女从第二位退到队尾。':'魔女回到骑士身后。'};
  }
  if(summary>0){
    const hits=reels.map(r=>r.steps.find(f=>f.key==='突袭').after);
    const hp=hits.map(units=>units.witch.hp);
    shot={...shot,t:t+summary,dt:summary,impact:-1,
      f:{...shot.f,key:'对照',id:'witch',blows:[],before:hits[1],after:hits[1]},
      label:'突袭后的魔女生命',note:'第二位　'+hp[0]+' / 36　　　队尾　'+hp[1]+' / 36'};
  }
  shot.phaseOffset=phaseOffset;
  camera(shot);
  people=Object.fromEntries(roster.map(id=>[id,choreograph(shot,id)]));
  render();
  overlay(shot);
}
function show(){
  document.body.classList.remove('immersive');clearTimeout(fadeTimer);
  if(playing)fadeTimer=setTimeout(()=>{if(playing&&!document.querySelector('nav:hover'))document.body.classList.add('immersive')},2600);
}
function controls(){
  const end=clock>=reel.duration;
  $('play').setAttribute('aria-label',playing?'暂停':end?'重播':'继续');
  $('play').innerHTML=icon(playing?'M8 5v14m8-14v14':'M6 4v16l13-8z');
  $('near').setAttribute('aria-pressed',!reel.far);
  $('far').setAttribute('aria-pressed',reel.far);
  $('audio').setAttribute('aria-pressed',!muted);
  $('wave').setAttribute('d',muted?'m17 10 4 4m-4 0 4-4':'M17 9q3 3 0 6m2-9q6 6 0 12');
  $('hide').setAttribute('aria-label',noHud?'显示战斗提示':'隐藏战斗提示');
  show();
}
function set(far,where=0,run=true,change=false){
  changing=change;
  reel=reels[+far];clock=clamp(where,0,reel.duration);
  playing=run;prev=null;paint(clock);controls();
}
function tick(ms){
  if(playing&&!document.hidden){
    const t=clock;clock=Math.min(reel.duration,t+clamp((ms-(prev??ms))/1000,0,.1));
    if(!muted&&(!changing||clock>=reel.clash))playCues(reel,t,clock);
    paint(clock);
    if(clock>=reel.duration){playing=false;controls()}
  }
  prev=ms;requestAnimationFrame(tick);
}
function toggle(){set(reel.far,clock>=reel.duration?0:clock,!playing,changing&&clock<reel.clash)}
function changeLane(far){
  const move=far!==reel.far;
  set(far,reel.clash-(move?changeLength:0),true,move);
}
function bindControls(){
  $('play').onclick=toggle;
  $('fx').onclick=toggle;
  $('near').onclick=()=>changeLane(false);
  $('far').onclick=()=>changeLane(true);
  $('restart').onclick=()=>set(reel.far);
  $('duel').onclick=()=>set(reel.far,reel.clash);
  $('hide').onclick=()=>{noHud=!noHud;paint(clock);controls()};
  $('audio').onclick=()=>{muted=!muted;if(!muted)enableSound();else if(ctx)ctx.suspend();controls()};
  $('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
  if(!document.fullscreenEnabled)$('full').remove();
  window.addEventListener('resize',()=>{resolution();paint(clock)});
  document.querySelector('nav').addEventListener('click',e=>{if(e.detail>0)e.target.closest('button')?.blur();show()});
  window.addEventListener('pointermove',show);
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
    if(e.code==='Space'&&document.activeElement.tagName==='BUTTON')return;
    if(['ArrowLeft','ArrowRight'].includes(e.code)){
      const i=clamp(shot.i+(e.code==='ArrowRight'?1:-1),0,reel.steps.length-1);
      set(reel.far,reel.steps[i].start,false);e.preventDefault();return;
    }
    const name={Digit2:'near',Digit4:'far',KeyD:'duel',KeyR:'restart',Space:'play',KeyH:'hide',KeyM:'audio',KeyF:'full'}[e.code];
    if(name){e.preventDefault();$(name)?.click()}
  });
}
setup().then(()=>{
  $('message').hidden=true;
  set(false,0,!capture);window.ready=true;
  if(!capture){bindControls();requestAnimationFrame(tick)}
}).catch(e=>{$('message').hidden=false;$('message').textContent=e.message;console.error(e)});

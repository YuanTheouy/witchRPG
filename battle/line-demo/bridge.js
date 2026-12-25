// A single logical lane. Depth is used for drawing lunges and evasions only.
let shot,people;
const posX=u=>(u.friend?[-.08,-1.16,-2.16,-3.12]:[1.17,2.24,3.27])[u.pos];
const foot=(x,z)=>Math.abs(x)<=4.51?deck(x)+.025:.02;
function project(x,y,z){
  const Y=y-.28,Z=z-lookZ,m=720*36/lens/(36-.46175*Y-.88701*Z);
  return {x:640+(x-lookX)*m,y:360-(.88701*Y-.46175*Z)*m,m};
}
function camera(s){
  const {t,f,dt,impact:h}=s;
  const intro=ease(t,.38,3.17),out=f.key==='胜利'?ease(dt,.7,3.45):0;
  const swell=arc(dt,0,f.hit-.03,f.hit+.13,f.len);
  const duel=f.key==='突袭',strike=f.key==='贯阵突刺';
  const shake=f.blows.length&&h>=0?Math.exp(-h*13)*(duel||strike||f.key==='雷枪'?.074:.039):0;
  lens=mix(14.38,6.08,intro)+out*3.85+Math.sin(t*.58)*.042;
  lookX=.045*Math.sin(t*.76);lookZ=mix(-3.26,-1.10,intro)-out;
  if(duel||strike){
    const v=duel?posX(f.before.witch):-.32;
    lookX+=(duel?v*.69:v)*swell;
    lens-=swell*(duel?1.96:.77);
  }else if(f.key==='雷枪'||f.key==='连锁闪电'){
    const cast=arc(dt,0,f.hit*.56,f.hit*.7,f.hit+.21);
    lookX+=posX(f.before.witch)*cast*.32;lens-=cast*.88;
    if(f.key==='雷枪'){lookX+=swell*ease(dt,.68,1.12)*1.48;lens-=swell*ease(dt,.68,1.12)*1.14}
  }else if(f.key==='碎甲斩'){
    lookX+=swell*posX(f.before[f.blows[0].id])*.5;lens-=swell*.91;
  }else if(['吟唱','破咏箭'].includes(f.key)){
    const z=f.key==='吟唱'?ease(dt,.05,.86):1-ease(dt,.62,1.2);
    lookX+=z*1.67;lens-=z*1.37;
  }
  lookX+=shake*Math.cos(h*126);lookZ+=shake*Math.sin(h*117);
  time=t+3.4+(s.phaseOffset||0);
}
function choreograph(s,id){
  const {f,dt:d,impact:h,t}=s,key=f.key,u=f.before[id],b=f.blows.find(b=>b.id===id),dir=u.friend?1:-1;
  let x=posX(u),z=roster.indexOf(id)*.004,lift=0,frame=0,gain=[.977,.958,.959],move=0,fire=0;
  const orig=x,act=f.id===id,dead=!u.hp,age=b?d-b.at:-5;
  let visible=!dead;
  if(key==='入场'){
    const wait=.12+u.pos*.12;
    x-=dir*(1-ease(d,wait,2.45+wait))*(u.friend?5.57:4.85);
    if(Math.abs(x-orig)>.02)move=x;
  }
  if(key==='换位'&&u.friend){
    const old=posX(reels[+(!s.reel.far)].steps[0].before[id]);
    const p=ease(d,.15,1.41);
    x=mix(old,orig,p);z+=(id==='witch'?.63:-.14)*Math.sin(pi*p);
    if(Math.abs(old-orig)>.001&&p>0&&p<1)move=x;
  }
  if(key==='胜利'&&d>.69)frame=10;
  if(!act&&key!=='入场'&&key!=='胜利'){
    if(key==='突袭'&&s.actor==='knight'&&id==='knight'){
      const a=arc(d,.77,1.25,1.84,2.74);
      x=mix(orig,posX(f.before.witch)+.6,a);z=.62*a;
      if(a>.05)frame=6;
    }else if(key==='突袭'&&id==='witch'&&f.cover){
      const a=arc(d,.65,1.23,1.9,2.68);x-=.12*a;z-=.18*a;
    }else if(id==='c'&&key==='破咏箭'&&h<0)frame=8;
  }
  if(act){
    if(key==='突袭'||key==='碎甲斩'){
      const dash=key==='突袭',tx=posX(f.before[f.blows[0].id]);
      const target=dash&&f.cover?posX(f.before.witch)+1.46:tx-.78*dir;
      const phase=arc(h,dash?-1.05:-.41,-.055,.18,dash?1.25:.6);
      const wind=arc(h,dash?-1.4:-.54,dash?-1.1:-.43,dash?-.94:-.4,-.14);
      x=mix(orig,target,phase)-.14*dir*wind;
      z=(dash?(f.cover?.46:.69):.47)*phase;
      lift=(dash?.91:.42)*4*phase*(1-phase)*(h>0?.32:1);
      if(h<-.09)frame=4;else if(h<.25)frame=5;else if(phase>.04)move=x;
    }else if(key==='贯阵突刺'){
      const a=arc(h,-.4,.01,.235,.96);
      x-=a*.831-.225*arc(h,-.92,-.5,-.38,-.12);
      z+=.36*a;
      frame=h<-.26?4:h<.51?5:0;
    }else if(key==='连锁闪电'||key==='雷枪'||key==='吟唱'||key==='治疗术'){
      const a=key==='吟唱'?ease(d,.1,.5):arc(h,-.91,-.26,.31,.88);
      fire=a;lift=a*(id==='witch'?.23:.056);
      frame=a<.08?0:h<-.5?4:8;
    }else if(['追射','贯穿箭','破咏箭'].includes(key)){
      x+=.13*arc(h,-.56,-.32,-.24,.36);
      frame=h<-.265?4:h<.21?5:0;
    }
  }
  if(move!==0)frame=Math.floor(Math.abs(move)*4.17)%4;
  if(b&&age>=0){
    const recoil=arc(age,-.035,.075,.094,.39);
    if(b.amount<0){
      x-=dir*recoil*(f.cover?.065:.155);
      if(!f.cover&&age<.17)frame=7;
      if(!f.after[id].hp){x-=dir*.17*ease(age,0,.35);visible=age<.267}
      const flash=(f.after[id].hp?.86:1.6)*(1-ease(age,.015,.23));
      gain=[1+flash,1+flash*.72,1+flash*.57];
    }else gain=[1,1.48,.99];
  }
  const y=foot(x,z),height=.813*pxSize[id]*(1+Math.sin(t*3+orig*2)*.007);
  return {id,x,z,y,orig,lift,height,frame,dir:key==='换位'&&id==='witch'&&s.reel.far&&d>.15&&d<1.41?-1:dir,visible,fire,gain,age,base:project(x,y,z),mid:project(x,y+lift+.53,z),tip:project(x+dir*.4,y+lift+1.12,z)};
}
function animate(){
  for(const [i,id] of roster.entries()){
    const v=people[id];
    if(!v.visible)continue;
    const {x,y,z,height:r,dir,frame:k,lift}=v;
    const U=k/frames,V=i/roster.length;
    card(x+dir*(CW/2-AX)*r,y+lift-(CH-AY)*r,z,CW*r,CH*r,7,v.gain,
        [U+(dir===1?0:1/frames),V,U+(dir===1?1/frames:0),V+1/roster.length]);
  }
  actors=mesh(actors);
  for(const a of Object.values(people)){
    if(a.visible)shadow(a.x,a.y+.014,a.z,.37+a.lift*.18,.201,.72-a.lift*.26);
  }
  shadows=mesh(shadows);
  for(let [x,y,z] of lanterns){
    const d=1.12+.07*Math.sin(7*time+x);
    card(x,y-d/2,z+.04,d,d,10,[1.08,.55,.12],[-1,-1,1,1]);
  }
  for(let a of Object.values(people)){
    if(!a.visible||!a.fire)continue;
    const d=a.fire*1.97;
    card(a.x+a.dir*.4,a.y+1.12+a.lift-d*.5,a.z+.045,d,d,10,a.id==='c'?[1.26,.26,.04]:[.28,.57,1.05],[-1,-1,1,1]);
  }
  for(let i=0;i<300;i++){
    const x=13*Math.sin(i*55.73)+Math.sin(time*.32+i)*.55,z=-3+10*Math.sin(31.45*i),y=1.21+1.63*Math.cos(time*.34+i*152.4);
    const k=Math.max(0,Math.sin(time*1.7+223*i));
    if(k>.13)card(x,y,z,.043+.035*k,.045+.039*k,13,mul([1.9,1.46,.77],k),[-1,-1,1,1]);
  }
  sparks=mesh(sparks);
}
function resolution(){
  const w=capture?1280:Math.round(clamp(can.clientWidth*devicePixelRatio,800,1792)/16)*16;
  can.width=w;can.height=w*9/16;
  targets=fb(w,can.height,false,targets);reflection=fb(Math.floor(w*.62),Math.floor(can.height*.62),false,reflection);
}
async function setup(){
  await Promise.all([tree.decode(),bld.decode()]);
  scene=program(V,F);post=program(postV,postF);texPlants=tex(tree);texHouses=tex(bld);
  texMat=tex(makeMaterial());texSprites=tex(atlas());
  dummyDepth=tex(null,1,1,true,true);G.texParameteri(G.TEXTURE_2D,G.TEXTURE_COMPARE_MODE,G.COMPARE_REF_TO_TEXTURE);
  depth=fb(2048,2048,true);world=makeMap();resolution();
}

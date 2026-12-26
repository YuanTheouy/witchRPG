// Only light trails, numbers and bars live in the overlay. Project each
// endpoint again after camera motion. Keep CSS pixels for touch targets.
// Photograph the actual team once, including any atelier costumes. Render the
// whole strip in one framebuffer so the CPU only has to read back once.
window.addEventListener('scene-ready',()=>{
 if(!realm||editing)return;
 const size=96,wide=size*portraits.length,plate=document.createElement('canvas');
 plate.width=wide;plate.height=size;
 const ctx=plate.getContext('2d'),image=ctx.createImageData(wide,size);
 const pixels=new Uint8Array(wide*size*4),target=fb(wide,size),prog=figureProgram;
 G.enable(G.DEPTH_TEST);G.depthMask(true);G.disable(G.BLEND);G.clearColor(0,0,0,0);
 params(prog,target,0);bind(prog,'shadeMap',3,dummyDepth);
 G.clear(G.COLOR_BUFFER_BIT|G.DEPTH_BUFFER_BIT);
 G.uniform2f(loc(prog,'res'),size,size);
 G.uniform3f(loc(prog,'cam'),0,1.262,0);
 G.uniform2f(loc(prog,'angle'),.084,.99646);G.uniform2f(loc(prog,'right'),1,0);
 G.uniform1f(loc(prog,'lens'),1.409);G.uniform1f(loc(prog,'reach'),17);
 G.uniform1f(loc(prog,'member'),1);
 for(const [i,id] of portraits.entries()){
  const actor=team[id],mesh=figures[actor.style],pose=figurePose(actor);
  pose.anchor=[0,0,0,1];pose.turn=[i<4?.28:-.32,0,-.037,[0,-.034,.067,-.04][i]||0];
  pose.mood=[0,0,0,0];
  for(const k of ['anchor','turn','motion','mood','gait','hands'])G.uniform4fv(loc(prog,k),pose[k]);
  G.viewport(i*size,0,size,size);
  G.bindVertexArray(mesh.vao);G.drawElements(G.TRIANGLES,mesh.count,G.UNSIGNED_SHORT,0)
 }
 G.readPixels(0,0,wide,size,G.RGBA,G.UNSIGNED_BYTE,pixels);
 G.bindFramebuffer(G.FRAMEBUFFER,null);
 G.deleteTexture(target.color);G.deleteTexture(target.d);G.deleteFramebuffer(target.buf);
 G.viewport(0,0,can.width,can.height);
 const stride=wide*4;
 for(let j=0;j<size;j++)image.data.set(pixels.subarray(stride*j,stride*(j+1)),(size-1-j)*stride);
 ctx.putImageData(image,0,0);
 document.documentElement.style.setProperty('--faces','url('+plate.toDataURL()+')')
},{once:true});

const spell=$('spell'),ink=spell.getContext('2d');
if(enabledDuel())$('info').textContent='点击地面行走　·　点击守卫对练　·　轻揉头顶互动';
function anchorAt(p,h,r){
 const q=headScreen(p,r),unit=q.radius/.304;
 return {x:q.x,y:q.y+unit*(.708-h-(p.jump||0)/heights[p.style])*rise,unit}
}
function drawDuel(){
 if(!enabledDuel()){$('challenge').hidden=true;return}
 const r={left:0,top:0,width:can.clientWidth,height:can.clientHeight};
 if(!fight){
  if(spell.style.display==='block')spell.style.display='none';
  const {x,y}=anchorAt(guards.a,1.14,r);
  const mark=$('challenge');
  mark.hidden=x<0||x>r.width||y<0||y>r.height;
  if(!mark.hidden){
   mark.style.left=x+'px';mark.style.top=(y-21)+'px'
  }
  return
 }
 const d=fight;
 if(!['ready','play'].includes(d.phase)&&!finished()){spell.style.display='none';return}
 if(spell.width!==can.width||spell.height!==can.height){spell.width=can.width;spell.height=can.height}
 spell.style.display='block';
 ink.setTransform(spell.width/r.width,0,0,spell.height/r.height,0,0);ink.clearRect(0,0,r.width,r.height);
 const {f,dt:t,actor}=d.frame,prep=d.phase==='ready';
 const size=clamp(r.height/790,.55,1.5);
 if(d.phase==='play')paintSkill(d.frame,r,size);
 for(const [id,p] of Object.entries(team)){
  const before=f.before[id];
  if(p.gone||p.fade>0||before.hp===0)continue;
  const {x,y,unit}=anchorAt(p,1.23,r);
  const w=Math.min(unit*.72,76*size),h=Math.max(3,4*size),friend=before.friend;
  const hp=prep||p.hp==null?before.hp:p.hp;
  ink.save();ink.translate(Math.round(x),Math.round(y));
  ink.shadowColor='#09101d';ink.shadowBlur=4;ink.shadowOffsetY=1;
  const seat=d.roster.formation.indexOf(id);
  const active=prep?seat>=0&&d.selected===seat:actor===id&&d.phase==='play';
  ink.fillStyle=active?'#ffdf97':'#19121f';ink.fillRect(-w/2-2,-2,w+4,h+4);
  ink.shadowBlur=0;ink.shadowOffsetY=0;
  ink.fillStyle='#372b3c';ink.fillRect(-w/2-1,-1,w+2,h+2);
  ink.fillStyle=friend?'#80e3be':'#ff8474';ink.fillRect(-w/2,0,w*hp/before.max,h);
  ink.fillStyle='#fff8d95c';ink.fillRect(-w/2,0,w*hp/before.max,1);
  const state=t>=f.hit?f.after[id]:before;
  if(r.width>570||!prep){
   ink.textAlign='center';ink.fillStyle=active?'#ffe29c':'#fff6df';ink.shadowBlur=3;ink.shadowOffsetY=1;
   ink.font='600 '+clamp(size*14,10,21)+'px system-ui,sans-serif';
   ink.lineWidth=2.5;ink.strokeStyle='#131121d0';ink.lineJoin='round';
   const label=(text,dy)=>{ink.strokeText(text,0,dy);ink.fillText(text,0,dy)};
   if(prep)label((friend?(seat+1)+' · ':'')+names[id],-8);
   else if(hp>0){
    const status=[state.broken?'破甲':'',state.wet?'潮湿':''].filter(Boolean).join(' ');
    label(String(hp),-6);
    if(status&&!finished()){
     ink.fillStyle='#ffd48a';
     label(status,-9-clamp(size*14,10,21))
    }
   }
  }
  if(!finished()&&hp>0){
   const n=state.maxAP+state.maxPP,step=Math.min(w/(n+.3),10*size);
   ink.shadowBlur=0;ink.shadowOffsetY=0;
   for(let i=0;i<n;i++){
    const ap=i<state.maxAP,filled=ap?i<state.ap:i-state.maxAP<state.pp;
    ink.save();ink.translate((i-(n-1)/2+(ap?-.15:.15))*step,h+step*.68+1);
    ink.rotate(pi/4);ink.fillStyle='#10131f';ink.fillRect(-step*.38,-step*.38,.76*step,.76*step);
    ink.fillStyle=filled?(ap?'#ff8e78':'#66ccff'):'#484655';
    ink.fillRect(-step*.265,-step*.265,.53*step,.53*step);ink.restore()
   }
  }
  ink.restore()
 }
 for(const e of f.blows){
  const a=t-e.at;if(a<0||a>.72)continue;
  const {x,y,unit}=anchorAt(team[e.id],1.41,r);
  ink.save();ink.globalAlpha=1-curve(a,.4,.72);
  ink.translate(x,y-unit*.29*curve(a,0,.63));
  ink.fillStyle=e.amount>0?'#adffd9':f.before[e.id].friend?'#ffb18b':'#fff4ca';
  ink.strokeStyle='#311928';ink.lineWidth=4*size;ink.lineJoin='round';ink.textAlign='center';
  ink.font='bold '+(size*(29+13*Math.sin(pi*clamp(a/.24,0,1))))+'px Georgia,serif';
  const n=e.amount?(e.amount>0?'+':'')+e.amount:'抵挡';ink.strokeText(n,0,0);ink.fillText(n,0,0);ink.restore()
 }
}
function paintSkill({f,dt:t,impact},r,s){
 const at=(id,y=.58)=>anchorAt(team[id],y,r);
 const src=at(f.id),key=f.key;
 const sdef=B.skills[f.skill];
 const heal=!!sdef?.heal,arrow=['贯穿箭','破咏箭','追射','炎矢','烈焰风暴','魔力弹'].includes(key);
 const magic=!!sdef?.thunder,water=key==='唤雨',guard=sdef?.phase==='guard';
 const hue=magic||key==='魔力弹'?'#a497ff':heal?'#83fac2':water||guard||['贯穿箭','追射','破咏箭'].includes(key)?'#6fceff':arrow||sdef?.cast?'#ff6842':'#ffae66';
 ink.save();ink.globalCompositeOperation='lighter';ink.lineCap='round';
 function stroke(points,w,color){
  ink.beginPath();for(const [x,y] of points)ink.lineTo(x,y);
  ink.strokeStyle=color;ink.lineWidth=w;ink.stroke()
 }
 function glow(x,y,r,c){
  const grad=ink.createRadialGradient(x,y,0,x,y,r);
  grad.addColorStop(0,c);grad.addColorStop(1,c+'00');ink.fillStyle=grad;ink.fillRect(x-r,y-r,2*r,2*r)
 }
 function sigil(origin,rad,alpha){
  ink.save();ink.globalAlpha=alpha;ink.translate(origin.x,origin.y);ink.scale(1,.32);
  ink.rotate(t*1.8);
  for(const k of [1,.88]){
   ink.strokeStyle=hue;ink.lineWidth=2*s;ink.beginPath();ink.arc(0,0,rad*k,0,2*pi);ink.stroke()
  }
  const star=Array.from({length:9},(_,i)=>[Math.cos(.75*pi*i)*rad,Math.sin(.75*pi*i)*rad]);
  stroke(star,1.3*s,'#ffe6b5');ink.restore()
 }
 if(guard){
  const g=at(f.id,.46),q=Math.sin(pi*t/f.len)**.5;
  ink.save();ink.globalAlpha=q;ink.translate(g.x,g.y);ink.scale(.65,1);
  ink.beginPath();ink.arc(0,0,g.unit*.5,0,2*pi);ink.strokeStyle=hue;ink.lineWidth=3*s;ink.stroke();
  glow(0,0,g.unit*.53,hue);ink.restore()
 }
 const charge=curve(t,0,.35)*(1-curve(impact,-.05,.27));
 if((magic||heal||arrow||water||sdef?.cast)&&charge){
  sigil(at(f.id,.05),src.unit*(.36+.24*charge),charge*.87);
  ink.globalAlpha=charge*.76;glow(src.x+src.unit*(f.before[f.id].friend?.3:-.3),src.y,src.unit*.34,hue)
 }
 for(const [i,e] of f.blows.entries()){
  const a=t-e.at,b=at(e.id);
  const start=magic&&i?at(f.blows[i-1].id):src;
  const dx=b.x-start.x,dy=b.y-start.y;
  if(magic&&a>=-.17&&a<.34){
   const pts=[],n=i?10:32;
   for(let j=0;j<=n;j++){
    const u=j/n,zig=Math.sin(j*24.37+Math.floor(t*24)*5.67)*Math.sin(pi*u);
    pts.push([start.x+dx*u,start.y+dy*u+src.unit*(zig*.092-Math.sin(pi*u)*(i?.23:.51))])
   }
   ink.globalAlpha=(1-curve(a,.035,.34))*curve(a,-.17,-.02);
   ink.shadowColor=hue;ink.shadowBlur=13*s;
   stroke(pts,8*s,'#865af3');stroke(pts,2.7*s,'#edfaff');ink.shadowBlur=0
  }
  if(arrow&&a>=-.35&&a<.07){
   const u=clamp((a+.35)/.35,0,1),tail=clamp(u-.32,0,1);
   const x=start.x+dx*u,y=start.y+dy*u;
   ink.globalAlpha=1-curve(a,0,.07);
   stroke([[start.x+dx*tail,start.y+dy*tail],[x,y]],3*s,hue);
   glow(x,y,20*s,hue)
  }
  if((water||heal)&&a>-.38&&a<.76)sigil(at(e.id,.05),b.unit*.49,curve(a,-.38,0)*(1-curve(a,.14,.76)));
  if(a<-.16||a>.58)continue;
  if(!magic&&!arrow&&!heal&&!water){
   const u=curve(a,-.16,.17),dir=key==='贯阵突刺'?.1:.92;
   ink.globalAlpha=Math.sin(pi*u);
   const ray=offset=>[b.x+offset*b.unit,b.y-offset*dir*b.unit];
   stroke([ray(-.45),ray(.45)],s*7,hue);stroke([ray(-.44),ray(.48)],s*2,'#ffffec')
  }
  if(a<0)continue;
  ink.globalAlpha=.77*(1-curve(a,0,.34));glow(b.x,b.y,b.unit*.7,hue);
  ink.globalAlpha=1-curve(a,.11,.56);
  for(let j=0;j<17;j++){
   const angle=j*2.4,dist=(.16+.59*(1-Math.exp(-6*a)))*(.85+Math.cos(j*5)*.29);
   const x=b.x+b.unit*dist*Math.cos(angle),y=b.y+b.unit*(dist*Math.sin(angle)+(heal?-a:a*a));
   const z=(j%3+2)*s;
   ink.fillStyle=j%2?'#fff5bb':hue;ink.fillRect(x,y,z,z);
   if(j%4===0)ink.fillRect(x-z,y+z*.32,z*3,z*.36)
  }
 }
 ink.restore()
}

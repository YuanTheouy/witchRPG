// Project events into the current camera. All particles use the battle clock so a
// paused or replayed strike has the same shield flash, numbers and lightning.
const pen=fx.getContext('2d');
const cream='#fff1c9',golden='#f4cd82',mint='#92ecd4',ice='#91e6ff',orange='#ff9956';
function layer2(opacity,fn,mode='source-over'){
  if(opacity<=0)return;
  pen.save();pen.globalAlpha*=sat(opacity);pen.globalCompositeOperation=mode;fn();pen.restore();
}
function path2(points,col,width,fill=false){
  pen.beginPath();
  for(const [i,[x,y]] of points.entries())i?pen.lineTo(x,y):pen.moveTo(x,y);
  if(fill){pen.fillStyle=col;pen.fill()}
  else{pen.strokeStyle=col;pen.lineWidth=width;pen.stroke()}
}
function glow(x,y,r,color,power=1){
  if(r<=0||power<=0)return;
  layer2(power,()=>{
    const grad=pen.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,color);grad.addColorStop(.31,color+'69');grad.addColorStop(1,color+'00');
    pen.fillStyle=grad;pen.fillRect(x-r,y-r,2*r,2*r)
  },'lighter')
}
function star(x,y,r,col,skew=1){
  let q=r*.17;
  path2([[x-r*skew,y],[x-q,y-q],[x,y-r],[x+q,y-q],[x+r*skew,y],[x+q,y+q],[x,y+r],[x-q,y+q]],col,0,true)
}
function ring(x,y,a,b,col,width=1,rotation=0){
  pen.beginPath();pen.ellipse(x,y,a,b,rotation,0,pi*2);pen.lineWidth=width;pen.strokeStyle=col;pen.stroke();
}
function sparksAt(x,y,t,col,n=25,r=122){
  if(t<0||t>.79)return;
  layer2(1-ease(t,.11,.75),()=>{
    for(let i=0;i<n;i++){
      const angle=rand(i+65)*pi*2,v=r*(.25+rand(i*32)*1.07),p=1-Math.exp(-6*t);
      const dx=v*Math.cos(angle),dy=v*Math.sin(angle),X=x+dx*p,Y=y+dy*p+123*t*t;
      const w=rand(i*4+1)*2+1;
      path2([[X-dx*.16*(1-p),Y-dy*.16*(1-p)],[X,Y]],i%2?col:cream,w);
      if(i%5===0)star(X,Y,w*3,col);
    }
  },'lighter');
}
function lightning(a,b,age,scale=1){
  if(age<-.067||age>.37)return;
  const amp=arc(age,-.067,-.01,.062,.37),k=Math.floor(age*23);
  const seg=[[a.x,a.y]],dist=Math.hypot(a.x-b.x,a.y-b.y),count=Math.ceil(dist/17);
  for(let i=1;i<count;i++){
    const p=i/count;
    seg.push([mix(a.x,b.x,p)+(rand(k*6+i*3)-.5)*34*scale,mix(a.y,b.y,p)+(rand(k*7+i)-.5)*38*scale]);
  }
  seg.push([b.x,b.y]);
  layer2(amp,()=>{
    for(const [size,col] of [[30,'#335df139'],[15,'#428bfe80'],[7,'#75beff'],[3,'#ffffff']])path2(seg,col,size*scale);
    for(let j=3;j<seg.length-1;j+=4){
      const [X,Y]=seg[j],dx=(rand(j*k+5)-.5)*122;
      path2([[X,Y],[X+dx*.5,Y-19],[X+dx*.41,Y-22],[X+dx,Y-46]],ice,1.9);
    }
    glow(b.x,b.y,95*scale,'#486dff',.85);
    star(b.x,b.y,69*scale,cream,1.32);
  },'lighter')
}
function spell(a,t,col,amp){
  const {x,y}=a.tip;
  layer2(amp,()=>{
    glow(x,y,73,col,.42);
    star(x,y,17+5*Math.sin(t*12),'#fffdea',1.6);
    for(let i=0;i<19;i++){
      let p=frac(t*1.4+rand(i)),r=(1-p)*83;
      star(x+Math.cos(t*3+i*7)*r,y+Math.sin(t*3+i*7)*r,3*p+1,col);
    }
    ring(a.base.x,a.base.y,56,18,col,1.4);
    for(let i=0;i<12;i++)star(a.base.x+56*Math.cos(t*4+i*pi/6),a.base.y+18*Math.sin(t*4+i*pi/6),i%3?2:5,col);
  },'lighter')
}
function arrow(a,b,t,col){
  if(t<-.29||t>.05)return;
  const p=sat(1+t/.274),from={x:a.mid.x+45,y:a.mid.y-10};
  const X=mix(from.x,b.x,p),Y=mix(from.y,b.y,p)-50*p*(1-p);
  layer2(1-ease(t,-.008,.05),()=>{
    const line=[];
    for(let i=0;i<20;i++){
      const f=sat(p-(20-i)*.011);line.push([mix(from.x,b.x,f),mix(from.y,b.y,f)-50*f*(1-f)]);
    }
    line.push([X,Y]);path2(line,col+'4d',10);path2(line,cream,2.5);
    pen.translate(X,Y);pen.rotate(Math.atan2(b.y-from.y-50+100*p,b.x-from.x));
    path2([[-57,0],[0,0]],'#542d1a',5);path2([[-57,0],[0,0]],golden,2);
    path2([[7,0],[-9,-6],[-6,0],[-9,6]],cream,0,true);
    glow(0,0,30,col,.8);
  })
}
function slash(x,y,t,col,dir){
  const p=sat((t+.13)/.38);
  if(p<=0||p>=1)return;
  const pts=[];
  for(let j=0;j<=24;j++){
    const k=j/24,r=150+k*8;
    const u=1.88*(k-.52)+(p-.5)*1.2;
    pts.push([x+dir*(Math.cos(u-.43)*r-118),y+Math.sin(u-.43)*r]);
  }
  layer2(Math.sin(pi*p),()=>{
    path2(pts,col+'52',24);path2(pts,col,8);path2(pts,'#fff7da',3);
  },'lighter')
}
function shield(a,h){
  const p=arc(h,-.505,-.135,.13,.58);
  if(!p)return;
  const {x,y}=project(a.x+.51,a.y+.6,a.z);
  layer2(p,()=>{
    glow(x,y,138,'#faba4a',.24);
    ring(x,y,17*p,85*p,'#f9ba5d',4,-.13);
    ring(x,y,23*p,96*p,'#fff8c7',1.6,-.13);
    for(let i=-2;i<=2;i++){
      const dy=i*32;
      star(x+dy*.133+16*Math.cos(i*.46),y+dy,(i===0?13:6)*p,cream);
    }
  },'lighter');
  if(h>=0){sparksAt(x,y,h,golden,46,159);glow(x,y,130,orange,1-ease(h,.024,.22))}
}
function actions(s){
  const {f,dt,impact:h}=s,who=people[f.id],key=f.key;
  const thunder=key==='连锁闪电'||key==='雷枪',target=people[f.blows[0]?.id];
  if(thunder){
    layer2(.28*arc(h,-.95,-.25,0,.62),()=>{pen.fillStyle='#071546';pen.fillRect(0,0,1280,720)});
    spell(who,dt,ice,arc(h,-.93,-.35,-.04,.45));
    if(key==='连锁闪电'){
      let prev=who.tip;
      for(const e of f.blows){
        const v=people[e.id].mid;
        lightning(prev,v,dt-e.at,.9);
        lightning({x:v.x+67,y:-15},v,dt-e.at,.77);
        prev=v;
      }
    }else{
      const v=target.mid;lightning({x:v.x-115,y:-16},v,h,1.8);lightning(who.tip,v,h,.75);
      lightning({x:v.x+120,y:-12},v,h-.096,.98);
    }
  }
  if(key==='吟唱'||key==='破咏箭'){
    spell(people.c,dt,orange,key==='吟唱'?ease(dt,.08,.57):1-ease(h,-.04,.22));
    if(key==='破咏箭')sparksAt(people.c.tip.x,people.c.tip.y,h,orange,29,108);
  }
  if(key==='治疗术'){
    spell(who,dt,mint,arc(h,-.6,-.24,.02,.65));
    const {x,y}=target.mid;
    layer2(arc(h,-.48,-.03,.27,.91),()=>{
      glow(x,y,93,'#64efa7',.35);
      for(let i=0;i<16;i++){
        const q=frac(dt*.72+rand(i));
        star(x+58*Math.sin(i*7+dt*2),y+74-q*178,9*Math.sin(pi*q),mint,.66);
      }
    },'lighter')
  }
  if(f.id==='hunter')arrow(who,target.mid,h,key==='破咏箭'?ice:golden);
  if(key==='碎甲斩')slash(target.mid.x,target.mid.y,h,golden,1);
  if(key==='突袭'){
    const w=people.witch;
    if(h<-.3)layer2(arc(h,-1.41,-1.12,-.67,-.3),()=>{
      const {x,y}=w.mid,r=51+Math.sin(h*13)*6;
      ring(x,y,r,r,'#ff7e52',1.5);
      for(const dr of [1,-1]){
        path2([[x+r*dr,y],[x+(r+18)*dr,y]],'#ffdb8b',3);
        path2([[x,y+r*dr],[x,y+(r+18)*dr]],'#ffdb8b',3);
      }
    });
    const tx=f.cover?target.mid.x+77:target.mid.x;
    slash(tx,target.mid.y,h,'#ef5735',-1);
    if(f.cover)shield(people.knight,h);
  }
  if(key==='贯阵突刺'){
    const {x,y}=who.mid;
    layer2(arc(h,-.287,-.04,.087,.37),()=>{
      for(let i=-3;i<=3;i++){
        const Y=y+i*6;
        path2([[x+80,Y],[x-123,Y+i*3],[x-266+Math.abs(i)*31,Y+i*3]],i===0?'#fff0bf':'#ffab6670',i===0?4:1.7);
      }
    },'lighter');
  }
  for(const e of f.blows){
    const b=people[e.id],{x,y}=b.mid,age=dt-e.at;
    const col=e.amount>0?mint:thunder?ice:b.dir>0&&!f.cover?orange:golden;
    if(age>=0&&!f.cover){
      sparksAt(x,y,age,col,thunder?35:19,thunder?112:86);
      glow(x,y,90,col,.86*(1-ease(age,0,.19)));
    }
    if(!f.after[e.id].hp)sparksAt(x,y,age-.22,cream,48,84);
  }
}
function lettering(str,x,y,size,col=cream,font='STZhongsong, STSong, SimSun, serif',align='center',bold='normal'){
  pen.save();pen.textAlign=align;pen.textBaseline='middle';pen.font=bold+' '+size+'px '+font;
  pen.shadowBlur=8;pen.shadowColor='#080d14';pen.shadowOffsetY=2;
  pen.strokeStyle='#100d1666';pen.lineWidth=2.4;pen.strokeText(str,x,y);
  pen.fillStyle=col;pen.fillText(str,x,y);pen.restore();
}
function fadeBand(y1,y2,power){
  const g=pen.createLinearGradient(0,y1,0,y2);
  g.addColorStop(0,'rgba(4,12,16,'+power+')');g.addColorStop(1,'rgba(4,12,16,0)');
  pen.fillStyle=g;pen.fillRect(0,Math.min(y1,y2),1280,Math.abs(y1-y2));
}
function indicators(s){
  const {f,dt}=s;
  for(const [id,a] of Object.entries(people)){
    const u=f.before[id],e=f.blows.find(b=>b.id===id),age=e?dt-e.at:-5;
    if(!u.hp)continue;
    const {x,y}=a.base,w=61,Y=y+14;
    const hp=e&&age>=0?f.after[id].hp:u.hp;
    const ratio=mix(u.hp,hp,ease(age,0,.26))/u.max;
    const a1=1-ease(age,.11,.28);
    let alpha=1;
    if((id===f.id&&['突袭','贯阵突刺','碎甲斩'].includes(f.key)))alpha=1-arc(dt,0,.18,f.len-.15,f.len);
    if(!hp)alpha*=a1;
    if(f.key==='换位'&&u.friend)alpha=1-arc(dt,0,.2,1.3,1.51);
    layer2(alpha,()=>{
      pen.fillStyle='#130f18cd';pen.fillRect(x-w*.5-2,Y-2,w+4,8);
      pen.fillStyle='#fbe8ba';pen.fillRect(x-w*.5,Y,w*ratio,4);
      pen.fillStyle=u.friend?'#7bd8b5':'#ec8b70';pen.fillRect(x-w*.5,Y,w*hp/u.max,4);
    });
    if(e&&age>=0){
      const top=project(a.x,a.y+1.46,a.z),p=ease(age,0,.2);
      layer2(1-ease(age,.44,.86),()=>{
        const val=(e.amount>0?'+':'−')+Math.abs(e.amount);
        lettering(val,clamp(top.x,50,1230),top.y-27*p-13*age,36+7*(1-p),e.amount>0?mint:u.friend&&!f.cover?'#ffbf9d':'#fff4c7','Georgia, serif','center','bold');
      })
    }
  }
}
function hud(s){
  const {f,reel,dt,t}=s;
  const opening=f.key==='入场',end=f.key==='胜利',swing=f.key==='碎甲斩';
  if(!opening&&!end)indicators(s);
  fadeBand(720,495,.84);fadeBand(0,137,.52);
  const show=ease(t,0,.55);
  layer2(show,()=>{
    star(40,38,14,'#ffdf9d');ring(40,38,10,10,cream);
    lettering('北方小城',65,39,20,cream,undefined,'left');
    lettering('西桥',173,39,18,cream,undefined,'left');
    path2([[158,30],[158,47]],'#ffe7a895',1);
    if(!opening){
      const txt=f.key==='换位'?'第 1 轮　·　换位重演':'第 '+f.round+' 轮　·　魔女'+(reel.far?'在队尾':'在第二位');
      lettering(txt,1246,39,18,cream,undefined,'right');
    }
  });
  layer2(opening?arc(dt,.62,1.12,2.66,3.13):end?ease(dt,0,.47):ease(dt,0,.11),()=>{
    const y=opening||end?572:swing?591:570;
    const text=end?'战 斗 胜 利':opening?'西 桥 遭 遇 战':s.label;
    const name=opening||end||f.key==='换位'||f.key==='对照'?'':({a:'枪卫',b:'刺客',c:'咒术师'})[s.actor]||f.before[s.actor].name;
    const title=name?name+' · '+text:text;
    const span=title.length*(end||opening?16:12.5)+19;
    for(const d of [-1,1]){
      const grad=pen.createLinearGradient(640+d*span,0,640+d*(span+76),0);
      grad.addColorStop(0,'#fceabebc');grad.addColorStop(1,'#fceabe00');
      path2([[640+d*span,y],[640+d*(span+76),y]],grad,1);
      star(640+d*span,y,5,golden);
    }
    lettering(title,640,y,end?38:opening?31:28,cream);
    if(!swing&&s.note)lettering(s.note,640,y+40,18,'#fff5dc','"Microsoft YaHei",sans-serif');
  });
}
function overlay(s){
  pen.setTransform(fx.width/1280,0,0,fx.height/720,0,0);
  pen.clearRect(0,0,1280,720);
  actions(s);
  if(!noHud)hud(s);
}

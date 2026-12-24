// Foot positions are shared by movement, lighting, and picking. Interactions
// affect only this run of the game, never the editable map or its undo stack.
let pat=null,nextFriend=1;
const partyStyles=[MOON,SNOW,BLOOM];
const heights=[1.85,1.67,1.47,1.51,1.68,1.61];
function curve(x,a,b){
 const u=clamp((x-a)/(b-a),0,1);
 return u*u*(3-2*u)
}
function endPat(){pat=null;can.style.cursor=''}
function headAt(e){
 if(editing||layer===1)return;
 const r=can.getBoundingClientRect(),[cx,cz]=cameraCenter();
 let best=null,dist=Infinity;
 for(const p of [player,townies[0],townies[1]]){
  const h=heights[p.style],dx=p.x-cx,dz=p.z-cz,dy=foot(p.x,p.z)+h*.63-eye;
  const along=dz*rightX-dx*rightZ,depth=reach-dy*tilt-along*rise;
  const k=r.height*reach/(lens*scale*depth);
  const x=r.left+r.width/2+k*(dx*rightX+dz*rightZ);
  const y=r.top+r.height/2-k*(dy*rise-along*tilt);
  const size=Math.max(e.pointerType==='touch'?15:6,h*k*.32);
  const score=((x-e.clientX)/size)**2+((y-e.clientY)/(size*rise))**2;
  if(score<=1&&depth<dist){best=p;dist=depth}
 }
 return best
}
function startPat(friend){
 if(editing||layer===1||!friend)return;
 if(pat?.friend===friend)return;
 hideHint();aim=null;
 const p=player;
 const side=(friend.x-p.x)*rightX+(friend.z-p.z)*rightZ<0?-1:1;
 const x=p.x+side*.99*rightX-.085*rightZ,z=p.z+side*.99*rightZ+.085*rightX;
 // Only bring a companion alongside on the same connected landing. On
 // stairs or across a gap the clicked witch responds in place instead.
 const close=friend!==p&&Math.hypot(friend.x-p.x,friend.z-p.z)<2.55&&
  Math.abs(foot(x,z)-foot(p.x,p.z))<.095&&Math.abs(foot(friend.x,friend.z)-foot(p.x,p.z))<.16&&
  (sceneData?clearLine(friend.x,friend.z,x,z)&&clearLine(p.x,p.z,x,z):
   valid(x,z)&&Array.from({length:10},(_,i)=>i*.1).every(k=>valid(mix(x,friend.x,k),mix(z,friend.z,k))));
 pat={friend,start:time,side,x,z,fromX:friend.x,fromZ:friend.z,close};
 nextFriend=friend===townies[1]?0:1
}
function updatePat(){
 if(!pat)return;
 const {friend:f,close,fromX,fromZ,x,z,start}=pat;
 const t=time-start;
 if(t>=2.28||layer===1){endPat();return}
 if(close){
  const a=curve(t,.04,.44);
  const px=mix(fromX,x,a),pz=mix(fromZ,z,a);
  const delta=Math.hypot(px-f.x,pz-f.z);
  f.moving=delta>.001;f.step+=delta/.259;f.x=px;f.z=pz;f.turn=null
 }
}
function spriteUV(k,row,flip=false){
 return [(k+Number(flip))/POSES,row/STRIPS,(k+Number(!flip))/POSES,(row+1)/STRIPS]
}
function drawWitch(p){
 const style=p.style,blink=(time+style*1.773)%(3.4+style*.24)<.135;
 let face=p.dir,h=heights[style],y=foot(p.x,p.z),w=h;
 let pose=p.moving?poses.walk+Math.floor(p.step*2)%8:blink?poses.blink:poses.idle;
 if(!p.moving&&!editing)h+=Math.sin(time*2.6+style*4)*.015;
 if(pat){
  const {friend,side,start,close}=pat,t=time-start;
  const press=curve(t,.25,.54)*(1-curve(t,1.75,1.94));
  const bounce=curve(t,1.83,2.00)*(1-curve(t,2.00,2.18));
  const stroke=Math.cos((t-.73)*Math.PI*4.8);
  if(p===friend){
   const towards=side===1?3:1;
   face=close&&t<1.88?towards:0;
   if(t>.30||!close)pose=t<.42?poses.look:t<1.84?(stroke>0?poses.lean:poses.nestle):t<(style===SNOW?1.96:2.13)?poses.joy:poses.smile;
   const depth=close?.203:.068;
   h*=1-press*(depth+.032*stroke);
   w*=1+.042*press;
   y+=bounce*(style===BLOOM?.155:style===SNOW?.068:.093);
  }else if(close&&p===player){
   face=side===1?1:3;
   pose=t>.31&&t<1.79?poses.reach:t>=1.79?poses.smile:poses.idle;
   h-=.04*press
  }else if(close&&t>1.52&&t<2.10&&partyStyles.includes(style)&&!p.moving)pose=poses.smile
 }
 card(p.x,y,p.z,w,h,7,[1.02,.99,.98],spriteUV(pose,style*3+(face===3?1:face),face===3))
}
function affection(){
 if(!pat)return;
 const {friend:f,start,side,close}=pat,t=time-start;
 const tint=[1.05,1,.99],row=STRIPS-1;
 // Extra quads go after all six people. The occlusion pass expects the
 // first 18 vertices to be precisely the three party members, in order.
 function motif(index,x,y,z,size,flip=false){
  card(x,y-size*.5,z,size,size,7,tint,spriteUV(index,row,flip))
 }
 const fy=foot(f.x,f.z),h=heights[f.style];
 const stroke=Math.cos((t-.73)*Math.PI*4.8);
 const a=curve(t,.31,.64)*(1-curve(t,1.51,1.79));
 if(close&&t>.31&&t<1.79){
  const lift=clamp(Math.min((t-.31)/.29,(1.79-t)/.26),0,1);
  const frame=lift<1?6+Math.floor(6*lift):[12,13,14,15][Math.floor((t-.6)*9.6)%4];
  const unit=heights[MOON];
  card(player.x-.166*rightZ,foot(player.x,player.z)+(f.style===SNOW?.035:0),
    player.z+.166*rightX,unit,unit,7,tint,spriteUV(frame,row,side<0))
 }else if(!close&&a>0){
  const x=.14*Math.sin((t-.73)*Math.PI*4.8);
  motif(1,f.x+x*rightX-.09*rightZ,fy+h*(1.14-.195*a-.042*stroke),f.z+x*rightZ+.09*rightX,a*1.3)
 }
 const life=curve(t,.67,.91)*(1-curve(t,1.89,2.23));
 if(!life)return;
 const drift=close?side*.2:0,top=fy+h*(close?.91:1.06)+.51*curve(t,.72,2.22);
 motif(0,f.x+rightX*drift,top,f.z+rightZ*drift,life*(1.11+.082*Math.sin(11*t)));
 for(let i=0;i<4;i++){
  const u=clamp((t-.78-.21*i)/.84,0,1),x=(i%2?1:-1)*(.24+.53*u);
  if(u>0&&u<1)motif(f.style===BLOOM?5:f.style===SNOW?4:3,
    f.x+rightX*x,fy+h*.73+.65*Math.sin(u*2.6),f.z+rightZ*x,(.35+.31*u)*Math.sin(u*Math.PI))
 }
}

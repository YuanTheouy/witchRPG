// Only injected into the portrait editor. Use the real mesh, projection,
// shadow and gesture code. Nothing here runs on the public game page.
portraitStage=true;
let heading=.10,pose='idle',fitZoom=1;
// The cast is confined to the bridge and never enters a duel.
drawDuel=()=>{};
const fittingFrame=ms=>{
 dt=Math.min(.05,(ms-mtime)*.001);mtime=ms;time+=dt;
 player.moving=pose==='walk';
 player.direction=heading;player.dir=heading*2/Math.PI;
 if(player.moving)player.step+=dt*3.8/.265;
 if(pose==='spin'&&time-spinStart>3.4)turnAround();
 if(pose==='pet'&&!pat)startPat(player);
 updatePat();animateFigures();
 eve=mix(eve,+blue,1-Math.exp(-dt*5));
 eye=foot(0,0)+.499;
 lens=Math.max(1,innerHeight/innerWidth*.86)*fitZoom*1.675;
 render();requestAnimationFrame(frame)
};
addEventListener('scene-ready',()=>{
 document.body.classList.add('hide');
 for(const f of cast())if(f!==player)f.gone=true;
 $('challenge').hidden=true;
 // Fill vertical as well as landscape panes. Keep the bridge horizon visible.
 dimensions();
 lead=0;scale=1;tilt=Math.sin(.242);rise=Math.cos(.242);
 can.style.pointerEvents='none';
 frame=fittingFrame;
 window.fitting={
  costume,readCostume,readRoster,roleNames,
  apply(slot,config){
   changeLook(slot,readCostume(config));player.style=slot
  },
  turn(yaw){heading=yaw},
  action(key){
   pose=key;endPat();
   if(key==='spin')turnAround();
   if(key==='pet'){heading=0;startPat(player)}
  },
  light(dusk){blue=dusk},
  zoom(k){fitZoom=k},
  get error(){return G.getError()}
 };
 parent.postMessage('fitting-ready','*')
});
// The studio owns an embedded portrait pane of arbitrary aspect ratio.
const sizeGame=dimensions;
dimensions=()=>{
 const before=editing;
 editing=true;sizeGame();editing=before
};

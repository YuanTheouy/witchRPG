// Pixel art at the map's native resolution. Keep the hats, faces, clothes and gait
// from makeSprite, redrawing hands, weapons and the opposing guard's equipment.
const roster=['hunter','traveler','witch','knight','a','b','c'];
const styleOf={hunter:5,traveler:1,witch:0,knight:4,a:4,b:2,c:3};
const pxSize={hunter:.047,traveler:.047,witch:.0445,knight:.048,a:.049,b:.048,c:.048};
const CW=80,CH=56,AX=30,AY=47,frames=11;
function equipment(sheet,id,frame){
  const mobile=frame<4,aim=frame===4,hit=frame===5,block=frame===6,wound=frame===7,cast=frame===8,up=frame===9;
  const running=mobile?frame:hit?1:aim?3:0;
  const base=makeSprite(styleOf[id],'right',running),dy=running%2;
  const ink='#22192b',wood='#8c4630',ochre='#e39b4e',gold='#ffcf74',lit='#fff5c6',steel='#8d9db5',white='#eef9f6',slate='#4e5877';
  const g=sheet;
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
  const bar=(x,y,a,b,c,t=1)=>{
    const n=Math.max(1,Math.abs(x-a),Math.abs(y-b));
    for(let i=0;i<=n;i++)box(mix(x,a,i/n)-Math.floor(t/2),mix(y,b,i/n)-Math.floor(t/2),t,t,c);
  };
  const rows=(x,y,arr,pal)=>arr.forEach((row,j)=>[...row].forEach((c,i)=>{if(c!=='.')box(x+i,y+j,1,1,pal[c])}));
  const m={k:ink,n:slate,g:steel,w:white,r:'#742537',h:'#c3403a',H:'#ff7451',y:gold,b:wood,o:ochre,v:'#353045',z:lit};
  g.save();
  g.translate(AX-17,AY-35);
  if(wound){g.translate(-2,2)}
  if(id==='a'||id==='b'||id==='c'){
    // Keep the walking silhouettes under the guards' uniform.
    g.drawImage(base,0,18,34,18,0,18,34,18);
  }else g.drawImage(base,0,0);
  g.translate(0,dy);
  if(id==='a'){
    rows(6,3,[
    '....kkkkrkkk........','..kkhHHhhhrhk.......','.khrkkkrrrhhrk......','krk...kkkyykk.......','k....kggwwggnkk.....',
    '....kggwwggnnnnk....','....kgwwggnnnnngk...','...kggggnnggwwggk...','...knnnnnggggggggk..','...kggnkkvvvvvvvk...',
    '...kgnnkkkvvrHzzk...','...knnvgnkvvvvvgk...','....knvgnnggggggk...','....kkvnnggnknkgk...','.....kkvnngnknknk...',
    '......krvvnggngk....','.....krhhrrkvvk.....','....krhhhHhrrrk.....','...krrhhrrrkkk......','...krkkk............'],m);
    rows(2,20,['..kkrrrhhhrkk','kkhhhhhrrrkk','krrhhrrrkk','..krrrrk','...rkk'],m);
  }
  if(id==='b'){
    rows(6,7,['......kkkkkk......','....kkrrrrrrkk....','...krhhhHhhrrrk...','...khhhhhrrrvrk...','..krhhrrrvvvvvvk..','..krrrvvvvvgggggk.',
      '..krvvvnnnksspppk.','..krvvnvvvkpwkwpk.','...kvnnvkkpwwwkwk.','....kvvvkkvvvvvvk.','....kkvvvnnvnnnvk.','.....krvvvnnvnnk..','......khrvvnnvk...','.....khHhhrrrrk...','....krrrhhhrrk....'],{...m,p:'#ffd194',s:'#bf6b4d'});
    bar(12,20,1,17,'#832039',2);bar(11,19,2,17,'#f9604a');
    rows(10,21,['.kvvvnvvnvvk.','knnnvvvvvvvk.','kvvnvvvvvvvk.','kvvvnyyvvvvk.','kvrnvrrvvvnk.','kvnvvnvvvvvk.','knvvknvvvvvk.','kvvknvvnvvvk.','knvkvvvknvvvk','kkk.kkk.kkkkk'],m);
  }
  if(id==='c'){
    rows(7,4,['.......kkk........','......krhrkk......','.....krhHHrrkk....','....krhhhhhrrkk...','...krhhrhhrrrvk...','...krhrrrhrvvrk...','..krhrrrvrrhyyrk..','..krhrrvryyvvvvyk.',
    '.krhrrvryvvvvvvvk.','.krrrvryvvvvvvvrk.','.krrvvykvvzzvvzyk.','.krvvvykvvvvvvvkk.','..kvvvykkvvvvvvk..','...kvvvykkvvvrk...','....kvvvykkvrk....','....krvvvyyoyk....','...krhrrrrryhk....'],{...m,r:'#452540',h:'#82324b',H:'#d26359'});
    bar(11,27,8,32,ink,3);bar(12,26,9,31,'#6e324a',3);bar(10,31,23,31,ochre);
  }
  if(id==='hunter'){
    bar(10,25,6,14,ink,3);bar(10,25,6,14,wood);bar(5,12,7,15,lit);bar(4,13,7,16,ochre);
    rows(8,8,['......kkkkkk....','....kkHHhhhhk...','...khhhhHHhhhk..','..khhhRhhRrrrkk.','..khhRrrrkkk....','..khRrrkk.......','.khRrrk.........','.kRrrk..........','kRrrrk..........','krrrrk..........','krrrk...........','kkkk............'],{k:ink,r:'#143844',R:'#1a715f',h:'#43a883',H:'#a0d18e'});
  }
  const hand=(x,y)=>{
    bar(18,23,x,y,ink,4);bar(18,23,x,y,slate,2);
    box(x-1,y-1,4,4,ink);box(x,y,3,2,id==='a'||id==='knight'?steel:'#e79c60');box(x,y,2,1,lit)
  };
  function sword(x,y,ex,ey){
    const a=x+ex,b=y+ey;
    bar(x,y,a,b,ink,4);bar(x,y,a,b,steel,2);bar(x-1,y-1,a,b,white);
    box(a,b,1,1,white);
    const d=Math.max(Math.hypot(ex,ey),1),tx=ex/d,ty=ey/d,X=x+tx*3,Y=y+ty*3;
    bar(X-ty*3,Y+tx*3,X+ty*3,Y-tx*3,ink,3);bar(X-ty*3,Y+tx*3,X+ty*3,Y-tx*3,ochre,2);
    box(X-1,Y-1,2,2,gold);hand(x,y);
  }
  if(id==='witch'||id==='c'){
    const enemy=id==='c';
    const x=cast||up?28:aim?24:26,y=cast?3:up?0:aim?10:enemy?8:10;
    bar(22,33,x,y,ink,3);bar(22,33,x,y,ochre);bar(24,22,x,y,wood);
    rows(x-4,y-4,['...kkk...','..kkykk..','.koyzyok.','koygggyok','kyggwHgyk','koygHgyok','.koygyok.','..kkokk..','...kyk...'],{...m,g:enemy?'#be3a59':'#4294b5',H:enemy?'#ff985e':'#8aeaff'});
    box(x-1,y+5,2,2,gold);hand(cast||up?25:24,cast||up?17:23);
    if(cast||up){bar(15,23,22,19,ink,3);bar(15,23,22,19,steel);box(21,18,3,2,lit)}
  }
  if(id==='hunter'){
    const x=aim||hit?29:25,y=aim||hit?19:22,back=aim?13:hit?28:20;
    for(const [w,c] of [[3,ink],[1,ochre]]){
      for(const s of [-1,1]){
        bar(x-4,y+11*s,x+1,y+6*s,c,w);bar(x+1,y+6*s,x+2,y,c,w);
        bar(x-4,y+11*s,back,y,'#f6dc9d');
      }
    }
    hand(x+1,y);if(!hit){bar(back,y,x+6,y,gold);box(x+6,y,2,1,white);box(x+5,y-1,1,3,white)}
    hand(back,y+1);
  }
  if(id==='a'){
    const horizontal=hit||up;
    const x=horizontal?56:aim?17:29,y=horizontal?21:aim?1:1;
    const h=horizontal?21:33;
    bar(15,h,x,y,ink,3);bar(15,h,x,y,ochre);
    if(horizontal){
      bar(8,h,44,h,wood);bar(44,h-1,57,h-1,ink,3);
      rows(43,h-3,['..kkkkkk.......','kkwwwwwwggkk...','kgggggggwwwwkkk','kggnnnnngggkkk.','..kkkkkkkkk....'],m);
      bar(42,21,35,25,'#922237',2);
      bar(55,20,61,20,ink,2);bar(54,19,60,19,white);bar(54,20,59,20,steel);
    }else{
      box(x-2,y-3,5,8,ink);box(x-1,y-4,3,9,ink);box(x-1,y-2,3,6,steel);box(x,y-3,1,6,white);
      bar(x-1,y+5,x-8,y+7,'#9d2d3b',2);box(x-1,y+4,2,1,gold);
    }
    hand(horizontal?26:aim?16:21,horizontal?21:23);hand(horizontal?17:aim?17:24,horizontal?21:18);
  }
  if(['knight','traveler','b'].includes(id)){
    const ex=aim?-4:hit?16:id==='b'?7:6,ey=aim?-17:hit?1:id==='b'?-7:-13;
    sword(hit?27:aim?22:23,hit?20:aim?16:25,ex,ey);
    if(id==='b')sword(14,24,-7,4);
  }
  if(id==='knight'){
    rows(3,4,['..kHHhkk.....','.kkhhhhhkk...','kkkrrrhhhhk..','....kkrrryyk.','.......kgggk.'],{...m,h:'#629cb7',r:'#3a496b',H:'#d7fff8'});
    const x=block?20:hit?8:12;
    rows(x,block?16:20,['......kkk......','...kkkgygkkk...','.kkggywwwyggkk.','kgyynnyyynnyygk','kynnnnnyngnnnyk','kynvnnnyngnvnyk','kynnnyyyzzynnyk','kynvnnnyngnvnyk','.kynnnnyngnnyk.','.kyvnnnyngnvyK.','..kynnnynngyk..','...kynnnnnyk...','....kygggyk....','.....kyyyk.....','......kkk......'],{...m,n:'#376883',v:'#244061',K:ink});
    if(block)box(22,18,10,1,white);
  }
  g.restore();
}
function atlas(){
  const c=document.createElement('canvas');c.width=CW*frames;c.height=CH*roster.length;
  const g=c.getContext('2d');
  for(const [i,id] of roster.entries())for(let k=0;k<frames;k++){
    g.save();g.translate(k*CW,i*CH);g.beginPath();g.rect(0,0,CW,CH);g.clip();
    equipment(g,id,k);g.restore();
  }
  return c;
}

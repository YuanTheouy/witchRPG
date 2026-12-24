// Each cell is drawn once at load time. The local origin is on the hat's
// centreline, the boot soles sit at y=63. No scene PRNG is consumed here.
const MOON=0, SNOW=1, BLOOM=5, CELL=64, POSES=16, STRIPS=19;
const poses={idle:0,blink:1,walk:2,smile:10,nestle:11,lean:12,joy:13,reach:14,look:15};
function spritePainter(c){
 const ink='#21192f',brown='#5d3446',cream='#fff6db',gold='#ffcb63',peach='#ffdbbf';
 const line=(d,col,w=1.25)=>{c.strokeStyle=col;c.lineWidth=w;c.stroke(new Path2D(d))};
 function fill(path,col,edge=false,w=2.65){
  if(edge){c.lineWidth=w;c.strokeStyle=edge===true?ink:edge;c.stroke(path)}
  c.fillStyle=col;c.fill(path)
 }
 const shape=(d,...a)=>fill(new Path2D(d),...a);
 function oval(x,y,rx,ry,...a){const p=new Path2D();p.ellipse(x,y,rx,ry,0,0,Math.PI*2);fill(p,...a)}
 const dot=(x,y,col,w=1,h=w)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 function place(x,y,a,sx,sy,draw){c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy);draw();c.restore()}
 const pair=draw=>{for(const sign of [-1,1])place(0,0,0,sign,1,()=>draw(sign))};
 function star(x,y,r,col=cream){
  place(x,y,0,r,r,()=>shape('M0 -1L.23 -.24L.88 0L.23 .21L0 1L-.22 .21L-.88 0L-.22 -.25Z',col))
 }
 function daisy(x,y,r){
  place(x,y,.17,r/4,r/4,()=>{
   const d='M-1 -2Q0 -6 2 -3Q5 -4 4 0L2 1Q4 4 1 4L0 3Q-2 5 -3 2L-2 1Q-6 1 -4 -2Z';
   shape(d,'#f39777',brown,2);shape('M-1 -1Q-1 -5 2 -3L1 -1Q4 -4 4 -1L1 0Q4 3 1 3L0 1Q-2 4 -3 2L-1 0Q-6 0 -4 -2Z',cream);
   oval(0,0,1.5,1.6,'#df622b');dot(-1,-1,gold,2,1)
  })
 }
 function crystal(x,y,r){
  place(x,y,0,r/5,r/5,()=>{
   for(let i=0;i<6;i++){c.rotate(Math.PI/3);line('M0 0V-5M-1.5 -4L0 -2.6L1.5 -4',cream,1.3)}
   oval(0,0,1.4,1.5,'#52d4ed')
  })
 }
 function crescent(x,y,r){
  place(x,y,-.35,r/6,r/6,()=>{
   shape('M2 -6C-2 -3 0 3 6 2C4 8 -5 7 -6 1Q-7 -6 2 -6','#dd8539','#5a2b45',2);
   shape('M1 -6Q-4 2 6 2C1 8 -6 4 -5 -2Q-4 -6 1 -6',gold);
   line('M-5 0Q-5 -4 -1 -5',cream,1.6);star(3,-2,2.5)
  })
 }
 function ribbon(x,y,col,hi){
  place(x,y,0,1,1,()=>{
   pair(()=>{
    shape('M1 0L5 8L6 5L9 6L4 0Z',col,brown,1.5);
    shape('M0 -1Q6 -7 7 -4L7 1Q6 4 0 1Z',col,brown,1.9);
    line('M1 0L5 -2',hi)
   });
   oval(0,0,2,2,gold,brown,1.8);dot(-1,-1,cream)
  })
 }
 const palettes=[
  ['#292040','#443167','#654996','#987ec1','#705789','#ab91c1','#e2ceef','#fff3ff','#783762','#f89786'],
  ['#293054','#345496','#549cd1','#9ce9f3','#43598e','#6faadd','#baedff','#f5ffff','#244a80','#56d9ea'],
  ['#532739','#9d3b47','#d96953','#ffa876','#573849','#8c5751','#be8162','#ffbb86','#54302e','#e4843e'],
  ['#312038','#662f52','#a65070','#ee8c82','#362641','#533551','#84445c','#c8706d','#703845','#efa556'],
  ['#182437','#334367','#596a8a','#93a4b3','#4c3343','#95583d','#d79247','#ffcb75','#2d5053','#69bd98'],
  ['#203440','#215945','#509350','#a6cd62','#923d37','#ce6033','#ff9e45','#ffdb74','#285340','#9bc956']
 ];
 function character(style,dir,pose){
  const [deep,cloth,lit,light,root,shade,hair,glow,iris,gleam]=palettes[style];
  const moon=style===MOON,snow=style===SNOW,flower=style===BLOOM;
  const witch=moon||snow||flower,side=dir===1,back=dir===2;
  const walking=pose>=2&&pose<10,phase=(pose-2)*Math.PI/4;
  const stride=walking?Math.sin(phase):0,swing=walking?Math.sin(phase-.8):0;
  const happy=pose>=10&&pose<=13,press=pose===11||pose===12;
  const reach=pose===14,joy=pose===13;
  const bob=walking?1-Math.round(2*Math.abs(stride)):0;
  const tilt=press?(pose===12?.117:.056):joy?-.1:reach?.08:0;
  const f=side?5:0;
  // A different flare for each hem. The lining trails the hips on the turn.
  function coat(){
   const trail=side&&walking?5+2*swing:0;
   place(-trail,0,0,1,1,()=>{
    shape('M-6 40Q-9 49 -15 54Q-13 59 0 59L7 52L6 40Z',deep,true);
    line('M-13 55Q-9 58 -2 57',moon?'#965778':lit)
   });
   const skirt=style===4?'M-8 41L-11 53Q0 56 11 53L8 41Z':'M-7 39C-8 46 -10 48 -13 54Q-8 59 0 59Q9 59 13 54Q8 47 7 39Z';
   shape(skirt,deep,true,3.4);
   shape('M-7 40Q-6 46 -12 54Q-9 57 1 57Q6 57 10 54L6 40Z',cloth);
   if(style!==4){
    shape('M-6 43L-9 54L-6 55L-4 48L-3 55L2 56L1 45Z',lit);
    line('M-12 54Q-1 60 11 54',moon?'#e6a251':snow?'#edfcff':light,1.7);
    if(snow)for(let i=-2;i<=2;i++)oval(i*4.4,56-i*i*.5,3,1.9,i>1?'#9dc4e5':'#eefaff');
    if(!back&&(flower||style===2)){
     shape('M-4 44L-7 54Q1 59 7 54L4 44Z','#df9862',brown,1.4);
     shape('M-3 44L-6 54Q0 57 5 54L3 44Z',cream);
     if(flower){oval(-1,52,2,2,'#f35e4b');dot(-1,49,cloth,2,2)}
    }
   }
   if(back)return;
   const offset=side?3:0;
   place(offset,0,0,side?.76:1,1,()=>{
    if(moon||style===4){
     shape('M-6 41H6L5 50H-5Z',deep);
     line('M-6 48H6','#9a4f43',2);dot(0,47,gold,3,3);dot(1,48,brown)
    }
    shape('M-7 39Q-10 40 -11 46Q-4 49 0 45Q7 49 11 46L6 39Z',cloth,true,1.8);
    line('M-10 45L-6 46L0 44L6 46L10 45',light);
    if(moon)ribbon(1,43,'#b92b49','#ff7654');
    else if(snow){oval(0,43,9,3.6,'#c6d6f5');oval(-2,43,7,2.7,'#f8ffff');oval(0,45,2.3,2.8,'#3fc7e3',deep,2);dot(-1,44,cream)}
    else if(flower)daisy(0,44,3.6);
    else{dot(-7,42,gold,14,2);dot(-1,44,cream,2,2)}
   })
  }
  function arms(){
   for(const s of [-1,1]){
    if(side&&s===1)continue;
    const lifted=happy||pose===15;
    const x=side?(lifted?1:-2)+Math.round(stride*5):s*(lifted?7:10);
    const y=lifted?(snow?47:45):49+(side?0:s*stride*2);
    if(reach)continue;
    oval(x,y-2,3.6,4.5,cloth,true,2.3);
    oval(x-1,y-2,2.7,3.4,lit);
    oval(x+(side?2:0),y+1,2.7,2.8,'#da8874',ink,2.1);
    oval(x+(side?2:0)-.3,y+.4,2.2,2,peach);
    if(!lifted)line('M'+(x-3)+' '+(y-1)+'h6',snow?cream:light,1.6)
   }
  }
  function boots(){
   for(const s of [1,-1]){
    const step=stride*s,dx=side?s*2+step*8:s*5;
    place(dx,side?-Math.max(0,step)*4:(step-Math.abs(step))*1.8,0,side?1:s,1,()=>{
     shape('M-3 52H2L3 59Q6 59 5 62L-3 62Z','#492b3e',ink,2.4);
     dot(-2,55,'#8c4c3c',4,4);dot(0,59,'#ac6041',4,2);dot(1,59,'#f9a95b',2,1)
    })
   }
  }
  function locks(){
   // The braids hang below the brim. Their tips lag the step.
   pair(s=>{
    const dx=side?(s===1?-6:2):0;
    place(13+dx,34,walking?swing*s*.12:0,1,1,()=>{
     if(flower){
      oval(2,3,5,7,root,ink);oval(1,6,6,5,shade,ink,2.2);
      oval(1,2,5,6,hair);oval(3,2,3.8,4.4,shade);
      oval(2,5,3,3,hair);oval(1,6,1.7,2,glow);dot(1,1,glow,3,1)
     }else if(snow){
      for(let i=0;i<3;i++){
       const x=i%2,y=2+i*4;
       oval(x,y,3.7-i*.35,4,shade,ink,2.1);oval(x-.5,y-1,2.6-i*.3,2.8,hair);line('M'+(x-2)+' '+(y-2)+'l3 2',glow)
      }
      shape('M-1 13L-3 18Q3 19 2 13Z',hair,ink,1.7);oval(0,13,3,1.7,'#34589a');dot(-1,12,gold,2)
     }else if(moon){
      shape('M-5 -6L3 -5C5 4 0 10 5 15Q-5 15 -4 5Z',root,ink,2.8);
      shape('M-4 -5L2 -4Q-1 10 3 13Q-4 12 -4 3Z',shade);
      shape('M-4 -7L0 -5Q-3 6 0 10Q-5 8 -4 -7Z',hair);
      line('M-3 1L-3 6',glow,1.3);dot(0,6,gold,2,2)
     }
    })
   })
  }
  function face(){
   oval(f,32,14,11,'#d07c72',ink,2.3);
   oval(f,33,13.5,9.1,'#ffccb4');
   oval(f-.2,34.2,12.5,7.7,'#ffebd1');
   for(const s of [-1,1]){
    const x=(side?8:0)+s*(side?5.7:7),y=35;
    const narrow=side&&s===1;
    place(x,y,0,narrow?.65:1,1,()=>{
     oval(s*1.9,3,3.35,1.65,happy?'#f6817c':'#ffa18b');
     if(happy){dot(s*1.9-2,2,'#ffcad0',1,2);dot(s*1.9+1,2,'#ffcad0',1,2)}
     if(pose===1||happy||reach){
      line(reach||joy||happy&&!press?'M-3 0Q-.4 -4 3 0':'M-3 -1Q0 2 3 -1',brown,2);
      if(joy&&snow)star(-2,-3,2);
      return
     }
     oval(0,-.4,2.7,3.8,'#fffdf9');
     oval(.15,-.7,2.38,3.65,ink);
     oval(.3,.1,1.8,2.6,iris);
     oval(.2,1.6,1.45,1.05,gleam);
     line('M-2.8 -3Q0 -4.6 2.8 -3',ink,1.6);
     dot(-1.5,-3.5,'#fffefa',1.85,2);
     dot(.8,.7,cream);
     dot(s>0?2:-3,-4,brown,1.4,1.5)
    })
   }
   place(side?9:0,38,0,1,1,()=>{
    if(joy||pose===15){oval(0,0,1.8,1.7,'#9b4055');dot(-1,0,'#ff9891',2,1)}
    else if(happy||reach)line('M-2 0Q0 3 2 0','#a94e54',1.35);
    else dot(-1,0,'#aa5960',2,1)
   })
  }
  function head(){
   oval(0,27,17,14.5,root,true,3.5);oval(-1,26,16,14,shade);
   oval(-1.8,24.8,15.2,13,hair);
   if(back){
    shape('M-15 23Q-17 36 -10 41L-10 38Q-6 42 -2 43L-3 40Q3 43 10 39L10 41Q17 35 16 25Z',shade,root,2);
    shape('M-15 24Q-16 31 -12 35L-12 30Q-10 37 -6 38L-7 34Q-5 38 0 39L-1 35Q5 39 9 35Q6 38 4 39Q16 36 15 24Z',hair);
    line('M-12 29Q-7 32 -3 30M0 31Q2 32 7 30',glow,1.8);
    if(witch)ribbon(0,32,moon?'#9d2144':snow?'#445eaa':'#376645',moon?'#fa5948':light);
    return
   }
   face();
   if(side){
    shape('M-14 20Q-22 35 -11 39L-12 36L-6 41L-7 36L-2 39L-1 28Z',shade,root,1.8);
    shape('M-16 23Q-18 33 -12 36L-13 32Q-10 36 -8 36L-8 32L-4 35L-2 23Z',hair)
   }
   place(f-1,0,0,side?.86:1,1,()=>{
    // Long central fringe, two flyaway locks and a broken band of reflected light.
    shape('M-15 22Q-18 32 -12 39Q-10 33 -11 31L-7 29L-7 31Q-3 31 -1 28L-2 33Q4 32 6 27Q8 31 13 31L13 38Q19 32 15 21Q2 9 -15 22Z',root,root,1.1);
    shape('M-15 22Q-17 32 -13 36L-12 29L-8 27L-8 30Q-4 30 0 25L-1 32Q5 30 5 24Q8 30 14 30L14 35Q17 27 14 20Q1 11 -15 22Z',shade);
    shape('M-14 21Q-16 30 -13 32L-12 27L-7 24L-7 28Q-2 28 1 23L0 30Q5 28 5 22Q8 27 15 29L13 19Z',hair);
    line('M-13 26L-11 25M-8 26L-5 25M1 27L3 25M9 25L12 26',glow,1.7);
   });
   if(side){
    oval(-5,34,3.7,4,shade);oval(-6,32,3,5,hair);line('M-8 30L-7 34',glow);
    if(moon)star(-7,35,3,gold);
    if(flower)daisy(-7,33,3.2);
    if(snow)crystal(-7,33,3)
   }
  }
  function moonHat(){
   // Folded night cap, copper piping and an asymmetrical crescent clasp.
   shape('M-18 20Q-13 15 -9 7L-18 11Q-16 6 -7 1L-4 1Q1 1 10 13L18 19Z','#2c2045',true,3.4);
   shape('M-16 17L-8 7L-14 7Q-7 -1 0 4L8 14Z','#574483');
   shape('M-11 6L-5 3L0 4L-4 4Z','#a27db3');
   shape('M-11 13L-6 7L0 6L-3 9L4 12Z','#7662a3');
   shape('M-14 14Q-3 9 13 14L17 20L-17 20Z','#982443',ink,1.6);
   line('M-13 15Q-4 11 10 14','#f15a4e',2.5);line('M-11 13L-5 12',gold);
   shape('M-27 22Q-16 19 -11 17Q5 15 14 17Q21 20 28 19Q26 25 18 26Q3 21 -13 26Q-26 28 -27 22Z','#2e203d',true,3.3);
   shape('M-27 22Q-19 21 -11 17Q6 15 14 17Q22 21 28 19L24 22Q0 18 -19 24Z','#675089');
   line('M-26 23Q-8 17 15 20Q22 22 27 20','#df8840',2.1);
   line('M-24 23L-17 21M-9 20Q-1 18 8 20',gold,1.3);
   const pin=back?17:side?-10:-12;
   crescent(pin,15,6);star(4,10,2.4,gold);star(-5,6,1.5);dot(-1,10,cream);
   line('M-22 24V29',gold);star(-22,30,2.65,gold);dot(-23,29,cream);
   if(!back)ribbon(16,19,'#aa2648','#fb6a58')
  }
  function flowerHat(){
   shape('M-17 20Q-8 10 -4 6Q1 3 5 5Q10 6 12 12L6 10L16 20Z','#8b2944',true,3);
   shape('M-14 19Q-4 1 5 6Q-2 6 4 17Z','#ed5a63');
   shape('M-10 17Q-5 9 -2 8L-5 14Z','#ffad71');
   shape('M-10 13Q-3 9 12 14L16 19L-16 20Z','#30614b',ink,1.7);
   line('M-11 14Q-7 11 4 13','#9fbd4c',2);
   shape('M4 6Q7 0 14 2Q11 7 4 6M4 6Q2 1 -3 2Q-2 6 4 6','#82ae42','#364231',2);
   line('M6 5L11 3','#deed70');
   shape('M-24 24Q-19 16 -12 16Q-2 13 10 16Q20 15 25 22Q22 26 16 25Q12 23 7 23Q1 25 -5 24L-16 26Q-23 27 -24 24Z','#8a2842',true,3);
   for(let i=-2;i<=2;i++)place(i*9,16+Math.abs(i),i*-.1,1,1,()=>{
    shape('M-7 4Q-4 -3 1 0Q6 2 7 6Q3 8 0 6Q-4 9 -7 6Z',i%2?'#d64153':'#ed5961','#99283e',1.5);
    line('M-6 5Q-4 1 -1 1','#ff9874',2);line('M-6 6L-2 7','#ffcb89')
   });
   const pin=side?-10:back?12:-14;
   place(pin,15,0,1,1,()=>{
    shape('M0 0Q-6 -9 -10 -4Q-7 2 0 0M1 2Q5 -6 11 -4Q8 2 1 2','#74a439','#27422a',2);
    daisy(6,0,3.6);daisy(-2,1,5.4);daisy(-7,6,3.3)
   })
  }
  function snowHat(){
   shape('M-16 21Q-8 -1 0 3L14 10L6 10L18 21Z','#3f5c98',true,3);
   shape('M-15 20Q-8 2 0 3L12 9L2 7L8 16Z','#649ce0');
   shape('M-12 15Q-7 4 -1 4L3 6Q-4 5 -5 13Z','#aae8f9');
   shape('M-15 16Q-4 12 13 14L19 19L-17 21Z','#31508e','#292851',1.6);
   line('M-11 15Q2 12 11 15','#91dbf6',1.7);
   star(-5,11,2.7);star(1,8,1.9);
   oval(15,10,4,4,'#8faced',true,2.3);oval(14,9,3.6,3.6,'#fafafa');
   shape('M-24 23Q-16 17 0 17Q16 17 24 23Q23 28 11 25L-9 24Q-20 28 -24 23Z','#344172',true,3.2);
   for(let i=-3;i<4;i++){
    const x=i*6.6,y=19+.44*i*i;
    oval(x,y,4.7,3.7,'#99b9e5');oval(x-.45,y-1,4.1,3.1,i<1?'#fffdf4':'#e7f7ff')
   }
   const pin=side?-10:back?14:-13;
   oval(pin,19,5.9,6.1,'#3679bd','#273665',2.2);crystal(pin,19,5.7);
   line('M-20 25L-20 30','#79d9ff');oval(-20,31,1.6,2.3,'#98eaff',deep,1.5)
  }
  function hat(){
   if(moon)moonHat();
   else if(snow)snowHat();
   else if(flower)flowerHat();
   else if(style===4){
    shape('M-17 27Q-18 12 0 10Q17 12 17 27L0 24Z',cloth,true);
    line('M-15 25Q-13 14 -1 12',light,3);line('M0 11L0 24',lit,3);
    shape('M-19 25Q0 21 19 25V29Q3 25 -19 29Z',lit,true,2);star(f,25,4,gold)
   }else if(style===2){
    oval(-4,18,16,7,cloth,true);
    line('M-18 20Q-12 11 3 13',lit,3);
    for(let i=-3;i<=3;i++)oval(i*5,21+.36*i*i,3.6,2.5,cream,brown,1.2);
    ribbon(-13,21,cloth,light)
   }else{
    oval(-12,16,6,6,hair,ink);daisy(-11,20,5)
   }
  }
  boots();
  const nod=press?3:happy?1:0;
  const lean=side&&walking?2:0;
  place(0,bob,0,1,1,()=>{
   if(witch){
    place(side?-4:0,nod,0,1,1,()=>{
     const trail=-14-(walking&&side?4:0);
     shape('M-15 25Q-15 42 '+trail+' 50Q0 55 14 47L15 28Z',root,true)
    })
   }
   place(0,nod,0,1,1-nod/55,coat);
   if(!happy)arms();
   place(lean+(press&&side?2:0),nod+31,tilt,1,1,()=>{
    c.translate(0,-31);
    if(witch)locks();
    head();
    const tip=press&&side&&!moon;
    place(tip?-9:0,21,tip?-.49:walking?swing*.033:0,1,.88,()=>{c.translate(0,-21);hat()})
   });
   if(happy)arms()
  })
 }
 function effect(index){
  if(index===0){
   shape('M0 38L-7 31C-12 24 -4 21 0 26C5 20 12 25 7 31Z','#c33853','#56203e',2.7);
   shape('M0 35L-7 30C-10 25 -4 22 0 28C5 22 9 25 7 30Z','#fc7083');
   dot(-6,26,'#fff2cf',3,2)
  }
  if(index===1){
   // A little ivory pointer glove only appears when the player is the one
   // doing the petting. Its fingers and cuff face down onto the hat.
   shape('M-6 31Q-5 26 -2 26L6 25L9 31L6 35L1 37Q-2 40 -4 37H-9Q-12 35 -10 33Q-11 30 -6 31Z','#cd98a2',ink,2);
   shape('M-7 31Q-4 26 -1 27L5 26L6 32L2 34Q-2 39 -4 36L-9 36Q-11 34 -9 32Z',cream);
   line('M-9 34H-5M-1 34L-4 36','#c88877');
   shape('M4 26L9 24L12 31L7 34Z','#75498d',ink,2);star(8,29,3,gold)
  }
  if(index>=6){
   // Shoulder, elbow, cuff and palm are keyed on the same grid as the face.
   // The palm lifts before passing the eyebrows on both the way in and out.
   const [x,y]=[[7,47],[11,44],[14,38],[16,32],[20,29],[24,29],[25,31],[24,33],[22,34],[21,31]][index-6];
   const ex=4+(x-4)*.52,ey=45+(y-45)*.22;
   const wx=x-3,wy=y+1;
   const sleeve='M3 44Q'+ex+' '+(ey+3)+' '+wx+' '+wy;
   line(sleeve,ink,10.9);line(sleeve,'#452963',8.3);line(sleeve,'#745299',5.8);
   oval(4,44,4.3,4.8,'#4c3069');oval(3,43,3.6,3.4,'#74519b');
   line('M1 42L4 41','#b886bf',1.5);
   place(wx-1,wy+1,Math.atan2(wy-ey,wx-ex),1,1,()=>{
    shape('M-4 -4L1 -5L2 5L-4 4Z','#ad2b51',ink,1.9);
    dot(-1,-4,gold,2,9);dot(-4,-3,'#ff6753',2,4)
   });
   shape('M'+(x-4)+' '+(y+2)+'q-1 -5 4 -5q4 0 5 3q1 3 -3 3l-4 1Z','#e48775',ink,2.1);
   oval(x,y-.3,4.3,2.55,peach);dot(x-1,y-2,cream,4,1);
   dot(x-2,y+1,'#ffcfaa',3,2)
  }
  if(index===2)star(0,32,5,cream);
  if(index===3){star(0,32,7,gold);star(0,32,4)}
  if(index===4)crystal(0,32,7);
  if(index===5)shape('M0 37Q-9 30 -3 26L0 28L3 26Q8 32 0 37','#ff818d','#9e3955',1.7);
 }
 return {character,effect}
}
function atlas(){
 const b=document.createElement('canvas'),tile=document.createElement('canvas');
 b.width=CELL*POSES;b.height=CELL*STRIPS;
 // Sample pixel centres only. Discard edge coverage so nearest-neighbour
 // lookups in the shadow, reflection and colour passes share one silhouette.
 const n=3,w=n*CELL;
 tile.width=tile.height=w;
 const c=tile.getContext('2d',{willReadFrequently:true}),ctx=b.getContext('2d');
 c.scale(n,n);c.translate(CELL/2,0);c.lineJoin=c.lineCap='round';
 const painter=spritePainter(c),img=ctx.createImageData(CELL,CELL);
 const out=new Uint32Array(img.data.buffer);
 for(let row=0;row<STRIPS;row++){
  const fx=row===STRIPS-1;
  for(let pose=0;pose<POSES;pose++){
   c.clearRect(-32,0,CELL,CELL);
   if(fx)painter.effect(pose);
   else painter.character(Math.floor(row/3),row%3,pose);
   const data=new Uint32Array(c.getImageData(0,0,w,w).data.buffer);
   for(let i=0;i<CELL*CELL;i++){
    const v=data[(Math.floor(i/CELL)*n+1)*w+(i%CELL)*n+1];
    out[i]=(v>>>24)>=128?v|0xff000000:0
   }
   ctx.putImageData(img,pose*CELL,row*CELL)
  }
 }
 return b
}

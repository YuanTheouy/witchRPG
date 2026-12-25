// Original small pixel figures. The same drawings supply board pieces and portraits.
const Art=(()=>{
  const cache={};
  const ink="#17162b",metal="#b8cada",shine="#eff9ff",steel="#68718d",shadow="#363a57",gold="#edb758",sun="#ffe895";
  function painter(c){
    const g=c.getContext("2d");
    function r(x,y,w,h,col){g.fillStyle=col;g.fillRect(Math.floor(x),Math.floor(y),w,h)}
    function l(x,y,X,Y,col,t=1){
      const n=Math.max(Math.abs(X-x),Math.abs(Y-y),1);
      for(let i=0;i<=n;i++)r(Math.round(x+(X-x)*i/n),Math.round(y+(Y-y)*i/n),t,t,col);
    }
    function poly(col,...a){
      const ys=a.filter((_,i)=>i%2);
      for(let y=Math.min(...ys);y<=Math.max(...ys);y++){
        let xs=[];
        for(let i=0;i<a.length;i+=2){
          const j=(i+2)%a.length;
          if((a[i+1]<=y&&y<a[j+1])||(a[j+1]<=y&&y<a[i+1]))
            xs.push(Math.round(a[i]+(y-a[i+1])*(a[j]-a[i])/(a[j+1]-a[i+1])));
        }
        xs.sort((b,d)=>b-d);
        for(let i=0;i<xs.length;i+=2)r(xs[i],y,xs[i+1]-xs[i]+1,1,col);
      }
    }
    const dot=(x,y,v)=>{r(x-1,y,3,1,v);r(x,y-1,1,3,v)};
    return {g,r,l,poly,dot};
  }
  function sprite(id,portrait=false){
    const key=id+(portrait?"face":"");if(cache[key])return cache[key];
    const c=document.createElement("canvas");c.width=44;c.height=48;
    const {r,l,poly:p,dot}=painter(c);
    const witch=id==="witch",hunt=id==="hunter",k=id==="knight",enemy=id.length===1;
    const red=enemy||id==="traveler";
    const [dark,mid,light,trim]=witch?["#3b235f","#7048b0","#af78ff","#efc7ff"]:hunt?["#173d41","#267366","#63b48a","#d0f2ae"]:k?["#253c71","#316aa4","#66b6e0","#d1eeff"]:["#5c2546","#a43654","#ea5e56","#ffb577"];
    const hair=witch?["#755794","#b79fda","#f3deff"]:k?["#9b5b3f","#df9f52","#ffe2a3"]:hunt?["#7c3842","#bc5841","#ffaf68"]:["#573249","#854848","#db7c4e"];
    // Feet, skirt and cape
    r(12,37,7,8,ink);r(23,37,7,8,ink);r(12,43,10,3,ink);r(23,43,10,3,ink);
    r(14,39,4,4,steel);r(24,39,4,4,shadow);r(12,43,6,1,gold);r(24,43,5,1,gold);
    p(ink,13,21,26,24,22,40,2,42,8,35);p(dark,14,23,24,24,20,39,5,41,10,34);
    p(mid,13,24,21,24,16,35,6,39);l(6,39,13,36,light);
    p(ink,14,22,27,22,32,38,25,41,14,40,9,38);
    p(mid,16,22,25,22,30,37,24,39,12,37);
    p(dark,18,27,23,25,20,38,14,37);
    l(11,37,25,39,gold);l(25,39,29,37,gold);
    r(13,23,14,9,ink);r(15,23,11,7,k||enemy?steel:mid);r(19,24,6,4,k||enemy?metal:light);r(13,31,15,2,"#743e35");r(21,30,4,4,gold);r(22,31,2,2,ink);
    if(!enemy){
      p(ink,10,13,19,9,28,12,30,19,26,25,15,26,9,21);
      p(hair[0],11,15,18,10,27,12,28,21,22,25,12,22);
      if(witch||k){p(hair[0],12,14,20,15,13,30,6,31,9,27);p(hair[1],12,15,16,18,12,28,8,29);l(11,20,9,26,hair[2])}
      r(17,15,11,7,"#e29576");r(19,16,9,6,"#ffdbab");r(20,21,6,2,"#ffc194");
      r(21,17,2,4,ink);r(26,17,2,3,ink);r(21,19,1,1,light);r(20,20,1,1,"#f59184");
      p(hair[1],11,17,13,12,21,10,27,12,29,17,24,14,21,18,19,15,15,22,12,21);
      p(hair[2],13,15,20,11,26,13,20,14,18,16,15,16);
      r(14,16,2,4,hair[2]);r(17,23,10,2,mid);r(20,23,6,1,trim);
    }else{
      // Dark visor and slotted helm
      p(ink,10,11,17,6,25,6,30,11,30,20,24,24,12,21);
      p(steel,11,12,18,7,24,7,29,12,28,21,22,23,13,20);
      p(shadow,11,13,17,9,22,9,20,21,14,20);r(16,14,14,6,ink);
      r(19,16,4,1,"#ff5864");r(26,16,3,1,"#ff5864");r(21,16,2,1,"#ffd1a1");
      p(metal,24,9,27,12,24,21,23,14,16,14,20,12);r(24,11,1,5,shine);
      l(13,19,20,22,steel,2);r(18,23,10,3,dark);r(21,23,8,2,light);
      p(mid,17,9,23,8,19,3,12,2,6,6,10,5,15,6);l(12,2,18,3,light);
      if(id==="c"){p(ink,9,15,13,4,20,1,28,7,31,15,23,11,16,13,12,21);p(mid,11,14,15,5,20,3,28,9,28,12,23,10,15,12,12,18);l(17,5,21,4,light)}
    }
    if(witch||id==="c"){
      l(32,42,37,14,ink,3);l(33,42,38,14,"#be7d49");l(34,40,38,16,gold);
      p(ink,31,12,38,5,43,10,41,16,36,19,32,16);
      p(gold,32,12,38,6,42,11,40,15,36,18,33,15);
      p(dark,34,12,38,8,41,11,39,15,35,15);dot(38,12,light);r(38,11,1,2,shine);
      r(28,25,9,5,ink);r(28,25,6,4,mid);r(29,25,4,1,light);r(34,26,3,3,"#ffd09b");
      if(witch){
        p(ink,2,15,11,11,15,3,19,0,29,2,22,4,29,10,36,13,30,16,13,16);
        p(dark,6,14,13,11,16,4,19,1,26,2,20,4,28,11,33,13,29,15,12,15);
        p(mid,12,12,18,2,23,2,19,5,22,10);
        l(16,5,18,2,light);l(13,10,26,9,gold,2);l(6,14,30,13,light);
        r(23,9,3,3,ink);dot(24,10,sun);dot(40,4,shine);dot(30,6,light);
      }
    }else if(k||enemy){
      // Shoulder plate, sword and heraldic shield
      p(ink,8,24,13,21,19,24,18,29,9,30);r(10,24,8,4,steel);r(12,23,5,2,metal);r(11,24,3,1,shine);
      l(26,33,39,19,ink,4);l(27,33,40,19,metal,2);l(27,33,40,19,shine);l(25,28,32,35,gold,2);
      p(ink,18,26,26,23,34,26,33,35,26,42,19,36);
      p(k?gold:metal,19,27,26,24,33,27,32,35,26,40,20,35);
      p(k?mid:shadow,21,28,26,26,31,28,30,34,26,38,22,34);
      p(k?dark:ink,26,26,31,28,30,34,26,38);
      l(26,28,26,35,k?sun:light,2);r(23,30,8,2,k?sun:light);
      if(k){l(12,10,23,9,ink,2);l(13,10,24,9,gold);p(shine,16,11,10,4,9,7,10,11,14,13);l(10,10,6,7,metal,2)}
    }else if(hunt){
      p(ink,7,23,10,11,18,6,27,9,32,16,26,14,20,13,13,24,8,27);
      p(mid,9,22,11,12,18,7,26,10,30,15,21,12,12,23);l(11,17,20,10,light,2);l(20,11,29,14,trim);
      l(14,11,8,5,gold,2);l(9,6,5,6,light,2);
      l(30,16,40,26,ink,2);l(40,26,32,39,ink,2);l(30,16,39,26,gold,2);l(39,26,32,38,gold,2);
      l(30,16,26,27,metal);l(26,27,32,39,metal);l(22,28,43,28,sun);r(41,27,2,3,shine);r(26,26,8,4,dark);r(30,26,4,3,"#ffd198");
    }else{
      r(12,11,12,3,mid);r(13,11,10,1,light);r(10,13,4,2,gold);
      p(mid,15,22,21,23,12,26,1,22,5,21,10,24);l(4,22,13,24,light);r(16,23,12,3,light);r(18,25,5,2,gold);
      l(28,34,39,16,ink,4);l(28,34,40,16,metal,2);l(29,33,40,16,shine);l(26,29,34,34,gold,2);
    }
    let out=c;
    if(portrait||enemy){
      out=document.createElement("canvas");out.width=portrait?30:44;out.height=portrait?30:48;
      const g=out.getContext("2d");
      if(enemy){g.translate(out.width,0);g.scale(-1,1)}
      g.drawImage(c,portrait?-6:0,portrait?-1:0);
    }
    return cache[key]=out.toDataURL();
  }
  function landscape(c){
    const W=c.width=560,H=c.height=296;
    const {r,l,poly:p,g,dot}=painter(c);
    let seed=845;
    const rand=()=>((seed=seed*16807%2147483647)-1)/2147483646;
    const n=a=>Math.floor(rand()*a);
    function glow(x,y,radius,color){
      const gr=g.createRadialGradient(x,y,0,x,y,radius);
      gr.addColorStop(0,color);gr.addColorStop(1,"transparent");
      r(x-radius,y-radius,radius*2,radius*2,gr);
    }
    const sky=g.createLinearGradient(0,0,0,180);
    ["#161934","#383360","#786597","#db9b9f","#efbf93"].forEach((a,i)=>sky.addColorStop(i/4,a));
    r(0,0,W,H,sky);
    for(let i=0;i<185;i++){const x=n(W),y=n(110);if(i%12===0)dot(x,y,"#ffe4b8");else r(x,y,1,1,"#e4e0ffc9")}
    glow(272,71,95,"#ffe2ac92");
    for(let y=-29;y<=29;y++){
      const w=Math.round(Math.sqrt(29*29-y*y));r(272-w,71+y,2*w,1,y>12?"#ffd69f":"#fff1c8");
    }
    for(let i=0;i<20;i++)r(251+n(30),54+n(31),3+n(7),1+n(2),"#f2bf8e4a");
    for(let i=0;i<40;i++){
      const x=n(W),y=39+n(70);const col=["#eaa5ad4d","#f6d9b552","#70517d70"][n(3)];
      for(let j=0;j<6;j++)r(x+n(45),y+n(7),6+n(55),1+n(2),col);
    }
    function mountains(base,shade,height){
      let prev=base;
      for(let x=0;x<600;x+=28){
        const y=base-n(height);
        p(shade,x-2,prev,x+17,y+5,x+28,y,x+30,180,x-2,180);
        l(x,prev,x+17,y+5,"#fbc6b21f",2);prev=y;
      }
    }
    mountains(137,"#776289",36);mountains(155,"#504771",36);
    function tower(x,b,w,h,col){
      r(x,b-h,w,h,col);r(x-1,b-h,w+2,3,col);p(col,x-3,b-h,x+w/2,b-h-w-7,x+w+2,b-h);
      l(x+Math.floor(w/2),b-h-w-6,x+Math.floor(w/2),b-h-w-12,col);
      for(let i=3;i<w-1;i+=4)for(let j=4;j<h-2;j+=9)if(rand()>.4)r(x+i,b-h+j,1,3,"#ffcf9685");
    }
    for(let x=278;x<409;x+=7)r(x,115+n(16),8,36,"#4c4265");
    for(let [x,w,h] of [[298,9,39],[314,21,59],[336,12,50],[355,8,32],[286,7,32],[364,13,47],[157,9,40],[185,14,53]])tower(x,146,w,h,"#494063");
    function pine(x,y,h,col){
      r(x,y-h,2,h,col);
      for(let j=2;j<h-5;j+=3){
        const w=Math.floor(j*.23)+n(3);p(col,x,y-h+j-6,x-w,y-h+j+4,x,y-h+j+2,x+w,y-h+j+5);
      }
    }
    for(let i=0;i<85;i++){const x=n(570);pine(x,157+n(9),15+n(34)+Math.floor(Math.abs(260-x)/7),"#383958")}
    for(let i=0;i<49;i++){const x=n(570);pine(x,173+n(8),19+n(28)+Math.floor(Math.abs(280-x)/9),"#242b47")}
    const fog=g.createLinearGradient(0,121,0,180);fog.addColorStop(0,"#b2a9ff00");fog.addColorStop(1,"#a6a3dc99");r(0,120,560,65,fog);
    // Broken arcades and stone walls in the near distance.
    function ruin(x,y,w,h){
      for(let row=0;row<h;row+=7){
        for(let j=0;j<w;j+=13){
          const k=x+j+(row%2?3:0);
          if(row===0&&rand()<.35)continue;
          r(k,y+row,13,8,"#28233c");r(k+1,y+row,12,6,["#44405b","#514a64","#3b3954"][n(3)]);
          r(k+1,y+row,10,1,"#817489");r(k+1,y+row+1,2,5,"#665c73");
        }
      }
    }
    for(let side of [0,1]){
      g.save();if(side){g.translate(W,0);g.scale(-1,1)}
      ruin(-5,91,75,82);ruin(65,119,60,55);ruin(118,142,40,32);
      ruin(82,72,21,98);
      for(let j=0;j<3;j++){r(78-j,71+5*j,35+j,5,"#4a415e");r(78-j,71+5*j,35+j,1,"#a48b8d")}
      p("#363047",-2,0,46,0,87,40,91,71,78,84,65,55,36,37,-2,34);
      for(let i=0;i<7;i++)l(12+i*9,6+i*6,25+i*9,8+i*7,"#584d67",3);
      ruin(6,3,34,156);ruin(20,104,28,67);
      for(let i=0;i<23;i++){
        const x=18+n(70),y=11+n(40);
        for(let j=0;j<n(35)+5;j++){r(x+n(3),y+j*2,2,4,"#202a3e");if(rand()>.4)r(x-1+n(6),y+j*2,4,2,"#384557")}
      }
      // Ragged, embroidered banners.
      r(93,78,39,2,"#c69c72");r(103,80,21,40,"#60283f");r(105,81,16,33,"#992e4d");
      for(let i=0;i<21;i++)r(103+i,109,1,10+n(9),"#802740");
      r(105,80,1,37,"#c58c55");r(121,80,1,41,"#c58c55");
      l(113,86,119,96,gold);l(119,96,113,103,gold);l(113,103,108,96,gold);l(108,96,113,86,gold);l(113,91,113,99,sun);
      for(let j=0;j<4;j++)pine(8+n(49),163,74+n(108),"#1a2036");
      g.restore();
    }
    const land=g.createLinearGradient(0,161,0,H);land.addColorStop(0,"#666178");land.addColorStop(.28,"#44445e");land.addColorStop(1,"#202035");
    r(0,162,560,136,land);
    let y=162,sz=4;
    while(y<296){
      let x=-n(20);
      while(x<560){
        const w=sz*3+n(20);r(x,y,w-1,sz-1,["#c0a39513","#090d241f","#a4ace00e","#11162924"][n(4)]);
        r(x,y,w-1,1,"#c8b5dc35");r(x+w-1,y,1,sz,"#1b203760");x+=w;
      }
      y+=sz;sz+=2;
    }
    for(let i=0;i<1650;i++){
      const x=n(W),y=164+n(133);
      r(x,y,1+n(6),1,rand()>.55?"#16182e60":"#c1b1ca29");
      if(x<55||x>505||y>268||y<175){
        if(n(4)===0)l(x,y,x+n(6)-3,y-3-n(5),["#1c253b","#424966","#616582"][n(3)],2);
      }
    }
    // Two raised terraces frame the lower, distant approach.
    for(const flip of [false,true]){
      g.save();if(flip){g.translate(W,0);g.scale(-1,1)}
      for(let row=0;row<10;row++){
        const y=112+row*7,edge=(flip?187:124)+row*6;
        r(0,y,edge,7,"#292a40");
        for(let j=-n(22);j<edge;j+=26){
          const end=Math.min(25,edge-j);
          r(j,y,end,6,["#474359","#514b60","#403f59","#575469"][n(4)]);
          r(j,y,end,1,"#90849b");r(j,y+1,2,4,"#69647c");
          if(n(2))r(j+3,y+2,Math.min(7,end-2),1,"#797285");
        }
        r(edge,y,3,7,"#24243b");r(edge-3,y,4,1,"#b5a5aa");
        if(row>5)r(0,y,edge,7,"#302f4b40");
      }
      for(let i=0;i<75;i++){
        const x=n(flip?180:123),y=110+n(3);
        l(x,y,x+n(5)-2,y-n(5),"#393c50",2);
      }
      g.restore();
    }
    for(const x of [46,152,407,513]){
      const y=x===152||x===407?151:167;
      r(x-2,y-13,5,24,ink);r(x-6,y-15,14,5,"#251d31");r(x-5,y-14,12,1,"#af7849");
      glow(x,y-16,31,"#ff9445c9");
      for(let i=0;i<8;i++)r(x-4+n(8),y-15-n(7),2,3+n(5),"#ff7721");
      p("#ffbe4d",x-4,y-15,x-2,y-27,x+1,y-21,x+4,y-26,x+4,y-15);r(x-2,y-20,5,5,"#fff9bd");
    }
    for(let i=0;i<33;i++){const x=n(W),y=70+n(180);r(x,y,1,1,"#ffd68a");if(i%5===0)dot(x,y,"#ffd9a9")}
  }
  return {landscape,sprite};
})();

const $=id=>document.getElementById(id), can=$('out'), fx=$('fx');
const capture=location.hash==='#capture';
const gl=can.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:capture});
if(!gl){$('message').textContent='请使用支持 WebGL 2 的浏览器，并开启硬件加速。';throw Error('WebGL 2')}
let seed=421;
const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647},range=(a,b)=>a+rnd()*(b-a),pick=a=>a[Math.floor(rnd()*a.length)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a*(1-t)+b*t,pi=Math.PI;
const sat=t=>clamp(t,0,1),smooth=t=>sat(t)**2*(3-2*sat(t)),ease=(v,a,b)=>smooth((v-a)/(b-a));
const arc=(s,a,b,c,d)=>ease(s,a,b)*(1-ease(s,c,d)),frac=x=>x-Math.floor(x),rand=n=>frac(Math.sin(n*137.438+7)*931.346);
const bld=new Image(),tree=new Image();
bld.src="data:image/png;base64,__HOUSE__";tree.src="data:image/png;base64,__PLANT__";
let lookX=0,lookZ=-3.26,lens=14.38,layer=3,eve=0,time=0,actors,shadows,sparks;
const player={z:0};

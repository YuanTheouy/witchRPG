// Weather is shared by the editor, its exports and the standalone game.
const skies={
 clear:['晴','M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0'],
 rain:['细雨','M5 15a4 4 0 0 1 0-8 6.5 6.5 0 0 1 12.3 1A3.5 3.5 0 0 1 19 15M9 14l-2 5m7-5-2 5m5-2-2 5'],
 snow:['飘雪','M12 2v20M3.34 7l17.32 10M3.34 17l17.32-10M9 4l3 3 3-3M9 20l3-3 3 3M3.6 10.6l4-1.1-1.1-4m11 13-1.1-4 4-1.1M3.6 13.4l4 1.1-1.1 4m11-13-1.1 4 4 1.1']
};
let rainy=false,snowy=false,rain=0,flurry=0,snowpack=0;
function nextWeather(){return rainy?'snow':snowy?'clear':'rain'}
function setWeather(mode,instant=false){
 rainy=mode==='rain';snowy=mode==='snow';
 if(instant){rain=+rainy;flurry=snowpack=+snowy}
 const btn=$('weather'),[label,path]=skies[mode];
 btn.lastElementChild.textContent=label;
 btn.querySelector('path').setAttribute('d',path);
 btn.title='当前'+label+'，切换到'+skies[nextWeather()][0]+'（T）';
 btn.setAttribute('aria-label',btn.title)
}
function mapWeather(data){
 setWeather(data.snow?'snow':data.rain?'rain':'clear',true)
}
function switchWeather(){setWeather(nextWeather());setLayer(3)}
function advanceWeather(dt){
 rain=mix(rain,rainy?1:0,1-Math.exp(-dt*1.9));
 flurry=mix(flurry,+snowy,1-Math.exp(-dt*(snowy?2.3:3.2)));
 // Falling flakes react quickly. Snow on cold surfaces builds up more slowly.
 snowpack=clamp(snowpack+dt*(snowy?.19:rainy?-.68:-.38),0,1);
 if(!snowy&&flurry<.001)flurry=0
}

// A fixed world-space volume follows the view. Only its distant edges wrap,
// so crossing the bridge changes the parallax without dragging the snow.
const flakeV=`#version 300 es
precision highp float;
out vec4 mote;
`+sharedGL+`
vec3 seed3(float i){
 vec3 p=fract(vec3(i)*vec3(.1031,.1030,.0973));
 p+=dot(p,p.yxz+33.33);
 return fract((p.xxy+p.yxx)*p.zyx);
}
void main(){
 float i=float(gl_VertexID+1);
 vec3 a=seed3(i),b=seed3(i+1741.72);
 float size=.21+.79*b.x*b.x;
 float phase=6.283*a.z;
 float speed=.61+.56*size+.68*b.y;
 float fall=mod(a.y*15.-t*speed,15.);
 float gust=.58*sin(.69*t)+.23*sin(.93*t+phase);
 vec2 p=a.xz*44.;
 p.x+=t*(.34+.14*b.y)+gust+.123*sin(2.1*t+phase+fall*.23);
 p.y+=.22*sin(1.47*t+phase*.8)+.18*cos(t*.58);
 vec2 offset=mod(p-cam.xz+22.,44.)-22.;
 vec3 pos=vec3(cam.x+offset.x,fall-1.78,cam.z+offset.y);
 gl_Position=project(pos);
 float z=max(gl_Position.w,4.);
 float nearField=smoothstep(2.,10.,foc-z);
 float distanceFade=1.-smoothstep(13.,21.9,max(abs(offset.x),abs(offset.y)));
 float fade=distanceFade*smoothstep(4.5,8.2,z)*smoothstep(0.,.55,fall)*(1.-smoothstep(13.,15.,fall));
 float flutter=.78+.22*sin(phase+(.93+b.z)*t);
 float px=res.y/lens*reach/z;
 float diameter=(.017+.057*size)*px;
 gl_PointSize=clamp(diameter*(1.+nearField*.51),1.8,14.);
 float alpha=(.73+.27*size)*flutter*fade*flurry;
 alpha*=mix(1.,.59,nearField)*smoothstep(.16,1.5,diameter);
 float focus=1.-smoothstep(.0,.87,nearField);
 float glow=1.-smoothstep(.04,1.2,length(vec2(abs(pos.x)-4.35,pos.y-1.53)));
 mote=vec4(alpha,focus,glow*(1.-smoothstep(.3,1.8,abs(pos.z+sign(pos.x)*1.12))),b.z);
}`;
const flakeF=`#version 300 es
precision highp float;
in vec4 mote;
out vec4 col;
uniform float eve;
void main(){
 vec2 q=abs(gl_PointCoord*2.-1.);
 float d=length(q);
 float shape=mix(d,max(max(q.x,q.y),.73*(q.x+q.y)),mote.y);
 float soft=1.-smoothstep(.04,1.,shape);
 float ice=1.-smoothstep(.53,1.,shape);
 vec3 frost=mix(vec3(.93,.96,1.),vec3(.68,.81,1.),eve*mote.w);
 vec3 colour=mix(frost,vec3(1.,.88,.64),mote.z);
 col=vec4(colour,mix(soft,ice,mote.y)*mote.x);
}`;
let flakeProgram;
function drawSnow(){
 if(!flakeProgram)flakeProgram=program(flakeV,flakeF);
 params(flakeProgram,targets,0);
 // Test against scene depth, but do not write to the depth-of-field buffer.
 G.bindVertexArray(null);G.depthMask(false);G.enable(G.BLEND);
 G.blendFunc(G.SRC_ALPHA,G.ONE_MINUS_SRC_ALPHA);
 G.drawArrays(G.POINTS,0,8500);
 G.disable(G.BLEND);G.depthMask(true)
}

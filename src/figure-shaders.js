// Use the scene's actual projection and light matrices in every pass.
const figureV=`#version 300 es
precision highp float;
layout(location=0) in vec3 pos;
layout(location=1) in vec3 norm;
layout(location=2) in vec3 part;
layout(location=3) in vec3 paint;
uniform vec4 anchor;  // foot x,y,z and scale
uniform vec4 turn;    // body yaw, head yaw, pitch, roll
uniform vec4 motion;  // stride, step lift, hair follow-through, bow sway
uniform vec4 hands;
uniform vec4 gait;    // movement, alternating lift, stop recoil, face width
uniform vec4 mood;    // blink, delight, bob, sway
out vec3 color,p,n,rest;
flat out highp int kind;
`+sharedGL+`
mat2 rot(float a){float x=cos(a),y=sin(a);return mat2(x,y,-y,x);}
void bend(inout vec2 value,inout vec2 normal,vec2 pivot,float a){
 mat2 m=rot(a);value=pivot+m*(value-pivot);normal=m*normal;
}
void main(){
 int joint=int(part.x+.5);
 color=paint;kind=int(part.y+.5);n=norm;p=rest=pos;
 if(joint==1||joint==2||joint==4){
  float f=joint==1?0.:smoothstep(0.,.93,1.37-p.y);
  p.x*=gait.w;
  p.z-=f*(gait.x*.155+.071*motion.y+.072*gait.z);
  p.y+=f*(.066*motion.y+.041*motion.x*sign(p.x));
  // Let long hair trail the head, with much less pitch than the crown.
  bend(p.xy,n.xy,vec2(0.,1.23),turn.w*(1.-.59*f)+motion.z*f*.26);
  bend(p.yz,n.yz,vec2(1.26,0.),turn.z*(1.-f));
  bend(p.zx,n.zx,vec2(0.),turn.y*(1.-.48*f)+motion.z*f);
  if(joint==4)p.x+=f*.075*motion.w;
  p.y+=mood.z*(1.-.55*f);
 }else if(joint==3){
  float d=smoothstep(0.,.57,.69-p.y);
  p.x+=motion.x*.058*d;p.z-=gait.x*.108*d;
  p.y+=d*(.056+.057*gait.x+.07*max(0.,sign(p.x)*motion.x));
  p.y+=d*motion.y*.036;
  bend(p.zx,n.zx,vec2(0.),motion.x*d*.23);
 }else if(joint==5||joint==6){
  float s=joint==5?-1.:1.;
  // Lift only the returning foot. At full stride the planted boot
  // counter-travels along the ground as the body moves forward.
  float up=max(0.,s*gait.y);
  float ankle=1.-smoothstep(.17,.46,p.y);
  bend(p.yz,n.yz,vec2(.091,0.),-.328*up);
  p.y+=up*.188*ankle;p.z+=s*motion.x*.348*ankle;
 }else if(joint>6){
  float s=joint==7?-1.:1.;
  float cuff=smoothstep(.0,.384,.801-p.y);
  p.x+=s*cuff*(gait.x*.278+.038*motion.y+.102*mood.y);
  p.z-=cuff*gait.x*.226;
  p.y+=cuff*(mood.y*.131+.037*motion.y+.038*gait.z+mood.z*1.3);
  bend(p.yz,n.yz,vec2(.77,.04),s*motion.x*.863-.131*gait.x-.31*mood.y);
  float wave=s>0.?hands.z:0.,tuck=s<0.?hands.x:0.;
  // Carry the cuffs out in front of the collar before lifting them.
  p.z+=cuff*(.18*tuck+.161*hands.y+.123*wave);
  p.x+=s*cuff*(.351*tuck+(.579+.077*hands.w)*wave);
  p.y+=cuff*(.683*tuck+.493*hands.y+(.593+.074*hands.w)*wave);
 }
 if(joint!=5&&joint!=6){
  p.y+=motion.y*.091-gait.z*.092;
  bend(p.xy,n.xy,vec2(0.,.32),mood.w);
  bend(p.yz,n.yz,vec2(.32,0.),gait.x*.087+.058*gait.z);
  bend(p.zx,n.zx,vec2(0.),motion.x*(joint==1?.035:.129));
 }
 bend(p.zx,n.zx,vec2(0.),turn.x);
 p=anchor.xyz+p*anchor.w;
 if(pass==1)gl_Position=vec4(shadowCoord(p),1.);
 else{if(pass==2)p.y=-3.4-p.y;gl_Position=project(p);}
}`;
const figureF=`#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 color,p,n,rest;
flat in highp int kind;
uniform vec4 mood;
uniform float member;
uniform sampler2DShadow shadeMap;
out vec4 col;
`+sharedGL+`
vec3 face(){
 float x=abs(rest.x),y=rest.y,pen=min(.009,.44*fwidth(rest.y));
 if(rest.z<.19)return vec3(.951,.716,.618);
 // Draw the eyebrows, lashes and iris on the curved face in local space.
 // The small penumbra under the fringe makes the eyes sit inside the hair.
 float shade=.55*smoothstep(1.20,1.384,y)+.36*smoothstep(.266,.437,x);
 vec3 skin=mix(vec3(1.,.931,.835),vec3(.963,.629,.556),shade);
 skin=mix(skin,vec3(.946,.648,.565),.47*(1.-smoothstep(.925,1.025,y)));
 vec2 blush=vec2((x-.247)/.096,(y-1.126)/.046);
 float soft=1.-smoothstep(.26,1.24,dot(blush,blush));
 skin=mix(skin,vec3(1.,.396,.431),soft*(.46+.29*mood.y));
 float dx=x-.177;
 vec3 ink=vec3(.174,.096,.148);
 if(abs(dx)<.075&&abs(y-1.29-.012*(1.-dx*dx*171.))<.009)skin=mix(skin,ink,.55);
 if(mood.x>.72){
  float line=1.174+mix(-.014,.022,mood.y)*(1.-pow(abs(dx)*14.,2.));
  if(abs(dx)<.082&&abs(y-line)<.016)return ink;
 }else{
  vec2 uv=vec2(dx/.067,(y-1.187)/(.091*(1.-.74*mood.x)));
  float r=dot(uv,uv);
  float lash=1.264-.021*uv.x*uv.x+.003*uv.x-.072*mood.x;
  if((abs(dx)<.072&&abs(y-lash)<.017)||(dx>.054&&dx<.087&&abs(y-1.222-dx*.29)<.011))return ink;
  if(r<1.){
   if(distance(uv,vec2(-.32,.36))<.327||distance(uv,vec2(.36,-.44))<.154)return vec3(1.,1.,.963);
   if(r>.819)return mix(ink,color,.30);
   float ring=1.-smoothstep(-.68,.26,uv.y);
   vec3 iris=mix(ink,color*1.23,ring);
   if(dot(uv*vec2(1.77,1.28),uv*vec2(1.77,1.28))<.54)return mix(ink,color,.12);
   return iris+vec3(.154,.144,.089)*ring;
  }
 }
 // Keep the slight smile continuous even when it is one pixel high.
 float line=abs(y-1.059-(.19+.32*mood.y)*(x-.019));
 if(mood.y>.52&&length(vec2(x*18.,(y-1.052)*26.))<1.)return y<1.047?vec3(.981,.485,.493):vec3(.538,.194,.237);
 if(x<.043)return mix(vec3(.59,.211,.242),skin,smoothstep(.01-pen,.012+pen,line));
 return skin;
}
void main(){
 if(pass==1){col=vec4(1.);return;}
 vec3 N=normalize(n),L=sunDir();
 float nd=dot(N,L);
 vec3 sc=shadowCoord(p)*.5+.5;
 float lit=pass==2?1.:texture(shadeMap,sc-vec3(0.,0.,.0011));
 float light=clamp(.42+.39*nd+.14*N.y+.12*lit,0.,1.);
 float v=floor(light*5.)*.2;
 vec3 c=color*(.68+.52*v);
 if(kind==2)c=face();
 if(kind==1){
  // Tapered highlight islands follow the locks around the scalp. Keep the
  // pattern in model space so it never crawls across the hair during a turn.
  vec3 d=rest-vec3(0.,1.323,-.028);
  float angle=atan(d.x,d.z+.0001);
  float a=angle+.11*d.y+.059*sin(4.*d.y+3.*angle);
  float strand=.5+.32*cos(16.*a)+.18*cos(29.*a+1.2);
  float top=smoothstep(-.36,.18,d.y);
  float rim=smoothstep(.58,.98,nd);
  float sweep=.216+.052*cos(3.*a)+.037*strand-.079*abs(d.x);
  float band=1.-smoothstep(.017,.050,abs(d.y-sweep));
  float fleck=1.-smoothstep(.007,.027,abs(d.y-sweep-.059));
  float gloss=(band*.86+fleck*.46)*smoothstep(.31,.69,strand)*(.46+.54*rim);
  float value=.65+.422*v+.103*top+.102*(strand-.45);
  vec3 backlight=vec3(.093,.071,.126);
  c=color*value+backlight*top*.52;
  c+=mix(vec3(.273,.201,.196),vec3(.156,.166,.165),step(.7,color.b))*gloss;
  c+=rim*vec3(.089,.062,.035)*(.47+.56*strand);
  c*=mix(.72,1.,smoothstep(.39,1.32,rest.y));
 }
 if(kind==4){
  float a=atan(rest.x,rest.z);
  c*=.93+.11*cos(10.*a);
 }
 if(kind==3)c=color*(.88+.36*light);
 if(layer>2.5&&!indoor){
  vec3 fill=mix(vec3(1.025,.983,.963),vec3(.676,.735,1.01),eve);
  c*=fill*mix(1.,.935,rain);
  if(flurry>0.)c=mix(c,c*vec3(.931,.965,1.012)+vec3(.019,.026,.045),flurry);
  c+=vec3(.98,.61,.31)*(.055+.08*eve)*lit*max(0.,nd);
  // Catch sunlight only along the lit contour of the articulated mesh.
  vec3 toEye=vec3(-right.y*angle.y,angle.x,right.x*angle.y);
  float rim=(1.-smoothstep(.04,.53,dot(N,toEye)))*smoothstep(.02,.69,nd);
  c+=vec3(.213,.159,.068)*rim*lit*(1.-eve)*(1.-rain)*(1.-flurry)*(1.-region.y);
 }
 if(mining){
  c=c*vec3(1.055,.956,.944)+vec3(.093,.062,.025)*max(0.,N.y);
  c-=.56*max(c-.887,vec3(0.));
 }else if(cottage){
  vec2 kettle=p.xz-vec2(-3.94,-2.34);
  c=c*vec3(1.058,.971,.957)+vec3(.03,.196,.148)/(1.+dot(kettle,kettle));
  c+=vec3(.12,.092,.063)*max(0.,N.y);
  c-=.563*max(c-.894,vec3(0.));
 }else if(chapel){
  vec2 dist=p.xz-vec2(3.56,2.407);
  float warm=(.708+.53*votive)/(1.+dot(dist,dist));
  c*=vec3(1.036,.969,.943);
  c+=vec3(.214,.093,.02)*warm+vec3(.069,.105,.119)*max(0.,N.y);
  c-=.599*max(c-.85,vec3(0.));
 }else if(manor){
  float side=1./(1.+dot(p.xz-vec2(sign(p.x)*2.68,-1.71),p.xz-vec2(sign(p.x)*2.68,-1.71)));
  c*=vec3(1.017,.952,.984);
  c+=vec3(.13,.069,.024)*side+vec3(.036,.075,.125)*max(0.,N.y);
  c-=.61*max(c-.857,vec3(0.));
 }else if(indoor){
  float fire=1./(1.+.23*dot(p.xz-vec2(5.05,-3.38),p.xz-vec2(5.05,-3.38)));
  c=c*vec3(1.045,.927,.86)+vec3(.225,.104,.026)*fire;
  c-=.58*max(c-.842,vec3(0.));
 }
 col=vec4(c,member);
}`;
// Only the final rasterisation uses a pixel grid. Every pixel retains its
// original scene depth, including the silhouette beside a high stone wall.
const figureComposite=`#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D hues,distances;
uniform ivec2 gridSize;
uniform bool hidden;
in vec2 st;
out vec4 col;
void main(){
 ivec2 size=gridSize;
 ivec2 t=ivec2(st*vec2(size));
 vec4 src=texelFetch(hues,t,0);
 float d=texelFetch(distances,t,0).x;
 if(src.a<.1){
  const ivec2 around[4]=ivec2[4](ivec2(-1,0),ivec2(0,1),ivec2(1,0),ivec2(0,-1));
  for(int i=0;i<4;i++){
   ivec2 u=clamp(t+around[i],ivec2(0),size-1);
   float dd=texelFetch(distances,u,0).x;
   if(dd<d){d=dd;src=texelFetch(hues,u,0);}
  }
  src.rgb=vec3(.076,.049,.096)+.147*src.rgb;
 }
 if(src.a<.1||(hidden&&src.a<.9))discard;
 gl_FragDepth=d;
 col=vec4(src.rgb,1.);
}`;
const heartsF=`#version 300 es
precision highp float;
in vec2 st;
uniform vec4 crown;
uniform vec2 pointer;
uniform float elapsed,settle;
out vec4 col;
`+sharedGL+`
void main(){
 // Small contact cursor. The fingertip is the actual pointer, even
 // during a drag. Touch, keyboard and taps do not spawn a floating hand.
 vec2 mouse=(st-pointer)*res/max(res.y/630.,1.);
 if(max(abs(mouse.x),abs(mouse.y))<19.){
  const int pixels[15]=int[15](192,288,288,288,304,300,299,3369,2817,2305,1025,513,258,130,252);
  const int mask[15]=int[15](192,480,480,480,496,508,511,3583,4095,4095,2047,1023,510,254,252);
  ivec2 j=ivec2(floor(vec2(6.5-mouse.x,-mouse.y)));
  if(j.x>=0&&j.x<12&&j.y>=0&&j.y<15){
   int w=pixels[j.y];
   if((mask[j.y]&(1<<j.x))!=0){
    bool ink=(w&(1<<j.x))!=0;
    col=ink?vec4(.145,.109,.16,.94):vec4(1.,.995,.96,1.);
    gl_FragDepth=0.;return;
   }
  }
 }
 vec4 center=project(crown.xyz);
 float size=crown.w*reach/lens/center.w;
 vec2 q=(st-.5-.5*center.xy/center.w)*vec2(res.x/res.y,1.)/size;
 float alpha=0.;vec3 pigment=vec3(1.,.415,.529);
 for(int i=0;i<4;i++){
  float t0=elapsed-.18-float(i)*.273;
  if(t0<0.)continue;
  float life=mod(t0,1.092),s=i%2==0?-1.:1.;
  float v=smoothstep(0.,.12,life)*(1.-smoothstep(.58,1.09,life));
  vec2 off=vec2(s*(.14+.139*life+.059*sin(5.2*life+float(i))),-.041+.253*life);
  vec2 uv=floor((q-off)*88./(.6+.4*v))+.5;
  float x=abs(uv.x),y=uv.y;
  if(y> -5.&&y<4.&&x<5.&&x<y+5.6&&(y<3.||x<4.)&&(x>1.||y<2.)){
   alpha=max(alpha,v*.92);if(uv.x< -1.&&y>1.)pigment=vec3(1.,.66,.72);
  }
 }
 if(alpha<=0.)discard;
 gl_FragDepth=.5+.5*center.z/center.w-.02;
 col=vec4(pigment,alpha*settle);
}`;

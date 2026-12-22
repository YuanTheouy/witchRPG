const sharedGL=`
uniform vec3 cam;
uniform vec2 res;
uniform float t, eve, layer, lens, foc;
uniform highp int pass;
const float S=.46175, C=.88701;
const vec3 light=vec3(-.68,.77,-.57);
vec3 sunDir(){return normalize(mix(light,vec3(.54,.74,-.82),eve));}
vec3 shadowCoord(vec3 p){
 vec3 l=sunDir(),r=normalize(cross(l,vec3(0.,1.,0.))),u=cross(r,l);
 vec3 v=p-vec3(0,1,-4);
 return vec3(dot(v,r)/32.,dot(v,u)/25.,-dot(v,l)/65.);
}
vec4 project(vec3 p){
 vec3 a=p-cam;
 float z=36.-dot(a.yz,vec2(S,C));
 return vec4(a.x*72./lens*res.y/res.x,(C*a.y-S*a.z)*72./lens,(104.*z-800.)/96.,z);
}
`;
const V=`#version 300 es
precision highp float;
layout(location=0) in vec3 pos;
layout(location=1) in vec3 norm;
layout(location=2) in vec3 uvKind;
layout(location=3) in vec3 tint;
out vec3 v,n,c;
out vec2 uv;
flat out highp int id;
`+sharedGL+`
void main(){
 id=int(uvKind.z+.1);n=norm;v=pos;c=tint;uv=uvKind.xy;
 if((id==5||id==14)&&layer>2.5) v.x+=.026*sin(2.2*t+pos.x+.44*pos.z)*max(0.,norm.z);
 vec3 p=v;
 if(pass==1){gl_Position=vec4(shadowCoord(p),1.0);}
 else {if(pass==2)p.y=-3.4-p.y;gl_Position=project(p);}
}
`;
const F=`#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 v,n,c;
in vec2 uv;
flat in highp int id;
out vec4 col;
uniform sampler2D plants,houses,ppl,reflected,mat;
uniform sampler2DShadow shad;
`+sharedGL+`
float h(vec2 a){
 vec3 p=fract(vec3(a.xyx)*vec3(.1031,.11369,.13787));p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);
}
float noise(vec2 p){vec2 k=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(k),h(k+vec2(1,0)),f.x),mix(h(k+vec2(0,1)),h(k+vec2(1)),f.x),f.y);}
float shadow(vec3 loc){
 vec3 p=shadowCoord(loc)*.5+.5;
 if(max(abs(p.x-.5),abs(p.y-.5))>.498)return 1.;
 p.z-=.00077;
 const float d=.00042;
 return .25*(texture(shad,p+vec3(-d,-d,0))+texture(shad,p+vec3(d,-d,0))+texture(shad,p+vec3(d,d,0))+texture(shad,p+vec3(-d,d,0)));
}
vec3 lamp(vec3 a,float fall,float gain){
 vec3 d=v-a;
 return vec3(1.,.52,.14)*gain/(.28+dot(d,d)*fall);
}
vec3 tex(int index,vec2 a){return texture(mat,(vec2(mod(float(index),2.),floor(float(index)/2.))+fract(a))*.5).rgb;}
void main(){
 vec3 base=c;
 if(id==5||id==6||id==7||id==14){
 vec2 cell=(floor(uv*vec2(614.,410.))+.5)/vec2(614.,410.);
 vec4 s;
 if(id==6)s=texture(houses,cell);
 else if(id==7)s=texture(ppl,uv);
 else s=texture(plants,cell);
 if(s.a<(id==5||id==14?.48:.45))discard;
 base*=s.rgb;
 }
 if(pass==1){if(id==4||id==8||id==10||id==12||id==13)discard;col=vec4(1.);return;}
 if(pass==2&&v.y< -1.69)discard;
 vec3 nor=normalize(n);
 if(id==0){
 vec2 u=floor(v.xz*22.)/22.;
 vec3 turf=tex(0,u/5.4);
 float d=abs(u.y-.33*sin(abs(u.x)*1.4));
 d=min(d,min(length((u-vec2(8.4,-1.8))*vec2(1.1,.55)),min(abs(u.x+14.+.47*sin(u.y*2.))+max(-u.y-6.,0.),abs(u.x-16.)+max(-u.y-7.,0.))));
 if(u.y< -11.)d=10.;
 d+=.78*(noise(u*1.7)-.5)+.52*(h(u)-.5);
 float patches=noise(u*.48)+.32*noise(u*.98);
 turf*=mix(vec3(.69,.84,.87),vec3(1.26,1.11,.80),smoothstep(.44,.89,patches));
 base*=mix(tex(1,u/4.6)*vec3(1.01,.98,.9),turf,smoothstep(.7,1.43,d));
 }else if(id==1){
 base*=tex(1,uv)*vec3(.83,.83,.75);
 base*=mix(vec3(.42,.52,.53),vec3(.98),smoothstep(-1.88,-.2,v.y));
 base*=mix(vec3(1.),vec3(.58,.75,.24),smoothstep(.64,.77,noise(floor(v.xz*18.)*.1)+v.y*.32));
 }else if(id==2){base*=mix(vec3(.52,.39,.27),tex(2,uv),.74);}
 else if(id==9){base*=tex(3,uv);}
 else if(id==8){float f=1.-dot(uv,uv);if(f<=0.)discard;col=vec4(.048,.025,.06,f*min(.8,c.r));return;}
 else if(id==10){
 float d=length(uv); if(d>1.)discard;
 col=vec4(c,max(0.,1.-d)*max(0.,1.-d));return;
 }else if(id==12){
 float a=length(uv);if(a>.99||a<.83)discard;col=vec4(1.1,.82,.34,.94);return;
 }else if(id==13){
 if(length(uv)>.99)discard;
 col=vec4(c,clamp(1.1-length(uv),0.,1.));return;
 }
 bool lit=layer>2.5;
 float shade=lit?shadow(v):1.;
 if(id==4){
  vec2 p=floor(v.xz*25.)/25.;
  float ripple=noise(vec2(p.x*2.6,p.y*8.-t*2.4))*.65+noise(vec2(p.x*4.+.4*t,p.y*19.-t*3.7))*.35;
  float r2=noise(vec2(p.x*1.88-t*.33,p.y*7.2-t*2.1));
  vec2 st=gl_FragCoord.xy/res;
  vec3 reflection=texture(reflected,st+vec2((r2-.5)*.011,(ripple-.5)*.073)).rgb;
  vec3 w=mix(vec3(.046,.137,.139),vec3(.106,.345,.36),.62*r2+.27*ripple+.22*shade);
  w=mix(w,reflection,.34);w*=.86;
  if(!lit)w=vec3(.106,.303,.333)+ripple*.045;
  else{
  w*=mix(vec3(.51,.64,.71),vec3(.99,1.08,1.07),shade);
  float line=exp(-.26*pow(abs(p.x+1.3+.53*sin(p.y*2.)),2.));
  float glint=smoothstep(.76,.86,ripple+.043*r2)*(.04+1.86*line)*shade;
  w+=mix(vec3(1.,.95,.72),vec3(.44,.65,.91),eve)*glint*2.4;
  w+=vec3(.132,.156,.181)*smoothstep(.75,.83,r2)*shade;
  w*=mix(vec3(1.),vec3(.46,.60,.86),eve);
  }
  col=vec4(w,1.);return;
 }
 if(!lit){col=vec4(base,1.);return;}
 vec3 sun=sunDir();
 float diffuse=max(0.,dot(nor,sun));
 float backscatter=0.;
 if(id==6||id==7||id==5||id==14){
    diffuse=id==6?.55:.73;
    if(id==7){shade=mix(.76,1.,shade);diffuse=.79;}
    if(id==5||id==14){backscatter=.18*max(0.,base.g-base.b);shade=.32+.68*shade;}
 }
 vec3 amb=mix(vec3(.34,.395,.51),vec3(.225,.305,.53),eve);
 vec3 direct=mix(vec3(.91,.865,.706),vec3(.38,.49,.71),eve);
 float canopy=noise(floor((v.xz+vec2(-.3,.38)*v.y)*15.)/31.+vec2(2.1,-.81));
 float dapple=mix(.57,1.12,smoothstep(.21,.59,canopy));
 shade*=mix(1.,dapple,smoothstep(3.5,7.,abs(v.x))*.78);
 vec3 lighting=amb+(.095+diffuse)*direct*shade+backscatter;
 lighting+= (.098+eve*.77)*(lamp(vec3(-4.35,1.55,1.13),1.35,.95)+lamp(vec3(4.35,1.55,-1.12),1.35,.95)+lamp(vec3(9.39,1.4,-4.62),.72,1.)+lamp(vec3(-13.84,1.7,-5.6),1.5,1.3)+lamp(vec3(15.5,1.55,-3.9),1.,1.12));
 if(id==0||id==1||id==5||id==14){
 float edge=smoothstep(1.95,5.9,v.z);lighting*=mix(vec3(1.),vec3(.59,.65,.77),edge);
 }
 vec3 tint=base*lighting;
 if(id==7)tint=base*(mix(vec3(.97,.92,.91),vec3(.65,.681,.94),eve)+.068*shade);
 if(id==11)tint=c;
 if(id==6&&base.r>.68&&base.r>1.7*base.b&&base.g>.43)tint+=vec3(.26,.12,.02)*eve;
 if(id==6&&abs(v.z+5.34)<.01){
  vec2 local=(uv*vec2(1448.,1086.)-vec2(349.,367.))/vec2(197.,173.);
  if(abs(local.x)<1.016&&abs(local.y)<.19&&base.r>.21&&base.r>1.45*base.b&&abs(local.x)>.32)tint+=vec3(.96,.49,.114)*eve;
 }
 float z=cam.z-v.z;
 float fog=1.-exp(-max(0.,z-1.7)*.043);
 vec3 fogC=mix(vec3(.759,.834,.868),vec3(.205,.316,.54),eve);
 tint=mix(tint,fogC,fog);
 col=vec4(tint,1.);
}
`;
const postV=`#version 300 es
out vec2 st;
void main(){st=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(st*2.-1.,0.,1.);}
`;
const postF=`#version 300 es
precision highp float;
in vec2 st;
uniform sampler2D pic,deep;
out vec4 col;
`+sharedGL+`
float rand(vec2 a){vec3 p=fract(a.xyx*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float depthAt(vec2 uv){return 800./(200.-192.*texture(deep,uv).r);}
float blur(float d){return smoothstep(1.45,13.,abs(d-foc))*(d>foc?5.7:10.2);}
void main(){
 vec3 src=texture(pic,st).rgb;
 if(layer<2.5){col=vec4(src,1.);return;}
 float dp=depthAt(st),bf=blur(dp),w=1.;
 vec2 px=vec2(res.y/800.)/res;
 vec3 clr=src,bloom=max(vec3(0.),src-.72)*.8;
 if(bf>.35){
  vec2 dir=vec2(.7,.71);
  for(int i=0;i<22;i++){
   dir=mat2(-.737,.676,-.676,-.737)*dir;
   vec2 uv=st+px*dir*(bf*sqrt((float(i)+.9)/22.));
   float d=depthAt(uv);
   float a=d<dp-1.7?.08:1.;
   clr+=texture(pic,uv).rgb*a;w+=a;
  }
 }
 clr/=w;
 vec2 dir=vec2(.86,.5);
 for(int i=0;i<24;i++){
  dir=mat2(-.737,.676,-.676,-.737)*dir;
  vec3 s=texture(pic,st+px*dir*(2.+float(i)*.97)).rgb;
  bloom+=max(s-.70,vec3(0.))*max(.15,1.46-float(i)*.052);
 }
 clr+=bloom*.032;
 float stripe=st.x+.385*st.y+cam.x*.011;
 float band=exp(-pow(abs(stripe-.64)*5.,2.));
 float rays=(.73+.17*sin(stripe*67.)+.1*cos(stripe*121.));

 float blade=pow(max(0.,sin(31.*stripe - 1.4 +.08*sin(.32*t))),5.);
 float plume=pow(max(0.,sin(47.*stripe - .4)),6.);
 float haze=(.082+blade*.148+plume*.073)*band*(.24+st.y)*smoothstep(30.,44.,dp);
 clr+=vec3(1.,.814,.49)*haze*rays*(1.-eve);
 clr+=vec3(.085,.101,.087)*smoothstep(42.,55.,dp)*(1.-eve);

 vec2 a=st*2.-1.;
 float vignette=clamp(1.055-.181*dot(a,a)-.093*pow(a.y,4.),.51,1.);
 clr=(clr-.31)*1.108+.31;
 clr=mix(vec3(dot(clr,vec3(.273,.632,.095))),clr,.987);
 clr=clr*vignette+vec3(.014,.006,.012)+.016*(rand(gl_FragCoord.xy)-.5);
 col=vec4(clr,1.);
}
`;

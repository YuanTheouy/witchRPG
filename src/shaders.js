const sharedGL=`
uniform vec3 cam;
uniform bool indoor,mining,manor,chapel,cottage;
uniform float votive,doorNormal,ripeness;
uniform vec2 sill,innSill;
uniform float swing;
// x = full valley, y = chart camera, z = flood of western mist
uniform vec3 region;
uniform vec2 res;
uniform float t, eve, layer, lens, foc;
uniform highp int pass;
uniform vec2 right,angle;
uniform float reach,rain,flurry,snowpack;
float along(vec3 a){return dot(a.xz,vec2(-right.y,right.x));}
const int ROOF=15,STONE=16,BARK=17,LEAF=18,TWIG=19,TIMBER=20,LIMEWASH=40,CANVAS_CLOTH=41,LEADED=42,SHUTTER=43,MOON_CLOTH=44,TANKARD=45;
const int VERDIGRIS=47,ASHLAR=67,OPTIC=68,SHINGLE_BANK=69;
const int HERB=24,BLADE=25,BLOOM_HEAD=26,SPRIG=32,NEEDLE=33,GRASS=34,WHEAT=46;
const vec3 light=vec3(-.68,.77,-.57);
vec3 sunDir(){if(indoor)return normalize(vec3(-.38,.97,-.25));return normalize(mix(light,vec3(.54,.74,-.82),eve));}
vec3 shadowCoord(vec3 p){
 vec3 l=sunDir(),r=normalize(cross(l,vec3(0.,1.,0.))),u=cross(r,l);
 vec3 origin=region.x>.5||mining?vec3(cam.x,1.,cam.z):vec3(0,1,-4);
 vec3 v=p-origin;
 return vec3(dot(v,r)/mix(32.,79.,region.y),dot(v,u)/mix(25.,65.,region.y),-dot(v,l)/mix(65.,104.,region.y));
}
vec4 project(vec3 p){
 vec3 a=p-cam;
 float f=along(a),z=reach-dot(vec2(a.y,f),angle);
 vec2 plane=vec2(dot(a.xz,right)*res.y/res.x,angle.y*a.y-angle.x*f);
 return vec4(plane*(2.*reach/lens),(154.*z-1200.)/146.,z);
}
`;
const V=`#version 300 es
precision highp float;
uniform vec2 previewOffset;
layout(location=0) in vec3 pos;
layout(location=1) in vec3 norm;
layout(location=2) in vec3 uvKind;
layout(location=3) in vec3 tint;
out vec3 v,n,c;
out vec2 uv;
flat out highp int id;
`+sharedGL+`
// Only draw nearby blades. Lattice coordinates are in the world, so
// travelling, turning or zooming never slides the roots across the soil.
uniform highp sampler2D surface,sod;
uniform bool customMap;
uniform vec2 footfall[3];
// One travelling wind front for the verges, tall grass and wheat.
float windAt(vec2 p){
 float wave=t*1.52-dot(p,vec2(.92,.35));
 return sin(wave+.31*sin(p.y*.87))+.22*sin(1.84*wave+p.y*.43);
}
void tallGrass(){
 id=GRASS;n=vec3(0.,1.,0.);c=vec3(0.);uv=vec2(0.);
 vec2 cell=floor(cam.xz*4.)+vec2(gl_InstanceID%144,gl_InstanceID/144)-72.;
 vec3 r=fract(cell.xyx*vec3(.1031,.11369,.13787));
 r+=dot(r,r.yzx+19.19);r=fract((r.xxy+r.yzz)*r.zyx);
 vec2 p=(cell+.08+.84*r.xy)*.25;
 float dist=length(p-cam.xz);
 v=vec3(p.x,0.,p.y);
 gl_Position=vec4(2.,2.,2.,1.);
 if(dist>17.9)return;
 float lane,bank=0.;
 if(region.x>.5){
  vec4 field=textureLod(surface,(p+vec2(64.,48.))/vec2(128.,96.),0.);
  if(field.g<.536||field.a>.3||p.x>41.&&field.g<.76)return;
  lane=1.75-field.r*2.;
  // The town's green channel measures distance from the waterline.
  bank=1.-smoothstep(.56,.737,field.g);
 }else{
  if(abs(p.x)>23.9||abs(p.y)>11.9||abs(p.x)<4.65+.57*sin(1.07*p.y)+.13*cos(1.8*p.y))return;
  lane=abs(p.y-.12*sin(p.x*1.4));
  if(customMap){
   vec3 edit=textureLod(surface,(p+vec2(24.,12.))/vec2(48.,24.),0.).rgb;
   if(edit.b>.5||edit.r>.25&&edit.r<.76)return;
   if(edit.r>.76)lane=2.;
  }
 }
 if(lane<.721+.194*r.y)return;
 // Two scales of growth define stands and gaps. A broad patch determines
 // the family of grass, not a new random colour for every blade.
 vec2 cluster=vec2(textureLod(sod,p/11.7,2.).g,textureLod(sod,p/27.+.47,2.).g);
 float mass=smoothstep(.455,.754,dot(cluster,vec2(.34,.66)));
 float tuft=smoothstep(.236,.724,cluster.x);
 float verge=1.-smoothstep(.97,1.53,lane);
 float fill=mix(.10*tuft+.90*mass,mass*.42+.09*tuft,verge);
 fill+=bank*(1.-verge)*(.09+.21*tuft)*(1.-fill);
 float fade=(1.-smoothstep(13.,17.9,dist))*(1.-smoothstep(18.,29.,lens))*(1.-snowpack*.93);
 float growth=smoothstep(.032,.425,.021+.83*fill-.722*r.z)*fade*smoothstep(.725,1.12,lane);
 if(growth<.15)return;
 float family=textureLod(sod,p.yx/15.2+.164,2.).g;
 family=mix(family,.295+.354*cluster.x,.51*bank);
 float ripe=smoothstep(.46,.884,family);
 float row=0.;
 if(r.x<.135+.30*ripe)row=1.;
 if(r.y<.19+.31*bank&&fill>.42)row=2.;
 if(r.z<.094*fill&&family<.46)row=3.;
 float kind=floor(fract(r.x*8.23+r.z*.99)*4.);
 int j=gl_VertexID;
 float tip=j==2||j>=4?1.:0.,signX=j==0||j==3||j==5?-1.:1.;
 // Limit foreshortening at steep camera angles; a grazing card would
 // otherwise expose the atlas edge as a dark line across the ground.
 float a=(fract(r.z*3.61+r.x)-.5)*.47;
 vec2 side=vec2(cos(a),sin(a));
 float height=(.173+.251*fill+.048*tuft)*(.915+.18*r.y)*growth;
 if(row>=2.)height*=1.24+.26*bank;
 float width=(.168+.065*fract(r.x*7.1))*min(1.,.16+1.14*growth);
 vec2 drift=vec2(.135+.033*r.x,.034*r.z);
 // A gust rolls through the whole bed. At the feet only the tips part.
 if(layer>2.5)drift+=vec2(.081+.037*rain,.018)*windAt(p);
 vec2 push=vec2(0.);
 for(int k=0;k<3;k++){
  vec2 delta=p-footfall[k];
  push+=delta*(1.-smoothstep(.014,.266,dot(delta,delta)));
 }
 drift+=push*.79;
 height*=1.-min(.43,3.9*dot(push,push));
 vec2 xz=p+signX*width*side+tip*height*drift;
 v=vec3(xz.x,tip*(height+.024)-.024,xz.y);
 c=vec3(p,family);
 uv=vec2(kind+.5+signX*.49,row+1.-tip);
 gl_Position=project(v);
}
void main(){
 if(pass==7){tallGrass();return;}
 id=int(uvKind.z+.1);n=norm;v=pos;c=tint;uv=uvKind.xy;
 if(id==64)v.y=1.439+(pos.y-1.439)*(.227+.773*ripeness);
 if(id==WHEAT){
  vec2 root=tint.xz;
  c=vec3(1.,.979,.933)*tint.y;
  float flex=1.-uv.y,wind=layer>2.5?windAt(root):0.;
  float press=0.;
  vec2 part=vec2(0.);
  for(int k=0;k<3;k++){
   vec2 delta=root-footfall[k];
   float proximity=1.-smoothstep(.05,1.08,dot(delta,delta));
   part+=delta*proximity;
   press=max(press,proximity);
  }
  v.x+=flex*flex*(.049+(.041+.018*rain)*wind);
  v.z+=.016*flex*wind;
  v.xz+=flex*part*vec2(.439,.154);
  v.y*=1.-.632*press;
 }
 // Boat geometry uses a separate range so all parts including the rigging
 // share the same heave in the reflection, depth and colour passes.
 if(id==71||id==73||id==90){
  id=id==71?CANVAS_CLOTH:id-70;
  if(layer>2.5)v.y+=(.047+.027*rain)*sin(1.77*t+.27*pos.z+.19*pos.x)+.024*sin(3.16*t+.47*pos.x);
 }
 if(id>=100){
  float side=id>=300?-1.:1.;
  id=id%100;
  float angle=distance(sill,uv)<1.32?side*swing*1.39:0.;
  mat2 rot=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
  v.xz=uv+rot*(v.xz-uv);
  n.xz=rot*n.xz;
  uv=pos.xy;
 }
 if(id==31){
  float a=t*.476;
  mat2 spin=mat2(cos(a),sin(a),-sin(a),cos(a));
  vec2 hub=vec2(-6.3,.24);
  v.xy=hub+spin*(v.xy-hub);n.xy=spin*n.xy;id=TIMBER;
 }
 if(id==14){
  v.xz+=right*norm.x;
  n.x=0.;
  if(layer>2.5)v.x+=(.085+.16*rain)*sin(1.7*t+pos.x+.44*pos.z)*max(0.,norm.z);
 }
 if((id==LEAF||id==TWIG||id==NEEDLE)&&layer>2.5){
  v.x+=(.023+.05*rain)*sin(1.32*t+.93*pos.x+.55*pos.z)*min(1.,pos.y*.24);
 }
 if(layer>2.5&&(id==BLADE||id==SPRIG)){
  float flex=1.-uv.y;
  float breeze=windAt(pos.xz);
  v.x+=flex*flex*(id==SPRIG?.012+.019*rain:.016+.007*rain)*breeze;
  v.z+=flex*(id==SPRIG?.005:.013)*breeze;
 }
 if(pass==6)v.xz+=previewOffset;
 vec3 p=v;
 if(pass==1){gl_Position=vec4(shadowCoord(p),1.0);}
 else {if(pass==2)p.y=-3.4-p.y;gl_Position=project(p);}
}
`;
const dayGL=`// Light shafts use the same direction and shadow map as the surfaces.
// Project the high canopy onto the light's ground plane in world units.
uniform sampler2D townPaint;
float clearing(vec3 p){
 vec2 q=p.xz-p.y*light.xz/light.y;
 float stripe=q.x-.195*q.y;
 vec2 air=vec2(stripe/10.5+.511+.004*sin(.37*t),q.y/31.+.019*sin(.13*t));
 return textureLod(townPaint,air,0.).a;
}
float sunWeight(){return (1.-eve)*(1.-rain)*(1.-flurry)*(1.-region.y);}
`;
const F=`#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 v,n,c;
in vec2 uv;
flat in highp int id;
out vec4 col;
uniform sampler2D plants,reflected,mat,leaves,grainAtlas;
uniform sampler2DShadow shad;
uniform float dissolve;
uniform highp sampler2D behind;
uniform highp sampler2D surface,sod;
uniform bool customMap,scatter,softPaths;
uniform vec3 keyColor;
uniform int lightCount;
uniform vec3 streetLamps[12];
`+sharedGL+`
float h(vec2 a){
 vec3 p=fract(vec3(a.xyx)*vec3(.1031,.11369,.13787));p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);
}
`+dayGL+`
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
// Pixel ramps are applied to mip-filtered atlas samples. Fine contrast lives on edges.
float value(vec3 x){return dot(x,vec3(.27,.61,.12));}
vec3 groundCover(vec3 a){
 float tone=floor(clamp(value(a)*1.15,0.,.999)*6.)/5.;
 vec3 green=mix(vec3(.123,.233,.237),vec3(.393,.577,.387),min(tone*1.52,1.));
 green=mix(green,vec3(.778,.836,.43),max(0.,tone*1.85-.85));
 vec3 stone=mix(vec3(.245,.32,.332),vec3(.76,.777,.655),tone);
 vec3 ink=mix(stone,green,smoothstep(.012,.11,a.g-a.b));
 if(a.r-a.g>.09||a.b-a.g>.06)ink=mix(ink,a,.68);
 return ink;
}
// Four nearest cell centres. Only newly painted verges opt in to this filter.
float verge(vec2 p,float d,float original){
 vec2 q=(p+vec2(24.,12.))*2.-.5;
 vec2 f=fract(q);
 float strength=0.,lane=0.;
 for(int i=0;i<4;i++){
  vec2 offset=vec2(i%2,i/2);
  vec2 tile=texture(surface,(floor(q)+offset+.5)/vec2(96.,48.)).rg;
  vec2 weight=mix(1.-f,f,offset);
  float w=weight.x*weight.y;
  strength+=w*tile.g;
  lane+=w*(tile.r>.76?0.:tile.r>.25?1.:1.-smoothstep(.66,1.18,original));
 }
 if(strength<.001)return d;
 return mix(d,1.82-1.78*lane,smoothstep(.0,.27,strength));
}
// A continuous underpainting joins rooted blades, short turf and dirt.
// Each scale is sampled in world space so the palette crosses tile edges.
vec3 pasture(vec2 p,vec3 grass){
 float stand=texture(sod,p/27.+.47).g;
 float hue=.405*stand+.20*grass.g+.395*noise(p*.271);
 float sun=smoothstep(.174,.825,hue);
 // Larger, quieter shapes under the fine texture of the grasses.
 vec3 cool=vec3(.153,.326,.255),mid=vec3(.386,.54,.293),warm=vec3(.646,.717,.33);
 vec3 paint=mix(mix(cool,mid,smoothstep(.0,.57,sun)),warm,smoothstep(.48,1.,sun));
 float under=texture(sod,p.yx/6.51+.38).r;
 float d=(grass.r-.5)*.198+(under-.5)*.082;
 paint+=d*vec3(.962,.79,.44);
 paint+=vec3(.042,.053,.02)*smoothstep(.565,.735,grass.r);
 float pollen=smoothstep(.214,.615,grass.b)*smoothstep(.28,.52,stand);
 paint=mix(paint,vec3(.967,.927,.513),pollen*.33);
 return paint;
}
// Chip the corners and break up the rhythm of the path as it runs into the grass.
vec3 paving(vec2 p,out float meadowMask){
 vec2 u=floor(p*22.)/22.;
 vec2 street=vec2(u.x,u.y-.12*sin(u.x*1.4));
 float d=abs(street.y);
 if(customMap){
  vec2 cell=(p+vec2(24.,12.))/vec2(48.,24.);
  float tile=texture(surface,clamp(cell,0.,1.)).r;
  if(all(greaterThanEqual(cell,vec2(0.)))&&all(lessThan(cell,vec2(1.)))){
   float original=d;
   if(tile>.76)d=10.;
   else if(tile>.25)d=0.;
   if(softPaths)d=verge(u,d,original);
  }
 }else for(int i=0;i<3;i++){
  float x=i==0?8.42:i==1?-14.:16.;
  float lateral=abs(u.x-x-.11*sin(1.5*u.y));
  float lane=max(lateral,max(u.y,-u.y-6.2));
  if(lane<d){street=u.yx-vec2(0.,x);d=lane;}
 }
 if(u.y< -10.)d=10.;
 float tilled=0.,strandline=0.;
 bool track=false;
 if(region.x>.5){
  vec4 path=texture(surface,(u+vec2(64.,48.))/vec2(128.,96.));
  // On flat ground, cultivated soil is the fractional alpha range.
  // The mountain mask uses 1 and is shaded separately as rock.
  tilled=path.a*1.244*(1.-smoothstep(.81,.995,path.a));
  d=1.75-2.*path.r;
  track=path.b>.5;
  if(u.x>39.&&path.g<.771)
   strandline=smoothstep(39.,41.9,u.x)*(1.-smoothstep(.543,.722,path.g+.069*(noise(u*1.34)-.5)));
 }
 vec3 grass=texture(sod,p/11.7).rgb;
 vec3 meadow=pasture(p,grass);
 float strand=grass.r;
 float clump=noise(u*.57)+.27*noise(u*1.33);
 float border=d+.246*(noise(u*2.)-.5)+.445*(strand-.5)+.38*(grass.g-.5);
 meadowMask=smoothstep(.591,1.04,border);
 if(strandline>0.){
  float fleck=h(floor(p*21.));
  vec3 shingle=mix(vec3(.552,.489,.371),vec3(.875,.789,.603),.59*strand+.41*noise(u*4.86));
  shingle+=.13*(fleck-.5)+.061*step(.89,fleck);
  meadow=mix(meadow,shingle,strandline);
  meadowMask*=1.-.88*strandline;
 }
 if(tilled>0.){
  // Ground-level furrows fade into dry grass, then continuous meadow.
  float grit=noise(u*5.63);
  float coverage=smoothstep(.012,.97,tilled+.35*(strand-.5)+.19*(grit-.5));
  // Draw the lighter crest and the shadowed channels on the ground
  // itself. One period matches the planting pitch used by gardens().
  float row=fract((u.x-.038*sin(.98*u.y))/.606+.094*(grit-.5));
  float bank=smoothstep(.024,.384,min(row,1.-row));
  float pebbles=h(floor(u*19.));
  vec3 soil=mix(vec3(.537,.316,.191),vec3(.866,.564,.338),
    .48*bank+.28*grit+.12*strand+.12*pebbles);
  soil+=vec3(.131,.084,.046)*step(.935,pebbles);
  vec3 straw=mix(meadow,vec3(.706,.568,.291),.63+.21*grit);
  meadow=mix(meadow,straw,smoothstep(0.,.59,coverage));
  meadow=mix(meadow,soil,smoothstep(.17,.827,coverage));
 }
 if(border>1.13)return meadow;
 vec3 earth=mix(vec3(.513,.387,.246),vec3(.821,.69,.471),clump*.54+.34*strand);
 float fringe=smoothstep(.71,1.037,border);
 vec3 path=mix(earth,meadow*(.83+.17*fringe),fringe);
 if(track){
  if(u.x< -10.&&u.x> -34.&&u.y< -1.&&u.y> -17.){
   vec2 r=(u-vec2(-21.61,-8.932))*vec2(.81,1.);
   float grit=noise(u*3.4)+.35*h(u);
   float stones=smoothstep(.732,.886,grit)*(1.-fringe);
   path*=.791+.213*noise(u*1.42);
   path=mix(path,vec3(.646,.589,.485)*(.713+.47*strand),stones*.617);
   float damp=1.-smoothstep(.955,2.57,length(r)+.61*noise(u*2.3));
   path=mix(path,path*vec3(.566,.672,.779),damp);
  }
  float chips=noise(u*6.1)+.47*strand;
  path+=vec3(.059,.056,.034)*(smoothstep(.64,.91,chips)-.39)*(1.-fringe);
  return path;
 }

 vec2 grid=street*vec2(1.22,1.99)+vec2(.0,.5);
 float row=floor(grid.y);
 grid.x+=h(vec2(row,4.))+.06*(noise(u*3.)-.5);
 vec2 id=floor(grid),f=abs(fract(grid)-.5);
 float a=h(id),b=h(id+17.);
 vec2 trim=f-vec2(.45,.424)+.052*(vec2(a,b)-.5);
 float rim=max(max(trim.x,trim.y),trim.x+trim.y+.086)+.033*(strand-.5);
 if(rim<.026&&border<.767+.297*b){
  vec3 slab=mix(vec3(.612,.578,.504),vec3(.825,.772,.655),a);
  slab+=.113*(strand-.5)+.079*(noise(u*3.45)-.5);
  slab*=vec3(.94,.905,.892)*(.947+.098*h(u));
  float moss=smoothstep(.522,.872,border+.366*(strand-.5))*smoothstep(-.12,.025,rim);
  slab=mix(slab,meadow*.71,.83*moss);
  if(rim>-.028)slab*=fract(grid.y)<.31?1.08:.85;
  if(rim>.0)slab*=.79;
  path=slab;
 }
 return path;
}
float shore(vec2 p){
 if(region.x>.5)return (128.-texture(surface,(p+vec2(64.,48.))/vec2(128.,96.)).g*255.)/16.;
 float z=floor(p.y*2.)*.5;
 float k=z+.5;
 vec2 j=vec2(z,k);
 vec2 b=4.1+clamp((abs(j)-1.52)*.35,0.,2.1)+.26*sin(j*1.07)+.14*cos(j*1.8);
 vec2 offset=.72*sin((j+2.)*.41)*(1.-step(-2.,j));
 float f=fract(p.y*2.);
 return min(p.y+15.,mix(b.x,b.y,f)-abs(p.x-mix(offset.x,offset.y,f)));
}
float rings(vec2 p){
 vec2 u=p*1.07;
 vec2 cell=floor(u);
 float phase=fract(.97*t+h(cell));
 float r=length(fract(u)-.28-.44*vec2(h(cell+3.),h(cell+17.)));
 return (1.-smoothstep(.009,.042,abs(r-.28*phase)))*(1.-phase)*step(.48,h(cell+7.));
}
// Local UVs on the 3D shell. Snap in texture space, never on the screen.
// Mips keep distant eaves and high-contrast mortar from shimmering.
vec3 painted(vec2 tile,vec2 uv){
 vec2 world=fract(uv)*128.;
 float size=lens*(reach-dot(vec2(v.y-cam.y,along(v-cam)),angle))/reach;
 float level=clamp(log2(38.*size/res.y),0.,3.);
 float inset=exp2(ceil(level))*.5;
 vec2 pixel=mix(floor(world)+.5,world,smoothstep(.0,.9,level));
 vec2 at=(128.*tile+clamp(pixel,vec2(inset),vec2(128.-inset)))/256.;
 return textureLod(townPaint,at,level).rgb*(255./183.);
}
vec3 tex(int index,vec2 a){return texture(mat,(vec2(mod(float(index),2.),floor(float(index)/2.))+fract(a))*.5).rgb;}
// World-space stone courses continue across a stroke, including chunk edges.
// The mask chooses the dressed coping or a small return at an inside corner.
vec3 court(int mask){
 vec2 p=floor(v.xz*32.)/32.;
 float grain=h(p),lichen=noise(p*1.47);
 vec4 sides=vec4(uv.y,1.-uv.x,1.-uv.y,uv.x);
 float edge=2.;
 for(int k=0;k<4;k++){
  if((mask&(1<<k))!=0)edge=min(edge,sides[k]);
  if((mask&(16<<k))!=0)edge=min(edge,max(sides[k],sides[(k+1)%4]));
 }
 vec2 row=p*vec2(1.3333333,2.);
 row.x+=.5*mod(floor(row.y),2.);
 vec2 f=fract(row);
 float tone=h(floor(row));
 float joint=min(min(f.x*1.47,f.y),min((1.-f.x)*1.47,1.-f.y));
 vec3 rock=mix(vec3(.503,.505,.502),vec3(.713,.687,.608),tone);
 rock+=(lichen-.52)*.089+(grain-.5)*.076;
 if(joint<.064)rock*=.705;
 else if(joint<.103)rock*=f.y>.8?.91:1.073;
 if(lichen+.21*grain>.898&&joint<.16)rock=mix(rock,vec3(.424,.515,.276),.53);
 float rim=edge+.042*(grain-.5);
 if(rim<.365){
  float split=min(min(sides.x,sides.y),min(sides.z,sides.w));
  rock=mix(vec3(.686,.643,.544),vec3(.928,.863,.743),.51*h(floor(v.xz*2.))+.32*lichen+.17*grain);
  if(rim>.29)rock*=.65;
  else if(rim>.237)rock*=.86;
  else if(rim<.066)rock+=.103;
  else if(split<.034&&edge>.035)rock*=.72;
 }
 return rock;
}
// Stable in world space. The packed centre of a path or plank stays
// legible as the softer edges fill in. Vertical walls and glass stay bare.
vec3 settled(vec3 tint,vec3 base,vec3 normal,float shade,float meadow,vec3 lamps){
 if(snowpack<=0.||id==11||id==LEADED||id==9)return tint;
 float up=normal.y;
 bool canopy=id==LEAF||id==TWIG||id==NEEDLE;
 if(!canopy&&up<.16)return tint;
 vec3 grid=floor(23.*v)/23.;
 vec2 p=grid.xz+vec2(.42,-.59)*grid.y;
 float grain=h(p);
 float drift=.54*noise(p*1.27)+.25*noise(p*4.03)+.21*grain;
 float hold=smoothstep(.27,.93,up);
 float veil=.15;
 float amount=.98;
 if(id==0){
  hold=.26+.79*meadow;
  veil=mix(.22,.68,meadow);
 }else if(id==2&&abs(v.x)<4.55&&abs(v.z)<1.29&&v.y<.34){
  // The bridge is swept down the centre, leaving drifts by both ropes.
  float rim=smoothstep(.28,1.02,abs(v.z+.107*sin(1.7*v.x))+.27*(noise(grid.xz*1.88)-.5));
  hold*=.19+.84*rim;
  veil=.08+.36*rim;
 }else if(id==ROOF){
  // Exposed eaves and the lee faces keep some red tiles visible.
  hold=.50+.53*up;
  vec2 tile=floor(uv*vec2(4.11,4.36));
  drift+=.145*(noise(tile)-.47)-.24*(1.-smoothstep(0.,.57,uv.y));
  veil=.32;amount=.925;
 }else if(canopy){
  hold=smoothstep(-.08,.72,up)*(id==NEEDLE?.664:.89);
  drift+=.1*(noise(p*8.7)-.45);
  veil=.075;
 }else if(id==SPRIG||id==BLADE){
  hold*=.69;
 }else if(id==14){
  hold=.12+.71*smoothstep(.18,.67,value(base));
  veil=.14;
 }else if(id==21||id==23){
  hold*=id==23?.41:.57;
  veil=.25;amount=.79;
 }
 float cover=smoothstep(.61,.78,drift+.59*hold-.76*(1.-snowpack));
 cover=mix(veil*hold,1.,cover)*amount*smoothstep(0.,.24,snowpack);
 // Preserve small-scale relief and the amber falloff around the lanterns.
 float sun=clamp(.1+shade*(.35+.57*max(0.,dot(normal,sunDir()))),0.,1.);
 vec3 ice=mix(vec3(.596,.71,.846),vec3(1.,.983,.946),sun);
 ice=mix(ice,mix(vec3(.271,.357,.57),vec3(.642,.774,.943),sun),eve);
 ice*=.886+.115*clamp(value(base)*1.35,0.,1.)+.066*(grain-.42);
 ice+=vec3(.6,.71,.86)*step(.986,grain)*(.08+.12*sun);
 ice+=lamps*vec3(.89,.66,.32)*(.38+.62*eve);
 return mix(tint,ice,cover);
}
// World-locked flecks and fractured beds. The same surface continues over
// triangles of different sizes and over the broad chisel cuts in the face.
uniform vec4 pitLamps[24];
vec3 excavation(vec3 base,vec3 N,float shade){
 vec3 q=floor(v*34.)/34.;
 vec2 p=q.xz;
 vec2 plane=abs(N.y)>.72?p:vec2(q.x+q.z*.667,q.y);
 float grain=h(plane);
 float broad=noise(plane*1.54);
 float rough=noise(plane*5.61);
 float small=noise(plane*14.11);
 float mica=step(.935,grain)*smoothstep(.436,.71,rough);
 if(id==49){
  vec2 s=p*vec2(2.77,9.);
  float ripple=noise(s+vec2(t*.83,noise(p*3.-t*.83)*2.));
  float swirl=noise(p*vec2(1.32,4.18)-vec2(t*.39,.76*t));
  float crest=ripple*.63+swirl*.37;
  float gleam=smoothstep(.728,.81,crest);
  vec3 water=mix(vec3(.018,.063,.118),vec3(.072,.438,.475),.091+.73*swirl*swirl);
  water+=vec3(.21,.44,.49)*(.64*gleam+.17*smoothstep(.55,.77,crest));
  water*=.67+.23*noise(p*.863);
  water+=vec3(.58,.658,.651)*smoothstep(.836,.901,crest);
  float gold=exp(-1.88*abs(abs(p.x+.47*ripple)-1.75))*smoothstep(.39,.89,crest);
  water+=vec3(1.18,.593,.201)*gold;
  return water*(.31+.69*smoothstep(1.17,2.24,abs(p.x)));
 }
 if(id==51){
  float flow=noise(vec2(q.x*18.,q.y*2.4+t*4.8));
  float foam=1.-smoothstep(-.89,-.57,v.y);
  return vec3(.127,.329,.413)+vec3(.538,.609,.611)*(flow*flow+foam);
 }
 float detail=.898+.096*rough+.139*(grain-.5)+.141*(small-.5);
 if(id==47){
  float bed=noise(plane*vec2(2.1,6.3));
  float split=abs(fract(plane.y*1.73+.32*broad+.155*rough+.091*plane.x)-.5);
  float cut=smoothstep(.024,.076,split);
  float stripe=.55+.44*bed+.265*broad+.05*floor(rough*4.);
  base*=stripe*detail*(.665+.34*cut+.21*step(.45,split));
  base+=vec3(.127,.093,.061)*smoothstep(.731,.806,rough)+vec3(.172,.161,.13)*mica;
  base*=.49+.51*smoothstep(-.77,.37,v.y);
 }else if(id==48){
  float trail=1.-smoothstep(.81,2.182,abs(p.x)+.517*(rough-.5));
  float sand=.173+.32*noise(p*.53)+.326*trail+.143*broad;
  vec2 cell=p*vec2(1.37,1.94)+vec2(.107*broad,.196*rough);
  cell.x+=floor(cell.y)*.414;
  vec2 bevel=abs(fract(cell)-.5);
  float edge=max(bevel.x,bevel.y);
  float slab=smoothstep(.462,.493,edge)*smoothstep(.34,.73,noise(p*.694));
  base=mix(vec3(.276,.286,.359),vec3(.615,.495,.378),sand);
  base*=detail*(.88+.182*rough+.083*h(floor(cell))-.214*slab);
  base+=.074*mica;
  float rut=abs(abs(p.x)-.453+.082*(small-.5));
  base*=1.-.36*(1.-smoothstep(.017,.241,rut));
 }else if(id==50){
  base*=.74+.33*rough+.17*grain;
 }else if(id==52){
  base*=.89+.17*rough+.109*(grain-.5);
 }else if(id==11)return base;
 vec3 D=normalize(vec3(-.56,.84,-.37));
 float facing=max(0.,dot(N,D));
 float sky=(.217+.796*facing)*(.366+.634*shade);
 vec3 lit=vec3(.128,.172,.279)+vec3(.385,.518,.691)*sky;
 float fire=0.;
 for(int i=0;i<24;i++){
  vec4 source=pitLamps[i];
  vec3 ray=source.xyz-v;
  float d2=dot(ray,ray);
  if(d2>29.)continue;
  float strength=max(0.,1.-d2*.035)*source.w;
  float diffuse=max(0.,dot(N,ray)*inversesqrt(.015+d2));
  fire+=strength*(.527+.753*diffuse)/(1.171+.661*d2);
 }
 fire*=.986+.028*sin(t*7.046)+.017*sin(t*11.9+1.54);
 lit+=vec3(1.54,.977,.412)*fire;
 float water=(1.-smoothstep(2.82,5.62,abs(p.y+1.)))*(1.-smoothstep(7.46,11.87,abs(p.x)));
 lit+=vec3(.063,.372,.409)*water*(.86+.23*sin(p.x*2.1+p.y+t));
 vec3 color=base*lit;
 if(id==48){
  // Damp patches beside the pump and the river catch the lamps.
  float wet=smoothstep(.47,.769,noise(p*.813)+rough*.138);
  wet*=max(.264,1.-smoothstep(2.19,6.18,abs(p.y)));
  color+=wet*vec3(.29,.233,.15)*fire*(.42+rough);
  color+=wet*(vec3(.021,.078,.115)*(.34+small)+step(.78,small)*vec3(.087,.153,.177));
 }
 if(id==52)color+=vec3(.231,.247,.264)*pow(max(0.,dot(N,normalize(vec3(-.24,.973,.22)))),9.);
 if(id==50)color+=base*(.26+.202*facing+.04*sin(t+v.x*3.))+vec3(.38,.447,.476)*mica;
 color-=.743*max(color-.693,vec3(0.));
 float up=smoothstep(2.54,5.98,v.y);
 if(id==47)color*=1.-.614*up;
 float farAir=smoothstep(3.6,15.8,-along(v-cam))*(1.-region.y);
 return mix(color,vec3(.105,.163,.248),farAir*.53);
}
// Inlaid basalt, a woven aisle runner, cool leaded lights and warm wax.
// All patterns, including the reflected panes, are anchored in the hall.
vec3 audienceHall(vec3 base,vec3 N,float shade){
 vec3 q=floor(v*42.)/42.;
 vec2 p=q.xz;
 float grain=h(q.xy+q.z);
 if(id==56){
  float glass=.904+.14*grain+.132*noise(q.xy*6.);
  return base*glass*vec3(.946,.919,.965);
 }
 if(id==58)return base*(1.14+.065*sin(9.*t+v.x));
 if(id==59){
  float contour=noise(p*vec2(2.82,4.01))+.206*noise(p*6.86);
  base*=.763+.181*contour+.13*grain;
  if(fract(contour*5.43)<.115)base*=.802;
 }
 if(id==53){
  vec2 f=p*1.241;
  vec2 axis=abs(fract(f)-.5);
  float seam=max(axis.x,axis.y);
  float alt=mod(dot(floor(f),vec2(1.)),2.);
  float stone=noise(p*2.36)+.344*noise(p*9.78);
  base=mix(vec3(.276,.273,.354),vec3(.527,.485,.469),.196+.347*alt+.34*stone);
  base*=.859+.139*grain+.105*h(floor(f));
  if(seam>.472)base*=.527;
  else if(seam>.441)base*=1.186;
  float star=1.-axis.x-axis.y;
  if(star<.112)base=vec3(.713,.531,.286);
  float trim=abs(abs(p.x)-1.893);
  if(trim<.144||abs(p.y-3.751)<.137){
   base=vec3(.146,.163,.221);
   if(abs(trim-.109)<.019||abs(abs(p.y-3.751)-.108)<.019)base=vec3(.771,.553,.28);
  }
 }else if(id==54){
  float x=abs(q.x),z=q.z;
  vec3 gilt=vec3(.98,.676,.311),red=vec3(.729,.074,.156),deep=vec3(.301,.036,.089);
  float edge=1.389-x;
  float lozenge=abs(fract(z*1.683)-.5);
  float d=x+abs(z-1.427)*.73;
  float small=abs(fract(x*2.)-.5)+abs(fract(z*1.661)-.5);
  base=mix(red,deep,.107+.208*x);
  if(edge<.287){
   base=deep;
   if(edge<.044||abs(edge-.254)<.026||abs(edge-.146)+.211*lozenge<.074)base=gilt;
  }else if(abs(edge-.374)<.022)base=gilt;
  else if(d<.981){
   base=mix(deep,vec3(.103,.211,.323),step(d,.705));
   if(abs(d-.891)<.039||abs(d-.731)<.021||abs(d-.544)<.051||d<.123||x*.385+abs(z-1.427)<.061||x+.287*abs(z-1.427)<.061)base=gilt;
  }else if(small<.146)base=mix(red,gilt,.38);
  base*=.796+.21*grain+.103*noise(p*7.);
 }else if(id==57){
  base*=.846+.239*grain+.156*sin(26.*q.x);
 }else if(id==37){
  base*=mix(vec3(1.),painted(vec2(1.,0.),uv),.36)*(.838+.229*noise(vec2(q.x+q.z,q.y)*vec2(2.84,16.44))+.099*grain);
 }
 float facing=max(0.,dot(N,sunDir()));
 float occ=.429+.571*shade;
 vec3 illumination=vec3(.299,.294,.41)+vec3(.485,.489,.534)*(.349+.651*facing)*occ;
 float warm=0.;
 for(int i=0;i<10;i++){
  float s=mod(float(i),2.)*2.-1.;
  vec3 source=i<2?vec3(1.61*s,2.06,-3.11):i<4?vec3(s*2.68,1.748,-1.71):
   i<6?vec3(6.50*s,1.536,1.68):i<8?vec3(4.97+s*1.43,1.22,-1.42):
   i==8?vec3(-5.61,1.29,-1.08):vec3(0.,1.139,4.917);
  vec3 ray=source-v;
  float d=dot(ray,ray);
  float light=(.618+.429*max(0.,dot(N,ray)*inversesqrt(d+.016)))*max(0.,1.-d*.076);
  warm+=light*(i<6?1.06:.69)/(.611+d*.694);
 }
 warm*=.984+.021*sin(7.33*t)+.015*sin(11.851*t+v.x);
 illumination+=vec3(1.394,.722,.229)*warm;
 float window=exp(-.31*(q.z+4.782)*(q.z+4.782));
 illumination+=vec3(.127,.294,.516)*window;
 // Thin pools of blue light from the lancets, offset from the candles.
 vec2 k=p+q.y*vec2(.461,1.14);
 k.x+=.369*(k.y+4.704);
 float crossbar=abs(k.x)-4.;
 vec2 lane=abs(fract(vec2(crossbar,k.y*.634)+.5)-.5);
 float windowCast=(1.-smoothstep(.723,1.334,abs(crossbar)))*(1.-smoothstep(.93,2.68,abs(k.y+1.357)));
 windowCast*=.228+.772*smoothstep(.016,.079,min(lane.x,lane.y));
 illumination+=vec3(.261,.465,.722)*windowCast*max(0.,N.y);
 float screen=smoothstep(5.74,8.682,abs(v.x));
 float lip=smoothstep(3.44,6.04,v.z);
 illumination*=1.-.453*screen-.38*lip*(1.-screen);
 vec3 color=base*illumination;
 if(id==55){
  vec3 view=normalize(vec3(-right.y*angle.y,angle.x,right.x*angle.y));
  float gleam=pow(max(0.,dot(N,normalize(view+sunDir()))),9.);
  color=base*(.7*illumination+vec3(.107,.082,.079));
  color+=vec3(.438,.316,.173)*gleam;
 }
 if(id==53){
  float gloss=.286+.621*noise(p*2.061)+.099*grain;
  float wick=exp(-8.*pow(abs(abs(p.x)-2.68),2.))*exp(-.29*abs(p.y+.17));
  color+=gloss*(vec3(.324,.182,.064)*wick+vec3(.092,.213,.366)*windowCast);
 }
 color-=.796*max(color-.728,vec3(0.));
 return mix(color,vec3(.218,.236,.338),.107*smoothstep(2.,9.3,-along(v-cam)+2.));
}
// Amber sky, snow line and a ribbon of meltwater in the centre light.
// The lead, frame and stone reveals are meshes in front of this mosaic.
vec3 mountainGlass(vec2 pane,float grain){
 vec2 p=floor(pane*64.)/64.;
 vec2 ray=p-vec2(0.,4.822);
 float r=length(ray),angle=atan(ray.y,ray.x);
 float sector=angle*3.82;
 vec3 amber=vec3(1.338,.846,.289),pearl=vec3(1.274,1.148,.777);
 vec3 glass=mix(amber,vec3(.742,.211,.246),.292+.236*cos(floor(sector)*3.14)+.177*r);
 if(r>1.21)glass=mix(glass,vec3(.241,.477,.749),.67);
 if(r<.42)glass=pearl;
 float seam=min(abs(r-.41),abs(r-1.21));
 if(r>.42)seam=min(seam,abs(fract(sector+.5)-.5)*r*.238);
 float peak=4.604-1.129*abs(p.x+.044);
 float ridge=max(peak,3.867-.914*abs(abs(p.x)-1.282));
 float ridge2=2.79+.421*abs(p.x)+.252*sin(3.818*p.x);
 if(p.y<ridge){
  float ice=peak-.357-.212*cos(p.x*13.);
  glass=p.x<-.063?vec3(.204,.68,.759):vec3(.233,.367,.684);
  if(p.y>ice&&peak>3.701)glass=mix(pearl,vec3(.622,1.17,1.291),.56);
  seam=min(abs(ridge-p.y),abs(ice-p.y));
  if(p.y<ridge2){
   float bank=abs(p.x-.301*sin((p.y-2.72)*5.6))-.097-.259*max(0.,2.722-p.y);
   glass=bank<0.?vec3(.649,1.18,1.273):mix(vec3(.061,.286,.399),vec3(.153,.685,.563),fract(p.y*2.65+.767*abs(p.x)));
   seam=min(abs(bank),abs(p.y-ridge2));
  }
 }
 if(seam<.017)glass*=.273;
 return glass*(.891+.183*grain+.086*h(floor(p*8.)));
}
vec3 chapelLight(vec3 base,vec3 N,float shade){
 vec3 q=floor(v*48.)/48.;
 float grain=h(q.xy+q.z);
 vec2 p=q.xz;
 if(id==61)return mountainGlass(v.xy,grain)*mix(1.,.646,eve);
 if(id==56)return base*(.917+.159*grain)*mix(1.,.749,eve);
 if(id==58)return base*(1.13+.066*sin(8.91*t+v.x));
 if(id==60){
  vec2 tile=vec2(p.x+p.y,p.x-p.y)*.938;
  vec2 d=abs(fract(tile)-.5);
  float seam=max(d.x,d.y);
  float alt=mod(dot(floor(tile),vec2(1.)),2.);
  base=mix(vec3(.422,.379,.391),vec3(.766,.707,.631),.331+.166*alt+.294*noise(p*2.22));
  if(seam>.464)base*=.623;
  else if(seam>.427)base*=1.131;
  if(d.x+d.y>.848)base=vec3(.238,.323,.343);
  float border=abs(abs(p.x)-1.147);
  vec3 jade=vec3(.088,.298,.301),gold=vec3(.977,.692,.293);
  if(border<.144){
   base=jade;
   if(abs(border-.106)<.023||border+.219*abs(fract(p.y*1.728)-.5)<.051)base=gold;
  }
  vec2 centre=p+vec2(0.,1.433);
  float r=length(centre);
  if(r<.997){
   float theta=atan(centre.y,centre.x);
   float arch=abs(fract(theta*1.27324+.5)-.5)*.597;
   float petal=abs(r-.472)+arch;
   base=jade;
   if(petal<.253)base=mix(vec3(.243,.657,.645),vec3(.832,.753,.562),step(0.,sin(theta*4.)));
   if(r<.161||abs(petal-.254)<.035||abs(r-.904)<.034||abs(r-.767)<.018)base=gold;
  }
  base*=.867+.097*grain+.099*noise(p*5.28);
 }else if(id==37){
  base*=mix(vec3(1.),painted(vec2(1.,0.),uv),.45)*(.816+.211*noise(vec2(p.x+p.y,q.y)*vec2(2.3,15.2))+.098*grain);
 }else if(id==57)base*=.887+.109*grain+.091*cos(28.*p.x);
 float key=max(0.,dot(N,sunDir()));
 vec3 lum=vec3(.266,.282,.37)+vec3(.47,.459,.417)*(.41+.59*key)*(.38+.62*shade)*(1.-.41*eve);
 float warm=0.;
 for(int i=0;i<7;i++){
  float s=mod(float(i),2.)*2.-1.;
  vec3 source=i<2?vec3(s*1.72,1.893,3.31):i<4?vec3(s*5.013,2.66,1.972):
   i<6?vec3(s*2.703,1.22,4.077):vec3(3.558,1.35,2.407);
  vec3 ray=source-v;
  float d=dot(ray,ray);
  float k=i==6?.427+votive*.838:i<2?.602:.336;
  warm+=k*(.62+.44*max(0.,dot(N,ray)*inversesqrt(d+.021)))/(.524+.684*d);
 }
 lum+=vec3(1.347,.722,.264)*warm*(.968+.03*sin(7.313*t)+.022*sin(9.823*t+v.x));
 // Break up the pools of coloured light with the window's mullions.
 // Use world space so the patches stay put when the camera tracks.
 vec2 w=p+vec2(.286,-1.)*q.y;
 w.x+=.286*(4.816-w.y);
 float sun=(1.-smoothstep(1.417,1.862,abs(w.x)))*(1.-smoothstep(2.514,3.876,abs(w.y+.482)));
 vec2 lead=abs(fract(vec2(w.x*1.869,w.y*.732)+.5)-.5);
 sun*=.306+.694*smoothstep(.022,.1,min(lead.x,lead.y));
 float outer=1.-smoothstep(.448,.939,abs(abs(w.x)-3.61));
 outer*=1.-smoothstep(1.71,3.223,abs(w.y-1.052));
 vec3 panes=vec3(.184,.621,.798)*outer;
 panes+=mix(vec3(.326,.654,.9),vec3(1.022,.667,.229),smoothstep(-1.,1.,sin(w.y*2.19+w.x*1.67)))*sun;
 panes*=(1.-.7*eve)*(.212+.788*max(0.,N.y))*(.456+.544*shade);
 lum+=panes+vec3(.132,.283,.378)*smoothstep(2.92,5.471,q.z);
 lum*=1.-.35*smoothstep(3.65,6.,abs(p.x))-.3*smoothstep(2.8,5.64,-p.y);
 vec3 color=base*lum;
 if(id==60)color+=panes*.186+vec3(.283,.152,.035)*warm;
 if(id==55)color+=vec3(.42,.287,.103)*pow(max(0.,dot(N,normalize(vec3(-right.y*angle.y,angle.x,right.x*angle.y)+sunDir()))),9.);
 color-=.873*max(color-.691,vec3(0.));
 return color;
}
// A slice of the surrounding landscape, behind the round window.
vec3 meadowGlass(vec2 p,float grain){
 float u=p.x,y=p.y-3.065;
 vec3 sky=mix(vec3(1.51,1.187,.657),vec3(.447,.793,1.093),smoothstep(-.416,1.511,y));
 float dist=length(vec2(u+.369,y-.386));
 sky+=vec3(1.,.724,.339)*(.218/(.28+dist*dist)+.67*(1.-smoothstep(.29,.324,dist)));
 float ridge=.19*sin(u*3.17)+.163*cos(u*6.77)+.326*noise(p*4.38);
 if(y<ridge-.173)sky=mix(vec3(.253,.464,.492),sky,.432);
 if(y<-.367+.107*sin(u*3.)+.13*noise(vec2(u*26.,0.)))sky=vec3(.269,.416,.302)+.182*grain;
 if(y<-.568+.105*sin(u*2.41)+grain*.063)sky=vec3(1.26,.758,.224)*(.732+.462*grain);
 vec3 moon=sky*vec3(.192,.284,.577);
 if(dist<.321&&length(vec2(u+.479,y-.462))>.277)moon=vec3(1.312,1.166,.745);
 if(y>.39&&grain>.994)moon+=.63;
 return mix(sky,moon,eve)*(.932+.092*grain);
}
vec3 wovenMoon(vec2 p,float grain){
 vec2 d=p-vec2(0.,.741);
 float a=atan(d.y,d.x+.0001),r=length(d);
 float petal=abs(fract(2.54648*a+.5)-.5);
 float stitch=abs(fract(7.63944*a+.5)-.5);
 vec3 gold=vec3(1.128,.796,.374),rose=vec3(.661,.258,.367);
 vec3 cloth=mix(vec3(.187,.132,.307),vec3(.396,.203,.43),.36+.38*noise(p*1.72));
 if(r>1.916&&r<2.33)cloth=mix(rose,cloth,.624);
 if(abs(r-1.592)+petal*.74<.315)cloth=mix(rose,cloth,.43);
 if(abs(r-2.134)+stitch*.351<.118||abs(abs(r-1.592)+petal*.74-.316)<.034||
    abs(r-2.425)<.052||abs(r-2.334)<.025||abs(r-1.92)<.035||abs(r-1.172)<.024)cloth=gold;
 if(length(d+vec2(.156,.087))<.937&&length(d+vec2(-.214,.202))>.844)cloth=gold;
 vec2 star=abs(d-vec2(.467,-.076));
 if(min(star.x*.5+star.y,star.y*.45+star.x)<.206)cloth=gold;
 if(r<1.14&&grain>.995)cloth=gold;
 return cloth*(.812+.273*grain);
}
vec3 cottageLight(vec3 base,vec3 N,float shade){
 vec3 q=floor(v*48.)/48.;
 float grain=h(q.xy+q.z);
 if(id==62)return meadowGlass(q.xy,grain);
 if(id==65){
  vec2 d=q.xz-vec2(-3.938,-2.344);
  float ring=.5+.5*cos(length(d)*32.-t*3.8+noise(d*5.+t*.3)*3.);
  return mix(vec3(.025,.383,.417),vec3(.371,1.04,.797),.361*ring+.224*grain+.38*noise(d*6.-.27*t));
 }
 if(id==58)return base*(1.146+.072*sin(t*7.41+v.x));
 if(id==56)return base*(.729+.239*grain);
 if(id==63)base=wovenMoon(q.xz,grain);
 if(id==37){
  vec2 fibre=vec2(q.x+q.y,q.z+q.y);
  base*=mix(vec3(1.),painted(vec2(1.,0.),uv),.572)*(.768+.26*noise(fibre*vec2(19.7,2.1))+.152*grain);
 }else if(id==57)base*=.82+.17*grain+.121*cos(32.*q.x);
 else if(id==3)base*=.856+.144*grain+.093*noise(q.xy*2.);
 vec3 daylight=vec3(1.,.864,.614)*(1.-.846*eve);
 float key=max(0.,dot(N,normalize(vec3(.529,.839,.31))));
 vec3 light=vec3(.211,.198,.318)+vec3(.341,.331,.422)*(.44+.56*key)*(.55+.45*shade);
 vec3 lamp=vec3(0.);
 for(int i=0;i<7;i++){
  vec3 s=i==0?vec3(-3.94,1.27,-2.344):i==1?vec3(-3.94,1.048,-3.21):
   i==2?vec3(4.74,1.52,-1.21):i==3?vec3(-3.98,1.58,-.261):
   i==4?vec3(3.15,1.51,3.57):vec3(i==5?1.56:-1.56,1.556,-3.417);
  vec3 ray=s-v;
  float k=i==0?.896:i==1?1.164:.561;
  vec3 tint=i==0?vec3(.164,1.132,.894):vec3(1.182,.647,.263);
  lamp+=tint*(k+.032*sin(t*6.+s.x))*(.592+.408*max(0.,dot(N,normalize(ray))))/(.472+dot(ray,ray));
 }
 light+=lamp;
 vec2 ray=q.xz-vec2(0.,-3.757);
 light+=daylight*(.381+.168*max(0.,N.y))/(1.+.159*dot(ray,ray));
 // The round panes cast a slanting pool of light across rug and boards.
 vec2 w=vec2(q.x-.326*(q.z+4.81),q.z*.585+q.y-.323);
 float roundel=1.-smoothstep(1.511,1.856,length(w));
 vec2 slat=abs(abs(w)-.628);
 float lattice=smoothstep(.014,.112,min(slat.x,slat.y));
 light+=daylight*(.101+.405*lattice)*roundel*max(0.,N.y);
 vec3 tint=base*light+.046*lamp;
 if(id==55)tint+=vec3(.521,.351,.149)*pow(max(0.,dot(N,normalize(vec3(.33,.781,.65)))),9.);
 if(id==64)tint=mix(vec3(.261,.607,.222),base*vec3(1.23,1.12,.936),ripeness)*(.672+.343*grain+.179*key);
 return tint-.816*max(tint-.786,vec3(0.));
}
vec3 reveal(vec3 tint){
 if(dissolve<=0.)return tint;
 return mix(tint,texelFetch(behind,ivec2(gl_FragCoord.xy),0).rgb,dissolve);
}
void main(){
 float meadow=0.;
 vec3 base=c;
 if(scatter&&(id==3||id==14||id==HERB||id==SPRIG||id==BLADE||id==BLOOM_HEAD)){
  vec3 cell=texture(surface,(v.xz+vec2(24.,12.))/vec2(48.,24.)).rgb;
  if(cell.b>.5||(cell.r>.25&&cell.r<.76))discard;
 }
 if(id==WHEAT){
  vec4 grain=texture(grainAtlas,uv,-.18);
  if(grain.a<.34-.17*smoothstep(13.,35.,lens))discard;
  base*=grain.rgb/grain.a;
  float band=noise(v.xz*.836);
  base*=.895+.206*band;
  base+=vec3(.149,.145,.073)*smoothstep(.57,.91,v.y);
  base*=mix(vec3(.731,.714,.579),vec3(1.116,1.094,1.09),smoothstep(.14,.94,v.y));
  base=mix(vec3(.419,.388,.179),base,smoothstep(.0,.285,v.y));
 }
 float pigment=0.;
 if(id==BLADE||id==SPRIG||id==TWIG||id==NEEDLE){
  float row=id==BLADE?0.:id==SPRIG?1.:id==TWIG?2.:3.;
  vec4 brush=texture(leaves,vec2(uv.x,row+uv.y)*.25);
  if(brush.a<.384)discard;
  pigment=brush.r/brush.a;
  if(id==BLADE){
   float tip=1.-uv.y;
   base*=mix(vec3(.63,.79,.83),vec3(1.27,1.14,.91),tip)*(.776+.436*pigment);
   base+=vec3(.105,.081,.033)*smoothstep(.56,.86,pigment);
  }
 }
 if(id==14){
  vec2 grid=vec2(476.,318.);
  vec4 s=textureLod(plants,(floor(uv*grid)+.5)/grid,3.6);
  if(s.a<.43)discard;
  base*=groundCover(s.rgb/max(.55,s.a))*mix(.65,1.,smoothstep(.42,.89,s.a));
 }

 if(pass==5){col=vec4(keyColor,1.);return;}
 if(pass==1){if(id==4||id==8||id==10||id==12||id==13)discard;col=vec4(1.);return;}
 if(pass==2&&v.y< -1.69)discard;
 vec3 nor=normalize(n);
 if(id==GRASS){
  vec4 blade=texture(leaves,uv*.25,-.31);
  float edge=abs(fract(uv.x)-.5);
  if(blade.a<.39+.29*smoothstep(.29,.48,edge))discard;
  vec2 root=c.xy;
  vec3 coat=pasture(root,textureLod(sod,root/11.7,1.65).rgb);
  vec3 pigment=blade.rgb/blade.a;
  float tip=1.-fract(uv.y);
  float sun=smoothstep(.45,.88,c.z);
  vec3 stalk=mix(coat*vec3(.89,.97,1.01),coat*vec3(1.19,1.036,.779),sun);
  float rim=smoothstep(.24,.84,tip*.67+pigment.r*.33);
  base=stalk*(.789+.295*rim+.44*(pigment.r-.47));
  base+=mix(vec3(.094,.132,.096),vec3(.241,.185,.096),sun)*rim*rim;
  // Join the grass to the soil without outlining each bunch.
  base=mix(coat*.96,base,smoothstep(.0,.124,v.y));
  // Seed heads take the sunlight. Keep flowers in small local colonies.
  vec3 grain=mix(vec3(.69,.766,.462),vec3(.968,.752,.346),sun);
  base=mix(base,grain,smoothstep(.09,.77,pigment.g)*.7);
  if(pigment.b>.04){
   float garden=noise(root*.68);
   vec3 petal=garden<.34?vec3(.51,.53,.864):garden>.69?vec3(1.02,.523,.268):vec3(1.142,1.079,.846);
   base=mix(base,petal,smoothstep(.04,.59,pigment.b));
  }
 }else if(id==SPRIG){
  float sun=.406*noise(v.xz*.97)+.26*nor.y;
  float ramp=clamp(1.068*pigment+.226*(1.-uv.y)+sun-.617,0.,1.);
  ramp=mix(ramp,floor(ramp*6.)/6.,.48);
  vec3 dark=base*vec3(.34,.491,.581)+vec3(.005,.058,.092);
  base=mix(dark,base*vec3(1.295,1.143,1.024),ramp);
  base+=vec3(.174,.155,.087)*smoothstep(.713,.934,ramp);
 }else if(id==HERB){
  // Cool shadows meet a few warm leaf tips; keep the soil contact dark.
  vec2 u=v.xz+vec2(.32,-.57)*v.y;
  float light=.41*noise(u*3.73)+.21*noise(u*8.2)+.24*nor.y;
  light-=.097;
  float band=floor(5.*clamp(light,0.,.999))*.25;
  base=mix(base*vec3(.394,.547,.755)+vec3(.009,.062,.073),base*vec3(1.15,1.11,1.02),band);
  base+=vec3(.176,.148,.065)*smoothstep(.731,1.055,light);
 }else if(id==LEAF||id==TWIG||id==NEEDLE){
  vec3 p=floor(v*20.)/20.;
  vec2 u=p.xz+vec2(.41,-.83)*p.y;
  bool amber=base.r>base.g,pine=base.b>base.g*.65;
  float grain=noise(u*3.7),broad=noise(u*1.41);
  float edge=dot(nor,vec3(-.38,.916,.192));
  float level=.348+.318*edge+.259*(broad-.5)+.224*(grain-.5);
  if(id==TWIG||id==NEEDLE)level+=.491*(pigment-.477);
  if(pine)level+=.092*(noise(u*1.6)-.5);
  float q=floor(clamp(level,0.,.999)*6.)*.2;
  vec3 deep=amber?vec3(.408,.113,.089):pine?vec3(.069,.223,.237):vec3(.117,.332,.257);
  vec3 light=amber?vec3(.152,.181,.059):pine?vec3(.155,.185,.046):vec3(.182,.161,.051);
  base=mix(deep,base,min(1.,q*1.102))+light*max(0.,(q-.51)*1.754);
  if(id==TWIG||id==NEEDLE){
   float fleck=floor(clamp(pigment,0.,.999)*5.)*.25;
   base*=.727+.418*fleck;
   base+=vec3(.079,.064,.028)*smoothstep(.48,.75,level)*fleck;
   if(amber)base*=vec3(.966,.891,.837);
  }else base*=.81+.174*grain;
 }else if(id==BARK){
  vec2 bark=floor(vec2(v.x+.47*v.z,v.y)*19.)/19.;
  float stripe=noise(vec2(bark.x*7.+.46*sin(bark.y*2.),bark.y*.93));
  base*=(.835+.136*floor(stripe*3.3))*mix(vec3(1.),painted(vec2(1.,0.),bark*vec2(.39,.195)),.668);
  float moss=(1.-smoothstep(.17,.92,v.y))*(.49+.75*stripe);
  base=mix(base,vec3(.306,.389,.17),smoothstep(.53,.91,moss)*.62);
 }else if(id==ROOF){
  vec3 shingles=painted(vec2(0.),uv*vec2(.318,.359));
  vec2 cell=floor(uv*41.)/41.;
  float patina=.56*noise(cell*1.51)+.29*noise(cell*5.8)+.15*h(cell);
  float fade=smoothstep(.12,.87,patina);
  base*=shingles*mix(vec3(.793,.732,.766),vec3(1.237,1.295,1.15),fade);
  float growth=smoothstep(.652,.822,patina+.022*sin(cell.x*6.4));
  base=mix(base,vec3(.375,.444,.162)*shingles*(.767+.55*h(cell)),.82*growth);
 }else if(id==21){
  base=court(int(c.r+.5));
 }else if(id==22||id==23){
  vec3 p=floor(v*32.)/32.;
  vec2 face=abs(nor.y)>.5?p.xz:vec2(p.x+p.z,p.y);
  float grain=h(face);
  if(id==22){
   vec2 row=face*vec2(1.77778,4.);
   row.x+=.5*mod(floor(row.y),2.);
   vec2 f=fract(row);
   base*=.83+.32*h(floor(row))+.085*grain;
   if(f.x<.057||f.y<.105)base*=.566;
   else if(f.y>.82)base+=.098;
   else if(f.x>.93||f.y<.24)base*=.83;
   base*=.64+.36*smoothstep(.16,.55,p.y);
   if(noise(face*2.5)+.21*grain-.27*p.y>.768)base*=vec3(.694,.837,.493);
  }else{
   float phase=p.x+p.z;
   base*=.83+.235*h(floor(face*2.))+.09*grain;
   if(abs(nor.y)<.5&&fract(phase*2.)<.055)base*=.664;
  }
 }else if(id==SHINGLE_BANK){
  // Carry the beach colour over the first sloping triangles. Lower down
  // the shingle gives way to damp slate, barnacles and a tide mark.
  vec2 p=floor(v.xz*21.)/21.;
  vec2 wall=vec2(p.x+p.y*.7,floor(v.y*25.)/25.);
  float grit=h(wall),dry=smoothstep(-1.57,-.372,v.y+.235*(grit-.5));
  float cleft=noise(wall*vec2(2.72,1.68)+.39*noise(wall*4.2));
  float seam=step(.41,fract(wall.y*2.985+.29*cleft+.175*grit));
  vec3 stone=mix(vec3(.145,.241,.264),vec3(.552,.509,.426),dry);
  stone*=.557+.38*cleft+.254*grit+.112*seam;
  if(v.y>-.47)stone=mix(stone,paving(v.xz,meadow),smoothstep(-.47,-.013,v.y));
  base=stone;
 }else if(id==VERDIGRIS){
  vec2 patina=floor(v.xz*36.)/36.;
  float salt=noise(patina*4.68)+.26*h(patina);
  base*=.718+.469*salt;
  if(salt>.91)base+=vec3(.056,.114,.086);
  if(fract(v.y*8.)<.174)base*=.746;
 }else if(id==ASHLAR){
  // Unwrapped courses, with the seam at an integral number of blocks.
  vec2 p=floor(uv*vec2(16.,8.))/vec2(16.,8.);
  p.x+=.5*mod(floor(p.y),2.);
  vec2 f=fract(p);
  float grain=h(p),salt=noise(p*.92);
  base*=.795+.122*h(floor(p))+.117*salt+.104*grain;
  if(f.y<.08||f.x<.058)base*=.67+.14*grain;
  else if(f.y>.83)base+=vec3(.093,.088,.064);
  if(salt+.31*grain>.957)base=mix(base,vec3(.536,.464,.361),.33);
 }else if(id==28||id==29){
  vec3 voxel=floor(v*9.)/9.;
  vec2 rock=voxel.xz+vec2(.34,-.71)*voxel.y;
  float fold=noise(rock*.46)+.27*noise(rock*1.9);
  float seam=noise(vec2((rock.x+.4*rock.y)*1.02,voxel.y*2.29));
  float pale=floor((fold*.65+seam*.32+.16*nor.y)*5.)*.2;
  if(id==28){
   base=mix(vec3(.214,.256,.284),vec3(.677,.653,.556),pale);
   if(v.y>-.42){
    vec3 grass=texture(sod,v.xz/11.7).rgb;
    float lip=smoothstep(-.218,-.02,v.y+.19*(grass.r-.5)+.21*(grass.g-.5));
    base=mix(base,pasture(v.xz,grass)*(.64+.36*lip),lip);
   }
   // Rough retaining stones at West Bridge. Break the courses up with
   // turf spilling over the wall, wet stone below and lichens above.
   float quay=(1.-smoothstep(4.4,7.3,abs(v.x)))*(1.-smoothstep(4.,7.,abs(v.z)));
   if(quay>0.&&region.x>.5&&v.y<-.01){
    vec2 p=floor(vec2(v.z+.29*v.x,v.y)*25.)/25.;
    float growth=noise(p*2.58);
    vec2 g=p*vec2(1.46,3.43)+.13*growth;
    g.x+=.5*mod(floor(g.y),2.);
    vec2 f=abs(fract(g)-.5);
    float seam=max(f.x,f.y)+.032*h(p);
    vec3 brick=mix(vec3(.255,.279,.263),vec3(.723,.652,.509),.57*h(floor(g))+.43*growth);
    brick*=.88+.181*h(p);
    brick*=seam>.478?.53:fract(g.y)>.794?1.206:1.;
    float moss=smoothstep(.21,.43,growth+v.y*.61+.19*(h(p)-.5));
    brick=mix(brick,vec3(.188,.28,.117)*(.743+.44*h(p)),moss);
    base=mix(base,brick,quay*smoothstep(.067,.251,-v.y));
   }
   base*=.63+.37*smoothstep(-1.79,-.19,v.y);
  }else{
   vec3 shale=mix(vec3(.188,.239,.32),vec3(.674,.673,.645),pale);
   vec3 tundra=mix(vec3(.155,.328,.257),vec3(.566,.605,.33),pale);
   base=mix(shale,tundra,smoothstep(.41,.88,nor.y+.28*fold-.104*v.y));
   bool holy=v.z>19.&&v.x> -17.;
   float cap=smoothstep(.27,.48,(v.y-(holy?7.5:8.5))*.094+nor.y*.431+.33*fold-.18);
   base=mix(base,mix(vec3(.727,.816,.904),vec3(1.025,1.023,.948),pale),cap);
   if(holy)base*=vec3(1.09,1.046,.967);
  }
 }else if(id==STONE){
  vec2 face=abs(nor.y)>.5?v.xz:vec2(v.x+v.z,-v.y);
  base*=painted(vec2(1.),face*vec2(.273,.263));
 }else if(id==TIMBER){
  vec3 p=floor(v*30.)/30.;
  vec2 g=abs(nor.y)>.5?p.xz:vec2(p.x+p.z,p.y);
  float streak=noise(g*vec2(9.,1.93)+.228*sin(g.y*3.));
  vec3 oak=painted(vec2(1.,0.),uv);
  base*=mix(vec3(1.),oak,.77)*(.794+.254*streak+.093*h(g)+.095*max(nor.y,0.));
 }else if(id==MOON_CLOTH||id==TANKARD){
  // Woven crescent on the tavern sign and on its long hanging cloth.
  vec2 q=(floor(uv*vec2(32.,42.))+.5)/vec2(32.,42.);
  vec2 p=(q-vec2(.5,.484))*vec2(1.,1.33);
  float seam=min(min(q.x,1.-q.x),min(q.y,1.-q.y));
  float moon=step(length(p),.292)*step(.251,length(p-vec2(.123,-.098)));
  vec2 ray=abs(p-vec2(.161,-.069));
  float star=step(ray.x*.91+ray.y*.62,.058);
  float gold=max(moon,max(star,1.-step(.059,seam)));
  if(abs(p.x)+abs(abs(p.y)-.454)<.061)gold=1.;
  float fold=.898+.126*sin(q.x*13.)+.132*h(floor(q*35.));
  base=mix(c,vec3(1.65,1.123,.39),gold)*fold;
  if(id==TANKARD){
   // The projecting board shows a foaming tankard, visible from the bridge.
   vec2 u=p+vec2(.052,.011);
   vec2 cup=abs(u-vec2(0.,.059));
   float body=step(cup.x,.188)*step(cup.y,.23);
   float handle=abs(length((u-vec2(.2,.038))*vec2(1.04,.831))-.106);
   float rim=step(abs(cup.y-.186),.026);
   float foam=min(length(u+vec2(.079,.171)),length(u-vec2(.071,-.192)));
   vec3 oak=mix(vec3(.927,.393,.115),vec3(1.56,.871,.184),step(.26,fract(u.x*11.)));
   base=c*fold;
   if(handle<.029||seam<.055)base=vec3(1.32,.807,.292);
   if(body>.5)base=mix(oak,vec3(1.521,1.06,.473),rim);
   if(foam<.134||length(u+vec2(.151,.092))<.052)base=vec3(1.65,1.548,1.111);
  }
 }else if(id==SHUTTER){
  vec2 f=fract(uv*vec2(3.,7.));
  float lip=smoothstep(.171,.893,f.y);
  base*=.724+.461*lip+.124*step(.92,f.y);
  if(f.x<.12)base*=.644;
 }else if(id==CANVAS_CLOTH){
  vec2 cell=floor(uv*vec2(98.,32.));
  base*=.864+.118*h(cell)+.112*cos(cell.x*.45)+.085*step(.94,uv.y);
  base*=mix(vec3(1.),painted(vec2(0.,1.),uv),.46);
 }else if(id==LIMEWASH){
  // Limewash: broad stains in the plaster and cool wear at the base.
  vec2 p=floor(vec2(v.x+v.z,v.y)*26.)/26.;
  base*=painted(vec2(0.,1.),uv)*vec3(.997,.956,.906)*(.783+.315*noise(p*2.48)+.07*h(p));
  // On these wall faces uv.y starts at the upper edge. Let ambient
  // occlusion follow the actual eaves, including rotated houses.
  base*=.62+.38*smoothstep(.018,.201,uv.y);
  base*=.71+.29*smoothstep(.12,.97,v.y);
  // Chips of missing plaster expose the darker masonry at the damp foot.
  float age=noise(p*1.529)+.18*noise(p*8.62)-.23*min(v.y,2.);
  if(age>.581)base=mix(base,painted(vec2(1.),p*vec2(.327,.296))*vec3(.527,.388,.307),.686);
 }else if(id==0){
  base*=paving(v.xz,meadow);
 }else if(id==1||id==9){
  vec3 rock=tex(id==1?1:3,uv);
  base*=mix(vec3(.235,.255,.26),vec3(.64,.604,.50),floor(value(rock)*5.)*.22);
  base*=mix(vec3(.65,.77,.84),vec3(1.),smoothstep(-1.73,-.2,v.y));
 }else if(id==2){
  float grain=floor(value(tex(2,uv))*5.)*.2;
  base*=mix(vec3(.61,.396,.243),vec3(.857,.68,.48),grain);
 }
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
 if(id==30){
  vec2 u=floor(uv*vec2(53.,22.))/vec2(53.,22.);
  float t0=u.y-4.37*t;
  float fall=noise(vec2(u.x*10.2,t0*.92));
  float fine=noise(vec2(u.x*48.,t0*1.46));
  float streak=noise(vec2(u.x*17.+.18*sin(2.15*t+u.y),u.y*.71-t*2.65));
  float froth=min(abs(u.y-6.38),abs(u.y-13.14));
  float foam=1.-smoothstep(.29,1.47,froth+.57*fall-.52*fine);
  float pale=foam+.24*pow(abs(u.x),4.)+smoothstep(.51,.84,.53*streak+.34*fall+.28*fine);
  vec3 c=mix(vec3(.17,.494,.647),vec3(.533,.83,.847),.57*streak+.43*fine);
  c=mix(c,vec3(.947,1.,.967),min(1.,pale));
  col=vec4(reveal(c*mix(vec3(1.),vec3(.46,.66,.89),eve)),1.);return;
 }
 if(id==4){
  if(!lit){col=vec4(.275,.517,.534,1.);return;}
  vec2 p=floor(v.xz*21.)/21.;
  float bank=shore(p);
  // The harbour is far from the origin. Projecting world positions into
  // camera axes there turns a small pan into many metres of apparent flow.
  // Crossfade wave heights (never coordinates) through the river mouth.
  float sea=region.x>.5?smoothstep(29.,38.,p.x):0.;
  float swell=0.,ripple=0.;
  if(sea<1.){
   vec2 stream=vec2(dot(v.xz,right),along(v));
   stream=floor(stream*vec2(21.,14.))/vec2(21.,14.);
   if(region.x>.5){
    vec2 flow=normalize(mix(vec2(-.14,-1.),vec2(1.,.08),smoothstep(-1.,7.,p.x)*smoothstep(7.,14.,-p.y)));
    stream-=t*.558*vec2(dot(flow,right),dot(flow,vec2(-right.y,right.x)));
   }
   swell=noise(vec2(stream.x*1.53-.32*t,stream.y*8.-t*1.18));
   ripple=noise(vec2(stream.x*3.+t*.23,stream.y*17.-t*1.76));
  }
  if(sea>0.){
   // Long crests travel west into the harbour. Sample in fixed world
   // cells so the same patch of water survives a turn or a zoom.
   vec2 d=v.xz-vec2(44.,2.);
   vec2 wave=floor(vec2(dot(d,vec2(.723,.691)),dot(d,vec2(-.691,.723)))*vec2(21.,14.))/vec2(21.,14.);
   float lift=noise(wave*vec2(.58,1.34)-vec2(.12,.44)*t);
   float roll=noise(wave*vec2(1.67,5.26)+vec2(lift*.46-.124*t,lift*.74-1.253*t));
   float fleck=noise(wave*vec2(3.24,11.32)+vec2(.193*t,lift-1.641*t));
   swell=mix(swell,.87*roll+.13*lift,sea);
   ripple=mix(ripple,fleck,sea);
  }
  float edge=bank+.13*(swell-.48)+.05*sin(.98*t+p.y*2.);
  float shallows=1.-smoothstep(.2,2.1,edge+.84*(noise(p*1.81)-.5));
  float bed=floor(noise(p*.44)*5.)*.2;
  vec3 w=mix(vec3(.239,.474,.49),vec3(.322,.565,.542),bed);
  w=mix(w,vec3(.526,.684,.565),shallows);
  {
   vec2 st=gl_FragCoord.xy/res;
   float drops=rain>.01?rings(p)*rain:0.;
   vec3 reflection=texture(reflected,st+vec2((ripple-.5)*.006,(swell-.5)*.021+drops*.018)).rgb;
   w=mix(w,reflection,.217+.085*(1.-shallows));
   if(region.x>.5){
    float coast=smoothstep(42.,51.,p.x);
    // Separate the turquoise shallows from the wet line. Vary the depth
    // along the bank, so every inlet does not acquire the same bright rim.
    float shoal=noise(p*.648+vec2(.32,.17));
    float deep=smoothstep(.64,8.35,bank+.97*(shoal-.5));
    vec3 shoalColor=mix(vec3(.154,.506,.548),vec3(.227,.624,.623),shoal);
    vec3 water=mix(shoalColor,vec3(.075,.315,.472),deep);
    w=mix(w,water,.72*coast);
    if(coast>0.&&eve>.03){
     vec2 delta=p-vec2(42.72,-3.9);
     float scan=dot(delta,vec2(cos(t*1.37),sin(t*1.37)));
     float sweep=abs(dot(delta,vec2(-sin(t*1.37),cos(t*1.37))));
     float flash=smoothstep(1.,4.,scan)*(1.-smoothstep(.16,1.1+.11*max(0.,scan),sweep+.68*(ripple-.5)));
     w+=vec3(1.,.69,.235)*eve*flash*(.219+.623*step(.56,swell))*(1.-smoothstep(7.,15.,scan));
    }
    float wash=bank-.769+.129*(swell-.5)+.085*sin(t*1.29+p.y*1.174+shoal);
    float crest=1.-smoothstep(.044,.283,abs(wash));
    float lace=smoothstep(.29,.74,.55*shoal+.45*ripple);
    w+=coast*vec3(.32,.347,.281)*crest*(.054+.926*lace);
    w=mix(w,vec3(.196,.623,.701)+.105*bed,.7*region.y);
   }
   float under=1.-smoothstep(1.19,2.,abs(v.z));
   if(region.x>.5)under*=1.-smoothstep(4.,4.8,abs(v.x));
   w*=mix(vec3(.57,.741,.818),vec3(1.),shade*(1.-under));
   // Ease the fine highlights in and out, especially at grazing angles.
   float sheen=swell*.77+ripple*.23;
   float glint=mix(step(.827,sheen),smoothstep(.756,.91,sheen),sea)*(.25+.34*noise(p*.86))*shade*(1.-under);
   float sky=sunWeight()*clearing(v)*shade*(1.-under);
   float glitter=swell*.48+ripple*.52;
   w+=vec3(1.,.874,.564)*sky*(.061+.446*mix(step(.75,glitter),smoothstep(.71,.882,glitter),sea));
   w+=vec3(.85,.97,.845)*glint*(1.-rain);
   w+=vec3(.064,.083,.071)*mix(step(.765,ripple),smoothstep(.68,.883,ripple),sea)*shade*(1.-under);
   w+=vec3(.5,.6,.66)*drops;
   w=mix(w,w*vec3(.75,.823,.934),rain);
   w*=mix(vec3(1.),vec3(.426,.55,.814),eve);
  }
  float foam=1.-smoothstep(.021,.082,abs(edge-.389));
  foam+=.59*(1.-smoothstep(.017,.062,abs(edge-.63)))*step(.57,swell);
  foam*=1.-.84*sea;
  w=mix(w,vec3(.924,.96,.833),min(1.,foam*(.53+.31*shade))*(1.-.7*eve));
  col=vec4(w,1.);return;
 }
 if(id==66){
  vec2 p=floor((v.xz-vec2(31.,-22.))*54.)/54.;
  float wave=noise(p*8.+t*.619);
  float sparkle=.5+.5*sin(26.*length(p)+17.*wave+7.8*v.y+4.8*t);
  vec3 pool=mix(vec3(.065,.306,.357),c,.25+.591*wave);
  pool+=vec3(.414,.629,.641)*smoothstep(.84,.995,sparkle)*(.462+.532*wave);
  col=vec4(reveal(pool*mix(vec3(1.),vec3(.414,.548,.737),eve)),1.-dissolve);return;
 }
 if(cottage){
  col=vec4(reveal(cottageLight(base,nor,shade)),1.-dissolve);return;
 }
 if(chapel){
  col=vec4(reveal(chapelLight(base,nor,shade)),1.-dissolve);return;
 }
 if(manor){
  col=vec4(reveal(audienceHall(base,nor,shade)),1.-dissolve);return;
 }
 if(mining){
  col=vec4(reveal(excavation(base,nor,shade)),1.-dissolve);return;
 }
 if(indoor){
  vec3 q=floor(v*31.)/31.;
  float hearth=1.+.096*sin(t*7.8)+.066*sin(t*12.3+.9);
  float fire=hearth/(.77+.294*dot(v-vec3(5.05,.74,-3.38),v-vec3(5.05,.74,-3.38)));
  vec3 light=vec3(.308,.325,.436)+vec3(.41,.407,.374)*(.22+.78*max(0.,dot(nor,sunDir())))*(.27+.73*shade);
  light+=vec3(1.124,.591,.251)*fire;
  for(int i=0;i<6;i++){
   vec3 pos=i==0?vec3(-4.59,1.35,1.34):i==1?vec3(4.52,1.38,1.62):i==2?vec3(-2.93,1.46,-1.95):i==3?vec3(1.6,1.43,-1.95):i==4?vec3(-.72,2.86,-3.66):vec3(0.,2.,4.38);
   vec3 dist=v-pos;
   light+=vec3(.712,.563,.287)*(.961+.045*sin(6.*t+float(i)*4.)) /(.98+dot(dist,dist)*(i==4?.42:1.76));
  }
  float sky=exp(-.22*dot(v.xz-vec2(-5.88,-3.82),v.xz-vec2(-5.88,-3.82)));
  light+=vec3(.336,.633,.921)*sky;
  // Lattice cast from the window onto the floor, fixed in world space.
  vec2 pane=q.xz-vec2(-4.63,-2.43)-vec2(.62,1.)*q.y;
  pane.x-=pane.y*.57;
  float spill=(1.-smoothstep(.76,1.16,abs(pane.x)))*(1.-smoothstep(1.29,1.93,abs(pane.y)));
  vec2 lead=abs(fract(vec2(pane.x+.8*pane.y,pane.x-.8*pane.y))-.5);
  float glass=smoothstep(.024,.132,min(lead.x,lead.y))*smoothstep(.016,.095,abs(pane.x));
  light+=vec3(.25,.49,.72)*spill*(.26+.74*glass)*max(nor.y,0.);
  if(id==35){
   float f=fract(q.z*2.29),line=floor(q.z*2.29);
   float j=fract(q.x*.346+.33*line);
   float grain=noise(q.xz*vec2(1.37,21.8));
   base*=.729+.288*grain+.147*h(q.xz)+.102*noise(q.xz*2.);
   base*=.70+.30*smoothstep(0.,1.7,5.16-abs(v.z));
   if(f<.083||j<.016)base*=.43;
   else if(f>.928)base*=1.154;
   if(abs(j-.037)<.012&&(abs(f-.22)<.043||abs(f-.78)<.043))base*=.57;
  }
  if(id==36){
   vec2 u=abs(q.xz-vec2(0.,2.04));
   float edge=min(1.285-u.x,2.69-u.y),medal=u.x+.74*abs(u.y-.82);
   vec3 gold=vec3(.924,.678,.336),plum=vec3(.34,.084,.099);
   if(edge<.046||abs(edge-.228)<.03)base=gold;
   else if(edge<.19)base=mod(floor((u.x+u.y)*10.),3.)<1.?gold:plum;
   else if(abs(medal-.641)<.044||abs(medal-.434)<.023||medal<.084)base=gold;
   else if(medal<.59)base=vec3(.212,.352,.369);
   else if(u.x<.1||abs(u.x-.915)<.063)base=plum;
   if(edge>.27&&medal>.705){
    vec2 sprig=abs(fract((u-vec2(.2,.04))*vec2(2.16,2.27))-.5);
    if(sprig.x+sprig.y<.19)base=mix(base,gold,.28);
   }
   base*=.75+.275*h(q.xz);
  }
  if(id==37){
   base*=mix(vec3(1.),painted(vec2(1.,0.),uv),.43)*(.888+.224*noise(q.xz*vec2(1.48,20.)+q.y*18.5)+.076*h(q.xy+q.z));
  }
  if(id==38){
   float glitter=h(floor(v.xy*vec2(45.,72.)-vec2(0.,t*4.)));
   col=vec4(base*(.943+.085*glitter),1.);return;
  }
  if(id==39){
   vec2 pos=vec2(v.x-5.05,v.y-.22);
   float flame=noise(vec2(pos.x*9.,pos.y*3.1-t*3.7))+.39*noise(pos*16.-vec2(.28*t,t*5.8));
   float a=1.04-abs(pos.x)*.9-pos.y+.89*(flame-.71);
   if(a<0.)discard;
   col=vec4(mix(vec3(.984,.229,.042),vec3(1.53,1.21,.374),smoothstep(.04,.432,a)),1.);return;
  }
  float wall=smoothstep(5.15,8.28,abs(v.x));
  float edge=smoothstep(4.12,6.10,v.z);
  light*=1.-.56*wall-.44*edge*(1.-wall);
  float smoke=.123*smoothstep(1.9,10.,-along(v-cam)+3.);
  col=vec4(mix(base*light,vec3(.598,.388,.277),smoke),1.);return;
 }
 if(!lit){col=vec4(reveal(base),1.);return;}
 vec3 sun=sunDir();
 float diffuse=max(0.,dot(nor,sun));
 float backscatter=0.;
 if(id==14){
  diffuse=.73;backscatter=.18*max(0.,base.g-base.b);shade=.32+.68*shade;
 }
 if(id==WHEAT||id==BLADE||id==HERB||id==SPRIG||id==BLOOM_HEAD){
  diffuse=.54+.23*diffuse;
  shade=id==WHEAT?.53+.47*shade:.19+.81*shade;
 }
 if(id==LEAF||id==TWIG||id==NEEDLE){
  diffuse=.234+.513*diffuse;
  shade=.34+.66*shade;
 }
 float lampLevel=max(eve,max(.62*rain,.86*flurry));
 vec3 amb=mix(vec3(.543,.638,.761),vec3(.319,.386,.61),eve);
 vec3 direct=mix(vec3(.72,.634,.456),vec3(.38,.426,.61),eve);
 float canopy=noise(floor((v.xz+vec2(-.3,.38)*v.y)*12.)/29.+vec2(2.1,-.81)+.027*t);
 float cloud=noise(v.xz*.112+vec2(.045,.027)*t);
 float dapple=mix(.66,1.04,smoothstep(.263,.54,canopy));
 if(id==GRASS||id==0){
  // Sharper flecks on the lit shoulders of the lawns.
  float fleck=noise(floor(v.xz*21.)/12.+vec2(.066*t,.024*t));
  dapple+=.19*(smoothstep(.453,.735,canopy+.39*(fleck-.5))-.4);
 }
 shade*=mix(1.,dapple,smoothstep(3.5,8.,abs(v.x))*.71);
 shade*=mix(.62,1.,smoothstep(.29,.46,cloud));
 float sunPower=sunWeight();
 float sunGap=sunPower>.002?clearing(v):0.;
 // Cool the occluded planes. Openings carry more of the warm key light.
 amb*=mix(vec3(1.),vec3(.796,.839,.879),sunPower);
 direct*=mix(vec3(1.),vec3(1.04,.926,.788)*(.815+1.04*sunGap),sunPower);
 vec3 lighting=amb+(.087+diffuse)*direct*shade+backscatter*.5;
 lighting=mix(lighting,lighting*vec3(.66,.78,.879)+vec3(.04,.05,.065)*(1.-eve),rain);
 vec3 lamps=lamp(vec3(-4.35,1.55,1.13),1.35,.95)+lamp(vec3(4.35,1.55,-1.12),1.35,.95);
 if(customMap){
  for(int i=0;i<lightCount;i++)lamps+=lamp(streetLamps[i],.72,1.);
 }else lamps+=lamp(vec3(9.39,1.4,-4.62),.72,1.)+lamp(vec3(-13.84,1.7,-5.6),1.5,1.3)+lamp(vec3(15.5,1.55,-3.9),1.,1.12);
 lighting+=(.116+lampLevel*.69)*lamps;
 if(swing>0.){
  // Light from the occupied room falls across the opening stone steps.
  vec2 delta=(v.xz-sill)*doorNormal;
  float beam=1.-smoothstep(.35,.61,abs(delta.x-.09*delta.y));
  float strip=beam*smoothstep(-.11,.18,delta.y)*(1.-smoothstep(.56,1.91,delta.y));
  lighting+=vec3(1.,.544,.207)*swing*(strip*.884+.18/(1.+dot(delta,delta)))*exp(-1.52*abs(v.y-.16));
 }
 if(id==0||id==1||id==14||id>=HERB||id==LEAF||id==TWIG||id==BARK){
 float edge=region.x>.5?smoothstep(4.95,9.5,along(v-cam))*(1.-region.y):smoothstep(1.95,5.9,v.z);lighting*=mix(vec3(1.),vec3(.59,.65,.77),edge);
 }
 if(flurry>0.){
  float natural=((id>=HERB&&id<=GRASS)||id==WHEAT||id==LEAF||id==TWIG||id==14||id==0)?1.:.29;
  base=mix(base,mix(base,vec3(value(base)),.59*natural)*vec3(.85,.92,1.03),flurry);
  lighting*=mix(vec3(1.),vec3(.86,.946,1.06),flurry);
 }
 vec3 tint=base*lighting;
 if(id==27){
  float glint=step(.67,fract((uv.x-uv.y*.724)*4.05));
  float hearth=1.-smoothstep(2.2,3.4,length(v.xz-innSill));
  float paneLight=mix(.415,.679+.087*noise(floor(v.xy*8.)),hearth*step(.5,region.x));
  tint=mix(base*vec3(.88,.969,1.12)+vec3(.117,.128,.103)*glint,
    vec3(1.347,.916,.492)+vec3(.186,.148,.082)*glint,mix(paneLight,1.,lampLevel));
 }
 // Coarse panes of amber and sky glass under a narrow diamond lattice.
 // Fade out subpixel bars on the town map instead of flickering as it pans.
 if(id==LEADED){
  vec2 p=(floor(uv*vec2(28.,32.))+.5)/vec2(28.,32.);
  vec2 lead=vec2(p.x*2.6+p.y*2.1,p.x*2.6-p.y*2.1);
  vec2 d=abs(fract(lead)-.5);
  float rod=smoothstep(.396,.467,max(d.x,d.y));
  float seed=h(floor(lead));
  float edge=min(min(p.x,p.y),min(1.-p.x,1.-p.y));
  float reveal=.518+.482*smoothstep(0.,.136,edge);
  float hearth=1.-smoothstep(2.6,3.65,length(v.xz-innSill));
  float room=region.x>.5?hearth:.58;
  float warmth=.295+.422*room+.128*sin(floor(v.y*.79)*3.89);
  float fade=smoothstep(12.,31.,lens);
  vec3 cool=c*vec3(.697,.883,1.046)*(.935-.43*p.y)+vec3(.131,.147,.147)*seed;
  vec3 lit=mix(vec3(.677,.289,.102),vec3(1.52,1.111,.545),smoothstep(.04,.71,p.y));
  lit+=vec3(.187,.174,.096)*(seed-.4);
  float lighter=mix(warmth,.902+.09*room,lampLevel);
  tint=mix(cool,lit,lighter)*reveal*(1.-mix(.51*rod,.114,fade));
 }
 if(id==OPTIC){
  float phase=atan(v.z+3.9,v.x-42.72)-t*1.37;
  float focus=pow(max(0.,cos(phase)),6.);
  float rib=step(.83,fract(v.y*9.));
  tint=mix(vec3(.766,.398,.124),vec3(1.64,1.268,.531),.27+.37*sin(uv.y*3.14)+.36*focus);
  tint+=(.17+.24*eve)*focus+.19*rib;
 }
 if(id==11)tint=mix(vec3(.975,.855,.557),c,lampLevel);
 if((id==0||id==21)&&rain>.01){
  vec2 puddle=floor(v.xz*19.)/19.;
  float wet=smoothstep(.68,.745,noise(puddle*.85)+.12*noise(puddle*2.8));
  tint=mix(tint,vec3(.59,.736,.77)*(1.-.59*eve),.36*wet*rain);
  tint+=vec3(.32,.36,.34)*rings(puddle)*rain*(.24+.76*wet);
 }
 if(snowpack>0.)tint=settled(tint,base,nor,shade,meadow,lamps);
 float z=-along(v-cam);
 float fog=1.-exp(-max(0.,z-3.25)*(.034+.024*rain+.036*flurry)-.055*max(0.,z-9.));
 if(region.x>.5)fog*=1.-region.y;
 vec3 fogC=mix(mix(vec3(.601,.668,.64),vec3(.614,.739,.774),rain),vec3(.205,.316,.54),eve);
 fogC=mix(fogC,mix(vec3(.798,.868,.941),vec3(.214,.303,.506),eve),flurry);
 tint=mix(tint,fogC,fog);
 if(pass==6)tint=mix(tint,vec3(.48,.96,.8),.23);
 col=vec4(reveal(tint),1.-dissolve);
}
`;
const postV=`#version 300 es
out vec2 st;
void main(){st=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(st*2.-1.,0.,1.);}
`;
// Integrate only the short, hazy stretch of air in front of the surface.
// Quarter resolution keeps the cost independent of the geometry count.
const airF=`#version 300 es
precision highp float;
uniform highp sampler2DShadow shad;
uniform sampler2D deep,pic;
in vec2 st;
out vec4 col;
`+sharedGL+dayGL+`
void main(){
 float dp=1200./(300.-292.*texture(deep,st).r);
 vec2 plane=(st-.5)*res/res.y*lens/reach;
 vec3 right3=vec3(right.x,0.,right.y),toward=vec3(-right.y,0.,right.x);
 vec3 view=toward*angle.y+vec3(0.,angle.x,0.);
 vec3 up=vec3(-toward.x*angle.x,angle.y,-toward.z*angle.x);
 vec3 ray=right3*plane.x+up*plane.y-view;
 float start=reach-7.5;
 float end=min(reach+15.,dp);
 float len=max(0.,end-start);
 vec3 eye=cam+view*reach;
 vec3 delta=ray*(len/24.);
 vec3 p=eye+ray*start+delta*.5;
 vec3 sc=shadowCoord(p)*.5+.5;
 vec3 stepSC=shadowCoord(p+delta)*.5+.5-sc;
 float sum=0.,mist=0.;
 for(int j=0;j<24;j++){
  float hit=texture(shad,vec3(sc.xy,sc.z-.00077));
  float veil=smoothstep(-1.6,1.1,p.y)*(1.-smoothstep(4.6,8.8,p.y));
  float open=clearing(p);
  sum+=hit*veil*open;
  mist+=veil*(.28+.72*hit);
  p+=delta;sc+=stepSC;
 }
 // A broad warm halo, sourced only from bright surfaces such as
 // sunlit grass and windows. No halo pass over the text or the sky.
 float glow=0.;
 vec2 axis=vec2(1.,0.);
 for(int i=0;i<13;i++){
  vec2 at=st+axis*(1.1+float(i)*.69)*(res.y/210.)/res;
  vec3 ink=texture(pic,at).rgb;
  float source=dot(ink,vec3(.49,.44,.07));
  glow+=smoothstep(.59,.935,source);
  axis=mat2(-.737,.676,-.676,-.737)*axis;
 }
 col=vec4(min(1.,sum*len/156.),min(1.,mist*len/426.),glow/13.,1.);
}
`;
const postF=`#version 300 es
precision highp float;
in vec2 st;
uniform sampler2D pic,deep,streetPlate,sunAir;
uniform bool sunlit;
uniform float roomLight,doorShade;
uniform sampler2D walkers;
uniform ivec2 walkerGrid;
out vec4 col;
`+sharedGL+`
float rand(vec2 a){vec3 p=fract(a.xyx*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float depthAt(vec2 uv){return 1200./(300.-292.*texture(deep,uv).r);}
float cloudNoise(vec2 p){
 vec2 k=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(rand(k),rand(k+vec2(1.,0.)),f.x),mix(rand(k+vec2(0.,1.)),rand(k+vec2(1.)),f.x),f.y);
}
// Reconstruct the world position of the nearest visible surface. Mountain
// summits and the protected valley are outside the forest fog volume.
vec3 mists(vec3 color,float dp){
 vec2 plane=(st-.5)*lens*dp/reach*vec2(res.x/res.y,1.);
 float ahead=reach-dp;
 vec2 p=cam.xz+right*plane.x+vec2(-right.y,right.x)*(ahead*angle.y-plane.y*angle.x);
 float y=cam.y+ahead*angle.x+plane.y*angle.y;
 if(p.x> -14.&&p.x<51.&&p.y> -39.&&p.y<32.)return color;
 // At the edge of the sea the cleared depth buffer represents the sky,
 // not a vertical surface at the far clip plane. Blend both the last
 // water fragments and empty rays into the same band of marine haze.
 float coast=smoothstep(32.,46.,p.x);
 float horizon=max(smoothstep(67.,89.,p.x),
                   coast*max(smoothstep(40.,52.,p.y),smoothstep(51.,71.,-p.y)));
 float farSea=max(coast,smoothstep(31.,42.,cam.x)*(1.-region.y));
 // In the top-down chart the fog bank itself is a geographic landmark.
 horizon=max(horizon,farSea*smoothstep(105.,144.,dp))*(1.-region.y);
 float down=angle.x-(st.y-.5)*lens*angle.y/reach;
 float skyBand=smoothstep(.018,.32,down);
 vec3 sky=mix(vec3(.914,.896,.826),vec3(.554,.724,.783),skyBand);
 sky=mix(sky,vec3(.619,.717,.785),.69*rain);
 sky=mix(sky,vec3(.848,.892,.937),.62*flurry);
 sky=mix(sky,mix(vec3(.247,.327,.482),vec3(.132,.239,.362),skyBand),eve);
 if(horizon>=1.)return sky;
 vec2 wind=p*.141-vec2(.084,.046)*t;
 float cloud=cloudNoise(wind)*.56+.29*cloudNoise(wind*2.85+vec2(.1*t,0))+.15*cloudNoise(wind*6.4);
 float passS=smoothstep(13.,24.,p.y);
 float limit=mix(-36.3,-24.5,passS)+region.z*mix(5.4,7.35,passS);
 float west=(1.-smoothstep(limit-7.,limit+1.85,p.x+3.71*(cloud-.5)))*(1.-smoothstep(-18.,-14.,p.x));
 // The mist can surround the cottage without swallowing its doorstep.
 west*=smoothstep(4.1,9.8,length((p-vec2(-33.6,-36.))*vec2(1.,.91)));
 float north=(1.-smoothstep(-51.,-39.,p.y+4.25*cloud))*(1.-smoothstep(40.,56.,p.x));
 // A broken leading edge, then increasingly soft layers of mist.
 // Suppress high frequencies offshore as each pixel covers more sea.
 float offshore=p.x+4.75*(cloud-.5)+1.12*sin(p.y*.27);
 float sea=max(smoothstep(54.9,67.5,offshore),smoothstep(36.,52.,max(p.y,-p.y-8.))*smoothstep(38.,48.,p.x));
 float passCloud=passS*region.z*(1.-smoothstep(-19.3,-16.3,p.x+.85*(cloud-.5)));
 float density=max(max(west,passCloud),north)*(.59+.436*cloud);
 float veil=sea*mix(.636+.291*cloud,.59+.436*cloud,region.y);
 float low=1.-smoothstep(1.5,9.6,y);
 vec3 vapour=mix(vec3(.662,.781,.813),vec3(.971,.984,.926),cloud);
 vapour*=mix(vec3(1.),vec3(.291,.429,.641),eve);
 vec3 mist=mix(color,vapour,min(.984,density*low+.29*(1.-smoothstep(-64.,-51.,p.x))));
 vec3 seaTint=mix(sky,vapour,mix(.56*(1.-sea*.73),1.,region.y));
 float cover=min(.984,veil*low+.14*region.y*smoothstep(64.,85.,p.x));
 return mix(mix(mist,seaTint,cover),sky,horizon);
}
// Integrate dust only along the visible part of a shaft of light.
// Reconstruct the ray from the actual depth so a foreground prop occludes it.
vec3 pitAir(vec3 c,float depth){
 if(region.y>.98||depth>149.)return c;
 vec2 plane=(st-.5)*lens*vec2(res.x/res.y,1.);
 vec2 across=vec2(-right.y,right.x);
 vec3 eyePos=vec3(cam.xz+across*angle.y*reach,cam.y+reach*angle.x);
 vec3 ray=vec3((right*plane.x-across*plane.y*angle.x)/reach-across*angle.y,
               plane.y*angle.y/reach-angle.x);
 float up=clamp((eyePos.z-5.72)/max(.161,-ray.z),0.,depth);
 float down=min(depth,(eyePos.z+.5)/max(.161,-ray.z));
 if(down<=up)return c;
 float mist=0.,dust=0.;
 for(int j=0;j<5;j++){
  float k=(float(j)+.5)*.2;
  vec3 a=eyePos+ray*mix(up,down,k);
  vec2 p=a.xy+vec2(.573,-.178)*a.z;
  vec2 shaft=vec2(-15.62,-2.14);
  if(p.x>6.)shaft=vec2(9.7,-1.77);
  else if(p.x> -9.)shaft=p.y>6.?vec2(1.43,11.41):vec2(-1.44,-.822);
  vec2 d=(p-shaft)*vec2(.563,.357);
  float g=max(0.,1.-dot(d,d)*.348);
  float slit=.26+.74*cloudNoise(vec2(p.x*3.59+p.y*.93,p.y*.24+t*.046));
  mist+=g*g*slit;
  dust+=max(0.,1.-.194*dot(a.xy-vec2(-.54,-18.93),a.xy-vec2(-.54,-18.93)))*
    (1.-smoothstep(.58,2.35,a.z))*cloudNoise(a.xy*1.627+vec2(.235*t,a.z-t*.149));
 }
 float volume=min(1.,(down-up)*.148)*(1.-region.y);
 return c+volume*(vec3(.039,.061,.079)*mist+vec3(.078,.056,.037)*dust);
}
float streaks(vec2 p,float speed){
 p.x-=.29*p.y;
 p.y+=t*speed;
 vec2 coord=p/vec2(22.,89.);
 vec2 cell=floor(coord);
 float seed=rand(cell);
 vec2 f=fract(coord)*vec2(22.,89.)-vec2(2.+18.*seed,14.+57.*rand(cell+19.));
 return step(.45,seed)*step(abs(f.x),.69)*clamp(1.-abs(f.y)/10.,0.,1.);
}
// Shade the town beyond the open facade. World and room projections
// meet at the threshold. No translated screen-space character layer.
vec3 thresholdLight(vec3 color,float depth){
 color*=1.-doorShade;
 if(roomLight<=0.)return color;
 // Once inside, only the actual room geometry is visible. Do not sample
 // the frozen street or retain a vignette under the floor.
 if(indoor&&roomLight>=1.)return depth>149.?vec3(0.):color;
 // The two projections meet at half exposure. Ease the whole frame,
 // including the party, so silhouettes don't snap at the floor swap.
 float distanceToSill=abs(2.*roomLight-1.);
 float dip=1.-smoothstep(.0,1.,distanceToSill);
 ivec2 at=ivec2(st*vec2(walkerGrid));
 if(texelFetch(walkers,at,0).a>.9)return color*(1.-.46*dip);
 vec3 twilight=vec3(.256,.246,.282);
 if(!indoor)return color*mix(vec3(1.),twilight,dip);
 vec3 street=texture(streetPlate,st).rgb*twilight*dip;
 if(depth>149.)return street;
 return street+color*(1.-dip);
}
void main(){
 vec3 src=texture(pic,st).rgb;
 if(layer<2.5){col=vec4(thresholdLight(src,depthAt(st)),1.);return;}
 float dp=depthAt(st);
 // Keep the party, threshold and walkable tiles in one sharp plane.
 float span=dp-foc;
 float farField=indoor?smoothstep(3.6,10.,span)*.48:smoothstep(3.05,11.8,span);
 float nearField=smoothstep(2.05,indoor?6.:7.,-span);
 float amount=max(nearField,farField)*(1.-region.y)*texture(pic,st).a;
 vec2 px=vec2(res.y/780.)/res;
 // Atmospheric depth, with very little blur on the playable banks.
 vec3 clr=src;
 vec2 dir=vec2(.86,.5);
 vec3 bloom=vec3(0.);
 for(int i=0;i<12;i++){
  dir=mat2(-.737,.676,-.676,-.737)*dir;
  vec3 s=texture(pic,st+px*dir*(2.+float(i)*1.08)).rgb;
  bloom+=max(s-.765,vec3(0.));
 }
 if(amount>.01){
  vec3 soft=vec3(0.);
  for(int i=0;i<8;i++){
   dir=mat2(.7071,.7071,-.7071,.7071)*dir;
   soft+=texture(pic,st+px*dir*amount*(1.14+.46*float(i))).rgb;
  }
  clr=mix(src,soft*.125,.91*amount);
 }
 if(indoor){
  if(chapel||cottage)bloom*=.537;
  vec2 a=2.*st-1.;
  if(mining){
   bloom*=.85;
   clr=pitAir(clr,dp);
   clr=mix(clr,clr*vec3(1.073,1.046,1.011),smoothstep(.294,.758,clr.r));
   clr*=1.-.153*nearField*(1.-region.y);
  }
  vec3 outColor=(clr+bloom*.074)*clamp(1.063-.202*dot(a,a),.56,1.);
  col=vec4(thresholdLight(outColor+vec3(.012,.005,.019),dp),1.);return;
 }
 clr+=bloom*(.053+.029*eve);
 if(region.x>.5){
  float afternoon=(1.-eve)*(1.-flurry)*(1.-rain);
  float lum=dot(clr,vec3(.255,.65,.095));
  vec3 stage=mix(vec3(lum),clr,.967);
  stage*=mix(vec3(.726,.815,.935),vec3(1.096,1.031,.92),smoothstep(.206,.812,lum));
  stage+=vec3(.014,.009,.009);
  clr=mix(clr,stage,afternoon*(1.-region.y));
  clr*=1.-.215*nearField*(1.-region.y);
 }
 if(sunlit){
  vec3 air=texture(sunAir,st).rgb;
  float weight=(1.-eve)*(1.-flurry)*(1.-rain)*(1.-region.y);
  float veil=(.06+.172*air.g)*smoothstep(.28,10.4,span);
  vec3 veilColor=mix(vec3(.602,.653,.632),vec3(.898,.742,.518),air.r*.79);
  vec3 stage=mix(clr,veilColor,veil);
  float s=air.r/(.825+.763*air.r);
  vec3 radiance=vec3(1.,.836,.582)*(.334*s);
  float plane=smoothstep(-1.,3.84,span);
  stage+=radiance*(1.-.86*stage)*(.36+.64*plane);
  stage+=vec3(1.,.777,.54)*(.17+.34*air.r)*bloom*.138;
  stage+=vec3(.986,.791,.505)*air.b*(.448+.282*plane)*(1.-.78*stage);
  clr=mix(clr,stage,weight);
 }
 vec2 a=st*2.-1.;
 float vignette=clamp(1.055-(.092+.098*region.x*(1.-region.y))*dot(a,a),.66,1.);
 if(region.x>.5){
  clr=mists(clr,dp);
  clr=mix(clr,clr*vec3(1.032,1.057,1.016),region.y);
 }
 clr=clr*vignette+vec3(.012,.01,.027);
 if(rain>.01){
  vec2 p=floor(st/px)+vec2(cam.x*32.,-cam.z*21.);
  clr+=rain*vec3(.58,.72,.81)*(.395*streaks(p,422.)+.25*streaks(p*1.48,535.));
 }
 col=vec4(thresholdLight(clr,dp),1.);
}
`;

// Small synthetic sound effects. Both HTML and the optional recording use this cue list.
const Foley=(()=>{
  const rate=44100,bank=new Map();
  function cues(r){
    const a=[];
    for(let i=0;i<13;i++)a.push([.29+i*.168,'step']);
    for(const f of r.steps){
      const t=f.start+f.hit;
      function at(dt,id){a.push([t+dt,id])}
      switch(f.key){
        case '连锁闪电':case '雷枪':
          at(-.79,'cast');for(const b of f.blows)at(b.at-f.hit,'zap');break;
        case '吟唱':at(-.57,'cast');break;
        case '治疗术':at(-.15,'heal');break;
        case '突袭':at(-1.04,'rush');at(-.19,'blade');at(0,f.cover?'shield':'hit');break;
        case '贯阵突刺':at(-.28,'rush');at(0,'hit');at(.092,'steel');break;
        case '碎甲斩':at(-.17,'blade');at(0,'steel');break;
        case '追射':case '破咏箭':case '贯穿箭':at(-.27,'bow');at(0,'hit');break;
      }
    }
    return a;
  }
  function effect(id){
    if(bank.has(id))return bank.get(id);
    let seed=91;
    const out=new Float32Array(rate*1.65);
    function voice(start,len,f1,f2,amp,air=0,rise=.008){
      let phase=0,n=0;
      for(let j=0;j<rate*len;j++){
        const p=j/rate/len,i=Math.floor(start*rate)+j;
        const env=Math.min(1,j/(rate*rise))*Math.exp(-p*5.1);
        const f=f1*(f2/f1)**p;
        phase+=6.2831853*f/rate;
        seed=seed*16807%2147483647;
        n+=(seed/1073741824-1-n)*Math.min(1,6.28*f/rate);
        out[i]+=env*amp*(air?n*air:Math.sin(phase));
      }
    }
    if(id==='step'){voice(0,.15,152,61,.14);voice(0,.11,1250,330,.10,1)}
    if(id==='cast'||id==='heal'){
      [523.25,784,1046.5,1568].forEach((f,i)=>voice(i*.103,.92,f,f*1.004,.052,0,.06));
      voice(.01,.8,300,1200,.06,1,.23);
    }
    if(id==='bow'){voice(0,.21,355,130,.089);voice(0,.26,4000,800,.15,1)}
    if(id==='blade'||id==='rush'){voice(0,.41,540,4800,.46,1,.104);voice(.041,.26,132,54,.09,0,.061)}
    if(id==='hit'||id==='shield'||id==='steel'||id==='zap'){
      voice(0,.4,147,36,.26);voice(.002,.13,3570,450,.33,1,.001);voice(.01,.25,624,138,.28,1);
      if(id==='shield'||id==='steel'){
        let f=id==='shield'?723:430;
        [1,1.54,2.72,4.2].forEach((r,k)=>voice(.01,.92-k*.13,f*r,f*r*.97,.119/(k+1)));
      }
      if(id==='zap'){
        voice(0,.19,2810,117,.085);voice(.053,.21,4700,87,.21,1);voice(.07,.58,232,44,.36,1);voice(.03,.49,78,34,.12);
      }
    }
    bank.set(id,out);return out;
  }
  return {rate,cues,effect};
})();
let ctx,activeSound,cacheAudio=new Map();
function enableSound(){
  ctx??=new AudioContext();
  if(!activeSound){activeSound=ctx.createGain();activeSound.gain.value=.76;activeSound.connect(ctx.destination)}
  ctx.resume();
}
function playCues(reel,from,to){
  for(const [at,id] of Foley.cues(reel)){
    if(at<=from||at>to)continue;
    if(!cacheAudio.has(id)){
      const data=Foley.effect(id),b=ctx.createBuffer(1,data.length,Foley.rate);b.copyToChannel(data,0);cacheAudio.set(id,b);
    }
    const audio=ctx.createBufferSource();audio.buffer=cacheAudio.get(id);audio.connect(activeSound);audio.start();
  }
}
if(typeof module!=='undefined')module.exports=Foley;

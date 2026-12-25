// Render the tactical fork at fixed times. Requires Playwright, Chrome and ffmpeg.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {spawn}=require('node:child_process'),{once}=require('node:events'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright'),F=require('./sound.js'),R=require('./sequence.js');
const near=R.create(false),far=R.create(true),fps=30;
const cut=near.steps.find(s=>s.key==='贯穿箭').start;
function soundtrack(length,change){
  const samples=new Float32Array(Math.ceil(length*F.rate));
  const mix=(t,id)=>{
    const pcm=F.effect(id),off=Math.floor(t*F.rate);
    for(let i=0;i<pcm.length&&off+i<samples.length;i++)samples[off+i]+=pcm[i]*.76;
  };
  for(const [t,k] of F.cues(near))if(t<cut)mix(t,k);
  for(let i=0;i<6;i++)mix(cut+.16+.21*i,'step');
  for(const [t,k] of F.cues(far))if(t>=far.clash&&t<cut)mix(cut+change+t-far.clash,k);
  let a=0,b=0,seed=732;
  for(let i=0;i<samples.length;i++){
    seed=seed*16807%2147483647;
    a+=.075*(seed/1073741824-1-a);b+=.043*(a-b);
    const air=.052*(a-b)+.06*b;
    samples[i]=Math.tanh((samples[i]+air)*1.55)*Math.min(i/8900,(samples.length-i)/30500,1);
  }
  return Buffer.from(samples.buffer);
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
  const wav=path.join(os.tmpdir(),'witch-bridge-'+process.pid+'.pcm');
  let ff;
  try{
    const p=await browser.newPage({viewport:{width:1280,height:720}});
    p.on('pageerror',e=>console.error(e.message));
    await p.goto(pathToFileURL(path.join(__dirname,'西桥-一维战斗.html')).href+'#capture');
    await p.waitForFunction(()=>window.ready);
    const change=await p.evaluate(()=>changeLength),finish=2*cut+change-far.clash;
    const frames=Math.ceil((finish+2.71)*fps);
    fs.writeFileSync(wav,soundtrack(frames/fps,change));
    const video=path.join(__dirname,'西桥-一维战斗.mp4');
    ff=spawn(process.env.FFMPEG_PATH||'ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','png','-i','pipe:0',
      '-f','f32le','-ar',String(F.rate),'-ac','1','-i',wav,'-c:v',process.env.ENCODER||'libopenh264',
      '-threads','4','-g','60','-b:v','8400k','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-movflags','+faststart',video],{stdio:['pipe','inherit','inherit'],windowsHide:true});
    const done=once(ff,'exit');
    ff.stdin.on('error',e=>console.error(e.message));
    for(let i=0;i<frames;i++){
      const img=await p.evaluate(({t,cut,finish})=>{
        const alt=t>=cut;reel=reels[+alt];changing=alt;
        const here=alt?Math.min(t-cut+reel.clash-changeLength,cut-.0001):t;
        paint(here,Math.max(0,t-finish),alt?cut+changeLength-reel.clash:0);
        if(!window.output){
          window.output=document.createElement('canvas');output.width=can.width;output.height=can.height;
        }
        const a=output.getContext('2d');
        a.drawImage(can,0,0);a.drawImage(fx,0,0,can.width,can.height);
        return output.toDataURL('image/png').split(',')[1];
      },{t:i/fps,cut,finish});
      const data=Buffer.from(img,'base64');
      if(ff.exitCode!==null)throw Error('编码器意外退出');
      if(!ff.stdin.write(data))await once(ff.stdin,'drain');
      if(i%120===0)console.log(i,'/',frames);
    }
    ff.stdin.end();const [result]=await done;
    if(result!==0)throw Error('编码器返回 '+result);
    console.log(video,frames,frames/fps);
  }finally{
    if(ff&&!ff.stdin.writableEnded)ff.stdin.end();
    await browser.close();
    if(fs.existsSync(wav))fs.unlinkSync(wav);
  }
})().catch(e=>{console.error(e);process.exitCode=1});

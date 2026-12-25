// Run with node weather.test.cjs. Map data from before snowfall has no snow key.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const assert=require('node:assert/strict');
const source=fs.readFileSync(path.join(__dirname,'src','weather.js'),'utf8');
const button={lastElementChild:{},querySelector(){return this},setAttribute(k,v){this[k]=v}};
const env={assert,console,button,$:id=>{assert.equal(id,'weather');return button},sharedGL:'',
 clamp:(x,a,b)=>Math.min(b,Math.max(a,x)),mix:(a,b,q)=>a+(b-a)*q,setLayer:x=>assert.equal(x,3)};
vm.runInNewContext(source+'\n('+test.toString()+')()',env);
function test(){
 const label=()=>button.lastElementChild.textContent;
 function run(seconds,fps){
  for(let i=0;i<seconds*fps;i++){
   advanceWeather(1/fps);
   assert(rain>=0&&rain<=1&&flurry>=0&&flurry<=1&&snowpack>=0&&snowpack<=1);
   assert(!(rainy&&snowy))
  }
 }
 for(const fps of [20,30,60,120]){
  mapWeather({});assert.equal(label(),'晴');
  switchWeather();run(3,fps);assert.equal(label(),'细雨');assert(rain>.99);
  assert(!snowpack&&!flurry);
  switchWeather();run(1,fps);assert.equal(label(),'飘雪');
  assert(flurry>.88&&Math.abs(snowpack-.19)<.001);
  run(5,fps);assert(snowpack===1&&flurry>.99&&rain<.001);
  switchWeather();run(1,fps);assert.equal(label(),'晴');
  assert(flurry<.05&&snowpack>.6);
  run(2,fps);assert(!snowpack&&!flurry)
 }
 mapWeather({rain:true});assert.equal(label(),'细雨');assert.equal(rain,1);
 mapWeather({snow:true});assert.equal(label(),'飘雪');assert(!rain&&snowpack===1&&flurry===1);
 for(let i=0;i<14;i++){switchWeather();advanceWeather(.02)}
 run(4,60);assert(rainy&&rain>.99&&!flurry&&!snowpack);
 assert.equal(label(),'细雨');
 console.log('Weather cycle, ramp, thaw, rapid switching and legacy maps OK')
}

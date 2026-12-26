const w=require('./arena.js');
const perm=a=>a.length?a.flatMap(n=>perm(a.filter(y=>y!==n)).map(b=>[n,...b])):[[]];
const ps=perm([0,1,2,3]);
const mk=(i,j)=>{let t=w.team(i);let p=t.units.map(u=>u.slot);t.units.forEach((u,k)=>u.slot=p[ps[j][k]]);return t};
const calc=(perms,base)=>{
 let edges=0,draw=0,init=0,total=0,ch=0,deaths=0,spells={},stalls=0,margin=0;
 const tbl=Array.from({length:5},()=>[0,0,0]);
 const sample=[];
 for(let i=0;i<5;i++)for(let j=0;j<5;j++)if(i!==j)for(const l of perms)for(const r of perms){
  const a=mk(i,l),b=mk(j,r);
  let x=[];
  for(let f of [0,1]){
   const t=w.run([a,b],{first:f,fast:true});
   for(const [key,n] of Object.entries(t.uses))spells[key]=(spells[key]||0)+n;
   if(!base&&t.tally.chain>0&&l===0&&r===0)sample.push([i,j,f]);
   x.push(t.winner);
   if(t.end==='双方停手')stalls++;deaths+=t.units.filter(q=>!q.hp).length;ch+=+(t.tally.chain>0);
   draw+=+(t.winner===-1);init+=+(t.winner===f);total++;
   tbl[i][t.winner===-1?2:t.winner]++;
   margin+=Math.abs(t.left[0]-t.left[1]);
  }
  if(Math.abs(x[0]-x[1])===1&&Math.min(...x)>=0)edges++;
 }
 return {total,draw,init,reverse:edges,tbl,wr:tbl.map(([w,l,d])=>+((w+0.5*d)/(w+l+d)*100).toFixed(2)),stalls,ch,deaths,margin,spells,sample}
}
console.log(JSON.stringify(calc([0],false)))
console.log(JSON.stringify(calc([...ps.keys()],true)))

// node battle/arena-width-audit.cjs > battle/arena-width-data.json
const W=require('./arena.js'),L=require('./arena-width.js');
function audit(counter){
 const set=W.sets.map((_,i)=>L.perms.map((_,p)=>L.sample(W,i,p,counter)));
 const rows=Object.fromEntries(L.modes.map(m=>[m.id,{n:0,move:0,bump:0,wall:0,cut:0,dodge:0,idle:0,swap:0,react:0,double:0,outcome:0,edge:0,last:0,intercept:0}]));
 for(let i=0;i<set.length;i++)for(let j=i+1;j<set.length;j++)
  for(const a of set[i])for(const b of set[j])for(let f=0;f<2;f++){
   let base;
   for(const m of L.modes){
    const r=L.simulate(W,[a,b],m,f,true),t=r.tally,z=rows[m.id];
    if(m.id==='base')base=r.winner;
    z.n++;z.move+=t.displaced;z.bump+=t.crashes;z.wall+=t.wall;z.cut+=r.uses.cut||0;
    z.dodge+=r.uses.dodge||0;z.idle+=t.passes;z.swap+=r.uses.swap||0;
    z.react+=Number(t.counters>0);z.double+=Number(t.duels>0);
    z.outcome+=Number(base!==r.winner);
    z.edge+=Number(t.edge<=m.pad);z.last+=Number(t.edge===1);
    z.intercept+=Number(t.chain>0);
   }
  }
 return rows;
}
console.log(JSON.stringify({counter:audit(true),stock:audit(false),moon:audit('moon')},null,2));

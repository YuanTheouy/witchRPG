// Original low-resolution sprite sheets assembled from pixel motifs.
const dyes=[
 ['#57142b','#b41e36','#ed4444','#ff8362','#847797','#c8d3e2','#fff9df'],
 ['#233451','#3b657a','#649ca3','#b9dacc','#402637','#794334','#c7814c'],
 ['#51283c','#ab4b3d','#d77b47','#ffb674','#544045','#80605a','#c5ae8b'],
 ['#322448','#593b72','#965782','#eeaa96','#3f2430','#783532','#c36a3a'],
 ['#263540','#495066','#767b8d','#c5cfdb','#383347','#807050','#efc779'],
 ['#1a3946','#197364','#459882','#8ac59b','#9d562f','#e39442','#ffde74']
];
const pixelFrames=new Map();
function makeSprite(style,view,phase){
 const code=[style,view,phase].join('/');
 if(pixelFrames.has(code))return pixelFrames.get(code);
 let canvas=document.createElement('canvas');canvas.width=34;canvas.height=36;
 const c=canvas.getContext('2d'),a=style===0,back=view==='up',side=view==='right',u=phase===1||phase===3?1:0;
 const [sh,mid,lit,bright,h1,h2,h3]=dyes[style];
 const pal={k:'#21182b',q:'#38273b',b:'#693d36',e:'#ac663d',l:'#f6bc64',z:'#fff5bf',s:'#cc7555',p:'#ffb77b',i:'#ffdeac',w:'#fffce7',g:'#b8a5aa',n:'#384360',m:'#63759c',v:'#1d2943',d:'#201e36',r:sh,R:mid,h:lit,H:bright,'1':h1,'2':h2,'3':h3};
 const block=(x,y,w,h,col)=>{c.fillStyle=pal[col]||col;c.fillRect(x,y+u,w,h)};
 function rows(x,y,arr){
  arr.forEach((line,j)=>{for(let i=0;i<line.length;i++)if(line[i]!='.')block(x+i,y+j,1,1,line[i])})
 }
 // Boots, walking key poses, backpack, embroidered cloak.
 for(let f of [-1,1]){
   let s=phase==1?f:phase==3?-f:0;
   let x=14+(f>0?4:0)+(side?s*2:f*s),y=31+(s<0?-2:0)-u;
   block(x-1,y-2,4,6,'k');block(x,y-2,2,4,'n');block(x,y+1,2,2,'b');block(x,y,2,1,'e');
   block(x+(side?1:f>0?0:-2),y+2,4,2,'k');block(x+(side?1:f>0?0:-2),y+2,3,1,'b');
 }
 if(side){
  rows(3+(phase===1?0:1),20,['.........krRRRrk','........krRRRhrk','.......kRhhRRRrk','.....kkRhRRRrrk','....kRhhRRRrrrk','..kkhRRRRRrrrk','.kRhhRRRrrrrrk','kRRRRRrrrkkrk','.kllrbbkk..k','..kkk']);
  rows(11,20,['.kRRRRRRlrk','.kRhRrrnqlk','krRrrnvvnlk','kRrrnnnnqek','krbblbbbbbk','krqnqqqmnk','kqnnlddvqk','kqnnlddvnqk','kmnndddvvvk','kldddllleve','kkkkkkkkkkk']);
 }else{
  rows(7,20,['....krRRRRRrk....','...kRRhRRRRRrk...','..khhRRRRRRRrrk..','..kRrRRRRRrrRrk..','.khRrRRRRRrrRrrk.','.kRrrRRRRRrrRrrk.','khRrrRRRRRrrRrrrk','krRrRRRRRrrrRrrrk','krlhRRRrrrrrrllrk','.kkkrllllllrkkkk.']);
  if(!back){
   rows(10,21,['.kngnllnmnk.','kmnnvlnvdvnk','kmvvvlnvdvnk','knqdvlnvddqk','kqbbbzlbbbqk','kpbnvvvvnspk','kkmnvnnvnnkk','.knnvnnvdvk.','kmndvvvndvvk','kllleeellllk','kkkkkkkkkkkk']);
  }else rows(11,22,['...kllk...','..klRrlk..','.kRlHhrRk.','.kRrllrrk.','.kRrllrrk.','.krRllrrk.']);
 }
 if(style===2||style===5){
  rows(12,23,['.ggwgwg.','.gwwwwg.','.lebbll.','.ggwwgg.','ggwwwwgg','gwwwwwwg','wwwwwggg']);
 }
 // Scarf and face.
 rows(9,18,['.kRRRRRRRRRk.','kRhhHhhhhRRrk','kRRhhhhRRRrrk','.krRRRRRRrlk.','...krRRrrk...']);
 if(a)rows(9,19,['.ggwwwwwwg..','gwgggwwwggg.','.gghhhhgglk.','...krrRrlz..']);
 if(back)rows(9,10,['...kkkkkk...','..k223332k..','.k23333332k.','k2232222221k','k2322222211k','k2222222211k','k2221221221k','k1221221211k','k1211221111k','.k11111k1kk.','..kk..k.kk..']);
 else if(side){
  rows(10,10,['...kkkkkkkk..','..k33333322k.','.k2333322111k','k23223221sspk','k222321pikppk','k22121ppikpsk','k22221ppikpik','k22121spiiiik','k12121sspppk.','.k1111kbbbk..','..kk.kk......']);
 }else{
  rows(9,10,['...kkkkkkk...','..k3333322k..','.k333333322k.','k23222322211k','k222s21s1s21k','k221pkpikp12k','k221pkpikp11k','k22pspiiisp1k','k12kpiiiipk1k','k12.kssssk11k','.k1..kkkk.k1.','..k........k.']);
 }
 if(a){
  rows(2,0,['........kkkk................','.......klbbkk...............','......kknnnvvkk.............','......kdmnnnvvvk............','.......kmmnnvvvdk...........','......kmmnnvvvvvdk..........','.....klllnnvvvdddk..........','.....khhhlllllleeek.........','....kRRRhhRRRRRRRrrk........','..kklzllRlllhhhhllleekk.....','.klmmmnnnnnnnnnnnnvvvvvkkk..','kllnnnnnvvvvvvvvvvvvvdddllk.','.kkkeeeellllllllleeeekkkk...','....kkkkkkkkkkkkkkkkk.......']);
  rows(6,6,['..zl.','.zll.','wzlkl','lzlb.','.l...']);
 }else if(style===4){
   rows(9,6,['.....kRRk....','....khrk.....','...krlkk.....','..kmllmnk....','.kmwghmmnk...','kmwgggmnnnk..','klleeeeelllk.','kmmmnnnvvvkk.']);
 }else if(style===1||style===2){
   rows(9,8,['....kkk.....','..kHHhhhk...','.khhhhRRRk..','khhhRRRRRrk.','kRRRRrrrrrk.','klggwwwwwggk','.kggggggggk.']);
 }else if(style===3){
   rows(8,9,['....klllk.....','..kggwwwwgk...','.kgwwwwwwggk..','kggwggggggggk.','kgk1111111kgk.']);
 }
 pixelFrames.set(code,canvas);return canvas
}

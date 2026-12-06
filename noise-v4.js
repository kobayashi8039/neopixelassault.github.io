/* Neo Pixel Assault V4: approved native pixel assets and articulated boss poses.
   No external dependencies. Existing story, save IDs, HP and original retained assets are unchanged. */
const NOISE_V4 = (() => {
  'use strict';
  const records = [["crystalSerpent",48,48],["gold",24,24],["hopper",32,32],["kamikaze",24,24],["mineLayer",32,32],["mortar",32,32],["new_crawler",48,48],["new_maw",48,48],["new_prism",24,24],["new_serpent",32,32],["new_wraith",32,32],["orbiter",32,32],["prismTurret",48,48],["scout",24,24],["shieldMite",32,32],["splitter",48,48],["tank",32,32],["weaver",32,32],["avatar_fin",16,28],["avatar_head",32,36],["avatar_segment",26,24],["avatar_tail",18,30],["cruiser_body",40,64],["cruiser_claw",28,48],["cruiser_joint",20,22],["mother_cannon",28,44],["mother_hull",64,72],["mother_joint",20,22],["mother_subcore",24,36],["noiseCore_claw",24,42],["noiseCore_core",48,60],["noiseCore_joint",18,20],["noiseCore_shard",20,38]];
  const palette = ["#00000000","#100e1bff","#a18aa6ff","#69516eff","#d6c5ccff","#54223fff","#463651ff","#a33365ff","#fff0deff","#a68c75ff","#ef4889ff","#e4c9a3ff","#785125ff","#ffe48dff","#d99b3dff","#171020ff","#99819bff","#67506fff","#30243eff","#483452ff","#922e59ff","#cbb5bfff","#51213eff","#dc447fff","#ffe0dcff","#e5d0aeff","#2a223bff","#ff8fb6ff","#ff83a8ff","#a29283ff","#281525ff","#0d0b17ff"];
  const packed = 
    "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";
  // Small, bounded RFC1951 decoder for this embedded zlib stream only.
  function inflate(b64, size) {
    const input = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    const out = new Uint8Array(size); let bit = 16, pos = 0;
    const read = n => { let v = 0; for(let i=0;i<n;i++){if(bit >= (input.length-4)*8)throw Error('truncated V4 sprites'); v |= ((input[bit>>3]>>(bit++&7))&1)<<i;} return v; };
    function tree(lens) {
      const count=new Uint16Array(16), next=new Uint16Array(16), table=Array.from({length:16},()=>new Map());
      for(const l of lens)if(l)count[l]++;
      for(let i=1;i<=15;i++)next[i]=(next[i-1]+count[i-1])<<1;
      lens.forEach((l,s)=>{if(l)table[l].set(next[l]++,s);});
      return table;
    }
    function sym(t){let v=0;for(let l=1;l<=15;l++){v=(v<<1)|read(1);if(t[l].has(v))return t[l].get(v);}throw Error('invalid V4 Huffman code');}
    const lb=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258];
    const le=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0];
    const db=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577];
    const de=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
    let last=0;
    while(!last){last=read(1);const type=read(2);if(type===0){bit=(bit+7)&~7;const n=read(16), nn=read(16);if((n^nn)!==65535||pos+n>size)throw Error('invalid V4 stored block');for(let j=0;j<n;j++)out[pos++]=read(8);continue;}
      let lit,dist;
      if(type===1){lit=tree(Array.from({length:288},(_,i)=>i<144?8:i<256?9:i<280?7:8));dist=tree(Array(32).fill(5));}
      else if(type===2){const nl=read(5)+257,nd=read(5)+1,nc=read(4)+4, order=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15], cl=Array(19).fill(0);for(let j=0;j<nc;j++)cl[order[j]]=read(3);const ct=tree(cl),lens=[];while(lens.length<nl+nd){const s=sym(ct);if(s<16)lens.push(s);else {let n=s===16?read(2)+3:s===17?read(3)+3:read(7)+11;const v=s===16?lens[lens.length-1]:0;if(v===undefined||lens.length+n>nl+nd)throw Error('invalid V4 code lengths');while(n--)lens.push(v);}}lit=tree(lens.slice(0,nl));dist=tree(lens.slice(nl));}
      else throw Error('invalid V4 block');
      for(;;){const s=sym(lit);if(s<256){if(pos>=size)throw Error('V4 overflow');out[pos++]=s;continue;}if(s===256)break;const k=s-257;if(k<0||k>=lb.length)throw Error('invalid V4 length');const n=lb[k]+read(le[k]),d=sym(dist);if(d>=db.length)throw Error('invalid V4 distance');const back=db[d]+read(de[d]);if(back>pos||pos+n>size)throw Error('invalid V4 copy');for(let j=0;j<n;j++){out[pos]=out[pos-back];pos++;}}
    }
    let a=1,b=0;for(const v of out){a=(a+v)%65521;b=(b+a)%65521;}const want=(input[input.length-4]*16777216+input[input.length-3]*65536+input[input.length-2]*256+input[input.length-1])>>>0;
    if(pos!==size||((b*65536+a)>>>0)!==want)throw Error('V4 sprite checksum mismatch');return out;
  }
  const art = Object.create(null), previews=Object.create(null);
  function load() {
    const pixels=inflate(packed,records.reduce((n,[,w,h])=>n+w*h,0));let p=0;
    for(const [id,w,h] of records){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d'),im=g.createImageData(w,h);for(let i=0;i<w*h;i++){const c=palette[pixels[p++]];if(!c)throw Error('invalid V4 palette');const v=parseInt(c.slice(1),16);im.data[i*4]=v>>>24;im.data[i*4+1]=(v>>>16)&255;im.data[i*4+2]=(v>>>8)&255;im.data[i*4+3]=v&255;}g.putImageData(im,0,0);art[id]={cv,w,h,flash:spr2FlashOf(cv,w,h)};}
  }
  function enemyEntry(id, old) {
    const src=art[id]; if(!old)return {...src,w:Math.round(src.w*2/SPR2_SCALE),h:Math.round(src.h*2/SPR2_SCALE)};
    // Fit square V4 art into the legacy footprint; retain existing collision size.
    const ratio=old.w/old.h, w=Math.max(src.w,Math.ceil(src.h*ratio)),h=Math.max(src.h,Math.ceil(src.w/ratio));
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(src.cv,Math.floor((w-src.w)/2),Math.floor((h-src.h)/2));
    return {cv,flash:spr2FlashOf(cv,w,h),w:old.w,h:old.h};
  }
  function part(g,id,x,y,s,rot=0,flip=false,alpha=1,flash=false){const e=art[id];if(!e)return;g.save();g.imageSmoothingEnabled=false;g.globalAlpha=alpha;g.translate(Math.round(x),Math.round(y));if(rot)g.rotate(rot);if(flip)g.scale(-1,1);g.drawImage(flash?e.flash:e.cv,-Math.round(e.w*s/2),-Math.round(e.h*s/2),Math.round(e.w*s),Math.round(e.h*s));g.restore();}
  const wave = (b,t=state.time) => t*0.047+(b.strafePhase||0);
  function cruiserPos(b,s,t=state.time){const a=wave(b,t);return {x:b.x+s*(63+Math.sin(a)*9),y:b.y+18+Math.cos(a+s*.5)*10};}
  function motherPos(b,p,t=state.time){const a=t*.037+(p.dx<0?0:Math.PI);return {x:b.x+p.dx+Math.sin(a)*5,y:b.y+p.dy+Math.cos(a)*7};}
  function corePieces(b,t=state.time){const phase=b.phase||1, a=t*(phase===3?.055:phase===2?.034:.019),r=phase===1?58:phase===2?81:69;
    const all=[];for(let i=0;i<4;i++){const ang=a+i*Math.PI/2;all.push({id:'noiseCore_shard',x:b.x+Math.cos(ang)*r,y:b.y+Math.sin(ang)*r*.65,rot:ang+Math.PI/2,s:phase===3?1.05:1.25});}
    if(phase<3)for(const side of [-1,1])all.push({id:'noiseCore_claw',x:b.x+side*(47+Math.sin(a*1.7)*7),y:b.y+34+Math.cos(a)*7,rot:side*(.24+Math.sin(a)*.25),s:1.5,flip:side<0});return all;
  }
  function chain(b,t=state.time){
    if(!b.v4Chain){b.v4Chain={t:-1,dir:0,points:Array.from({length:7},(_,i)=>({x:b.x,y:b.y-i*24,rot:0}))};}
    const c=b.v4Chain;if(c.t===t)return c.points;c.t=t;
    const old=c.points[0],dx=b.x-old.x,dy=b.y-old.y;if(Math.hypot(dx,dy)>.15)c.dir=Math.atan2(dy,dx)-Math.PI/2;
    c.points[0]={x:b.x,y:b.y,rot:c.dir};
    for(let i=1;i<c.points.length;i++){const p=c.points[i-1],q=c.points[i],vx=q.x-p.x,vy=q.y-p.y,len=Math.hypot(vx,vy);const ux=len>1e-3?vx/len:0,uy=len>1e-3?vy/len:-1;const x=p.x+ux*24,y=p.y+uy*24;const rot=Math.atan2(p.y-y,p.x-x)-Math.PI/2;c.points[i]={x,y,rot};}
    return c.points;
  }
  function moveAvatar(b){b.v4Age=(b.v4Age||0)+1;const t=b.v4Age;const dive=Math.pow(Math.max(0,Math.sin(t*.009)),8)*145;const tx=canvas.width/2+Math.sin(t*.017)*Math.min(200,canvas.width/2-65);const ty=(b.homeY||120)+Math.sin(t*.025)*32+dive;b.x+=(tx-b.x)*.055;b.y+=(ty-b.y)*.055;chain(b);}
  function drawCruiser(g,b,t){for(let i=0;i<2;i++){const side=i?1:-1,p=cruiserPos(b,side,t),status=b.parts?.[i],alive=!status||status.alive,angle=side*(.30+Math.sin(wave(b,t))*.24);part(g,'cruiser_joint',(p.x+b.x)/2,(p.y+b.y)/2,1.4,side*.8,false,alive?1:.3);part(g,'cruiser_claw',p.x,p.y,1.5,angle,side<0,alive?1:.3,alive&&status?.flash>0);}part(g,'cruiser_body',b.x,b.y,1.5,0,false,1,b.flash>0);}
  function drawAvatar(g,b,t){const ps=chain(b,t);for(let i=ps.length-1;i>=0;i--){const p=ps[i],id=i===0?'avatar_head':i===ps.length-1?'avatar_tail':'avatar_segment';if(i>0&&i<ps.length-1)for(const side of [-1,1]){const ang=p.rot+side*Math.PI/2;part(g,'avatar_fin',p.x+Math.cos(p.rot)*side*15,p.y+Math.sin(p.rot)*side*15,.85,ang,side<0);}part(g,id,p.x,p.y,i===0?1.6:i===ps.length-1?1.1:1.3,i===ps.length-1?p.rot+Math.PI:p.rot,false,1,b.flash>0);}}
  function drawMother(g,b,t){for(const p of b.parts||[]){if(!p.alive)continue;const q=motherPos(b,p,t),side=Math.sign(p.dx);part(g,'mother_joint',q.x-side*20,q.y-20,1.4,side*.75);}part(g,'mother_hull',b.x,b.y,2.1,0,false,1,b.flash>0);for(const p of b.parts||[]){if(!p.alive)continue;const q=motherPos(b,p,t);part(g,p.kind==='cannon'?'mother_cannon':'mother_subcore',q.x,q.y,p.kind==='cannon'?1.8:1.55,Math.sin(t*.035+p.dx)*.10,false,1,p.flash>0);}if(!b.centerOpen){g.save();g.strokeStyle='#6ee7ff';g.fillStyle='rgba(110,231,255,.12)';g.lineWidth=2;g.beginPath();g.arc(b.x,b.y+4,26+Math.sin(t*.12)*1.5,0,Math.PI*2);g.fill();g.stroke();g.restore();}}
  function drawCore(g,b,t){for(const p of corePieces(b,t)){if(p.id==='noiseCore_claw')part(g,'noiseCore_joint',(p.x+b.x)/2,(p.y+b.y)/2,1.2,p.rot);part(g,p.id,p.x,p.y,p.s,p.rot,p.flip,1,b.flash>0);}part(g,'noiseCore_core',b.x,b.y,(b.phase||1)===3?1.55:1.8,0,false,1,b.flash>0);if((b.phase||1)===3){g.save();g.strokeStyle='rgba(255,56,96,.5)';g.lineWidth=2;g.beginPath();for(let i=0;i<=16;i++){const a=i*Math.PI/8,r=78+Math.sin(i*13+t*.19)*6,x=b.x+Math.cos(a)*r,y=b.y+Math.sin(a)*r*.70;if(i)g.lineTo(x,y);else g.moveTo(x,y);}g.stroke();g.restore();}}
  const painters={cruiser:drawCruiser,avatar:drawAvatar,mother:drawMother,noiseCore:drawCore};
  function preview(id){if(!painters[id]||!art.cruiser_body)return null;if(previews[id])return previews[id];const cv=document.createElement('canvas');cv.width=340;cv.height=280;const g=cv.getContext('2d');const b={x:170,y:id==='avatar'?220:130,phase:1,parts:[{kind:'cannon',dx:-118,dy:30,alive:true},{kind:'cannon',dx:118,dy:30,alive:true},{kind:'core',dx:-58,dy:38,alive:true},{kind:'core',dx:58,dy:38,alive:true}]};if(id==='avatar'){b.v4Chain={t:0,dir:0,points:Array.from({length:7},(_,i)=>({x:170+Math.sin(i*.55)*47,y:220-i*25,rot:-.35*Math.cos(i*.55)}))};}painters[id](g,b,0);return previews[id]={cv,w:cv.width,h:cv.height};}
  function boxFor(p,w,h){return {x:p.x,y:p.y,w,h};}
  function bodyHit(b,box){if(b.form==='avatar'){return chain(b).some((p,i)=>collide(box,boxFor(p,i===0?43:29,i===0?48:27)));}if(b.form==='noiseCore'){if(collide(box,bossBodyBox(b)))return true;return corePieces(b).some(p=>collide(box,boxFor(p,22,26)));}return collide(box,bossBodyBox(b));}
  function install() {
    load();
    const replacements=['scout','tank','splitter','hopper','gold','weaver','mortar','kamikaze','orbiter','mineLayer','shieldMite','prismTurret','crystalSerpent'];
    for(const id of replacements){const key=ENEMY_DEFS[id].spr2;SPR2[key]=enemyEntry(id,SPR2[key]);}
    const additions={prism:{hp:3,speedX:.65,speedY:.7,fire:185,score:280,sprite:'scout',stage:4,weight:4},wraith:{hp:3,speedX:1.65,speedY:.95,fire:155,score:260,sprite:'zig',stage:5,weight:4},serpent:{hp:4,speedX:1.25,speedY:.75,fire:180,score:350,sprite:'weaver',stage:6,weight:3},crawler:{hp:6,speedX:.65,speedY:.55,fire:210,score:450,sprite:'tank',stage:7,weight:3},maw:{hp:5,speedX:.9,speedY:.6,fire:195,score:400,sprite:'splitter',stage:8,weight:3}};
    for(const [id,d] of Object.entries(additions)){const key='noiseV4_'+id;SPR2[key]=enemyEntry('new_'+id);const {stage,weight,...def}=d;ENEMY_DEFS[id]={...def,spr2:key,noFire:true};PURIFY_BY_TYPE[id]=id==='crawler'||id==='maw'?4:3;
      CUSTOM_UPDATERS[id]=e=>{let dx=e.speedX;const phase=e.phase;if(id==='wraith')dx+=Math.sin(phase*2.1)*2.1;if(id==='serpent')dx+=Math.sin(phase*1.7)*2.4;if(id==='prism')dx+=Math.sin(phase)*.6;if(id==='maw')dx+=(state.player.x-e.x)*.004;e.x+=dx;e.y+=e.speedY;const m=enemyDispW(e)/2+4;if(e.x<m||e.x>canvas.width-m){e.x=clamp(e.x,m,canvas.width-m);e.speedX=e.x<=m?Math.abs(e.speedX):-Math.abs(e.speedX);}if(e.y<0)return;if(--e.fireCooldown>0)return;const a=aimedAngle(e);if(id==='prism')fireRing(e,6,1.8,e.phase);else if(id==='wraith')fireFan(e,3,.2,2.5,a,'needle');else if(id==='serpent')fireHomingOrb(e,1.65);else if(id==='crawler')fireFan(e,3,.28,2.1,a,'big');else fireFan(e,5,.20,2.2,Math.PI/2);e.fireCooldown=d.fire*difficultyTable[state.settings.difficulty].enemyFireMul*enemyFireDensityScale()*(.8+Math.random()*.4);playSfx('enemyShot');};
    }
    const oldPool=wavePool;wavePool=function(stage){const p=oldPool(stage);for(const [id,d] of Object.entries(additions))if(stage>=d.stage)p.push({type:id,w:d.weight});return p;};
    // Keep all existing boss display names, IDs, phase logic and story.
    Object.assign(BOSS_FORMS.cruiser,{boxW:60,boxH:96,podBoxW:44,podBoxH:68});
    Object.assign(BOSS_FORMS.avatar,{boxW:46,boxH:52});
    Object.assign(BOSS_FORMS.mother,{boxW:134,boxH:150});
    Object.assign(BOSS_FORMS.noiseCore,{boxW:86,boxH:108});
    const oldPod=bossPodPositions,oldPart=bossPartPos,oldMother=motherPartPos,oldMotherBox=motherPartBox;
    bossPodPositions=function(b){return b.form==='cruiser'?[-1,1].map(s=>cruiserPos(b,s)):oldPod(b);};
    bossPartPos=function(b,p){return b.form==='cruiser'&&p.kind==='pod'?cruiserPos(b,p.side):oldPart(b,p);};
    motherPartPos=function(b,p){return b.form==='mother'?motherPos(b,p):oldMother(b,p);};
    motherPartBox=function(b,p){if(b.form!=='mother')return oldMotherBox(b,p);return boxFor(motherPos(b,p),p.kind==='cannon'?48:36,p.kind==='cannon'?76:54);};
    drawCruiserBoss=b=>{drawCruiser(ctx,b,state.time);drawBossNameLabel(b,-57);};
    drawAvatarBoss=b=>{drawAvatar(ctx,b,state.time);drawBossNameLabel(b,-38);};
    drawMotherBoss=b=>{drawMother(ctx,b,state.time);drawBossNameLabel(b,-82);};
    drawNoiseCoreBoss=b=>{drawCore(ctx,b,state.time);drawBossNameLabel(b,-67);};
    return true;
  }
  return {install,preview,moveAvatar,bodyHit,inflate};
})();
// Hooked by game.js after the legacy sprite registry has been initialized.
let noiseV4Installed=false;
function installNoiseV4(){try{noiseV4Installed=NOISE_V4.install();}catch(e){console.error('NOISE V4 sprites unavailable; using legacy rendering',e);noiseV4Installed=false;}}
function noiseV4BossPreview(id){return noiseV4Installed?NOISE_V4.preview(id):null;}
function noiseV4MoveAvatar(b){NOISE_V4.moveAvatar(b);}
function noiseV4BodyHit(b,box){return noiseV4Installed?NOISE_V4.bodyHit(b,box):collide(box,bossBodyBox(b));}

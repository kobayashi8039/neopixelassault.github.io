import {createFrame,clearFrame,createFx,composite,fit,rand,clamp} from './vendor/pixelfx/src/core/index.js?v=2';
import * as plasma from './vendor/pixelfx/src/fx/explosions/plasma-explosion.js?v=2';
import * as big from './vendor/pixelfx/src/fx/explosions/big-explosion.js?v=2';
import * as core from './vendor/pixelfx/src/fx/scifi/energy-core.js?v=2';
import * as emp from './vendor/pixelfx/src/fx/scifi/emp-blast.js?v=2';
import * as bolt from './vendor/pixelfx/src/fx/projectiles/laser-bolt.js?v=2';
import * as hit from './vendor/pixelfx/src/fx/impacts/bullet-impact.js?v=2';
import * as meteor from './vendor/pixelfx/src/fx/fire/meteor.js?v=2';
const cyan=['#061522','#0d3659','#146b92','#26b2d0','#37e0ff','#8ff5ff','#e8fdff','#ffffff'],noise=['#220b30','#50154d','#861b75','#b72ca3','#ff4f8a','#ff8fa8','#ffd2f6','#ffffff'],warm=['#31110b','#82260d','#c94316','#ff6522','#ffae45','#ffe96d','#fff6d8','#ffffff'];
const beam={meta:{size:[192,240],origin:[96,25],duration:2.6,fps:30,loop:false,options:{palette:noise,seed:74}},draw(p,t,o){
const C=fit(o.palette,8),seed=o.seed,charge=clamp(t/.75);
if(t<.88){let w=1+Math.floor(charge*5);p.rect(-1,10,2,195,C[2],.65);for(let k=0;k<10;k++){let y=18+k*19;p.rect(-14,y,w,5,C[4],charge);p.rect(14-w,y,w,5,C[4],charge)}for(let j=0;j<35;j++){let a=rand(seed,j)*Math.PI*2,r=(1-charge)*55+5+rand(j,seed)*10;p.dot(Math.cos(a)*r,Math.sin(a)*r,C[5],charge)}p.circle(0,0,4+charge*8,C[5]);p.glow(0,0,17,C[4],.35*charge);return}
const age=t-.88,a=t<1.98?1:clamp((2.6-t)/.62);if(!a)return;let w=Math.max(1,Math.floor((18+3*Math.sin(age*13))*a));p.rect(-w,0,w*2,210,C[2],a);p.rect(-w*.7,0,w*1.4,210,C[4],a);p.rect(-w*.36,0,w*.72,210,C[6],a);p.rect(-2,0,4,210,C[7],a);for(let j=0;j<24;j++){let y=(j*23+age*190)%210,s=j%2?1:-1,x=s*(w+rand(seed,j)*8);p.line(x,y,x+s*2,y+4,C[5],a*.75)}p.glowLine(0,0,0,205,Math.min(21,w+3),C[4],.2*a);p.circle(0,0,w*.65,C[6],a)
}};
const data=[
['装甲ユニット破壊','UNIT BREAK',big,{palette:warm,seed:17,light:.65},'暖色の爆発、装甲破片、余韻。'],
['コア崩壊','CORE COLLAPSE',plasma,{palette:cyan,accent:noise,seed:27,light:.65},'シアンの衝撃波と紫のアーク。'],
['ボス極太レーザー','NOISE BEAM',beam,{palette:noise,seed:74,light:.6},'予兆 → 集束 → 照射 → 冷却。新規制作。'],
['隕石着弾','METEOR',meteor,{palette:warm,seed:39,light:.6},'岩塊飛来と着弾。地表衝突版。'],
['ボム・浄化','PURIFY EMP',emp,{palette:cyan,fringe:'#4f6cff',seed:21,light:.55},'走査線状の浄化エネルギー。'],
['自機レーザー','FALCON SHOT',bolt,{palette:cyan,angle:-Math.PI/2,length:37,seed:4,light:.55},'シアンの弾道と粒子。'],
['通常ヒット','ARMOR HIT',hit,{palette:warm,angle:-Math.PI/2,seed:9,height:0,light:.55},'短く鋭い着弾。'],
['敵リアクター','NOISE CORE',core,{palette:noise,seed:35,light:.55},'拍動する発光コア。ループ。']];
const grid=document.querySelector('#grid'),status=document.querySelector('#status'),motion=document.querySelector('#motion'),pause=document.querySelector('#pause');
let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,paused=false;motion.setAttribute('aria-pressed',String(reduced));
const entries=[];
function options(e){return {...e.opts,...(e.alt?{palette:e.opts.palette===cyan?noise:cyan}:{}),x:e.origin[0],y:e.origin[1],light:reduced?.22:e.opts.light}}
function paint(e){clearFrame(e.frame);e.fx.draw(e.frame);composite(e.frame,e.img.data,null);e.ctx.putImageData(e.img,0,0)}
function reset(e){e.fx=createFx(e.mod,options(e));e.age=0;e.run=true;paint(e)}
async function sheet(e,btn){btn.disabled=true;try{const fps=24,n=Math.ceil(e.mod.meta.duration*fps),cols=Math.min(8,n),rows=Math.ceil(n/cols),c=document.createElement('canvas');c.width=e.w*cols;c.height=e.h*rows;const g=c.getContext('2d'),f=createFrame(e.w,e.h),img=new ImageData(e.w,e.h),fx=createFx(e.mod,options(e));for(let i=0;i<n;i++){clearFrame(f);fx.draw(f);composite(f,img.data,null);g.putImageData(img,(i%cols)*e.w,Math.floor(i/cols)*e.h);fx.update(1/fps);if(i%12===0)await new Promise(requestAnimationFrame)}const a=document.createElement('a');a.download=e.id.toLowerCase().replaceAll(' ','-')+'-'+e.w+'x'+e.h+'-24fps.png';a.href=c.toDataURL('image/png');a.click();status.textContent=n+' frames / '+cols+' columns / 24fps / pivot '+e.origin.join(', ')}catch(err){status.textContent='出力失敗: '+err.message}finally{btn.disabled=false}}
for(const [name,id,mod,opts,desc] of data){const tile=document.createElement('article');tile.className='tile';const m=mod.meta;let [w,h]=m.size,origin=m.origin;if(id==='FALCON SHOT'){w=128;h=144;origin=[64,25]}if(id==='ARMOR HIT'){w=152;h=152;origin=[76,64]}const c=document.createElement('canvas');c.width=w;c.height=h;c.setAttribute('aria-label',name);tile.append(c);const div=document.createElement('div');div.innerHTML='<span class="tag">'+id+' / '+m.duration+'s</span><h2>'+name+'</h2><p>'+desc+'</p><div class="controls"><button>再生</button><button>配色</button><button>PNG</button></div>';tile.append(div);grid.append(tile);const e={id,mod,opts,w,h,origin,ctx:c.getContext('2d'),frame:createFrame(w,h),img:new ImageData(w,h),alt:false};const [play,col,save]=div.querySelectorAll('button');play.onclick=()=>reset(e);col.onclick=()=>{e.alt=!e.alt;reset(e)};save.onclick=()=>sheet(e,save);entries.push(e);reset(e);if(reduced){e.fx.update(Math.min(.35,m.duration*.3));paint(e);e.run=false}}
document.querySelector('#all').onclick=()=>entries.forEach(reset);pause.onclick=()=>{paused=!paused;pause.setAttribute('aria-pressed',String(paused));pause.textContent=paused?'再開':'一時停止'};
motion.onclick=()=>{reduced=!reduced;motion.setAttribute('aria-pressed',String(reduced));entries.forEach(e=>{reset(e);if(reduced){e.fx.update(.3);paint(e);e.run=false}})};
status.textContent=entries.length+' effects / pixelfx 0.3.1';let last=performance.now(),acc=0;
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.08,(now-last)/1000);last=now;if(paused||document.hidden)return;acc+=dt;if(acc<1/30)return;const step=acc;acc=0;for(const e of entries){if(!e.run)continue;e.age+=step;if(e.fx.done()){if(e.age>e.mod.meta.duration+.6)reset(e);continue}e.fx.update(step);paint(e)}}requestAnimationFrame(loop);

import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
// Existing FALCON geometry from opening.js @ a17efe31379bc6ed66e8afe91ce958b79ea63f67.
function buildShip(disposables) {
  const box = new THREE.BoxGeometry(1, 1, 1);
  disposables.push(box);
  const std = (color, opts) => {
    const m = new THREE.MeshStandardMaterial(Object.assign(
      { color, metalness: 0.55, roughness: 0.42, flatShading: true }, opts || {}));
    disposables.push(m);
    return m;
  };
  // v2.1: slight emissive on hull/panels so the silhouette and
  // detail read against space even in shadow (kept far below the
  // bloom threshold — the hull must not bloom).
  const hull = std(0x5b6b82, { emissive: 0x141e30, emissiveIntensity: 1 });
  const light = std(0xaebfd4, { emissive: 0x1c2838, emissiveIntensity: 1 });
  const dark = std(0x141c30, { metalness: 0.3, roughness: 0.65, emissive: 0x0a101e, emissiveIntensity: 1 });
  const wing = std(0x4f6cff, { emissive: 0x101f66, emissiveIntensity: 0.85 });
  const canopy = std(0x37e0ff, { emissive: 0x37e0ff, emissiveIntensity: 1.05, metalness: 0.1, roughness: 0.15 });
  const accent = std(0xff8460, { emissive: 0x903c14, emissiveIntensity: 0.5 });
  const engineGlowMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  engineGlowMat.color.setRGB(0.30, 2.6, 1.25); // HDR: the only ship part that blooms hard
  disposables.push(engineGlowMat);
  const navRed = new THREE.MeshBasicMaterial({ color: 0xffffff });
  navRed.color.setRGB(2.2, 0.25, 0.35);
  const navGrn = new THREE.MeshBasicMaterial({ color: 0xffffff });
  navGrn.color.setRGB(0.35, 2.2, 0.8);
  disposables.push(navRed, navGrn);

  const group = new THREE.Group();
  const bank = new THREE.Group();
  group.add(bank);

  function part(mat, sx, sy, sz, x, y, z, parent) {
    const mesh = new THREE.Mesh(box, mat);
    mesh.scale.set(sx, sy, sz);
    mesh.position.set(x, y, z);
    (parent || bank).add(mesh);
    return mesh;
  }

  part(hull, 0.95, 0.95, 3.6, 0, 0, 0);                    // fuselage
  part(light, 0.66, 0.66, 1.5, 0, 0, -2.4);                // nose taper
  part(light, 0.30, 0.30, 0.7, 0, 0, -3.4);                // nose tip
  part(light, 0.50, 0.28, 2.2, 0, 0.56, -0.4);             // spine
  part(canopy, 0.56, 0.40, 1.15, 0, 0.52, -0.9);           // canopy
  part(dark, 0.34, 0.50, 1.6, -0.62, -0.10, 0.3);          // intake L
  part(dark, 0.34, 0.50, 1.6, 0.62, -0.10, 0.3);           // intake R
  part(dark, 0.40, 0.30, 1.8, 0, -0.56, 0.2);              // keel
  part(light, 0.98, 0.20, 1.1, 0, -0.42, -0.9);            // chin plate
  part(dark, 0.06, 0.30, 1.4, -0.50, 0.05, -0.6);          // panel seam L
  part(dark, 0.06, 0.30, 1.4, 0.50, 0.05, -0.6);           // panel seam R
  part(accent, 0.50, 0.10, 0.9, 0, 0.70, 0.9);             // spine stripe

  const wingL = new THREE.Group();
  wingL.position.set(-0.40, -0.05, 0.55);
  bank.add(wingL);
  part(wing, 2.3, 0.13, 1.15, -1.15, 0, 0, wingL);
  part(accent, 0.55, 0.16, 1.15, -2.45, 0, 0, wingL);
  const navL = part(navRed, 0.14, 0.14, 0.34, -2.72, 0, 0, wingL);

  const wingR = new THREE.Group();
  wingR.position.set(0.40, -0.05, 0.55);
  bank.add(wingR);
  part(wing, 2.3, 0.13, 1.15, 1.15, 0, 0, wingR);
  part(accent, 0.55, 0.16, 1.15, 2.45, 0, 0, wingR);
  const navR = part(navGrn, 0.14, 0.14, 0.34, 2.72, 0, 0, wingR);

  part(wing, 1.9, 0.11, 0.65, 0, 0.10, 1.75);              // tail wing
  part(hull, 0.13, 0.85, 0.70, 0, 0.50, 1.70);             // tail fin
  part(accent, 0.15, 0.22, 0.70, 0, 0.86, 1.70);           // fin tip
  part(dark, 0.46, 0.46, 0.8, -0.42, -0.10, 1.95);         // engine L
  part(dark, 0.46, 0.46, 0.8, 0.42, -0.10, 1.95);          // engine R
  part(dark, 0.40, 0.40, 0.7, 0, -0.16, 1.90);             // engine C
  part(engineGlowMat, 0.30, 0.30, 0.14, -0.42, -0.10, 2.38);
  part(engineGlowMat, 0.30, 0.30, 0.14, 0.42, -0.10, 2.38);
  part(engineGlowMat, 0.26, 0.26, 0.14, 0, -0.16, 2.28);

  return { group, bank, wingL, wingR, navL, navR };
}
const stage=document.querySelector('#stage'),error=document.querySelector('#error'),title=document.querySelector('#title'),seek=document.querySelector('#seek'),clock=document.querySelector('#clock'),phase=document.querySelector('#phase'),caption=document.querySelector('#caption'),diag=document.querySelector('#diag'),play=document.querySelector('#play'),reducedBtn=document.querySelector('#reduced');
const clamp=x=>Math.max(0,Math.min(1,x)),seg=(t,a,b)=>clamp((t-a)/(b-a)),smooth=x=>x*x*(3-2*x),out=x=>1-(1-x)**4,lerp=(a,b,k)=>a+(b-a)*k;
const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
let t=0,running=false,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
reducedBtn.setAttribute('aria-pressed',String(reduced));
try{
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x030612);const camera=new THREE.PerspectiveCamera(48,1,.1,180);
 const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});renderer.setPixelRatio(1);renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;renderer.outputColorSpace=THREE.SRGBColorSpace;stage.prepend(renderer.domElement);
 const mobile=matchMedia('(max-width:700px)').matches;let composer=null,bloom=null;
 if(!mobile&&renderer.capabilities.isWebGL2&&renderer.extensions.has('EXT_color_buffer_float')){composer=new EffectComposer(renderer,new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType}));composer.addPass(new RenderPass(scene,camera));bloom=new UnrealBloomPass(new THREE.Vector2(1,1),.34,.27,1.08);composer.addPass(bloom);composer.addPass(new OutputPass())}
 scene.add(new THREE.HemisphereLight(0x9fd8ff,0x160920,2.1));const key=new THREE.DirectionalLight(0xc5e6ff,3.1);key.position.set(-5,9,8);scene.add(key);const rim=new THREE.DirectionalLight(0xff4f8a,2);rim.position.set(7,2,-10);scene.add(rim);
 const disposables=[],{group:falcon,bank}=buildShip(disposables);scene.add(falcon);
 const box=new THREE.BoxGeometry(1,1,1),panelMat=new THREE.MeshStandardMaterial({color:0x263b57,metalness:.55,roughness:.58,emissive:0x071426}),silver=new THREE.MeshStandardMaterial({color:0x9cb6cc,metalness:.5,roughness:.48});
 function part(parent,mat,x,y,z,sx,sy,sz){const m=new THREE.Mesh(box,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m}
 for(const s of [-1,1])for(let i=0;i<7;i++)part(bank,i%3?silver:panelMat,s*(.79+i*.24),.045,.48+(i%2)*.26,.15,.12,.55-i*.035);
 const hot=(r,g,b)=>{const m=new THREE.MeshBasicMaterial({color:0xffffff});m.color.setRGB(r,g,b);return m};
 const cyan=hot(.15,2.1,2.8),white=hot(1.6,2.1,2.2),pink=hot(2.3,.12,.55);
 const engine=new THREE.Group();bank.add(engine);for(const s of [-1,1]){let p=new THREE.Mesh(new THREE.ConeGeometry(.28,2.7,6),cyan);p.rotation.x=Math.PI/2;p.position.set(s*.42,-.1,3.45);engine.add(p);let h=new THREE.Mesh(new THREE.ConeGeometry(.12,1.6,5),white);h.rotation.x=Math.PI/2;h.position.set(s*.42,-.1,3.1);engine.add(h)}
 // Pixel-sampled planet surface; corruption tiles are deterministic and cleared by the pulse.
 const tex=document.createElement('canvas');tex.width=128;tex.height=64;const c=tex.getContext('2d');const map=new THREE.CanvasTexture(tex);map.colorSpace=THREE.SRGBColorSpace;map.magFilter=map.minFilter=THREE.NearestFilter;map.generateMipmaps=false;
 const terrain=new Uint8Array(128*64),threshold=new Float32Array(128*64),pal=['#142343','#213b68','#375c91','#5f92b9','#98c5d2'],bad=['#260b2c','#591739','#982153','#e94476','#ff81a0'];
 for(let y=0;y<64;y++)for(let x=0;x<128;x++){const i=y*128+x,v=Math.sin(x*.12+Math.sin(y*.23)*3)+Math.sin(y*.29+x*.09)+hash(i)*.75;terrain[i]=Math.max(0,Math.min(4,Math.floor((v+2.4)*1.05)));threshold[i]=hash(Math.floor(x/2)+Math.floor(y/2)*64+2000)}
 let lastNoise=-1;function paintPlanet(noise){const n=Math.round(noise*32)/32;if(n===lastNoise)return;lastNoise=n;for(let i=0;i<terrain.length;i++){c.fillStyle=(threshold[i]<n?bad:pal)[terrain[i]];c.fillRect(i%128,Math.floor(i/128),1,1)}map.needsUpdate=true}
 paintPlanet(0);const planet=new THREE.Mesh(new THREE.SphereGeometry(6,64,40),new THREE.MeshStandardMaterial({map,roughness:1,emissive:0x17223d,emissiveIntensity:.3}));planet.position.set(7,-4,-21);scene.add(planet);
 const ringGroup=new THREE.Group();planet.add(ringGroup);ringGroup.rotation.set(1.24,.33,0);for(let i=0;i<4;i++){const mat=new THREE.MeshBasicMaterial({color:i%2?0x506a9a:0x2c456e,transparent:true,opacity:.22,side:THREE.DoubleSide,depthWrite:false});ringGroup.add(new THREE.Mesh(new THREE.RingGeometry(7+i*.52,7.25+i*.52,96),mat))}
 const starsN=mobile?300:660,starGeo=new THREE.BufferGeometry(),starPos=new Float32Array(starsN*3),starCol=new Float32Array(starsN*3);
 for(let i=0;i<starsN;i++){starPos[i*3]=(hash(i*3+1)-.5)*130;starPos[i*3+1]=(hash(i*3+2)-.5)*90;starPos[i*3+2]=-15-hash(i*3+3)*100;const k=.26+hash(i+990)*.72;starCol.set([k*.64,k*.83,k],i*3)}
 starGeo.setAttribute('position',new THREE.BufferAttribute(starPos,3));starGeo.setAttribute('color',new THREE.BufferAttribute(starCol,3));scene.add(new THREE.Points(starGeo,new THREE.PointsMaterial({size:.13,vertexColors:true})));
 const fragN=mobile?65:130,frags=new THREE.InstancedMesh(box,new THREE.MeshStandardMaterial({color:0x613255,emissive:0x3c1035,roughness:.65}),fragN);frags.frustumCulled=false;scene.add(frags);
 const shardN=mobile?90:190,shards=new THREE.InstancedMesh(box,cyan,shardN);shards.frustumCulled=false;scene.add(shards);const dummy=new THREE.Object3D();
 // Orthogonal rail cage, segmented enemy armour and a linear lance; distinct silhouettes.
 const hazard=new THREE.Group();scene.add(hazard);hazard.position.set(0,.2,-7);
 const cage=new THREE.Group();hazard.add(cage);for(const s of [-1,1]){for(const v of [-1,1]){part(cage,pink,s*2.25,v*1.3,0,.055,.055,3.3);part(cage,pink,s*2.25,0,v*1.65,.055,2.6,.055);part(cage,pink,0,s*1.3,v*1.65,4.5,.055,.055)}}
 const boss=new THREE.Group();hazard.add(boss);const dark=new THREE.MeshStandardMaterial({color:0x26192f,metalness:.6,roughness:.48,emissive:0x17091e});
 for(const s of [-1,1])for(let j=0;j<4;j++){const m=part(boss,dark,s*(.8+j*.36),0,-.1+j*.22,.68,.55,2.2-j*.28);m.rotation.z=s*.18;part(boss,pink,s*(.8+j*.36),.33,-.05+j*.22,.09,.03,.65)}
 const reactor=new THREE.Mesh(new THREE.OctahedronGeometry(.71,0),pink);boss.add(reactor);
 const lance=new THREE.Mesh(new THREE.CylinderGeometry(.14,.44,7,6),cyan);lance.rotation.x=Math.PI/2;lance.position.set(0,.2,-4.5);scene.add(lance);
 const waveMat=new THREE.MeshBasicMaterial({color:0x37e0ff,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false});const wave=new THREE.Mesh(new THREE.RingGeometry(.92,1,64),waveMat);wave.position.set(0,.2,-6);scene.add(wave);
 function resize(){const w=Math.max(1,stage.clientWidth),h=Math.max(1,stage.clientHeight),rw=Math.max(1,Math.min(w,mobile?480:960)),rh=Math.max(1,Math.round(rw*h/w));renderer.setSize(rw,rh,false);if(composer)composer.setSize(rw,rh);camera.aspect=w/h;camera.updateProjectionMatrix();evaluate(t)}
 function evaluate(time){
  t=clamp(time/7)*7;const launch=smooth(seg(t,1.02,2.5)),approach=out(seg(t,2.55,3.6)),charge=smooth(seg(t,3.55,4.65)),impact=seg(t,4.78,5.5),settle=out(seg(t,5.4,6.3)),punch=t>=4.78?Math.exp(-(t-4.78)*9):0,rm=reduced?0:1;
  falcon.position.set(lerp(-3.2,0,launch)+Math.sin(t*2.1)*.35*(1-approach)*rm,lerp(-1.2,.35,launch)-settle*1.7,lerp(5,-1,launch)+2*settle);
  falcon.rotation.set(.07+launch*.10,-.58*(1-launch)+.12*Math.sin(t*1.3)*rm,.18*Math.sin(t*2)*rm*(1-approach));bank.rotation.z=-.12*Math.sin(t*3.1)*rm*(1-settle);falcon.scale.setScalar(.9+.15*settle);engine.scale.z=.65+1.9*launch*(1-approach)+charge*.8*(1-impact);engine.visible=t>.5;
  camera.position.set(lerp(-6,2,launch)*(1-settle)+.09*punch*rm*Math.sin(t*91),lerp(4.8,3.1,launch)+settle*2,lerp(14,11,approach)+settle*3);camera.lookAt(0,.15,-2);camera.fov=48+rm*8*launch*(1-approach)-rm*3*charge+rm*5*punch;camera.updateProjectionMatrix();
  planet.rotation.y=t*.07;paintPlanet(.8*charge*(1-out(impact)));hazard.visible=t>2.1&&t<5.5;hazard.scale.setScalar(.2+.8*approach);cage.scale.setScalar(1.25-.3*charge);cage.rotation.z=t*.17*rm;reactor.scale.setScalar(.7+.5*charge);boss.rotation.y=.2*Math.sin(t)*rm;boss.scale.setScalar(1-.8*impact);
  lance.visible=t>=4.78&&t<5.19;lance.scale.set(1+punch,1,1+punch);wave.visible=t>=4.78&&t<5.65;wave.scale.setScalar(.2+14*out(impact));waveMat.opacity=(reduced?.22:.65)*(1-impact);
  for(let i=0;i<fragN;i++){const a=hash(i+33)*Math.PI*2,r=3+hash(i+20)*9,drift=out(impact)*8;dummy.position.set(Math.cos(a)*(r+drift),Math.sin(a)*(r+drift)*.65,-10-hash(i+18)*15);dummy.rotation.set(t*.15+i,t*.1+i*.2,i);dummy.scale.setScalar((.06+hash(i+41)*.26)*(.25+.75*charge)*(1-.8*impact));dummy.updateMatrix();frags.setMatrixAt(i,dummy.matrix)}frags.instanceMatrix.needsUpdate=true;
  shards.visible=t>=4.78&&t<5.5;for(let i=0;i<shardN;i++){const a=hash(i+81)*Math.PI*2,r=impact*(4+hash(i+11)*14),k=1-impact;dummy.position.set(Math.cos(a)*r,Math.sin(a)*r,-6+impact*(hash(i+72)-.5)*14);dummy.rotation.set(a,a,0);dummy.scale.setScalar((.05+hash(i+41)*.14)*k*(reduced?.45:1));dummy.updateMatrix();shards.setMatrixAt(i,dummy.matrix)}shards.instanceMatrix.needsUpdate=true;
  const reveal=smooth(seg(t,5.45,6.06));title.style.opacity=String(reveal);title.style.transform='scale('+lerp(1.12,1,reveal)+')';caption.textContent=t<1.05?'SECTOR 01 / SIGNAL LOST':t<2.55?'FALCON / LAUNCH':t<3.55?'NOISE CONTACT':t<4.78?'PURIFICATION / CHARGE':t<5.45?'SIGNAL RESTORED':'世界の解像度を取り戻せ。';phase.textContent=t<1.05?'01 / SILENCE':t<2.55?'02 / ACCELERATE':t<4.65?'03 / TELEGRAPH':t<4.78?'04 / HOLD':t<5.45?'05 / IMPACT':'06 / RESOLVE';
  if(composer&&!reduced){bloom.strength=.30+.13*punch;composer.render()}else renderer.render(scene,camera);seek.value=t.toFixed(2);clock.textContent=t.toFixed(2)+' / 7s';diag.textContent='WebGL / '+renderer.domElement.width+'×'+renderer.domElement.height+' / '+(composer&&!reduced?'HDR bloom':'direct render')+' / '+renderer.info.render.calls+' last-pass calls';
 }
 new ResizeObserver(resize).observe(stage);resize();window.npaOpeningReady=true;error.hidden=true;
 function setRun(v){running=v;play.textContent=v?'一時停止':'再生'}play.onclick=()=>{if(t>=7)evaluate(0);setRun(!running)};document.querySelector('#replay').onclick=()=>{evaluate(0);setRun(true)};document.querySelector('#skip').onclick=()=>{setRun(false);evaluate(7)};seek.oninput=()=>{setRun(false);evaluate(Number(seek.value))};reducedBtn.onclick=()=>{reduced=!reduced;reducedBtn.setAttribute('aria-pressed',String(reduced));evaluate(t)};
 window.npaOpening={seek:v=>{setRun(false);evaluate(v)},getState:()=>({t,running,reduced}),duration:7};
 let prev=performance.now();function tick(now){requestAnimationFrame(tick);const dt=Math.min(.1,(now-prev)/1000);prev=now;if(running&&!document.hidden){evaluate(Math.min(7,t+dt));if(t>=7)setRun(false)}}requestAnimationFrame(tick);if(reduced)evaluate(7);else setRun(true);
}catch(e){error.hidden=false;error.textContent='映像プレビューを初期化できません: '+e.message;diag.textContent='WebGL / CDN / GPU環境を確認してください。';console.error(e)}

/* Developer portal — title-only, read-only view of the game's live registries.
   Loaded after game.js; classic scripts share its global lexical bindings. */
(() => {
  'use strict';
  const debugButton = document.getElementById('debugOpenButton');
  if (!debugButton) return;
  const titleMenu = document.getElementById('menuPanel');
  const allowed = () => debugTools.unlocked && !titleMenu.classList.contains('hidden') && !state.started;
  const make = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = String(text);
    return e;
  };
  const button = (label, action) => {
    const b = make('button', 'ndp-btn', label);
    b.type = 'button'; b.addEventListener('click', action); return b;
  };
  const titleLink = button('開発者ポータル', open);
  titleLink.id = 'developerPortalButton';
  titleLink.className = 'ghost-btn';
  titleLink.hidden = true;
  debugButton.after(titleLink);
  const settingsLink = button('開発者ポータルを開く', open);
  settingsLink.id = 'developerPortalSettingsButton';
  settingsLink.className = 'ghost-btn';
  settingsLink.hidden = true;
  settingsLink.style.margin = '10px 0';
  document.getElementById('settingsClose').before(settingsLink);
  const sync = () => {
    titleLink.hidden = !allowed();
    settingsLink.hidden = !allowed();
    if (dialog && dialog.open && !allowed()) dialog.close();
  };
  let dialog = null, content, stageSelect, diffSelect, search, tab = 'enemies', frame = null, perfTimer = null, perfLiveEl = null, perfGraphEl = null;
  const observer = new MutationObserver(sync);
  observer.observe(debugButton, { attributes: true, attributeFilter: ['hidden'] });
  observer.observe(titleMenu, { attributes: true, attributeFilter: ['class'] });
  sync();

  const style = make('style');
  style.textContent = [
    '#neoDevPortal{--ndp-bg:#09111e;--ndp-panel:#111f30;--ndp-line:#2c455b;--ndp-accent:#64eadb;color:#e4effc;background:var(--ndp-bg);border:1px solid var(--ndp-line);border-radius:16px;padding:0;width:min(1120px,96vw);max-width:96vw;height:92vh;height:92dvh;max-height:92dvh;box-sizing:border-box;font:14px/1.5 system-ui,sans-serif;overflow:auto;color-scheme:dark;overscroll-behavior:contain}',
    '#neoDevPortal::backdrop{background:#03060de8}',
    '#developerPortalButton[hidden],#developerPortalSettingsButton[hidden]{display:none!important}',
    '#neoDevPortal *{box-sizing:border-box}',
    '#neoDevPortal .ndp-header{position:sticky;top:0;background:#09111ef7;z-index:2;padding:16px 20px;border-bottom:1px solid var(--ndp-line)}',
    '#neoDevPortal .ndp-top,#neoDevPortal .ndp-filters,#neoDevPortal .ndp-tabs{display:flex;align-items:center;gap:8px;flex-wrap:wrap}',
    '#neoDevPortal .ndp-top{justify-content:space-between}',
    '#neoDevPortal h2,#neoDevPortal h3,#neoDevPortal p{margin:0}',
    '#neoDevPortal h2{font-size:clamp(19px,4vw,30px);letter-spacing:.04em;color:var(--ndp-accent)}',
    '#neoDevPortal .ndp-small{color:#a4b8cb;font-size:12px}',
    '#neoDevPortal .ndp-tabs,#neoDevPortal .ndp-filters{margin-top:12px}',
    '#neoDevPortal .ndp-btn,#neoDevPortal input,#neoDevPortal select{font:inherit;min-height:40px;border:1px solid var(--ndp-line);border-radius:7px;padding:8px 12px;background:#132638;color:#e4effc;max-width:100%}',
    '#neoDevPortal .ndp-btn{cursor:pointer}#neoDevPortal .ndp-btn[aria-selected=true]{background:#123e43;color:#a0fff2;border-color:#64eadb}',
    '#neoDevPortal :focus-visible{outline:2px solid #64eadb;outline-offset:2px}',
    '#neoDevPortal .ndp-content{padding:20px;display:grid;gap:14px}',
    '#neoDevPortal .ndp-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));gap:12px}',
    '#neoDevPortal .ndp-card{border:1px solid var(--ndp-line);background:var(--ndp-panel);border-radius:10px;padding:12px;min-width:0;display:grid;gap:8px;align-content:start}',
    '#neoDevPortal .ndp-preview{width:100%;height:112px;object-fit:contain;image-rendering:pixelated;background:radial-gradient(ellipse,#203b52,#080f1c);border-radius:6px}',
    '#neoDevPortal .ndp-boss .ndp-preview{height:160px}',
    '#neoDevPortal .ndp-stat{font-size:23px;font-weight:700;color:#64eadb;font-variant-numeric:tabular-nums}',
    '#neoDevPortal dl{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 8px;margin:0;font-size:12px}',
    '#neoDevPortal dt{color:#a4b8cb;overflow-wrap:anywhere}#neoDevPortal dd{margin:0;text-align:right;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}',
    '#neoDevPortal .ndp-badge{color:#ffd27b;font-size:12px}',
    '#neoDevPortal .ndp-scroll{overflow-x:auto}#neoDevPortal table{border-collapse:collapse;width:100%;font-size:13px;white-space:nowrap}',
    '#neoDevPortal th,#neoDevPortal td{padding:9px;text-align:left;border-bottom:1px solid var(--ndp-line)}#neoDevPortal th{color:#a4b8cb}',
    '#neoDevPortal iframe{width:100%;height:65vh;border:1px solid var(--ndp-line);border-radius:8px;background:#080f1c}',
    '#neoDevPortal .ndp-demo{display:flex;gap:8px;flex-wrap:wrap;align-items:center}',
    '#neoDevPortal a{color:#64eadb}',
    '@media(max-width:600px){#neoDevPortal .ndp-header,#neoDevPortal .ndp-content{padding:12px}#neoDevPortal .ndp-grid{grid-template-columns:repeat(2,minmax(0,1fr))}#neoDevPortal .ndp-boss-grid,#neoDevPortal .ndp-wide-grid{grid-template-columns:1fr}#neoDevPortal .ndp-btn{padding:7px 9px}#neoDevPortal .ndp-filters label{display:grid;gap:3px}#neoDevPortal .ndp-preview{height:90px}#neoDevPortal .ndp-card{padding:9px}}'
  ].join('\n');
  document.head.append(style);

  const tabs = [['enemies','敵図鑑'],['bosses','ボス・部位'],['stages','ステージ'],['ships','自機・強化'],['config','ゲーム設定'],['perf','性能計測'],['demos','演出ラボ']];
  function build() {
    dialog = make('dialog'); dialog.id = 'neoDevPortal';
    dialog.setAttribute('aria-labelledby', 'ndp-title');
    const header = make('header','ndp-header');
    const top = make('div','ndp-top');
    const branding = make('div');
    branding.append(make('p','ndp-small','NEO PIXEL ASSAULT / INTERNAL R&D'));
    const h = make('h2',null,'DEVELOPER PORTAL'); h.id = 'ndp-title';
    branding.append(h);
    top.append(branding, button('閉じる / TITLE', () => dialog.close()));
    header.append(top);
    const nav = make('nav','ndp-tabs'); nav.setAttribute('aria-label','開発者ポータルのカテゴリ');
    for (const [id,label] of tabs) {
      const b = button(label, () => { tab=id; search.value=''; render(); });
      b.dataset.tab=id; nav.append(b);
    }
    header.append(nav);
    const filters=make('div','ndp-filters');
    stageSelect=make('select'); stageSelect.setAttribute('aria-label','ステージ');
    for(let i=1;i<=40;i++){const o=make('option',null,i);o.value=i;stageSelect.append(o);}
    diffSelect=make('select'); diffSelect.setAttribute('aria-label','難易度');
    for(const key of Object.keys(difficultyTable)){const o=make('option',null,key.toUpperCase());o.value=key;diffSelect.append(o);}
    search=make('input');search.type='search';search.placeholder='ID・名称・設定を検索';search.setAttribute('aria-label','検索');
    const stageLabel=make('label',null,'STAGE ');stageLabel.append(stageSelect);
    const diffLabel=make('label',null,'難易度 ');diffLabel.append(diffSelect);
    filters.append(stageLabel,diffLabel,search);
    header.append(filters,make('p','ndp-small','ゲームの実データを参照 / 閲覧専用 / プレイ・セーブには反映しません'));
    content=make('section','ndp-content');content.setAttribute('aria-live','polite');
    dialog.append(header,content);document.body.append(dialog);
    stageSelect.addEventListener('change',render);diffSelect.addEventListener('change',render);search.addEventListener('input',render);
    // The game's global keyboard shortcuts must not receive portal inputs.
    for(const type of ['keydown','keyup','keypress','pointerdown','pointerup','click','touchstart','touchend']){
      dialog.addEventListener(type,e=>e.stopPropagation());
    }
    dialog.addEventListener('close',()=>{stopDemo();stopPerfTimer();content.replaceChildren(); if(allowed())titleLink.focus();});
  }
  function open() {
    if (!allowed()) return;
    if (!dialog) build();
    if(dialog.open)return;
    // The settings shortcut opens the same modal without stacking overlays.
    const settings=document.getElementById('settingsPanel');
    if(settings && !settings.classList.contains('hidden'))document.getElementById('settingsClose').click();
    stageSelect.value=String(Math.max(1,Math.min(40,state.stage||1)));
    diffSelect.value=difficultyTable[state.settings.difficulty]?state.settings.difficulty:'normal';
    search.value='';tab='enemies';dialog.showModal();render();
  }
  function stopDemo(){if(frame){frame.remove();frame=null;}}
  const matches = (...values) => values.join(' ').toLowerCase().includes(search.value.trim().toLowerCase());
  const fmt = v => typeof v==='number'?Number(v.toFixed(4)).toLocaleString('ja-JP'):typeof v==='boolean'?(v?'YES':'NO'):String(v??'—');
  function dl(obj) {
    const d=make('dl');
    for(const [k,v] of Object.entries(obj))d.append(make('dt',null,k),make('dd',null,fmt(v)));
    return d;
  }
  function card(title,entry,boss=false) {
    const c=make('article','ndp-card'+(boss?' ndp-boss':''));
    if(entry && entry.cv) {
      const preview=make('canvas','ndp-preview');preview.width=360;preview.height=boss?240:160;
      preview.setAttribute('role','img');preview.setAttribute('aria-label',title+'のスプライト');
      const p=preview.getContext('2d');p.imageSmoothingEnabled=false;
      const s=Math.min((preview.width-20)/entry.w,(preview.height-16)/entry.h);
      p.drawImage(entry.cv,(preview.width-entry.w*s)/2,(preview.height-entry.h*s)/2,entry.w*s,entry.h*s);
      c.append(preview);
    }
    c.append(make('h3',null,title));return c;
  }
  function grid(extra=''){const g=make('div','ndp-grid '+extra);content.append(g);return g;}
  function note(text){content.append(make('p','ndp-small',text));}
  function table(head,rows){
    const outer=make('div','ndp-scroll'), t=make('table'), th=make('thead'), tr=make('tr');
    for(const col of head){const cell=make('th',null,col);cell.scope='col';tr.append(cell);}
    th.append(tr);t.append(th);const body=make('tbody');
    for(const row of rows){const r=make('tr');for(const value of row)r.append(make('td',null,fmt(value)));body.append(r);}
    t.append(body);outer.append(t);content.append(outer);
  }
  // These formulas mirror spawnEnemy / spawnWave without mutating run state.
  // The definitions and difficulty multipliers themselves are live references.
  function enemyHP(base,stage,diff){
    return Math.ceil((base.hp+Math.floor(stage/2))*diff.enemyHpMul*(1+(stage-1)*0.14));
  }
  function bossHP(id,def,stage,diff){
    const base=Math.max(40,Math.floor((350+stage*120)*diff.bossHpMul*0.1));
    const total=Math.round(Math.round(base*(id==='mother'?0.2:(def.hpMul||1)))*BOSS_HP_MUL);
    const ratio={guardian:.3,cruiser:.25,meteoros:.25,mother:.18}[id];
    const count=id==='mother'?4:ratio?2:0;
    const part=count?Math.max(1,Math.round(total*ratio)):0;
    return {total,core:Math.max(1,total-part*count),part,count};
  }
  function enemyPage(stage,diff){
    const pool=wavePool(stage);
    note('登録 '+Object.keys(ENEMY_DEFS).length+' 種 / 基礎HPと選択条件での出現時HPを比較。通常抽選の重みは確率ではありません。');
    const g=grid();
    for(const [id,def] of Object.entries(ENEMY_DEFS)){
      if(!matches(id,def.sprite,def.spr2))continue;
      const entry=SPR2[def.spr2] || legacySprEntry(sprites[def.sprite]);
      const c=card(id,entry), weight=pool.find(p=>p.type===id)?.w;
      let unlock='通常抽選外';
      if(id==='gold')unlock='scout抽選時のレア変化';
      else if(id==='mini')unlock='splitter分裂など';
      else for(let i=1;i<=40;i++){if(wavePool(i).some(p=>p.type===id)){unlock='STAGE '+i+'〜';break;}}
      c.append(make('div','ndp-stat','HP '+fmt(enemyHP(def,stage,diff))),
        make('p','ndp-badge',weight?'選択ステージで抽選対象':unlock),
        dl({'基礎HP':def.hp,'基礎スコア':def.score,'出現時スコア':Math.floor(def.score*(1+(stage-1)*.14)),
          '横速度 (絶対値)':def.speedX*diff.enemySpeedMul,'縦速度':def.speedY*diff.enemySpeedMul,
          '汎用射撃間隔 (f)':def.noFire?'専用挙動 / なし':def.fire*diff.enemyFireMul,
          '通常抽選の重み':weight??'—','通常抽選開始':unlock,'浄化値':PURIFY_BY_TYPE[id]??PURIFY_DEFAULT,
          'アセット':def.spr2||def.sprite}));
      if(id==='shieldMite')c.append(make('p','ndp-small','追加シールドHP: 6（本体HPとは別）'));
      g.append(c);
    }
  }
  function bossEntry(id,def) {
    const v4 = typeof noiseV4BossPreview === 'function' ? noiseV4BossPreview(id) : null;
    if(v4)return v4;
    if(id==='guardian')return SPR2.machineGod;
    if(id==='meteoros')return SPR2.meteoros;
    if(id==='mother'){
      const hull=legacySprEntry(sprites.motherHull), cv=make('canvas');
      cv.width=Math.max(300,hull.w*def.scale);cv.height=Math.max(180,hull.h*def.scale);
      const p=cv.getContext('2d'), cx=cv.width/2,cy=cv.height/2;p.imageSmoothingEnabled=false;
      p.drawImage(hull.cv,cx-hull.w*def.scale/2,cy-hull.h*def.scale/2,hull.w*def.scale,hull.h*def.scale);
      for(const [kind,dx,dy] of [['motherCannon',-118,30],['motherCannon',118,30],['motherCorePart',-58,38],['motherCorePart',58,38]]){
        const e=legacySprEntry(sprites[kind]);p.drawImage(e.cv,cx+dx-e.w*1.5,cy+dy-e.h*1.5,e.w*3,e.h*3);
      }
      return {cv,w:cv.width,h:cv.height};
    }
    return legacySprEntry(sprites[def.sprite]);
  }
  function bossPage(stage,diff){
    note('登録 '+Object.keys(BOSS_FORMS).length+' 形態 / 選択ステージの実ボス以外は同条件に置いた場合の参考HP。部位は生成時のHPです。');
    const actual=bossFormForStage(stage),g=grid('ndp-boss-grid');
    for(const [id,def] of Object.entries(BOSS_FORMS)){
      if(!matches(id,def.name))continue;
      const hp=bossHP(id,def,stage,diff),c=card(def.name+' / '+id,bossEntry(id,def),true);
      c.append(make('p','ndp-badge',id===actual?'STAGE '+stage+' の実ボス':'参考計算'),
        make('div','ndp-stat','TOTAL HP '+fmt(hp.total)),
        dl({'本体・コアHP':hp.core,'破壊可能部位数':hp.count,'各部位HP':hp.count?hp.part:'—',
          'HP係数':id==='mother'?.2:(def.hpMul||1),'描画倍率':typeof noiseV4BossPreview === 'function' && noiseV4BossPreview(id) ? 'V4 可動パーツ' : def.scale,'定位置Y':def.homeY,'本体判定W':def.boxW??'スプライト依存','本体判定H':def.boxH??'スプライト依存'}));
      if(hp.count)c.append(make('p','ndp-small','部位破壊まで本体ダメージ無効'));
      if(id==='meteoros'||id==='guardian'){
        const parts= id==='meteoros'?['meteorosPodL','meteorosPodR']:['mgArmL','mgArmR'];
        const sub=make('div','ndp-grid');
        for(const key of parts){const e=SPR2[key];if(e){const part=card(key,e);part.append(make('p','ndp-small','HP '+fmt(hp.part)));sub.append(part);}}
        c.append(sub);
      }
      g.append(c);
    }
  }
  function stagesPage(diff){
    note('実際のボス選択・敵抽選・ギミック定義から計算。STAGE 13 以降は無限セクター。');
    table(['STAGE','ボス','総HP','通常抽選種数','ギミック','背景'],Array.from({length:40},(_,i)=>{
      const s=i+1,id=bossFormForStage(s),def=BOSS_FORMS[id];
      return [s,def.name,bossHP(id,def,s,diff).total,wavePool(s).length,gimmicksForStage(s).map(k=>GIMMICK_DEFS[k].label).join(' + ')||'なし',STAGE_THEMES[(s-1)%STAGE_THEMES.length]];
    }).filter(row=>matches(...row)));
  }
  function shipsPage(){
    const g=grid();
    for(const [id,def] of Object.entries(SHIPS)){
      if(!matches(id,def.name,def.trait))continue;
      const c=card(def.name,SHIP_SPR2[id]?.standard);c.append(make('p','ndp-small',def.trait),
        dl({'移動速度':def.speed,'連射間隔 (f)':def.cooldown,'基礎弾威力':def.bulletPower,'ツイン':def.twin,'特殊機':!!def.phantom}));
      g.append(c);
    }
    content.append(make('h3',null,'強化アイテム'));
    table(['ID','名称','最大Lv','効果'],UPGRADE_DEFS.filter(x=>matches(x.id,x.name,x.desc)).map(x=>[x.id,x.name,x.max,x.desc]));
  }
  function configPage(){
    note('現在のプレイ設定とゲーム定数。参照のみで変更は行いません。');
    const g=grid('ndp-wide-grid');
    const groups=[
      ['現在の設定',state.settings],
      ['難易度 / EASY',difficultyTable.easy],['難易度 / NORMAL',difficultyTable.normal],['難易度 / HARD',difficultyTable.hard],
      ['出現・バランス',{'ウェーブ数':WAVES_PER_STAGE,'敵数倍率':WAVE_COUNT_MUL,'一括出現数':SPAWN_CHUNK,'出現間隔最小 (f)':SPAWN_INTERVAL_MIN,'出現間隔最大 (f)':SPAWN_INTERVAL_MAX,'同時出現上限':SPAWN_CONCURRENT_CAP,'ボスHP倍率':BOSS_HP_MUL,'ボム通常敵ダメージ':BOMB_ENEMY_DAMAGE,'ボム対タンクダメージ':BOMB_TANK_DAMAGE,'最終ステージ':CAMPAIGN_FINAL_STAGE}]
    ];
    for(const [name,values] of groups){
      const entries=Object.entries(values).filter(([k,v])=>matches(name,k,v));
      if(!entries.length)continue;const c=card(name);c.append(dl(Object.fromEntries(entries)));g.append(c);
    }
  }
  // Only known repository-local demo pages are loaded, on explicit user action.
  const demos=[
    {name:'PIXELCORE OPENING',type:'PIXELCORE',path:'opening-demo/index.html',desc:'ピクセルアートの7秒オープニング独立デモ'},
    {name:'COMBAT EFFECTS',type:'PIXELFX',path:'fx-opening-lab/effects.html',desc:'戦闘・爆発・装甲破壊などのエフェクト試作'},
    {name:'BREAK THE NOISE',type:'THREE.JS',path:'fx-opening-lab/opening.html',desc:'7秒オープニング演出の独立デモ'},
    {name:'VFX & OPENING LAB',type:'R&D INDEX',path:'fx-opening-lab/index.html',desc:'既存の演出ラボのトップ'}
  ];
  function demosPage(){
    note('独立デモは選択時のみ読み込みます。閉じる・タブ移動で停止します。既存デモの依存関係や描画エンジンは変更していません。');
    const g=grid('ndp-wide-grid'), host=make('div');
    for(const d of demos){
      if(!matches(d.name,d.type,d.desc))continue;
      const c=card(d.name);c.append(make('p','ndp-badge',d.type),make('p','ndp-small',d.desc));
      const row=make('div','ndp-demo');
      row.append(button('プレビュー',()=>{
        if(!allowed())return;stopDemo();host.replaceChildren();
        const heading=make('div','ndp-demo');
        heading.append(make('h3',null,d.name),button('停止',()=>{stopDemo();host.replaceChildren();}));
        frame=make('iframe');frame.title=d.name;frame.src=d.path;frame.setAttribute('allow','fullscreen');
        host.append(heading,frame);host.scrollIntoView({block:'nearest'});
      }));
      const link=make('a',null,'別タブ');link.href=d.path;link.target='_blank';link.rel='noopener noreferrer';row.append(link);
      c.append(row);g.append(c);
    }
    content.append(host);
  }
  // ---------- Round 26 / Phase 1: Performance Profiler ----------
  // Reads game.js's perfProbe ring buffer. The portal itself is
  // title-only, so the workflow is: start measurement here, play,
  // come back to the title, and read/export the recorded frames.
  // Anything the browser cannot provide is shown as 取得不可 —
  // never estimated.
  function stopPerfTimer(){ if(perfTimer){ clearInterval(perfTimer); perfTimer=null; } perfLiveEl=null; perfGraphEl=null; }
  function perfSummary(frames){
    if(!frames || frames.length<2) return null;
    const iv=[];
    // R07(a)/(b): an interval that ENDS on a gap-flagged frame
    // crosses a silence (hidden tab, probe stop/resume) — it is
    // not a frame time and must not enter FPS / 1% low / max.
    for(let i=1;i<frames.length;i++){ if(frames[i].gap) continue; const d=frames[i].t-frames[i-1].t; if(d>0) iv.push(d); }
    if(!iv.length) return null;
    const sorted=[...iv].sort((a,b)=>a-b);
    const mean=iv.reduce((a,b)=>a+b,0)/iv.length;
    const worstN=Math.max(1,Math.floor(iv.length*0.01));
    const worst=sorted.slice(sorted.length-worstN);
    const worstMean=worst.reduce((a,b)=>a+b,0)/worstN;
    const recent=iv.slice(-30);
    const recentMean=recent.reduce((a,b)=>a+b,0)/recent.length;
    return {
      frames: frames.length,
      fpsNow: 1000/recentMean,
      fpsAvg: 1000/mean,
      fps1Low: 1000/worstMean,
      msAvg: mean,
      msMax: sorted[sorted.length-1],
      msP95: sorted[Math.min(sorted.length-1, Math.ceil(sorted.length*0.95)-1)],
    };
  }
  function perfSections(frames){
    const keys=['bg','logic','collision','draw','fx','hud','other','total'];
    const out={};
    for(const k of keys){
      if(!frames || !frames.length){ out[k]=null; continue; }
      const vals=frames.map(f=>f[k]).filter(v=>typeof v==='number');
      out[k]= vals.length? vals.reduce((a,b)=>a+b,0)/vals.length : null;
    }
    return out;
  }
  function perfAssets(){
    try {
      return performance.getEntriesByType('resource').map(e=>({
        name: e.name.split('/').pop() || e.name,
        durationMs: Math.round(e.duration*10)/10,
        transfer: e.transferSize>0? e.transferSize : null,
        decoded: e.decodedBodySize>0? e.decodedBodySize : null,
      }));
    } catch { return []; }
  }
  function renderPerfLive(){
    if(!perfLiveEl || !perfLiveEl.isConnected) return;
    const frames = (typeof perfProbe==='object' && perfProbe)? perfProbe.frames : [];
    const s = perfSummary(frames);
    const sec = perfSections(frames);
    const mem = (typeof performance!=='undefined' && performance.memory)
      ? (performance.memory.usedJSHeapSize/1048576).toFixed(1)+' MB (JS heap)'
      : '取得不可（このブラウザは performance.memory 非対応）';
    const rows = {
      '計測状態': (typeof perfProbe==='object' && perfProbe && perfProbe.enabled)? '計測中':'停止中',
      '記録フレーム数': frames.length,
      // R07(c): per-scene frame counts (play/title/scene/pause/
      // ending) so one recording can be read per segment; reset
      // the probe at a run start to isolate gameplay numbers.
      'シーン内訳 (play/title/scene/pause/ending)': (() => {
        const c = { play: 0, title: 0, scene: 0, pause: 0, ending: 0 };
        for (const f of frames) if (f.scene && f.scene in c) c[f.scene] += 1;
        return `${c.play}/${c.title}/${c.scene}/${c.pause}/${c.ending}`;
      })(),
      '現在 FPS（直近30フレーム）': s? s.fpsNow.toFixed(1) : '—',
      '平均 FPS': s? s.fpsAvg.toFixed(1) : '—',
      '1% Low FPS': s? s.fps1Low.toFixed(1) : '—',
      'フレーム時間 平均 / 最大 / P95 (ms)': s? `${s.msAvg.toFixed(2)} / ${s.msMax.toFixed(1)} / ${s.msP95.toFixed(2)}` : '—',
      '区間平均 背景 (ms)': sec.bg!=null? sec.bg.toFixed(3):'—',
      '区間平均 ロジック (ms)': sec.logic!=null? sec.logic.toFixed(3):'—',
      '区間平均 当たり判定 (ms)': sec.collision!=null? sec.collision.toFixed(3):'—',
      '区間平均 描画 (ms)': sec.draw!=null? sec.draw.toFixed(3):'—',
      '区間平均 エフェクト (ms)': sec.fx!=null? sec.fx.toFixed(3):'—',
      '区間平均 HUD (ms)': sec.hud!=null? sec.hud.toFixed(3):'—',
      '区間平均 その他 (ms)': sec.other!=null? sec.other.toFixed(3):'—',
      '区間平均 フレーム内処理合計 (ms)': sec.total!=null? sec.total.toFixed(3):'—',
      '敵 / 自機弾 / 敵弾 / パーティクル': `${state.enemies.length} / ${state.bullets.length} / ${state.enemyBullets.length} / ${state.particles.length}`,
      'メモリ使用量': mem,
      '現在のグラフィック品質': (typeof qualityDisplay==='function')? qualityDisplay() : '—',
      'AUTO 品質切替回数': (typeof qualityDebug==='function')? qualityDebug().switches.length : '—',
    };
    perfLiveEl.replaceChildren(dl(rows));
    if(perfGraphEl && s){
      const g = perfGraphEl.getContext('2d');
      const W = perfGraphEl.width, H = perfGraphEl.height;
      g.clearRect(0,0,W,H);
      g.fillStyle = '#0b1626'; g.fillRect(0,0,W,H);
      const maxMs = 50;
      const y60 = H - (1000/60)/maxMs*H;
      g.strokeStyle = '#2c455b'; g.beginPath(); g.moveTo(0,y60); g.lineTo(W,y60); g.stroke();
      g.fillStyle = '#a4b8cb'; g.font = '10px system-ui'; g.fillText('16.7ms (60fps)', 6, Math.max(10,y60-4));
      const tail = frames.slice(-Math.min(frames.length-1, W));
      g.strokeStyle = '#64eadb'; g.beginPath();
      for(let i=1;i<tail.length;i++){
        const ms = Math.min(maxMs, tail[i].t - tail[i-1].t);
        const x = i-1, y = H - ms/maxMs*H;
        if(i===1) g.moveTo(x,y); else g.lineTo(x,y);
      }
      g.stroke();
    }
  }
  function perfExportData(){
    const frames = (typeof perfProbe==='object' && perfProbe)? perfProbe.frames : [];
    return {
      exported_at: new Date().toISOString(),
      quality: (typeof qualityDisplay==='function')? qualityDisplay() : null,
      quality_switches: (typeof qualityDebug==='function')? qualityDebug().switches : [],
      summary: perfSummary(frames),
      sections_avg_ms: perfSections(frames),
      counts_now: { enemies: state.enemies.length, player_bullets: state.bullets.length, enemy_bullets: state.enemyBullets.length, particles: state.particles.length },
      memory: (typeof performance!=='undefined' && performance.memory)? { usedJSHeapSize: performance.memory.usedJSHeapSize } : '取得不可',
      assets: perfAssets(),
      frames,
    };
  }
  function download(name, text, type){
    const a = make('a');
    a.href = URL.createObjectURL(new Blob([text], { type }));
    a.download = name;
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href), 5000);
  }
  function perfPage(){
    note('計測を開始してからゲームをプレイし、タイトルに戻ると記録されたフレームの集計が見られます。計測は game.js の perfProbe が行い、無効時は通常プレイへ影響しません。再現可能なベンチマーク一式は tests/perf/bench.js（ヘッドレス実行）です。');
    const ctr = make('div','ndp-demo');
    const toggle = button('計測を開始', ()=>{
      if(typeof perfProbe!=='object' || !perfProbe){ return; }
      perfProbe.setEnabled(!perfProbe.enabled);
      toggle.textContent = perfProbe.enabled? '計測を停止':'計測を開始';
      renderPerfLive();
    });
    if(typeof perfProbe==='object' && perfProbe && perfProbe.enabled) toggle.textContent='計測を停止';
    ctr.append(
      toggle,
      button('記録をリセット', ()=>{ if(typeof perfProbe==='object' && perfProbe) perfProbe.reset(); renderPerfLive(); }),
      button('JSONで書き出し', ()=>download('neo-perf.json', JSON.stringify(perfExportData(), null, 2), 'application/json')),
      button('CSVで書き出し', ()=>{
        const d = perfExportData(); const s = d.summary || {};
        const rows = [['key','value'],
          ['exported_at', d.exported_at], ['quality', d.quality],
          ['frames', s.frames ?? ''], ['fps_avg', s.fpsAvg ?? ''], ['fps_1pct_low', s.fps1Low ?? ''],
          ['frame_ms_avg', s.msAvg ?? ''], ['frame_ms_max', s.msMax ?? ''], ['frame_ms_p95', s.msP95 ?? ''],
          ...Object.entries(d.sections_avg_ms).map(([k,v])=>[`section_${k}_avg_ms`, v ?? ''])];
        download('neo-perf.csv', rows.map(r=>r.join(',')).join('\n')+'\n', 'text/csv');
      }),
    );
    content.append(ctr);
    perfLiveEl = make('div');
    content.append(perfLiveEl);
    const graphCard = card('フレーム時間グラフ（直近フレーム、縦軸 0〜50ms）');
    perfGraphEl = make('canvas');
    perfGraphEl.width = 680; perfGraphEl.height = 140;
    perfGraphEl.style.width = '100%'; perfGraphEl.style.height = '140px';
    graphCard.append(perfGraphEl);
    const g = grid('ndp-wide-grid'); g.append(graphCard);
    content.append(make('h3',null,'アセット読み込み実績（PerformanceResourceTiming）'));
    const assets = perfAssets();
    if(assets.length){
      table(['ファイル','読込時間 (ms)','転送量 (byte)','展開後 (byte)'],
        assets.map(a=>[a.name, a.durationMs, a.transfer!=null? a.transfer : '取得不可/キャッシュ', a.decoded!=null? a.decoded : '取得不可']));
    } else {
      note('取得不可（Resource Timing が利用できません）。');
    }
    renderPerfLive();
    if(perfTimer) clearInterval(perfTimer);
    // Phase 5: the live view is invisible in a hidden tab — skip
    // the DOM rewrite there (the timer itself stays, so the view
    // is current again the moment the tab returns).
    perfTimer = setInterval(()=>{ if(!document.hidden) renderPerfLive(); }, 500);
  }
  function render(){
    if(!allowed()||!dialog.open)return;
    stopDemo();stopPerfTimer();content.replaceChildren();
    for(const b of dialog.querySelectorAll('[data-tab]'))b.setAttribute('aria-selected',String(b.dataset.tab===tab));
    const stage=Number(stageSelect.value),diff=difficultyTable[diffSelect.value]||difficultyTable.normal;
    try {
      ({enemies:()=>enemyPage(stage,diff),bosses:()=>bossPage(stage,diff),stages:()=>stagesPage(diff),ships:shipsPage,config:configPage,perf:perfPage,demos:demosPage})[tab]();
    } catch(err){console.error('Developer portal:',err);content.append(make('p',null,'データの読み込みに失敗しました。ゲーム本体との互換性をご確認ください。'));}
  }
})();

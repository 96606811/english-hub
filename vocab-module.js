/* ============================================================
 * 英语学习台 · 词汇闯关模块（VOCAB OPS · 三角洲行动风格）
 * 界面：三角洲军事 HUD（深色战术底 / 扫描线 / 网格 / 切角面板）
 * 依赖：index.html 主脚本的全局 state/save/addPoints/toast/esc/$/today
 *       vocab-data.js 的全局 UNITS（35 个区域 × 100 词）
 * 数据：state.vocab = {best:{sec:S..}, merit, medals:{S,A,B,C}, hit, miss, mistakes:{}}
 *       随 syncRoster 快照自动进入花名册，教师后台可直接查看。
 * ============================================================ */
(function(){
"use strict";

/* ---------- 样式（动态注入，.vops 作用域隔离，不改学习台全局样式） ---------- */
document.head.insertAdjacentHTML("beforeend",`<style id="vocabStyle">
/* ===== VOCAB OPS 三角洲主题（仅作用于 .vops 内部） ===== */
.vops{
  position:relative;color:#d8e2cc;background:#0a0d0a;border:1px solid #2c3424;border-radius:14px;
  padding:14px 14px 18px;overflow:hidden;margin-bottom:14px;
  font-family:"Segoe UI","Microsoft YaHei",Arial,sans-serif;
}
.vops::before{ /* 扫描线 + 战术网格 */
  content:"";position:absolute;inset:0;pointer-events:none;z-index:0;
  background:
    repeating-linear-gradient(0deg,rgba(255,255,255,.03) 0 1px,transparent 1px 3px),
    linear-gradient(rgba(141,255,154,.045) 1px,transparent 1px),
    linear-gradient(90deg,rgba(141,255,154,.045) 1px,transparent 1px);
  background-size:auto,26px 26px,26px 26px;
}
.vops>*{position:relative;z-index:1}
.vops ::selection{background:rgba(255,176,0,.3)}
.vops .vo-title{
  font-family:Consolas,"Courier New",monospace;font-weight:800;color:#ffb000;
  letter-spacing:4px;font-size:17px;margin-bottom:12px;text-shadow:0 0 12px rgba(255,176,0,.35);
}
.vops .vo-title::after{content:"▊";margin-left:6px;animation:voblink 1s steps(1) infinite;color:#8dff9a}
@keyframes voblink{0%,100%{opacity:1}50%{opacity:0}}
.vops .v-vers{display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap}
.vops .v-vers .vo-btn{flex:1;min-width:120px;justify-content:center}
.vops .vo-panel{
  background:#12160f;border:1px solid #2c3424;border-radius:4px;padding:13px;margin-bottom:12px;
  clip-path:polygon(0 0,calc(100% - 14px) 0,100% 14px,100% 100%,14px 100%,0 calc(100% - 14px));
}
.vops .vo-sub{font-family:Consolas,monospace;font-size:11px;color:#7c8a6e;letter-spacing:2px}
.vops .vo-badge{
  display:inline-block;font-family:Consolas,monospace;font-size:11px;font-weight:800;
  color:#0a0d0a;background:#ffb000;padding:2px 8px;letter-spacing:1px;
  clip-path:polygon(0 0,calc(100% - 8px) 0,100% 100%,8px 100%);
}
.vops .vo-badge.g{background:#8dff9a}
.vops .vo-badge.r{background:#ff5544;color:#fff}
/* 指挥官档案 */
.vops .v-profile{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.vops .v-insignia{
  width:48px;height:48px;flex:0 0 48px;border:2px solid #ffb000;border-radius:4px;
  display:flex;align-items:center;justify-content:center;font-size:22px;background:#181d13;
  clip-path:polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px));
}
.vops .v-rankname{font-family:Consolas,monospace;font-weight:800;font-size:16px;color:#ffb000;letter-spacing:1px}
.vops .v-meta{font-size:11px;color:#7c8a6e;margin-top:2px}
.vops .v-prog{height:5px;background:#1a2013;border:1px solid #2c3424;margin-top:6px;overflow:hidden}
.vops .v-prog i{display:block;height:100%;background:linear-gradient(90deg,#ff7a00,#ffb000);transition:.4s}
.vops .v-merit{text-align:right;margin-left:auto}
.vops .v-merit b{font-family:Consolas,monospace;font-size:22px;color:#ffb000;text-shadow:0 0 10px rgba(255,176,0,.4)}
.vops .v-merit small{display:block;font-size:9px;color:#7c8a6e;letter-spacing:2px}
/* 勋章 / 错词 */
.vops .v-medals{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}
.vops .v-medals span{border:1px solid #2c3424;background:#181d13;color:#d8e2cc;font-size:11px;padding:3px 10px;font-family:Consolas,monospace}
.vops .v-mistakes{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.vops .v-mistakes span{border:1px solid #5a2620;background:#1c0f0c;color:#ff9a8a;font-size:11px;padding:3px 9px;cursor:pointer;font-family:Consolas,monospace}
.vops .v-mistakes span:active{transform:scale(.95)}
/* 区域卡片 */
.vops .v-jump{display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap}
.vops .v-jump input{
  flex:1;min-width:150px;background:#181d13;border:1px solid #2c3424;color:#d8e2cc;
  padding:9px 12px;font-size:14px;font-family:Consolas,monospace;outline:none;
}
.vops .v-jump input:focus{border-color:#ffb000}
.vops .v-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:9px}
.vops .v-card{
  border:1px solid #2c3424;background:#12160f;padding:12px;cursor:pointer;transition:.15s;position:relative;
  clip-path:polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,12px 100%,0 calc(100% - 12px));
}
.vops .v-card:hover{border-color:#ffb000;background:#181d13}
.vops .v-card:active{transform:scale(.98)}
.vops .v-card .no{font-size:10px;font-weight:800;color:#0a0d0a;background:#ffb000;display:inline-block;padding:2px 7px;font-family:Consolas,monospace;letter-spacing:1px}
.vops .v-card h4{margin:7px 0 2px;font-size:13px;color:#d8e2cc;font-family:Consolas,monospace}
.vops .v-card p{font-size:11px;color:#7c8a6e}
.vops .v-card .rk{position:absolute;top:10px;right:12px;font-size:11px;font-weight:800;color:#8dff9a;font-family:Consolas,monospace;text-shadow:0 0 8px rgba(141,255,154,.4)}
.vops .v-card.lk{opacity:.55;border-style:dashed;cursor:not-allowed}
.vops .v-card.lk .no{background:#3a4530;color:#7c8a6e}
/* 按钮 */
.vops .vo-btn{
  display:inline-flex;align-items:center;gap:6px;border:1px solid #ffb000;background:#ffb000;color:#0a0d0a;
  font-weight:800;font-size:13px;padding:9px 16px;cursor:pointer;font-family:inherit;letter-spacing:1px;
  clip-path:polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px));
  -webkit-tap-highlight-color:transparent;
}
.vops .vo-btn:active{transform:scale(.97)}
.vops .vo-btn.ghost{background:transparent;color:#ffb000}
.vops .vo-btn.ghost:hover{background:#2a2007}
.vops .vo-btn.on{background:#ffb000;color:#0a0d0a}
/* 词库总览 */
.vops .v-wordlist{max-height:44vh;overflow:auto;-webkit-overflow-scrolling:touch;margin-top:8px}
.vops .v-wordlist table{width:100%;font-size:12px;border-collapse:collapse}
.vops .v-wordlist td{padding:5px 6px;border-bottom:1px dashed #2c3424}
.vops .v-wordlist .w{color:#8dff9a;font-family:Consolas,monospace;font-weight:600}
.vops .v-wordlist .ph{color:#7c8a6e;font-family:Consolas,monospace}
/* HUD */
.vops .v-hud{display:flex;gap:7px;align-items:center;flex-wrap:wrap;margin-bottom:10px}
.vops .v-hud .st{
  border:1px solid #2c3424;background:#12160f;padding:6px 10px;font-family:Consolas,monospace;
  font-size:13px;min-width:58px;text-align:center;
  clip-path:polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px));
}
.vops .v-hud .st small{display:block;font-size:9px;color:#7c8a6e;letter-spacing:2px}
.vops .v-hud .st b{color:#ffb000}
.vops .v-hud .st.combo b{color:#8dff9a}
.vops .v-hp{flex:1;min-width:110px;height:22px;border:1px solid #2c3424;background:#12160f;position:relative;overflow:hidden}
.vops .v-hp i{display:block;height:100%;background:linear-gradient(90deg,#ff5544,#ff7a00);transition:.3s}
.vops .v-hp span{position:absolute;right:7px;top:3px;font-size:11px;color:#ffb000;font-weight:700;font-family:Consolas,monospace}
/* 配对战区 */
.vops .v-cols{display:flex;gap:9px;margin-top:10px}
.vops .v-col{flex:1;min-width:0;display:flex;flex-direction:column;gap:7px;max-height:56vh;overflow:auto;-webkit-overflow-scrolling:touch}
.vops .v-head{font-size:11px;color:#7c8a6e;letter-spacing:3px;padding-bottom:4px;border-bottom:1px solid #2c3424;white-space:nowrap;font-family:Consolas,monospace}
.vops .v-tile{
  border:1px solid #2c3424;background:#12160f;padding:10px 11px;font-size:13px;cursor:pointer;line-height:1.35;
  transition:.12s;word-break:break-word;-webkit-tap-highlight-color:transparent;
  clip-path:polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px));
}
.vops .v-tile:hover{border-color:#ffb000;background:#181d13}
.vops .v-tile:active{transform:scale(.98)}
.vops .v-tile.en{font-family:Consolas,monospace;color:#8dff9a;font-weight:600}
.vops .v-tile .ph{color:#7c8a6e;font-size:11px;font-weight:400;font-family:Consolas,monospace}
.vops .v-tile.sel{border-color:#ffb000;background:#2a2007;box-shadow:0 0 0 1px #ffb000}
.vops .v-tile.done{border-color:#2e5a34;background:#0f1f12;color:#4f7a55;cursor:default;opacity:.8}
.vops .v-tile.done::after{content:"✔ 已消灭";font-size:10px;color:#8dff9a;margin-left:8px;font-family:Consolas,monospace}
.vops .v-tile.err{border-color:#ff5544;background:#2a0f0c;animation:voshake .3s}
@keyframes voshake{0%,100%{transform:translateX(0)}25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
/* 听音辨义 */
.vops .v-speaker{
  width:88px;height:88px;border-radius:50%;border:2px solid #ffb000;background:#181d13;font-size:36px;
  display:flex;align-items:center;justify-content:center;cursor:pointer;margin:0 auto;animation:vopulse 2s infinite;
}
@keyframes vopulse{0%,100%{box-shadow:0 0 0 0 rgba(255,176,0,.35)}50%{box-shadow:0 0 0 18px rgba(255,176,0,0)}}
.vops .v-opts{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:14px}
.vops .v-opt{
  border:1px solid #2c3424;background:#12160f;padding:12px;text-align:center;font-size:13px;cursor:pointer;line-height:1.4;
  clip-path:polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px));
}
.vops .v-opt:active{transform:scale(.98)}
.vops .v-opt.good{border-color:#8dff9a;background:#0f1f12;color:#8dff9a;font-weight:700}
.vops .v-opt.bad{border-color:#ff5544;background:#2a0f0c;color:#ff9a8a}
/* 结算 */
.vops .v-result{text-align:center;padding:18px 8px}
.vops .v-result .big{font-size:44px;margin-bottom:4px}
.vops .v-result h3{font-family:Consolas,monospace;font-size:16px;letter-spacing:2px;color:#d8e2cc;margin:6px 0 10px}
.vops .v-result h3.fail{color:#ff9a8a}
.vops .v-rank{
  font-family:Consolas,monospace;font-size:52px;font-weight:800;color:#ffb000;
  text-shadow:0 0 24px rgba(255,176,0,.8);animation:voglow 1.6s ease-in-out infinite alternate;
}
@keyframes voglow{from{text-shadow:0 0 10px rgba(255,176,0,.3)}to{text-shadow:0 0 28px rgba(255,176,0,.9)}}
.vops .v-reward{
  border:1px solid #7a5a00;background:#1a1405;border-radius:4px;padding:10px 14px;margin:10px 0;
  font-size:13px;text-align:left;color:#d8e2cc;
}
.vops .v-reward b{color:#ffb000}
.vops .v-stats{font-family:Consolas,monospace;font-size:12px;color:#7c8a6e;margin:10px 0;line-height:2}
.vops .v-stats b{color:#ffb000}
.vops .v-hint{font-size:11px;color:#7c8a6e;line-height:1.7}
/* 手机端 */
@media(max-width:640px){
  .vops{padding:11px 10px 14px}
  .vops .vo-title{font-size:15px;letter-spacing:3px}
  .vops .v-cols{gap:7px}
  .vops .v-tile{padding:9px 8px;font-size:12.5px;min-height:46px;display:flex;align-items:center}
  .vops .v-tile.en{font-size:12px}
  .vops .v-tile.done::after{font-size:9px;margin-left:4px}
  .vops .v-opts{grid-template-columns:1fr}
  .vops .v-grid{grid-template-columns:repeat(auto-fill,minmax(130px,1fr))}
  .vops .v-speaker{width:72px;height:72px;font-size:30px}
  .vops .v-hud .st{min-width:50px;font-size:12px;padding:5px 8px}
}
</style>`);

/* ---------- 工具 ---------- */
const VKEY={S:4,A:3,B:2,C:1};
const VMEDAL={S:{n:"钻石勋章",m:500,i:"💎"},A:{n:"金质勋章",m:300,i:"🥇"},B:{n:"银质勋章",m:200,i:"🥈"},C:{n:"铜质勋章",m:100,i:"🥉"}};
const VRANK=[[12000,"特种兵王"],[8000,"军士长"],[5000,"上士"],[3000,"中士"],[1500,"下士"],[500,"上等兵"],[0,"列兵"]];
const vRankOf=m=>{let r=VRANK[0][1];VRANK.forEach(x=>{if(m>=x[0])r=x[1]});return r};
/* ---------- 双版本：基础版(UNITS) / 进阶版(UNITS_ADV) ---------- */
const VSETS={};
if(typeof UNITS!=="undefined")VSETS.basic={d:UNITS,n:"基础版",i:"📘",tag:"英汉配对 · 单词识别"};
if(typeof UNITS_ADV!=="undefined")VSETS.adv={d:UNITS_ADV,n:"进阶版",i:"🔥",tag:"词汇拓展 · 派生链与高频短语"};
if(typeof UNITS_BOOK!=="undefined")VSETS.book={d:UNITS_BOOK,n:"课本词汇",i:"📗",tag:"课本同步 · Lesson 1/2/3 + Topic Talk等四部分，≥80% 顺序解锁"};
let vVer=VSETS.basic?"basic":(VSETS.adv?"adv":"basic");
const VD=()=>VSETS[vVer].d;
const VERKEYS=()=>Object.keys(VD());
const vMeritAll=()=>((state.vocab&&state.vocab.basic?state.vocab.basic.merit:0)+(state.vocab&&state.vocab.adv?state.vocab.adv.merit:0)+(state.vocab&&state.vocab.book?state.vocab.book.merit:0));
let AC=null;
function vBeep(f,d=0.08,t="square",v=0.04){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.type=t;o.frequency.value=f;g.gain.setValueAtTime(v,AC.currentTime);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+d)}catch(e){}}
const vGood=()=>{vBeep(660,.07);setTimeout(()=>vBeep(880,.09),70)};
const vBad=()=>vBeep(160,.18,"sawtooth",.06);
const vWin=()=>[523,659,784,1047].forEach((f,i)=>setTimeout(()=>vBeep(f,.12),i*110));
const vFail=()=>[400,300,220,150].forEach((f,i)=>setTimeout(()=>vBeep(f,.16,"sawtooth",.05),i*130));
function speakEn(t){try{if(!("speechSynthesis" in window))return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang="en-US";u.rate=.85;const vs=speechSynthesis.getVoices();const v=vs.find(x=>/en[-_]US|en[-_]GB/i.test(x.lang))||vs[0];if(v)u.voice=v;speechSynthesis.speak(u)}catch(e){}}
const vSpeak=t=>speakEn(String(t).replace(/_{2,}/g," ")); // 进阶版搭配提示：跳过填空下划线
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function vfmt(ms){const s=Math.floor(ms/1000);return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")}

/* ---------- 模块状态 ---------- */
let vPhase="select";          // select | brief | play | result
let vUnit=null,vMode="match",vJump="",vLast=null; // vLast: 上一局结算摘要
let vs=null;                  // 战斗中的临时状态
let vTimer=null;
function vocab(){ // 返回当前版本数据；旧扁平结构自动迁移为 basic
  if(!state.vocab)state.vocab={};
  const sv=state.vocab;
  if(sv.best){ // 旧版单结构 → 迁移为基础版
    state.vocab={basic:{best:sv.best,bestAcc:sv.bestAcc||{},merit:sv.merit||0,medals:sv.medals||{S:0,A:0,B:0,C:0},hit:sv.hit||0,miss:sv.miss||0,mistakes:sv.mistakes||{},finale:!!sv.finale},adv:null};
  }
  const blank=()=>({best:{},bestAcc:{},merit:0,medals:{S:0,A:0,B:0,C:0},hit:0,miss:0,mistakes:{}});
  if(!sv.basic)sv.basic=blank();
  if(!sv.adv)sv.adv=blank();
  if(!sv.book)sv.book=blank();
  const v=sv[vVer];
  if(!v.medals)v.medals={S:0,A:0,B:0,C:0};
  if(!v.best)v.best={};
  if(!v.mistakes)v.mistakes={};
  if(!v.bestAcc)v.bestAcc={};
  return v;
}
/* 关卡解锁：上一区域准确率必须 ≥80%（兼容旧数据：B/A/S 视为已达标） */
function vUnitAcc(v,k){if(v.bestAcc&&typeof v.bestAcc[k]==='number')return v.bestAcc[k];const r=v.best&&v.best[k];return (r==='S'||r==='A')?95:(r==='B'?80:0)}
function vCleared(){const v=vocab();return VERKEYS().filter(k=>vUnitAcc(v,k)>=80).length}
function vUnlocked(k){if(window.__teacherAuth==="1")return true;const keys=VERKEYS(),i=keys.indexOf(k);if(i<=0)return true;return vUnitAcc(vocab(),keys[i-1])>=80}
function vSectorOfIndex(n){let acc=0;for(const k of VERKEYS()){const L=VD()[k].words.length;if(n<=acc+L)return k;acc+=L}return VERKEYS()[VERKEYS().length-1]}
function recordMiss(word){const v=vocab();v.miss++;if(word)v.mistakes[word]=(v.mistakes[word]||0)+1}

/* ---------- 视图 ---------- */
function viewVocab(){
  if(typeof UNITS==="undefined"&&typeof UNITS_ADV==="undefined")return '<div class="vops"><div class="vo-title">▚ 词汇闯关 OPERATION VOCAB</div><div class="v-hint">词库文件 vocab-data.js / vocab-data-adv.js 未加载，请检查站点文件。</div></div>';
  if(vPhase==="select")return vSelectHTML();
  if(vPhase==="brief")return vBriefHTML();
  if(vPhase==="result")return vResultHTML();
  return vPlayHTML();
}
function vSelectHTML(){
  const v=vocab(),total=VERKEYS().length,c=vCleared(),r=vRankOf(vMeritAll());
  const medalSum=Object.values(v.medals).reduce((a,b)=>a+b,0);
  const setN=Object.values(VSETS).reduce((a,s)=>a+Object.keys(s.d).length,0);
  let h='<div class="vops"><div class="vo-title">▚ 词汇闯关 OPERATION VOCAB</div>';
  // 版本切换
  h+='<div class="v-vers">';
  Object.keys(VSETS).forEach(k=>{
    h+='<button class="vo-btn '+(k===vVer?"on":"ghost")+'" data-vact="ver" data-v="'+k+'">'+VSETS[k].i+' '+VSETS[k].n+'</button>';
  });
  h+='</div>';
  // 指挥官档案（战功/军衔双版本合并）
  h+='<div class="vo-panel"><div class="v-profile">'+
    '<div class="v-insignia">'+(c>=total?"💎":"★")+'</div>'+
    '<div style="flex:1;min-width:150px"><div class="v-rankname">'+vRankOf(vMeritAll())+'</div>'+
    '<div class="v-meta">'+VSETS[vVer].i+' '+VSETS[vVer].n+' · 已通关 <b style="color:#8dff9a">'+c+'/'+total+'</b> 区域 · 勋章 '+medalSum+' 枚 · 全部通关 '+setN+' 区</div>'+
    '<div class="v-prog"><i style="width:'+Math.round(c/total*100)+'%"></i></div></div>'+
    '<div class="v-merit"><b>'+vMeritAll()+'</b><small>战功</small></div></div>';
  const ms=[];["S","A","B","C"].forEach(k=>{if(v.medals[k])ms.push(VMEDAL[k].i+" "+VMEDAL[k].n+" ×"+v.medals[k])});
  if(ms.length)h+='<div class="v-medals">'+ms.map(x=>"<span>"+x+"</span>").join("")+'</div>';
  // 教师登录窗口（词汇闯关页内入口，仅未登录时显示；已登录走顶栏教师中心）
  if(window.__teacherAuth!=="1")h+='<div style="margin-top:10px;text-align:center"><span data-vact="teacher" style="font-size:12px;color:#9fb386;cursor:pointer;text-decoration:underline dotted">🧑‍🏫 教师登录</span></div>';
  const mk=Object.entries(v.mistakes).sort((a,b)=>b[1]-a[1]).slice(0,10);
  if(mk.length)h+='<div style="margin-top:10px"><div class="v-meta" style="margin-bottom:4px">⚠ 常错（点击听发音复习）</div><div class="v-mistakes">'+mk.map(([w,c])=>'<span data-vact="rev" data-w="'+esc(w)+'">'+esc(w)+' ×'+c+'</span>').join("")+'</div></div>';
  h+='</div>';
  h+='<div class="vo-panel"><div class="vo-sub">▚ SELECT SECTOR · 选择作战区域（顺序解锁）</div>'+
     (window.__teacherAuth==="1"?'<div style="background:rgba(255,176,0,.12);border:1px dashed #ffb000;border-radius:8px;padding:7px 10px;margin-bottom:8px;font-size:12px;color:#c98a00">👩‍🏫 教师身份：所有关卡已解锁（教师不受锁限制）。如需查看学生的加锁效果，请退出教师身份后再进入本页。</div>':'')+
     '<div class="v-jump"><input id="vJump" type="number" min="1" placeholder="输入条目序号快速定位"><button class="vo-btn ghost" data-vact="jump">定位</button></div>'+
     '<div class="v-grid">';
  Object.keys(VD()).forEach(k=>{
    const u=VD()[k],b=v.best[k];
    if(!vUnlocked(k)){
      h+='<div class="v-card lk"><span class="no">'+u.no+'</span><span class="rk" style="color:#7c8a6e;text-shadow:none">🔒</span>'+
         '<h4 style="color:#7c8a6e">'+u.en+'</h4><p>上一区域准确率 ≥80% 后解锁（手册 12.3）</p></div>';
    }else{
      h+='<div class="v-card" data-vact="unit" data-u="'+k+'"><span class="no">'+u.no+'</span>'+(b?'<span class="rk">'+b+'</span>':"")+
         '<h4>'+u.en+'</h4><p>'+u.cn+' · '+u.words.length+' 题'+(vUnitAcc(v,k)?' · 最佳'+vUnitAcc(v,k)+'%':'')+'</p></div>';
    }
  });
  h+='</div><div class="v-hint" style="margin-top:10px">'+VSETS[vVer].tag+'。⚠ 区域按顺序解锁：当前区域准确率 ≥80% 才开放下一区域（规则见《英语学习台·完整部署指令手册》12.3）。评级规则：S ≥95% 且神速 · A ≥95% · B ≥80% · 低于 80% 打回重做（不评级、无奖励）。通关按评级发放勋章战功并兑换积分（S+15⭐ A+10⭐ B+8⭐），全部区域通关有终极奖励。</div></div></div>';
  return h;
}
function vBriefHTML(){
  const u=VD()[vUnit],b=vocab().best[vUnit];
  const isAdv=vVer==="adv";
  const m1=isAdv?"🔗 搭配配对":"🎯 英汉配对",m2=isAdv?"🔊 听音选答":"🔊 听音辨义";
  let h='<div class="vops"><div class="vo-title">▚ MISSION BRIEFING</div>';
  h+='<div class="vo-panel"><div style="display:flex;align-items:flex-start;gap:8px;flex-wrap:wrap;margin-bottom:8px">'+
    '<span class="vo-badge">'+u.no+'</span> <b style="font-family:Consolas,monospace;letter-spacing:1px">'+u.en+'</b> <span class="v-meta">'+u.cn+'</span>'+(b?' <span class="vo-badge g">最佳 '+b+'</span>':"")+
    '<button class="vo-btn ghost" data-vact="back" style="margin-left:auto;padding:6px 12px;font-size:12px">◀ 返回</button></div>'+
    '<div class="v-hint">共 <b style="color:#8dff9a">'+u.words.length+'</b> 个目标。'+(isAdv?'将「搭配提示」与「正确答案」精准配对并全部消灭':'将英汉目标精准配对并全部消灭')+'；误判损失生命值，归零即任务失败。通关按评级发放勋章与战功，并兑换积分。</div>'+
    '<div style="display:flex;gap:9px;margin-top:12px;flex-wrap:wrap">'+
    '<button class="vo-btn '+(vMode==="match"?"on":"ghost")+'" data-vact="mode" data-m="match">'+m1+'</button>'+
    '<button class="vo-btn '+(vMode==="audio"?"on":"ghost")+'" data-vact="mode" data-m="audio">'+m2+'</button>'+
    '<button class="vo-btn" data-vact="start">▶ 开始行动</button></div></div>';
  h+='<div class="vo-panel"><details><summary class="vo-sub" style="cursor:pointer">▚ 内容总览 · 先背再打</summary><div class="v-wordlist"><table>';
  u.words.forEach(([w,ph,cn])=>{h+='<tr><td><span class="w">'+esc(w)+'</span>'+(ph?' <span class="ph">['+esc(ph)+']</span>':"")+'</td><td>'+esc(cn)+'</td></tr>'});
  h+='</table></div></details></div></div>';
  return h;
}
function vPlayHTML(){
  const u=VD()[vUnit];
  let h='<div class="vops"><div class="vo-title">▚ ENGAGING</div>';
  h+='<div class="vo-panel" style="margin-bottom:10px"><div style="display:flex;align-items:center;gap:8px;margin-bottom:9px;flex-wrap:wrap"><span class="vo-badge">'+u.no+'</span>'+
    '<b style="font-family:Consolas,monospace;font-size:13px;letter-spacing:1px">'+(vMode==="match"?(vVer==="adv"?"搭配配对 · 精准打击":"英汉配对 · 精准打击"):(vVer==="adv"?"听音选答 · 空中支援":"听音辨义 · 空中支援"))+'</b>'+
    '<button class="vo-btn ghost" data-vact="abort" style="margin-left:auto;padding:6px 12px;font-size:12px">✕ 撤离</button></div>'+
    '<div class="v-hud" id="vhud">'+vHudHTML()+'</div></div>'+
    '<div class="vo-panel" id="vplay">'+(vMode==="match"?vMatchHTML():vAudioHTML())+'</div></div>';
  return h;
}
function vHudHTML(){
  return '<div class="st"><small>HP</small><b>'+vs.hp+'</b></div>'+
    '<div class="v-hp"><i style="width:'+Math.max(0,vs.hp)+'%"></i><span>'+vs.hp+'</span></div>'+
    '<div class="st"><small>得分</small><b>'+vs.score+'</b></div>'+
    '<div class="st combo"><small>连击</small><b>'+vs.combo+'</b></div>'+
    '<div class="st"><small>用时</small><b>'+vfmt(Date.now()-vs.t0)+'</b></div>'+
    '<div class="st"><small>进度</small><b>'+Math.round(vs.done/vs.total*100)+'%</b></div>';
}
function vMatchHTML(){
  const lh=vVer==="adv"?"▚ 拓展提示":(vVer==="book"?"▚ 课本单词":"▚ 英文目标"),rh=vVer==="adv"?"▚ 派生链/短语释义":(vVer==="book"?"▚ 中文释义":"▚ 中文情报");
  let h='<div class="v-cols"><div class="v-col"><div class="v-head">'+lh+'</div>';
  vs.wave.forEach(w=>{h+='<div class="v-tile en'+(vs.doneIds[w[0]]?" done":(vs.selEn===w[0]?" sel":""))+'" data-vact="en" data-w="'+esc(w[0])+'">'+esc(w[0])+(w[1]?' <span class="ph">['+esc(w[1])+']</span>':"")+'</div>'});
  h+='</div><div class="v-col"><div class="v-head">'+rh+'</div>';
  vs.waveCn.forEach(w=>{h+='<div class="v-tile'+(vs.doneIds[w[0]]?" done":"")+'" data-vact="cn" data-w="'+esc(w[0])+'">'+esc(w[2])+'</div>'});
  h+='</div></div>';
  return h;
}
function vAudioHTML(){
  let h='<div style="text-align:center;padding:8px 0"><div class="v-speaker" data-vact="spk">🔊</div><div class="v-meta" style="margin-top:8px">点喇叭播放 · '+(vVer==="adv"?"听音选派生":(vVer==="book"?"听音选释义":"听音辨义"))+'</div></div><div class="v-opts">';
  vs.q.opts.forEach(w=>{h+='<div class="v-opt'+(vs.q.answered?(w[0]===vs.q.item[0]?" good":(vs.q.picked===w[0]?" bad":"")):"")+'" data-vact="opt" data-w="'+esc(w[0])+'">'+esc(w[2])+'</div>'});
  h+='</div>';
  return h;
}
function vResultHTML(){
  const r=vLast;
  let h='<div class="vops"><div class="vo-title">▚ MISSION REPORT</div><div class="vo-panel v-result">'+
    '<div class="big">'+(r.win?"🎖":"🚁")+'</div>'+
    '<h3'+(r.win&&r.passed?"":' class="fail"')+'>'+(r.win?(r.passed?"MISSION COMPLETE · 区域清除":"REJECTED · 准确率未达 80%，打回重做"):"MISSION FAILED · 撤退")+'</h3>';
  if(r.win&&r.passed)h+='<div class="v-rank">'+r.rank+'</div>';
  h+='<div class="v-reward">'+r.rewardHTML+'</div>'+
     '<div class="v-stats">用时 <b>'+vfmt(r.elapsed)+'</b> ｜ 消灭 <b>'+r.done+'/'+r.total+'</b> ｜ 命中率 <b>'+r.acc+'%</b><br>最高连击 <b>'+r.bestCombo+'</b> ｜ 本局得分 <b>'+r.score+'</b></div>'+
     '<div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;margin-top:6px"><button class="vo-btn" data-vact="again">▶ 再来一次</button><button class="vo-btn ghost" data-vact="back">◀ 返回区域列表</button></div></div></div>';
  return h;
}

/* ---------- 战斗逻辑 ---------- */
function vStart(){
  const u=VD()[vUnit];
  vs={hp:100,score:0,combo:0,bestCombo:0,hit:0,miss:0,done:0,total:u.words.length,
      queue:shuffle(u.words),wave:[],waveCn:[],doneIds:{},selEn:null,
      q:null,t0:Date.now()};
  vPhase="play";
  stopVTimer();
  vTimer=setInterval(()=>{if(vPhase==="play"&&vs){const el=$("#vhud");if(el)el.innerHTML=vHudHTML()}},1000);
  if(vMode==="match")vNextWave();else vNextQ();
  render();
}
function vNextWave(){
  if(vs.done>=vs.total)return vEnd(true);
  // 尽量挑 8 个答案互不相同的条目，避免配对时出现无法区分的相同答案卡
  const pool=shuffle(vs.queue),pick=[],rest=[],seen={};
  for(const w of pool){if(pick.length<8&&!seen[w[2]]){seen[w[2]]=1;pick.push(w)}else rest.push(w)}
  while(pick.length<8&&rest.length)pick.push(rest.shift());
  vs.wave=pick;
  vs.waveCn=shuffle(vs.wave);
  vs.queue=rest;
  vs.selEn=null;
  vPaint();
}
function vPaint(){
  const hud=$("#vhud"),pl=$("#vplay");
  if(hud)hud.innerHTML=vHudHTML();
  if(pl)pl.innerHTML=vMode==="match"?vMatchHTML():vAudioHTML();
}
function vPickEn(id){
  if(vs.doneIds[id])return;
  vs.selEn=id;const w=VD()[vUnit].words.find(x=>x[0]===id);
  vSpeak(id);vBeep(700,.05);vPaint();
}
function vPickCn(id){
  if(!vs.selEn||vs.doneIds[id])return;
  const w=VD()[vUnit].words.find(x=>x[0]===id);
  if(id===vs.selEn){
    vs.doneIds[id]=true;vs.hit++;recordHit();
    vs.combo++;vs.bestCombo=Math.max(vs.bestCombo,vs.combo);
    const gain=100+(vs.combo-1)*20;vs.score+=gain;vs.done++;
    vGood();speakEn(id);toast("✔ 已消灭 ["+id+"] +"+gain);
    vs.selEn=null;
    setTimeout(()=>{if(vs.done>=vs.total)vEnd(true);else if(!vs.wave.some(x=>!vs.doneIds[x[0]]))vNextWave();else vPaint()},350);
  }else{
    vs.miss++;recordMiss(vs.selEn);
    vs.combo=0;vs.hp-=15;
    const bad1=vs.selEn;vs.selEn=null;
    vs._err={en:bad1,cn:id};
    vBad();
    vPaint(true);
    const en1=document.querySelector('[data-vact="en"][data-w="'+CSS.escape(bad1)+'"]'),cn1=document.querySelector('[data-vact="cn"][data-w="'+CSS.escape(id)+'"]');
    if(en1)en1.classList.add("err");if(cn1)cn1.classList.add("err");
    setTimeout(()=>{vs._err=null;if(vs.hp<=0)vEnd(false);else vPaint()},380);
    const hud=$("#vhud");if(hud)hud.innerHTML=vHudHTML();
    toast("✖ 配对失败 -15 HP");
  }
}
function recordHit(){vocab().hit++}
function vNextQ(){
  if(vs.done>=vs.total)return vEnd(true);
  const u=VD()[vUnit];
  const item=u.words[Math.floor(Math.random()*u.words.length)];
  const wrong=shuffle(u.words.filter(w=>w[0]!==item[0])).slice(0,3);
  vs.q={item:item,opts:shuffle([item].concat(wrong)),answered:false,picked:null};
  vPaint();
  setTimeout(()=>vSpeak(item[0]),250);
}
function vPickOpt(id){
  if(vs.q.answered)return;
  vs.q.answered=true;vs.q.picked=id;
  if(id===vs.q.item[0]){
    vs.hit++;recordHit();
    vs.combo++;vs.bestCombo=Math.max(vs.bestCombo,vs.combo);
    vs.score+=120+vs.combo*20;vs.done++;
    vGood();toast("✔ 命中目标 ["+vs.q.item[0]+"]");
  }else{
    vs.miss++;recordMiss(vs.q.item[0]);
    vs.combo=0;vs.hp-=15;vBad();
    toast("✖ 误击！目标为 ["+vs.q.item[0]+"]");
  }
  vPaint();
  setTimeout(()=>{if(vs.hp<=0)vEnd(false);else if(vs.done>=vs.total)vEnd(true);else vNextQ()},vs.q.answered&&vs.q.picked!==vs.q.item[0]?1100:650);
}
function vEnd(win){
  stopVTimer();
  if(win)vWin();else vFail();
  const elapsed=Date.now()-vs.t0;
  const acc=vs.hit+vs.miss?Math.round(vs.hit/(vs.hit+vs.miss)*100):0;
  let rank="C";
  if(win)rank=acc>=95?(elapsed<vs.total*4000?"S":"A"):acc>=80?"B":"C";
  const v=vocab();
  const prevAcc=vUnitAcc(v,vUnit);
  if(win&&acc>prevAcc)v.bestAcc[vUnit]=acc;
  const prev=v.best[vUnit]||"";
  let gained=0,upgraded=false;
  const passed=win&&acc>=80; // 低于 80%：打回重做，不评级、不发勋章/战功/积分
  if(passed){
    if(!prev||VKEY[rank]>VKEY[prev]){
      const oldM=prev?VMEDAL[prev].m:0;
      if(prev)v.medals[prev]--;
      v.medals[rank]++;
      gained=VMEDAL[rank].m-oldM;
      v.merit+=gained;
      const pts={S:15,A:10,B:8,C:5}[rank];
      addPoints(pts,"词汇通关 "+VMEDAL[rank].n);
      upgraded=true;
    }
    if(!prev||VKEY[rank]>VKEY[prev])v.best[vUnit]=rank;
  }
  const before=vRankOf(vMeritAll()-gained);
  const after=vRankOf(vMeritAll());
  let rh='';
  if(!win)rh='行动失败 · 本次无奖励';
  else if(!passed)rh='⚠ 准确率 '+acc+'% 未达 80% · 本区域打回重做（不评级、无奖励）';
  else if(gained>0)rh=VMEDAL[rank].i+' 获得 <b>'+VMEDAL[rank].n+'</b> · 战功 +'+gained+(prev?'（评级提升补差）':"")+
    (before!==after?'<br>🎖 军衔晋升：<b>'+after+'</b>':"")+'<br>⭐ 积分 +'+{S:15,A:10,B:8}[rank]+'<br>🎓 恭喜你通过本关，请进入下一关。';
  else rh='区域已通关（最佳 '+prev+'）· 本次无新增奖励<br>🎓 恭喜你通过本关，请进入下一关。';
  // 全清终极奖励（每版本各一次）
  const total=VERKEYS().length;
  if(passed&&vCleared()>=total&&!v.finale){v.finale=true;v.merit+=5000;rh+='<br>💎 <b>ALL SECTORS CLEARED</b> '+VSETS[vVer].n+'全区域肃清！授予“王牌指挥官 · 词汇王者”称号 + 5000 战功';toast('💎 '+VSETS[vVer].n+'全区域肃清！王牌指挥官 · 词汇王者 +5000 战功')}
  vLast={win:win,passed:passed,rank:rank,elapsed:elapsed,acc:acc,done:vs.done,total:vs.total,bestCombo:vs.bestCombo,score:vs.score,rewardHTML:rh};
  vPhase="result";
  save();
  render();window.scrollTo(0,0);
}
function stopVTimer(){if(vTimer){clearInterval(vTimer);vTimer=null}}

/* ---------- 动作分发（学习台 #main 委托调用） ---------- */
function vocabAction(el){
  const a=el.dataset.vact;
  if(a==="ver"){if(el.dataset.v!==vVer){vVer=el.dataset.v;vPhase="select";vBeep(600,.05);render();window.scrollTo(0,0)}}
  else if(a==="unit"){if(!vUnlocked(el.dataset.u)){toast("🔒 上一区域准确率需 ≥80% 才能解锁（手册 12.3）");vBeep(160,.15,"sawtooth",.05);return}vUnit=el.dataset.u;vPhase="brief";vBeep(600,.05);render();window.scrollTo(0,0)}
  else if(a==="mode"){vMode=el.dataset.m;render()}
  else if(a==="start"){if(!state.identity){toast('请先在「数据」页填写姓名和学号');openIdentityModal();return}vStart()}
  else if(a==="back"){vPhase="select";render();window.scrollTo(0,0)}
  else if(a==="teacher"){if(window.openTeacherLoginModal)window.openTeacherLoginModal()}
  else if(a==="abort"){if(confirm("确定撤离本次行动？本局进度不计入奖励。")){stopVTimer();vPhase="select";render()}}
  else if(a==="again"){vStart()}
  else if(a==="rev"){vSpeak(el.dataset.w)}
  else if(a==="jump"){
    const n=parseInt(($("#vJump")||{}).value,10);
    const total=VERKEYS().reduce((s,k)=>s+VD()[k].words.length,0);
    if(!n||n<1||n>total){toast("序号超出范围（1–"+total+"）");return}
    const target=vSectorOfIndex(n);
    if(!vUnlocked(target)){
      const idx=VERKEYS().indexOf(target);
      let acc=0;for(let i=0;i<idx-1;i++)acc+=VD()[VERKEYS()[i]].words.length;
      const pl=VD()[VERKEYS()[idx-1]].words.length;
      toast("🔒 "+VD()[target].no+" 未解锁：上一区域准确率需 ≥80%（手册 12.3；先通关 "+VD()[VERKEYS()[idx-1]].no+"（序号 "+(acc+1)+"–"+(acc+pl)+"））");
      vBeep(160,.15,"sawtooth",.05);return;
    }
    vUnit=target;vPhase="brief";render();window.scrollTo(0,0);
  }
  else if(vPhase!=="play")return;
  else if(a==="en")vPickEn(el.dataset.w);
  else if(a==="cn")vPickCn(el.dataset.w);
  else if(a==="spk"){if(vs&&vs.q)speakEn(vs.q.item[0])}
  else if(a==="opt")vPickOpt(el.dataset.w);
}

/* 对外暴露：render 分发 + 事件委托接入 */
window.viewVocab=viewVocab;
window.vocabAction=vocabAction;
/* 自动化测试钩子：只读内部状态/触发结算，不影响正常使用 */
window._vdbg={VERKEYS:VERKEYS,vocab:vocab,vEnd:vEnd,vStart:vStart,vs:()=>vs,setUnit:function(k){vUnit=k},getUnit:function(){return vUnit},last:function(){return vLast},setVs:function(k,v){if(vs)vs[k]=v},vUnlocked:vUnlocked};
/* 初始化补齐旧数据字段，并在切到词汇页时保证计时刷新 */
if(!state.vocab)save();
if(activeTab==="vocab")render();
})();

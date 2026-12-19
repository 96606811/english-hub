/* ============================================================
 * 英语学习台 · 词汇王者版模块（HONOR OF KINGS · 王者峡谷风格）
 * 界面：王者峡谷（金色+深蓝 / 英雄出场动画 / 领奖台）
 * 玩法：2~3 名召唤师各选不同英雄 → 同一关（各自乱序词序）PK
 *      结算：先筛准确率 ≥80%，再按用时升序；本机与多设备均为限时内达标者人人解锁并 +10 分
 * 依赖：index.html 主脚本全局 state/save/addPoints/toast/esc/$/today/render/CLOUD/cloudHeaders
 * 数据：state.vocab={basic/adv/book:{best,bestAcc,merit,medals,hit,miss,mistakes}}
 * ============================================================ */
(function(){
"use strict";

/* ---------- 样式（动态注入，.vops 作用域隔离） ---------- */
document.head.insertAdjacentHTML("beforeend",`<style id="vocabStyle">
.vops{position:relative;color:#f3e9d2;background:radial-gradient(circle at 14% 0%,rgba(240,198,116,.10),transparent 42%),radial-gradient(circle at 88% 12%,rgba(229,72,77,.09),transparent 46%),linear-gradient(180deg,#111a30,#0a0f1d);border:1px solid rgba(240,198,116,.38);border-radius:16px;padding:15px 15px 18px;overflow:hidden;margin-bottom:14px;box-shadow:0 8px 28px rgba(0,0,0,.45),inset 0 0 0 1px rgba(255,255,255,.03);font-family:"Microsoft YaHei","Segoe UI",Arial,sans-serif}
.vops::before{content:"";position:absolute;inset:0;pointer-events:none;z-index:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.018) 0 1px,transparent 1px 4px),linear-gradient(rgba(240,198,116,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(240,198,116,.03) 1px,transparent 1px);background-size:auto,30px 30px,30px 30px}
.vops>*{position:relative;z-index:1}
.vops ::selection{background:rgba(240,198,116,.32)}
.vops .vo-title{font-weight:900;font-size:20px;letter-spacing:3px;margin-bottom:12px;background:linear-gradient(180deg,#fff5cf,#f0c674 55%,#b8860b);-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:0 0 22px rgba(240,198,116,.32);line-height:1.3}
.vops .vo-title small{display:block;font-size:11px;letter-spacing:2px;color:#9fb3d9;-webkit-text-fill-color:#9fb3d9;font-weight:600;margin-top:2px;text-shadow:none}
.vops .vo-sub{font-size:11px;color:#9fb3d9;letter-spacing:2px;margin-bottom:8px}
.vops .vo-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;border:1px solid #f0c674;background:linear-gradient(180deg,#f7d98a,#d3a531);color:#231a05;font-weight:800;font-size:13px;padding:9px 16px;cursor:pointer;font-family:inherit;letter-spacing:1px;border-radius:8px;box-shadow:0 3px 12px rgba(240,198,116,.22);transition:.15s;-webkit-tap-highlight-color:transparent}
.vops .vo-btn:active{transform:scale(.97)}
.vops .vo-btn.ghost{background:rgba(255,255,255,.03);color:#f0c674;box-shadow:none}
.vops .vo-btn.ghost:hover{background:rgba(240,198,116,.12)}
.vops .vo-btn.on{background:linear-gradient(180deg,#fff0be,#f0c674)}
.vops .vo-btn:disabled{opacity:.45;cursor:not-allowed}
.vops .vo-panel{background:rgba(8,14,28,.62);border:1px solid rgba(240,198,116,.26);border-radius:12px;padding:13px;margin-bottom:12px;box-shadow:inset 0 0 20px rgba(0,0,0,.3)}
.vops .vo-badge{display:inline-block;font-size:11px;font-weight:800;color:#231a05;background:linear-gradient(180deg,#f7d98a,#d3a531);padding:2px 9px;border-radius:20px;letter-spacing:1px}
.vops .vo-badge.g{background:linear-gradient(180deg,#a9f0b5,#4caf60);color:#06270d}
.vops .vo-badge.r{background:linear-gradient(180deg,#ff9a8a,#e5484d);color:#fff}
.vops .v-hint{font-size:11px;color:#9fb3d9;line-height:1.7}
.vops .v-meta{font-size:11px;color:#9fb3d9}
/* 版本切换 */
.vops .v-vers{display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap}
.vops .v-vers .vo-btn{flex:1;min-width:110px}
/* 指挥官档案 */
.vops .v-profile{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.vops .v-insignia{width:52px;height:52px;flex:0 0 52px;border:2px solid #f0c674;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:26px;background:radial-gradient(circle,#3a2f10,#121a2e);box-shadow:0 0 18px rgba(240,198,116,.3)}
.vops .v-rankname{font-weight:800;font-size:16px;color:#f0c674;letter-spacing:1px}
.vops .v-prog{height:6px;background:rgba(255,255,255,.06);border-radius:6px;margin-top:6px;overflow:hidden}
.vops .v-prog i{display:block;height:100%;background:linear-gradient(90deg,#e5484d,#f0c674);transition:.4s}
.vops .v-merit{text-align:right;margin-left:auto}
.vops .v-merit b{font-size:22px;color:#f0c674;text-shadow:0 0 10px rgba(240,198,116,.4)}
.vops .v-merit small{display:block;font-size:9px;color:#9fb3d9;letter-spacing:2px}
.vops .v-medals{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}
.vops .v-medals span{border:1px solid rgba(240,198,116,.3);background:rgba(240,198,116,.06);font-size:11px;padding:3px 10px;border-radius:20px}
.vops .v-mistakes{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.vops .v-mistakes span{border:1px solid rgba(229,72,77,.4);background:rgba(229,72,77,.1);color:#ffb0a5;font-size:11px;padding:3px 9px;border-radius:20px;cursor:pointer}
/* 英雄大厅 */
.vops .v-heroes{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:9px}
.vops .hero-card{position:relative;border:1px solid rgba(240,198,116,.3);border-radius:12px;overflow:hidden;cursor:pointer;background:#111a30;transition:.18s;box-shadow:0 4px 14px rgba(0,0,0,.35)}
.vops .hero-card:hover{transform:translateY(-3px);border-color:#f0c674;box-shadow:0 10px 24px rgba(240,198,116,.2)}
.vops .hero-card.on{border-color:#ffd76a;box-shadow:0 0 0 2px #ffd76a,0 0 26px rgba(255,215,106,.45)}
.vops .hero-card.dis{opacity:.4;cursor:not-allowed;filter:grayscale(.6)}
.vops .hero-card .art{aspect-ratio:1/1;display:flex;align-items:flex-end;justify-content:center;position:relative;overflow:hidden;background-color:#0a1020;box-shadow:inset 0 -34px 34px -22px rgba(2,5,12,.95);transition:filter .25s}
.vops .hero-card{animation:heroCardIn .42s cubic-bezier(.2,.8,.3,1) backwards;animation-delay:calc(var(--i,0)*32ms)}
.vops .hero-card:hover .art{filter:saturate(1.12) brightness(1.07)}
.vops .hero-card.on .art{animation:heroBreath 3.4s ease-in-out infinite}
/* 英雄解锁体系（2026-12-10） */
.vops .v-herobar .hb-row{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;font-size:12px;color:#dfe8ff}
.vops .v-herobar .hb-row b{color:#ffd76a;font-size:14px}
.vops .hb-rank{border:1px solid rgba(240,198,116,.45);background:rgba(240,198,116,.12);color:#fff5cf;border-radius:20px;padding:3px 10px;font-weight:800}
.vops .hb-free{color:#9fb3d9}
.vops .hero-card.lk .art{filter:grayscale(.55) brightness(.78)}
.vops .hero-card .hc-cls{position:absolute;left:5px;top:5px;font-size:12px;background:rgba(4,8,18,.62);border-radius:6px;padding:1px 4px}
.vops .hero-card .hc-lock{position:absolute;right:5px;bottom:5px;font-size:12px}
.vops .hero-card .hc-free{position:absolute;right:4px;top:4px;font-size:10px;font-weight:800;color:#0b1220;background:linear-gradient(135deg,#ffd76a,#ffb02e);border-radius:6px;padding:1px 4px}
.vops .hero-card .hc-price{font-size:10px;color:#9fb3d9;text-align:center;padding:0 2px 6px;line-height:1.3}
.vops .hero-card.lk .hc-price{color:#ffb0a5}
.hc-top{display:flex;gap:12px;align-items:center;margin-bottom:10px}
.hc-big{width:86px;height:86px;border-radius:12px;background-size:cover;background-position:center;flex:0 0 auto;box-shadow:0 6px 18px rgba(0,0,0,.4)}
.hc-rar{color:#ffd76a;font-size:16px;letter-spacing:2px}
.hc-skills{margin:8px 0 6px;display:grid;gap:5px}
.hc-skill{font-size:12px;color:#dfe8ff;border-left:3px solid rgba(240,198,116,.5);padding-left:8px}
.hc-skill b{color:#ffd76a;margin-right:6px;font-size:11px}
.hc-skills p{margin:6px 0 0;font-size:12px;color:#9fb3d9;line-height:1.5}
.hg-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}
.hg-pick{background:#111a30;border:1px solid rgba(240,198,116,.3);border-radius:10px;padding:6px;display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer;color:#fff}
.hg-pick span{width:56px;height:56px;border-radius:10px;background-size:cover;background-position:center}
.hg-pick b{font-size:12px}.hg-pick small{font-size:10px;color:#9fb3d9}
.hs-list{display:grid;gap:8px;margin-top:10px}
.hs-card{display:flex;align-items:center;gap:10px;border:1px solid rgba(240,198,116,.25);border-radius:10px;padding:6px 8px;background:rgba(255,255,255,.03)}
.hs-card.own{border-color:rgba(141,255,154,.45)}
.hs-art{width:46px;height:46px;border-radius:8px;background-size:cover;background-position:center;flex:0 0 auto}
.hs-info{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.hs-info b{font-size:13px;color:#fff5cf}.hs-info small{font-size:10px;color:#9fb3d9}
.hs-btns{display:flex;gap:5px;flex:0 0 auto}
.hs-btns .vo-btn{padding:4px 8px;font-size:11px}
.hs-extra{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
/* 英雄弹窗暗色容器（复用 .sheet 结构，覆盖为峡谷配色） */
.hs-sheet{background:linear-gradient(180deg,#16223c,#0a1020);color:#f3e9d2;border:1px solid rgba(240,198,116,.3)}
.hs-sheet .sheet-head{background:linear-gradient(180deg,#1d2a4a,#16223c);border-bottom:1px solid rgba(240,198,116,.28);border-radius:18px 18px 0 0}
.hs-sheet .sheet-head h3{color:#fff5cf;font-weight:900;letter-spacing:1px}
.hs-sheet .hint{color:#a8bce0}
.hs-sheet .btn.ghost{background:rgba(255,255,255,.07);color:#f0d9a8;border:1px solid rgba(240,198,116,.32)}
.hs-sheet .btn.primary{background:linear-gradient(135deg,#f0c674,#c9971f);color:#231a05;font-weight:900}
.hs-sheet .btn[disabled]{opacity:.42;cursor:not-allowed}
.hs-sheet .vo-btn{display:inline-flex;align-items:center;justify-content:center;gap:5px;border:1px solid #f0c674;background:linear-gradient(180deg,#f7d98a,#d3a531);color:#231a05;font-weight:800;font-family:inherit;letter-spacing:1px;border-radius:8px;cursor:pointer;transition:.15s;padding:6px 10px;font-size:12px}
.hs-sheet .vo-btn.ghost{background:rgba(255,255,255,.06);color:#f0c674}
.hs-sheet .vo-btn.ghost:hover{background:rgba(240,198,116,.16)}
.hs-sheet .vo-btn[disabled]{opacity:.38;cursor:not-allowed}
.hs-sheet .hs-btns .vo-btn{padding:4px 8px;font-size:11px}
.hs-sheet .hs-card{background:linear-gradient(180deg,rgba(36,52,86,.72),rgba(18,27,46,.72))}
.hs-sheet .hs-info small{color:#a8bce0}
.hs-sheet .hg-pick{background:linear-gradient(180deg,#20304f,#131d33);color:#fff5cf}
.hs-sheet .hg-pick:hover{border-color:rgba(240,198,116,.75);transform:translateY(-2px)}
/* 寒暑假挑战 */
.hv-head{display:flex;align-items:center;gap:10px}
.hv-ico{width:40px;height:40px;flex:0 0 40px;border-radius:11px;display:grid;place-items:center;font-size:19px;font-weight:900;background:linear-gradient(160deg,rgba(143,212,255,.28),rgba(240,198,116,.12));border:1px solid rgba(143,212,255,.5);color:#d6ecff}
.hv-head b{font-size:14px;color:#fff5cf}
.hv-head small{display:block;font-size:11px;color:#9fb3d9;margin-top:3px;line-height:1.5}
.hv-tok{color:#8fd4ff;font-size:15px}
.hv-bar{height:7px;border-radius:6px;background:rgba(255,255,255,.09);overflow:hidden;margin-top:8px}
.hv-bar i{display:block;height:100%;background:linear-gradient(90deg,#5fb8ff,#8dff9a);transition:.3s}
.vops .hv-acts{margin-top:9px;display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.hv-sum{display:flex;gap:10px 16px;flex-wrap:wrap;font-size:12px;color:#9fb3d9;margin-top:10px;border:1px solid rgba(143,212,255,.3);background:rgba(20,40,70,.5);border-radius:10px;padding:8px 10px}
.hv-sum b{color:#fff5cf;font-size:14px}
.hv-task{border:1px solid rgba(240,198,116,.22);border-radius:10px;padding:9px 10px;margin-top:8px;background:rgba(10,18,34,.62)}
.hv-task.got{border-color:rgba(141,255,154,.42);background:rgba(20,60,28,.3)}
.hv-trow{display:flex;align-items:center;gap:8px;justify-content:space-between;margin-top:4px}
.hv-trow b{font-size:12.5px;color:#fff5cf}
.hv-trow small{font-size:10.5px;color:#9fb3d9;line-height:1.55}
.hv-rw{font-size:11px;color:#8fd4ff;font-weight:800;white-space:nowrap}
.hv-shop{display:grid;gap:7px;margin-top:8px}
.hv-item{display:flex;align-items:center;gap:9px;border:1px solid rgba(143,212,255,.25);border-radius:10px;padding:8px 10px;background:rgba(12,22,40,.72)}
.hv-item b{font-size:12.5px;color:#fff5cf}
.hv-item small{display:block;font-size:10.5px;color:#9fb3d9;margin-top:2px;line-height:1.5}
.hv-cost{margin-left:auto;font-size:11px;color:#8fd4ff;font-weight:800;white-space:nowrap}
.hs-sheet .hv-item .vo-btn,.hs-sheet .hv-task .vo-btn{padding:4px 9px;font-size:11px}

@keyframes heroCardIn{from{opacity:0;transform:translateY(10px) scale(.96)}to{opacity:1;transform:none}}
@keyframes heroBreath{0%,100%{transform:scale(1)}50%{transform:scale(1.055)}}
@keyframes hfloat{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-8px) rotate(4deg)}}
@keyframes vblink{0%,100%{opacity:1}50%{opacity:.35}}
.vops .hero-card .art::after{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.22) 46%,transparent 60%),radial-gradient(circle at 50% 120%,rgba(255,255,255,.22),transparent 60%);opacity:0;transition:opacity .25s}
.vops .hero-card:hover .art::after{opacity:1;animation:heroShine 1.1s ease}
@keyframes heroShine{from{background-position:-60% 0,0 0}to{background-position:160% 0,0 0}}
.vops .hero-card .nm{padding:6px 6px 2px;font-weight:800;font-size:13px;color:#fff5cf;text-align:center}
.vops .hero-card .ti{font-size:10px;color:#9fb3d9;text-align:center;padding-bottom:5px}
.vops .hero-card .stars{position:absolute;top:5px;right:6px;font-size:10px;color:#ffd76a;text-shadow:0 0 6px rgba(255,215,106,.8);letter-spacing:1px}
.vops .hero-card .pick{position:absolute;top:5px;left:6px;font-size:10px;font-weight:800;color:#231a05;background:#ffd76a;padding:1px 6px;border-radius:20px}
.vops .v-hero-pager{display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;margin:12px 0 4px;padding:10px;border:1px solid rgba(240,198,116,.28);border-radius:12px;background:rgba(5,10,22,.72)}
.vops .v-hero-pager .vo-btn{min-width:74px;padding:7px 12px}
.vops .v-hero-pager .v-pageinfo{min-width:118px;text-align:center;color:#ffd76a;font-weight:700;font-size:13px}
.vops .v-hero-pager .vo-btn:disabled{opacity:.35;cursor:not-allowed}
/* 玩家槽位 */
.vops .v-slots{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
.vops .v-slot{flex:1;min-width:130px;border:1px dashed rgba(240,198,116,.45);border-radius:10px;padding:8px;display:flex;align-items:center;gap:8px;min-height:56px;background:rgba(0,0,0,.2)}
.vops .v-slot.filled{border-style:solid;border-color:#f0c674;background:rgba(240,198,116,.08)}
.vops .v-slot .av{width:36px;height:36px;flex:0 0 36px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:20px}
.vops .v-slot .who{font-size:12px;font-weight:800;color:#fff5cf}
.vops .mrow-av{width:30px;height:30px;flex:0 0 30px;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,.45)}
.vops .v-interim-face{width:96px;height:96px;margin:0 auto 6px;border-radius:50%;border:2px solid rgba(240,198,116,.75);box-shadow:0 0 22px rgba(240,198,116,.45)}
.vops .v-slot .st{font-size:10px;color:#9fb3d9;margin-top:2px}
.vops .v-slot.active{box-shadow:0 0 0 2px #ffd76a,0 0 18px rgba(255,215,106,.4)}
/* 选项条 */
.vops .v-opts-bar{display:flex;gap:9px;flex-wrap:wrap;align-items:center;margin-top:10px}
.vops .v-opts-bar label{font-size:12px;color:#9fb3d9}
.vops .v-code{background:rgba(0,0,0,.35);border:1px solid rgba(240,198,116,.4);color:#ffd76a;padding:9px 12px;border-radius:8px;font-family:Consolas,monospace;font-size:15px;letter-spacing:3px;font-weight:800;width:120px;text-align:center;outline:none;text-transform:uppercase}
.vops .v-input{background:rgba(0,0,0,.35);border:1px solid rgba(240,198,116,.4);color:#f3e9d2;padding:9px 12px;border-radius:8px;font-size:13px;outline:none}
/* 关卡卡片 */
.vops .v-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:9px}
.vops .v-card{border:1px solid rgba(240,198,116,.3);background:#111a30;padding:12px;cursor:pointer;transition:.15s;position:relative;border-radius:10px}
.vops .v-card:hover{border-color:#f0c674;background:#18233e}
.vops .v-card:active{transform:scale(.98)}
.vops .v-card h4{margin:5px 0 2px;font-size:13px;color:#fff5cf}
.vops .v-card p{font-size:11px;color:#9fb3d9}
.vops .v-card .rk{position:absolute;top:9px;right:10px;font-size:11px;font-weight:800;color:#8dff9a;text-shadow:0 0 8px rgba(141,255,154,.4)}
.vops .v-card.lk{opacity:.55;border-style:dashed;cursor:not-allowed}
.vops .v-card.lk h4{color:#9fb3d9}
/* HUD */
.vops .v-hud{display:flex;gap:7px;align-items:center;flex-wrap:wrap;margin-bottom:10px}
.vops .v-hud .st{border:1px solid rgba(240,198,116,.3);background:rgba(8,14,28,.7);padding:6px 10px;font-size:13px;min-width:58px;text-align:center;border-radius:8px}
.vops .v-hud .st small{display:block;font-size:9px;color:#9fb3d9;letter-spacing:2px}
.vops .v-hud .st b{color:#f0c674}
.vops .v-hud .st.combo b{color:#8dff9a}
.vops .v-hud .st.skill{min-width:64px;border-color:rgba(240,198,116,.55);background:linear-gradient(180deg,rgba(240,198,116,.14),rgba(8,14,28,.7))}
.vops .v-hud .st.skill b{color:#ffd76a}
.vops .v-hud .st.skill .sk-sh{font-style:normal;font-size:10px;margin-left:2px}
.vops .v-hp{flex:1;min-width:110px;height:20px;border:1px solid rgba(240,198,116,.3);background:rgba(8,14,28,.7);position:relative;overflow:hidden;border-radius:10px}
.vops .v-hp i{display:block;height:100%;background:linear-gradient(90deg,#e5484d,#f0c674);transition:.3s}
.vops .v-hp span{position:absolute;right:7px;top:2px;font-size:11px;color:#fff5cf;font-weight:700}
.vops .v-turnbar{display:flex;align-items:center;gap:8px;margin-bottom:10px;flex-wrap:wrap}
.vops .v-turnbar .av{width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:19px}
/* 配对战区 */
.vops .v-cols{display:flex;gap:9px;margin-top:10px}
.vops .v-col{flex:1;min-width:0;display:flex;flex-direction:column;gap:7px;max-height:56vh;overflow:auto;-webkit-overflow-scrolling:touch}
.vops .v-head{font-size:11px;color:#9fb3d9;letter-spacing:3px;padding-bottom:4px;border-bottom:1px solid rgba(240,198,116,.25);white-space:nowrap;font-family:Consolas,monospace}
.vops .v-tile{border:1px solid rgba(240,198,116,.26);background:rgba(8,14,28,.75);padding:10px 11px;font-size:13px;cursor:pointer;line-height:1.35;transition:.12s;word-break:break-word;border-radius:8px;-webkit-tap-highlight-color:transparent}
.vops .v-tile:hover{border-color:#f0c674;background:rgba(240,198,116,.09)}
.vops .v-tile:active{transform:scale(.98)}
.vops .v-tile.en{font-family:Consolas,monospace;color:#8dff9a;font-weight:600}
.vops .v-tile .ph{color:#9fb3d9;font-size:11px;font-weight:400;font-family:Consolas,monospace}
.vops .v-tile.sel{border-color:#ffd76a;background:rgba(240,198,116,.16);box-shadow:0 0 0 1px #ffd76a}
.vops .v-tile.done{border-color:#2e5a34;background:rgba(20,60,28,.4);color:#5f8a66;cursor:default;opacity:.8}
.vops .v-tile.done::after{content:"✔ 已消灭";font-size:10px;color:#8dff9a;margin-left:8px;font-family:Consolas,monospace}
.vops .v-tile.err{border-color:#e5484d;background:rgba(229,72,77,.2);animation:voshake .3s}
@keyframes voshake{0%,100%{transform:translateX(0)}25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
/* 听音辨义 */
.vops .v-speaker{width:88px;height:88px;border-radius:50%;border:2px solid #f0c674;background:radial-gradient(circle,#3a2f10,#121a2e);font-size:36px;display:flex;align-items:center;justify-content:center;cursor:pointer;margin:0 auto;animation:vopulse 2s infinite}
@keyframes vopulse{0%,100%{box-shadow:0 0 0 0 rgba(240,198,116,.4)}50%{box-shadow:0 0 0 18px rgba(240,198,116,0)}}
.vops .v-opts{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:14px}
.vops .v-opt{border:1px solid rgba(240,198,116,.26);background:rgba(8,14,28,.75);padding:12px;text-align:center;font-size:13px;cursor:pointer;line-height:1.4;border-radius:8px}
.vops .v-opt:active{transform:scale(.98)}
.vops .v-opt.good{border-color:#8dff9a;background:rgba(30,80,40,.5);color:#8dff9a;font-weight:700}
.vops .v-opt.bad{border-color:#e5484d;background:rgba(229,72,77,.2);color:#ffb0a5}
/* ===== 命中/失误特效（参考视频：绿格、战功飘字、COMBO 横幅、K.O.） ===== */
.vops .v-tile.sel{animation:vselGlow 1.4s ease-in-out infinite}
@keyframes vselGlow{0%,100%{box-shadow:0 0 0 1px #ffd76a,0 0 10px rgba(255,215,106,.35)}50%{box-shadow:0 0 0 2px #ffd76a,0 0 22px rgba(255,215,106,.75)}}
.vops .v-tile.v-hit{border-color:#8dff9a!important;background:linear-gradient(180deg,rgba(60,220,120,.55),rgba(20,90,45,.75))!important;color:#f4fff6!important;box-shadow:0 0 0 2px rgba(141,255,154,.95),0 0 24px rgba(90,255,140,.75);animation:vtilePop .4s ease-out}
.vops .v-tile.v-press{animation:vtilePop .26s ease-out}
@keyframes vtilePop{0%{transform:scale(1)}40%{transform:scale(1.05)}100%{transform:scale(1)}}
.vops .v-simplayer.v-goodflash{box-shadow:0 0 0 2px rgba(141,255,154,.85),inset 0 0 34px rgba(90,255,140,.28)}
.vops .v-simplayer.v-badflash{animation:vcardShake .4s}
@keyframes vcardShake{0%,100%{transform:translate(0)}20%{transform:translate(-4px,1px)}40%{transform:translate(4px,-1px)}60%{transform:translate(-3px,0)}80%{transform:translate(3px,0)}}
.v-fx{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:9;border-radius:inherit}
.v-fx.global{position:fixed;inset:0;border-radius:0;z-index:9998}
.v-fx-el{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none}
.v-fx-el .v-burst{position:absolute;left:0;top:0;width:24px;height:24px;margin:-12px 0 0 -12px;border-radius:50%;animation:vBurst .58s ease-out forwards}
.v-burst.good{background:radial-gradient(circle,rgba(210,255,220,.95),rgba(80,230,130,.45) 45%,rgba(40,180,90,0) 72%);box-shadow:0 0 30px rgba(120,255,160,.85)}
.v-burst.bad{background:radial-gradient(circle,rgba(255,205,205,.95),rgba(230,60,60,.45) 45%,rgba(180,20,20,0) 72%);box-shadow:0 0 30px rgba(255,90,90,.8)}
@keyframes vBurst{0%{transform:scale(.25);opacity:1}100%{transform:scale(7.5);opacity:0}}
.v-fx-el .v-spark{position:absolute;left:0;top:0;width:7px;height:7px;margin:-3.5px 0 0 -3.5px;border-radius:50%;animation:vSpark .64s ease-out forwards}
.v-spark.good{background:#b6ffc6;box-shadow:0 0 10px rgba(120,255,160,.95)}
.v-spark.bad{background:#ffb3b3;box-shadow:0 0 10px rgba(255,90,90,.9)}
@keyframes vSpark{0%{transform:translate(0,0) scale(1);opacity:1}100%{transform:translate(var(--dx),var(--dy)) scale(.15);opacity:0}}
.v-fx-el .v-float{position:absolute;left:0;top:0;white-space:nowrap;font-family:Consolas,"Microsoft YaHei",monospace;font-weight:900;font-size:22px;color:#ffe08a;text-shadow:0 0 14px rgba(255,215,106,.95),0 2px 4px rgba(0,0,0,.9);animation:vFloatUp 1s cubic-bezier(.18,.82,.28,1) forwards}
.v-fx-el .v-float.bad{color:#ff9b9b;text-shadow:0 0 14px rgba(255,80,80,.95),0 2px 4px rgba(0,0,0,.9)}
@keyframes vFloatUp{0%{transform:translate(-50%,-50%) scale(.7);opacity:0}16%{transform:translate(-50%,-70%) scale(1.18);opacity:1}46%{transform:translate(-50%,-105%) scale(1)}100%{transform:translate(-50%,-190%) scale(.96);opacity:0}}
.v-fx-el .v-banner{position:absolute;left:0;top:0;transform-origin:center;text-align:center;white-space:nowrap;padding:5px 16px 7px;border-radius:10px;background:linear-gradient(180deg,rgba(46,22,0,.86),rgba(18,9,0,.72));border:1px solid rgba(255,200,90,.42);box-shadow:0 0 26px rgba(255,160,30,.32);animation:vBannerIn 1.32s cubic-bezier(.16,.9,.24,1) forwards}
.v-banner b{display:block;font-family:Consolas,"Microsoft YaHei",monospace;font-weight:900;font-size:clamp(18px,4.4vw,32px);letter-spacing:3px;font-style:italic;color:#fff3c8;text-shadow:0 0 20px rgba(255,190,60,.95),0 0 46px rgba(255,120,20,.55),0 3px 6px rgba(0,0,0,.9)}
.v-banner.blood b{color:#ffd0a0;text-shadow:0 0 20px rgba(255,90,40,.95),0 0 50px rgba(255,40,0,.6),0 3px 6px #000}
.v-banner.miss b{color:#ffb0b0;text-shadow:0 0 18px rgba(255,60,60,.9),0 3px 6px #000}
.v-banner.big b{font-size:clamp(21px,5.4vw,40px);background:linear-gradient(180deg,#fff9d8,#ffc24d 60%,#ff8a00);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 18px rgba(255,170,40,.85))}
.v-banner small{display:block;margin-top:2px;font-size:11px;letter-spacing:5px;color:#ffe4a8;opacity:.9}
@keyframes vBannerIn{0%{transform:translate(-50%,-50%) scale(1.7) skewX(-12deg);opacity:0;filter:blur(8px)}14%{transform:translate(-50%,-50%) scale(1) skewX(-12deg);opacity:1;filter:none}74%{transform:translate(-50%,-50%) scale(1.02) skewX(-12deg);opacity:1}100%{transform:translate(-50%,-50%) scale(1.08) skewX(-12deg);opacity:0}}
.v-fx .v-ko{position:absolute;left:0;top:0;transform:translate(-50%,-50%);text-align:center;font-family:Consolas,"Microsoft YaHei",monospace;font-weight:900;font-style:italic;font-size:clamp(52px,11vw,116px);letter-spacing:8px;color:#eafcff;text-shadow:0 0 22px rgba(150,240,255,.95),0 0 60px rgba(60,160,255,.7),0 6px 10px #000;animation:vKoIn 1.45s cubic-bezier(.15,.9,.2,1) forwards}
.v-ko.victory{color:#fff6cd;text-shadow:0 0 24px rgba(255,210,90,1),0 0 70px rgba(255,140,20,.8),0 6px 10px #000}
.v-ko.timeup{color:#ffd2d2;text-shadow:0 0 22px rgba(255,90,90,.95),0 0 60px rgba(200,20,20,.7),0 6px 10px #000;font-size:clamp(40px,8vw,92px)}
.v-ko small{display:block;margin-top:6px;font-size:14px;letter-spacing:9px;font-style:normal;font-weight:700;color:#ffe9bd;opacity:.95}
@keyframes vKoIn{0%{transform:translate(-50%,-50%) scale(2.7);opacity:0;letter-spacing:34px}18%{transform:translate(-50%,-50%) scale(1);opacity:1;letter-spacing:8px}26%{transform:translate(-50%,-50%) scale(1.08);letter-spacing:8px}72%{transform:translate(-50%,-50%) scale(1);opacity:1}100%{transform:translate(-50%,-50%) scale(1.12);opacity:0}}
.v-fx .v-vig{position:absolute;inset:0;box-shadow:inset 0 0 90px 26px rgba(190,20,30,.7);animation:vVig 1.45s ease-out forwards}
.v-fx .v-vig.gold{box-shadow:inset 0 0 90px 26px rgba(255,180,40,.5)}
@keyframes vVig{0%{opacity:0}22%{opacity:1}100%{opacity:0}}
/* 就绪 / 过渡 */
.vops .v-ready{text-align:center;padding:20px 8px}
.vops .v-ready .av{width:96px;height:96px;border-radius:50%;margin:0 auto 10px;display:flex;align-items:center;justify-content:center;font-size:52px;animation:readyIn 2.4s ease-in-out infinite}
@keyframes readyIn{0%,100%{transform:scale(1) rotate(-4deg);box-shadow:0 0 0 0 rgba(255,215,106,.5)}50%{transform:scale(1.06) rotate(4deg);box-shadow:0 0 0 16px rgba(255,215,106,0)}}
.vops .v-ready h3{font-size:19px;color:#ffd76a;margin:6px 0}
/* 领奖台 */
.vops .v-podium{display:flex;align-items:flex-end;justify-content:center;gap:8px;margin:16px 0 8px}
.vops .v-pod{flex:1;max-width:132px;text-align:center;border-radius:12px 12px 0 0;padding:10px 6px 14px;animation:podrise .6s ease backwards;box-shadow:0 -4px 18px rgba(0,0,0,.4)}
.vops .v-pod.p1{background:linear-gradient(180deg,#ffd76a,#8a6a08);order:2;height:158px;animation-delay:.1s}
.vops .v-pod.p2{background:linear-gradient(180deg,#d8e0ea,#6b7686);order:1;height:126px;animation-delay:.25s}
.vops .v-pod.p3{background:linear-gradient(180deg,#e0a06a,#8a4f22);order:3;height:104px;animation-delay:.4s}
@keyframes podrise{from{transform:translateY(30px);opacity:0}to{transform:none;opacity:1}}
.vops .v-pod .av{width:46px;height:46px;border-radius:50%;display:block;margin:0 auto 3px;box-shadow:0 3px 10px rgba(0,0,0,.45);border:2px solid rgba(255,255,255,.55)}
.vops .v-pod .rk{font-size:20px}
.vops .v-pod .nm{font-weight:800;font-size:12px;color:#1a1204}
.vops .v-pod .sc{font-size:10px;color:#2a2008;margin-top:2px}
.vops .v-pod.p2 .nm,.vops .v-pod.p3 .nm{color:#101820}
.vops .v-pod.p2 .sc,.vops .v-pod.p3 .sc{color:#1c2733}
/* 获胜英雄展示：每位英雄用自己的主题色 + 旋转光环 + 上升粒子 */
.vops .v-winners{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin:8px 0 16px}
.vops .v-winner{position:relative;width:154px;min-height:176px;border:1px solid var(--fx2);border-radius:14px;overflow:hidden;background:radial-gradient(circle at 50% 34%,var(--fx1),rgba(8,14,28,.96) 72%);text-align:center;padding:14px 8px 10px;box-shadow:0 0 24px var(--fx1);animation:winnerIn .7s ease backwards}
.vops .v-winner.runner{width:136px;min-height:160px;animation-delay:.18s}
.vops .v-winner .fx-ring{position:absolute;left:50%;top:44px;width:86px;height:86px;margin-left:-43px;border:2px solid var(--fx2);border-radius:50%;box-shadow:0 0 18px var(--fx1),inset 0 0 18px var(--fx1);animation:fxSpin 3s linear infinite;opacity:.75}
.vops .v-winner .fx-ring.r2{width:106px;height:106px;margin-left:-53px;top:34px;border-style:dashed;animation-direction:reverse;animation-duration:5s;opacity:.4}
.vops .v-winner .w-emoji{position:relative;width:96px;height:96px;margin:0 auto 6px;border-radius:50%;border:2px solid rgba(255,255,255,.75);box-shadow:0 0 24px var(--fx2),0 8px 22px rgba(0,0,0,.5);animation:fxFloat 2s ease-in-out infinite;filter:drop-shadow(0 0 10px var(--fx2))}
.vops .v-winner .w-rank{position:relative;font-size:11px;font-weight:900;letter-spacing:2px;color:var(--fx2);margin-bottom:4px}
.vops .v-winner .w-name{position:relative;font-size:17px;font-weight:900;color:#fff5cf;margin-top:6px;text-shadow:0 0 10px var(--fx1)}
.vops .v-winner .w-skill{position:relative;font-size:11px;color:var(--fx2);margin-top:2px}
.vops .v-winner .w-player{position:relative;font-size:10px;color:#cfd8ea;margin:6px auto 0;max-width:128px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.vops .v-winner .spark{position:absolute;width:4px;height:4px;background:var(--fx2);border-radius:50%;box-shadow:0 0 8px var(--fx1);animation:sparkUp 2.2s linear infinite;opacity:0}
.vops .v-winner .spark.s1{left:18%;top:70%;animation-delay:0s}.vops .v-winner .spark.s2{left:72%;top:62%;animation-delay:.5s}.vops .v-winner .spark.s3{left:46%;top:80%;animation-delay:1s}.vops .v-winner .spark.s4{left:84%;top:78%;animation-delay:1.5s}
@keyframes winnerIn{from{transform:translateY(20px) scale(.85);opacity:0}to{transform:none;opacity:1}}
@keyframes fxSpin{to{transform:rotate(360deg)}}
@keyframes fxFloat{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-6px) scale(1.06)}}
@keyframes sparkUp{0%{transform:translateY(0);opacity:0}20%{opacity:1}100%{transform:translateY(-120px);opacity:0}}
/* 每位原创英雄的标志性动作：刀光/冰晶/影分身/圣盾/疾箭/法球/雷霆/花瓣 */
.vops .v-winner.hero-blaze .w-emoji{animation:heroBlade 1.4s ease-in-out infinite}
.vops .v-winner.hero-frost .w-emoji{animation:heroFrost 2s ease-in-out infinite}
.vops .v-winner.hero-shadow .w-emoji{animation:heroShadow 1.8s ease-in-out infinite}
.vops .v-winner.hero-light .fx-ring{border-width:4px;animation:heroShield 1.5s ease-in-out infinite}
.vops .v-winner.hero-light .w-emoji{animation:heroFrost 2.4s ease-in-out infinite}
.vops .v-winner.hero-wind .w-emoji{animation:heroWind 1.3s ease-in-out infinite}
.vops .v-winner.hero-arcane .fx-ring{border-style:dotted;border-width:5px;animation:heroArcane 2.2s linear infinite}
.vops .v-winner.hero-thunder .w-emoji{animation:heroThunder .9s ease-in-out infinite}
.vops .v-winner.hero-bloom .w-emoji{animation:heroBloom 2.4s ease-in-out infinite}
@keyframes heroBlade{0%,100%{transform:rotate(-12deg) scale(1)}45%{transform:rotate(18deg) scale(1.18);filter:drop-shadow(18px 0 3px var(--fx2)) drop-shadow(0 0 14px var(--fx1))}60%{transform:rotate(8deg) scale(1.05)}}
@keyframes heroFrost{0%,100%{transform:scale(1) rotate(0);filter:drop-shadow(0 0 4px var(--fx2))}50%{transform:scale(1.16) rotate(90deg);filter:drop-shadow(0 0 16px var(--fx2)) brightness(1.4)}}
@keyframes heroShadow{0%,100%{transform:translateX(0);opacity:1}35%{transform:translateX(-9px);opacity:.55}55%{transform:translateX(7px);opacity:.9;filter:drop-shadow(-12px 0 2px var(--fx2))}70%{transform:translateX(0);opacity:1}}
@keyframes heroShield{0%,100%{transform:rotate(0) scale(.92);opacity:.5}50%{transform:rotate(180deg) scale(1.12);opacity:1}}
@keyframes heroWind{0%,100%{transform:translateX(-4px) rotate(-8deg)}50%{transform:translateX(8px) rotate(8deg);filter:drop-shadow(-16px 0 2px var(--fx2)) drop-shadow(0 0 12px var(--fx1))}}
@keyframes heroArcane{0%{transform:rotate(0) scale(.95);box-shadow:0 0 12px var(--fx1)}50%{transform:rotate(180deg) scale(1.18);box-shadow:0 0 28px var(--fx1),inset 0 0 22px var(--fx1)}100%{transform:rotate(360deg) scale(.95)}}
@keyframes heroThunder{0%,72%,100%{transform:translate(0) rotate(0)}76%{transform:translate(-4px,2px) rotate(-7deg);filter:brightness(1.8) drop-shadow(0 0 12px var(--fx2))}82%{transform:translate(4px,-2px) rotate(7deg)}88%{transform:translate(-2px,1px)}}
@keyframes heroBloom{0%,100%{transform:rotate(-10deg) scale(1);filter:drop-shadow(0 0 5px var(--fx2))}50%{transform:rotate(80deg) scale(1.15);filter:drop-shadow(0 0 16px var(--fx1)) brightness(1.25)}}
/* 本机 2~3 人同屏并发：各自独立题目、血量、计时与点击区域 */
.vops .v-simgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:10px;align-items:start}
.vops .v-simplayer{position:relative;border:1px solid rgba(240,198,116,.45);border-radius:12px;overflow:hidden;background:rgba(5,10,22,.82);min-width:0}
.vops .v-simtoast{position:absolute;left:8px;right:8px;top:96px;z-index:6;pointer-events:none;opacity:0;transform:translateY(8px);transition:.18s;background:rgba(6,12,24,.94);border:1px solid rgba(240,198,116,.5);border-radius:9px;padding:7px 9px;font-size:12px;color:#ffe9b0;line-height:1.45;box-shadow:0 6px 18px rgba(0,0,0,.45)}
.vops .v-simtoast.on{opacity:1;transform:none}
.vops .v-simplayer.ended{opacity:.68}
.vops .v-simhead{display:flex;align-items:center;gap:7px;padding:8px 10px;background:linear-gradient(90deg,rgba(240,198,116,.16),rgba(91,55,160,.15));border-bottom:1px solid rgba(240,198,116,.25)}
.vops .v-simhead .av{width:34px;height:34px;font-size:21px;border-radius:8px;display:grid;place-items:center;flex:none}
.vops .v-simhead b{font-size:13px;color:#ffd76a}.vops .v-simhead small{color:#aebcda;font-size:10px}
.vops .v-simplayer .v-hud{gap:5px;padding:8px}.vops .v-simplayer .v-hud .st{padding:4px 6px;min-width:40px}.vops .v-simplayer .v-hud .st b{font-size:14px}.vops .v-simplayer .v-hud .st small{font-size:9px}
.vops .v-simplayer #vplay,.vops .v-simplayer .v-simbody{padding:9px}.vops .v-simplayer .v-cols{gap:5px}.vops .v-simplayer .v-tile{font-size:12px;padding:8px 5px;min-height:42px}.vops .v-simplayer .v-head{font-size:10px}.vops .v-simplayer .v-opts{grid-template-columns:1fr 1fr}.vops .v-simplayer .v-opt{font-size:12px;padding:10px 5px}
/* 同步准备室 + 统一倒计时 */
.vops .v-sync-tip{border:1px solid rgba(240,198,116,.4);background:rgba(240,198,116,.09);border-radius:10px;padding:10px 12px;font-size:12.5px;line-height:1.7;color:#e8eefc;margin-bottom:10px}
.vops .v-sync-list{display:flex;flex-direction:column;gap:6px}
.vops .v-sync-row{display:flex;align-items:center;gap:9px;padding:8px 10px;border:1px solid rgba(255,255,255,.12);border-radius:10px;background:rgba(0,0,0,.22)}
.vops .v-sync-row .av{width:36px;height:36px;border-radius:9px;display:grid;place-items:center;font-size:22px;flex:none}
.vops .v-sync-row b{display:block;font-size:13px;color:#fff5cf}
.vops .v-sync-row small{display:block;font-size:10.5px;color:#aebcda}
.vops .v-sync-row .v-kick{padding:4px 9px;font-size:11px;min-height:0}
.vops .v-acct-list{display:flex;flex-direction:column;gap:6px;margin:12px 0}
.vops .v-acct-row{display:flex;align-items:center;gap:9px;padding:9px 10px;border:1px solid rgba(240,198,116,.28);border-radius:10px;background:linear-gradient(90deg,rgba(240,198,116,.08),rgba(0,0,0,.22))}
.vops .v-acct-row .av{width:40px;height:40px;border-radius:10px;flex:none}
.vops .v-acct-main{flex:1;min-width:0;text-align:left}
.vops .v-acct-main b{display:block;font-size:13.5px;color:#fff5cf}
.vops .v-acct-main small{display:block;font-size:10.5px;color:#aebcda;margin-top:2px}
.vops .v-acct-row.todo{border-color:rgba(255,120,120,.62);background:linear-gradient(90deg,rgba(255,90,90,.14),rgba(0,0,0,.26))}
.vops .v-acct-row.ok{border-color:rgba(110,220,150,.42)}
.vops .v-acct-login{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin:-2px 0 8px;padding:9px 10px;border:1px dashed rgba(240,198,116,.45);border-radius:10px;background:rgba(3,8,20,.62)}
.vops .v-acct-login .v-acct-no{flex:none;width:22px;height:22px;line-height:22px;text-align:center;border-radius:50%;font-size:12px;font-weight:800;color:#1b1300;background:linear-gradient(180deg,#ffe9a8,#e8c06a)}
.vops .v-acct-login .v-acct-in{flex:1 1 112px;min-width:96px;border:1px solid rgba(240,198,116,.42);background:rgba(8,14,30,.92);color:#fff5cf;border-radius:8px;padding:9px 10px;font-size:13px;min-height:38px;font-family:inherit}
.vops .v-acct-login .v-acct-in::placeholder{color:#8b9bbb;font-size:12px}
.vops .v-acct-login .v-acct-in:focus{outline:none;border-color:#ffd76a;box-shadow:0 0 0 2px rgba(255,215,106,.18)}
.vops .v-acct-login .vo-btn{min-height:38px;padding:8px 14px;font-size:13px;flex:none}
@media (max-width:520px){
  .vops .v-acct-login{padding:8px}
  .vops .v-acct-login .v-acct-in{flex:1 1 100%;min-width:0}
  .vops .v-acct-login .vo-btn{flex:1 1 46%}
}
.pk-acct-pick{display:flex;align-items:center;gap:8px;width:100%;text-align:left;border:1px solid #e3e7ef;background:#fff;border-radius:9px;padding:8px 10px;font:inherit;font-size:13px;color:#1f2937;cursor:pointer;margin-bottom:6px}
.pk-acct-pick b{font-weight:700}
.pk-acct-pick small{color:#6b7280;font-size:11.5px;margin-left:auto}
.pk-acct-pick.on{border-color:#0d9488;background:#effcf9;box-shadow:0 0 0 2px rgba(13,148,136,.12)}
.pk-acct-pick.used{opacity:.45;cursor:not-allowed}
.pk-sync-count{position:fixed;inset:0;z-index:100001;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:rgba(4,8,18,.9);pointer-events:none;color:#ffd76a;text-align:center;font-family:inherit}
.pk-sync-count b{font-size:clamp(76px,17vw,190px);line-height:1;font-weight:900;text-shadow:0 0 20px #ff6b3d,0 0 60px #b57cff}
.pk-sync-count b.pop{animation:pkCountPop .34s cubic-bezier(.2,1.4,.4,1)}
.pk-sync-count span{font-size:13px;letter-spacing:3px;color:#cfd8ea}
@keyframes pkCountPop{0%{opacity:.2;transform:scale(1.55)}100%{opacity:1;transform:scale(1)}}
/* PK 开战闪屏与战斗音效提示 */
/* 王者荣耀风格开局：全屏电影级开场（暗金+赤红、峡谷通道、3-2-1、全军出击） */
.pk-opening{position:fixed;inset:0;z-index:100000;pointer-events:none;display:flex;align-items:center;justify-content:center;overflow:hidden;background:radial-gradient(ellipse at 50% 46%,#47160f 0%,#15172c 55%,#04060d 100%);animation:pkOpenIn .2s ease-out}
.pk-opening:before{content:"";position:absolute;inset:-25%;background:repeating-linear-gradient(115deg,transparent 0 46px,rgba(255,196,92,.075) 46px 48px,transparent 48px 112px);animation:pkOpenStreak 2.6s linear infinite}
.pk-opening:after{content:"";position:absolute;inset:0;background:radial-gradient(circle at 50% 48%,transparent 26%,rgba(0,0,0,.82) 100%)}
.pk-opening-frame{position:absolute;inset:3.2vmin;border:2px solid rgba(240,198,116,.52);box-shadow:inset 0 0 70px rgba(255,110,50,.2),0 0 34px rgba(255,160,60,.16),inset 0 0 0 6px rgba(8,10,20,.6)}
.pk-opening-lane{position:absolute;left:6%;right:6%;top:50%;height:1px;background:linear-gradient(90deg,transparent,rgba(255,190,90,.55),transparent);transform:rotate(-3deg)}
.pk-opening-crest{position:relative;z-index:2;text-align:center;width:min(94vw,820px);padding:0 12px}
.pk-opening-tag{font-size:clamp(10px,1.6vw,15px);letter-spacing:.5em;color:#ffd76a;text-shadow:0 0 12px #ff7a3d;margin-bottom:1.2vmin}
.pk-opening-title{font-size:clamp(18px,4.3vw,46px);font-weight:900;letter-spacing:.06em;white-space:nowrap;color:#fff7dc;text-shadow:0 3px 0 #7a2412,0 0 24px #ff6b3d,0 0 60px #b57cff;line-height:1.2}
.pk-opening-title em{font-style:normal;color:#ffd76a}
.pk-opening-rule{width:76%;height:2px;margin:1.6vmin auto;background:linear-gradient(90deg,transparent,#ffd76a,transparent);box-shadow:0 0 14px #ffb04a}
.pk-opening-num{position:relative;font-size:clamp(76px,18vw,178px);font-weight:900;line-height:1;color:#fff3c4;text-shadow:0 0 20px #ff8a3d,0 0 70px #ff3d2e,0 6px 0 #7a2412;animation:pkOpenNum .42s cubic-bezier(.2,1.5,.4,1)}
.pk-opening-num.pop{animation:pkOpenPop .36s cubic-bezier(.2,1.6,.4,1)}
.pk-opening-launch{font-size:clamp(32px,7.6vw,84px);font-weight:900;letter-spacing:.14em;color:#ffd76a;text-shadow:0 0 22px #ff5a2e,0 0 70px #ff2e1f,0 5px 0 #7a2412;animation:pkOpenLaunch .5s ease-out}
.pk-opening-cmd{margin-top:1.2vmin;font-size:clamp(12px,2.2vw,21px);font-weight:800;letter-spacing:.1em;color:#ffe9b8;text-shadow:0 2px 8px #000;line-height:1.6}
.pk-opening.launched .pk-opening-title,.pk-opening.launched .pk-opening-tag{display:none}
.pk-opening.launched .pk-opening-rule{opacity:.35}
.pk-opening-sub{margin-top:.8vmin;font-size:clamp(10px,1.5vw,14px);letter-spacing:.2em;color:#c9d6f2;opacity:.92}
/* 配套语音台词卡（课堂播放 / 老师口述） */
.vk-voice .vk-script{display:flex;flex-direction:column;gap:6px;margin:8px 0}
.vk-voice .vk-script button{display:block;width:100%;text-align:left;padding:8px 10px;border-radius:10px;border:1px solid rgba(240,198,116,.3);background:rgba(240,198,116,.07);color:#ffe9b8;font-size:13px;line-height:1.45;cursor:pointer;font-family:inherit}
.vk-voice .vk-script button:hover{background:rgba(240,198,116,.18);border-color:#ffd76a}
.vk-voice .vk-script button:active{transform:scale(.995)}
.vk-voice .vk-script b{color:#ffd76a;margin-right:6px}
.vk-voice .vk-script i{font-style:normal;opacity:.62;font-size:12px}
.vk-voice .vk-play{font-weight:800;letter-spacing:.02em}
@keyframes pkOpenIn{from{opacity:0}to{opacity:1}}
@keyframes pkOpenStreak{from{transform:translateX(-6%)}to{transform:translateX(6%)}}
@keyframes pkOpenNum{0%{opacity:0;transform:scale(2.1) rotate(-9deg)}60%{opacity:1;transform:scale(.92) rotate(2deg)}100%{transform:scale(1) rotate(0)}}
@keyframes pkOpenPop{0%{opacity:.2;transform:scale(2.2) rotate(-8deg)}55%{opacity:1;transform:scale(.9) rotate(2deg)}100%{transform:scale(1) rotate(0)}}
@keyframes pkOpenLaunch{0%{opacity:0;transform:scale(.4)}55%{opacity:1;transform:scale(1.14)}100%{transform:scale(1)}}
.vk-comm{border:1px solid rgba(240,198,116,.42);background:linear-gradient(90deg,rgba(240,198,116,.14),rgba(108,140,255,.08));border-radius:10px;padding:8px 12px;margin:8px 0;font-size:13px;color:#fff5cf;text-align:center;letter-spacing:.4px}
.vk-rule-sec{margin:10px 0;border:1px solid rgba(255,255,255,.13);border-radius:10px;padding:9px 11px;background:rgba(255,255,255,.035)}
.vk-rule-sec h4{margin:0 0 6px;color:#ffd76a;font-size:13px;letter-spacing:.5px}
.vk-rule-sec p,.vk-rule-sec li{font-size:12px;line-height:1.75;color:#dbe4f6;margin:2px 0}
.vk-line{display:flex;gap:8px;align-items:flex-start;padding:3px 0}
.vk-key{flex:0 0 104px;color:#ffd76a;font-weight:800}
.vk-rule-sec ol{margin:4px 0 0 18px;padding:0}
/* 三人全屏战场：整个作答区占满屏幕，三名玩家固定并排，各自分区内部滚动 */
#main:fullscreen,body.v-focusmode #main{width:100vw;height:100vh;max-width:none;margin:0;padding:0;overflow:hidden;background:#070d1c;color:#fff}
body.v-focusmode #main{position:fixed;inset:0;z-index:99999}
#main:fullscreen .vops,body.v-focusmode #main .vops{height:100%;max-width:none;margin:0;padding:8px;display:flex;flex-direction:column;gap:7px;box-sizing:border-box}
#main:fullscreen .vops>.vo-title,body.v-focusmode #main .vops>.vo-title{display:none}
#main:fullscreen .vops>.vo-panel,body.v-focusmode #main .vops>.vo-panel{flex:none;margin:0;padding:7px 10px}
#main:fullscreen .vops>.vo-panel .v-hint,body.v-focusmode #main .vops>.vo-panel .v-hint{margin:0;font-size:12px}
#main:fullscreen .v-simgrid,body.v-focusmode #main .v-simgrid{flex:1;min-height:0;height:auto;grid-template-columns:repeat(var(--sim-count,3),minmax(0,1fr));gap:7px;align-items:stretch}
#main:fullscreen .v-simplayer,body.v-focusmode #main .v-simplayer{height:100%;min-height:0;display:flex;flex-direction:column}
#main:fullscreen .v-simbody,body.v-focusmode #main .v-simbody{flex:1;min-height:0;overflow:auto}
#main:fullscreen .v-simhead,body.v-focusmode #main .v-simhead{padding:5px 7px}
#main:fullscreen .v-simplayer .v-hud,body.v-focusmode #main .v-simplayer .v-hud{padding:5px}
#main:fullscreen .v-simplayer .v-tile,body.v-focusmode #main .v-simplayer .v-tile{min-height:38px;padding:7px 4px}
@media(max-width:760px){#main:fullscreen .v-simgrid,body.v-focusmode #main .v-simgrid{grid-template-columns:repeat(var(--sim-count,3),minmax(0,1fr));gap:3px}#main:fullscreen .vops,body.v-focusmode #main .vops{padding:3px}#main:fullscreen .v-simplayer .v-tile,body.v-focusmode #main .v-simplayer .v-tile{font-size:10px;padding:5px 2px}}
/* 横屏三人同屏：压缩顶栏说明 / 头部 / HUD，把高度让给答题区，减少滚动 */
@media (orientation:landscape) and (max-height:520px){
  #main:fullscreen .vops,body.v-focusmode #main .vops{padding:4px;gap:5px}
  #main:fullscreen .vops>.vo-panel,body.v-focusmode #main .vops>.vo-panel{padding:4px 8px;margin:0}
  #main:fullscreen .vops>.vo-panel .v-hint,body.v-focusmode #main .vops>.vo-panel .v-hint{display:none}
  #main:fullscreen .vops>.vo-panel .vo-btn,body.v-focusmode #main .vops>.vo-panel .vo-btn{min-height:30px;padding:5px 10px;font-size:12px}
  #main:fullscreen .v-simhead,body.v-focusmode #main .v-simhead{padding:3px 6px}
  #main:fullscreen .v-simhead small,body.v-focusmode #main .v-simhead small{font-size:9px}
  #main:fullscreen .v-simplayer .v-hud,body.v-focusmode #main .v-simplayer .v-hud{padding:3px;gap:4px;margin-bottom:4px}
  #main:fullscreen .v-simplayer .v-hud .st,body.v-focusmode #main .v-simplayer .v-hud .st{padding:2px 5px;min-width:0;font-size:11px}
  #main:fullscreen .v-simplayer .v-hud .st small,body.v-focusmode #main .v-simplayer .v-hud .st small{font-size:8px;letter-spacing:0}
  #main:fullscreen .v-simplayer .v-hud .st.skill,body.v-focusmode #main .v-simplayer .v-hud .st.skill{min-width:0}
  #main:fullscreen .v-simplayer .v-hud .v-hp,body.v-focusmode #main .v-simplayer .v-hud .v-hp{height:14px;min-width:54px}
  #main:fullscreen .v-simplayer .v-hud .v-hp span,body.v-focusmode #main .v-simplayer .v-hud .v-hp span{font-size:10px}
  #main:fullscreen .v-simplayer .v-tile,body.v-focusmode #main .v-simplayer .v-tile{min-height:30px;padding:4px 3px;font-size:11px}
}
.vops .v-unlock{border:1px solid #f0c674;border-radius:10px;padding:11px 14px;margin:10px 0;background:rgba(240,198,116,.09);font-size:13px;color:#fff5cf;text-align:center}
.vops .v-unlock b{color:#ffd76a}
.vops .v-reward{font-size:12px;color:#9fb3d9;line-height:1.8;margin-top:8px}
.vops .v-reward b{color:#f0c674}
.vops .v-stats{font-size:12px;color:#9fb3d9;line-height:1.9;margin:8px 0;font-family:Consolas,monospace}
.vops .v-stats b{color:#f0c674}
/* 词表 */
.vops .v-wordlist{max-height:40vh;overflow:auto;-webkit-overflow-scrolling:touch;margin-top:8px}
.vops .v-wordlist table{width:100%;font-size:12px;border-collapse:collapse}
.vops .v-wordlist td{padding:5px 6px;border-bottom:1px dashed rgba(240,198,116,.18)}
.vops .v-wordlist .w{color:#8dff9a;font-family:Consolas,monospace;font-weight:600}
.vops .v-wordlist .ph{color:#9fb3d9;font-family:Consolas,monospace}
@media(max-width:640px){
  .vops{padding:11px 10px 14px}
  .vops .vo-title{font-size:17px}
  .vops .v-heroes{grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:7px}
  .vops .hero-card .art{aspect-ratio:1/1}
  .vops .v-cols{gap:7px}
  .vops .v-tile{padding:9px 8px;font-size:12.5px;min-height:46px;display:flex;align-items:center}
  .vops .v-opts{grid-template-columns:1fr}
  .vops .v-grid{grid-template-columns:repeat(auto-fill,minmax(128px,1fr))}
  .vops .v-speaker{width:72px;height:72px;font-size:30px}
  .vops .v-hud .st{min-width:50px;font-size:12px;padding:5px 8px}
  .vops .v-pod{max-width:100px}
}
/* ===== 战场自适应（2026-12-11 · v20261211l）：同屏每人分区铺满可用高度、多设备铺满自己屏幕 ===== */
body.v-simfit .vops,body.v-netfit .vops{display:flex;flex-direction:column;gap:8px;height:calc(100vh - 168px);height:calc(100dvh - 168px);min-height:260px}
body.v-simfit .vops>.v-simgrid{flex:1;min-height:0;align-items:stretch;grid-template-columns:repeat(var(--sim-count,3),minmax(0,1fr))}
body.v-simfit .vops .v-simplayer{height:100%;min-height:0;display:flex;flex-direction:column}
body.v-simfit .vops .v-simhead,body.v-simfit .vops .v-hud{flex:none}
body.v-simfit .vops .v-simbody{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
body.v-netfit .vops>#vplay{flex:1;min-height:0;display:flex;flex-direction:column;overflow:auto}
body.v-netfit .vops>#vplay .v-cols,body.v-netfit .vops>#vplay .v-audio{flex:1;min-height:0}
body.v-simfit .vops>.vo-panel,body.v-netfit .vops>.vo-panel{flex:none;position:relative;z-index:5}
body.v-simfit .vops>.vo-panel .vo-btn,body.v-netfit .vops>.vo-panel .vo-btn{min-height:36px;padding:7px 12px;font-size:12.5px}
body.v-simfit .vops .v-simplayer .v-opt{min-height:44px}
body.v-simfit .vops .v-simplayer .v-tile{min-height:44px}
body.v-simfit .vops .v-col,body.v-netfit .vops .v-col{max-height:none}
/* 对局内二次确认条（2026-12-11）：全屏状态下浏览器 confirm 会强制退出全屏，且连点容易误确认，
   统一改成页面内确认条，避免“点一下就整局退出”。 */
.v-confirm-bar{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:99999;width:min(520px,calc(100vw - 20px));box-sizing:border-box;
  background:linear-gradient(180deg,rgba(26,38,66,.985),rgba(10,16,30,.985));border:1px solid rgba(255,138,122,.62);border-radius:12px;
  box-shadow:0 16px 44px rgba(0,0,0,.66);padding:12px 14px;display:flex;flex-direction:column;gap:10px;animation:vcbIn .18s ease}
@keyframes vcbIn{from{opacity:0;transform:translate(-50%,12px)}to{opacity:1;transform:translate(-50%,0)}}
.v-confirm-bar .vc-msg{font-size:12.5px;line-height:1.65;color:#ffe9c0;text-align:left}
.v-confirm-bar .vc-btns{display:flex;gap:8px;justify-content:flex-end}
.v-confirm-bar .vc-btns button{min-height:40px;min-width:88px;padding:9px 18px;border-radius:9px;font-weight:800;font-size:13px;font-family:inherit;cursor:pointer;border:1px solid #f0c674;background:linear-gradient(180deg,#f7d98a,#d3a531);color:#231a05;-webkit-tap-highlight-color:transparent}
.v-confirm-bar .vc-btns button.ghost{background:rgba(255,255,255,.05);color:#f0c674;border-color:rgba(240,198,116,.5)}
.v-confirm-bar .vc-btns button.danger{background:linear-gradient(180deg,#ff8a7a,#c0392b);color:#fff;border-color:#ff8a7a}
@media(max-width:560px){
  body.v-simfit .vops>.vo-title,body.v-netfit .vops>.vo-title{display:none}
  body.v-netfit .vops>.vo-panel{margin-bottom:6px;padding:6px 8px}
  body.v-netfit .vops .v-turnbar{gap:6px;margin-bottom:6px}
  body.v-netfit .vops .v-hud{gap:5px;margin-bottom:6px}
  body.v-netfit .vops .v-hud .st{padding:3px 5px;min-width:34px}
  body.v-netfit .vops .v-hud .st b{font-size:13px}
  body.v-netfit .vops .v-hud .v-hp{min-width:64px;height:16px}
  body.v-netfit .vops>.vo-panel .vo-btn{padding:6px 9px;font-size:11.5px;min-height:32px}
  body.v-netfit .vops>#vplay{padding:8px}
}
@media(max-height:520px){
  body.v-simfit .vops,body.v-netfit .vops{height:calc(100vh - 96px);height:calc(100dvh - 96px);min-height:0}
}
@media(max-width:760px){
  body.v-simfit .vops,body.v-netfit .vops{height:calc(100vh - 150px);height:calc(100dvh - 150px);min-height:240px;padding:8px;gap:6px}
  body.v-simfit .vops>.v-simgrid{grid-template-columns:repeat(var(--sim-count,3),minmax(0,1fr));gap:5px}
  body.v-simfit .vops .v-simplayer .v-tile{font-size:11px;padding:7px 3px;min-height:40px}
  body.v-simfit .vops .v-simplayer .v-opt{font-size:11.5px;padding:9px 4px;min-height:42px}
  body.v-simfit .vops>.vo-panel .vo-btn{min-height:34px;padding:6px 10px}
}
/* ===== 战场整屏铺满（v20261211m）：对局一开始就隐藏页头与底部导航，战场独占整屏 ===== */
body.v-arenafit{overflow:hidden!important;overscroll-behavior:none}
body.v-arenafit .topbar,body.v-arenafit .tabbar{display:none!important}
body.v-arenafit .app{max-width:none;min-height:0;height:100vh;height:100dvh;padding:0;margin:0}
body.v-arenafit main{flex:1;min-height:0;padding:0;margin:0;overflow:hidden}
body.v-arenafit .vops{height:100%;min-height:0;margin:0;border-radius:0;border-left:0;border-right:0;border-top:0;padding:8px 10px calc(8px + env(safe-area-inset-bottom,0px));box-sizing:border-box;display:flex;flex-direction:column;gap:8px;overflow:hidden}
body.v-arenafit .vops>.vo-title{display:none}
body.v-arenafit .vops>.vo-panel{flex:none;margin:0;padding:7px 9px;display:flex;gap:7px;flex-wrap:wrap;align-items:center}
body.v-arenafit .vops>.vo-panel .v-hint{flex:1 1 200px;min-width:0;margin:0;font-size:11.5px;line-height:1.35}
body.v-arenafit .vops>.vo-panel .vo-btn{flex:none;min-height:38px;padding:7px 13px;font-size:12.5px}
/* 同屏多人：等宽等高的独立分区，各自内部滚动，互不挤压 */
body.v-arenafit.v-simfit .vops>.v-simgrid{flex:1;min-height:0;display:grid;grid-template-columns:repeat(var(--sim-count,3),minmax(0,1fr));gap:8px;align-items:stretch}
body.v-arenafit.v-simfit .v-simplayer{height:100%;min-height:0;display:flex;flex-direction:column}
body.v-arenafit.v-simfit .v-simhead,body.v-arenafit.v-simfit .v-hud{flex:none}
body.v-arenafit.v-simfit .v-simbody{flex:1;min-height:0;overflow:hidden;overscroll-behavior:contain}
body.v-arenafit.v-simfit .v-simbody .v-cols{height:100%;min-height:0;margin-top:0;align-items:stretch}
body.v-arenafit.v-simfit .v-simbody .v-col{max-height:none;min-height:0;overflow:hidden}
body.v-arenafit.v-simfit .v-simbody .v-col .v-tile{flex:1 1 0;min-height:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:2px 5px;font-size:clamp(9px,min(1.5vw,1.9vh),12.5px);line-height:1.14;letter-spacing:-.01em;white-space:normal;overflow:hidden}
body.v-arenafit.v-simfit .v-simbody .v-col .v-tile.xs{font-size:clamp(8px,min(1.3vw,1.66vh),11.5px);line-height:1.12}
body.v-arenafit.v-simfit .v-simbody .v-col .v-tile.xxs{font-size:clamp(7.5px,min(1.16vw,1.5vh),10.5px);line-height:1.08}
body.v-arenafit.v-simfit .v-simbody .v-col .v-head{flex:none;font-size:9.5px;padding:0 0 2px}
/* v20261214a：压缩头像条与 HUD（单行不换行），让单词区真正占到屏幕约 2/3 */
body.v-arenafit.v-simfit .vops .v-simhead{padding:3px 7px;gap:6px;min-height:0}
body.v-arenafit.v-simfit .vops .v-simhead .av{width:22px;height:22px;font-size:13px;border-radius:6px}
body.v-arenafit.v-simfit .vops .v-simhead b{font-size:11.5px}
body.v-arenafit.v-simfit .vops .v-simhead small{font-size:9px}
body.v-arenafit.v-simfit .vops .v-simplayer .v-hud{padding:2px 4px;gap:4px;margin-bottom:3px;flex-wrap:nowrap;overflow:hidden;align-items:center}
body.v-arenafit.v-simfit .vops .v-simplayer .v-hud .st{padding:1px 4px;min-width:0;font-size:10px;line-height:1.12;flex:0 1 auto;white-space:nowrap}
body.v-arenafit.v-simfit .vops .v-simplayer .v-hud .st small{font-size:8px;letter-spacing:0;margin-bottom:-1px}
body.v-arenafit.v-simfit .vops .v-simplayer .v-hud .st b{font-size:11px}
body.v-arenafit.v-simfit .vops .v-simplayer .v-hud .v-hp{min-width:34px;height:11px;flex:1 1 38px}
body.v-arenafit.v-simfit .vops .v-simplayer .v-hud .st.skill{min-width:0}
body.v-arenafit.v-simfit .vops .v-simplayer #vplay,
body.v-arenafit.v-simfit .vops .v-simplayer .v-simbody{padding:0 2px}
/* 同屏对局：头像条 / HUD / 底部操作条进一步压扁（!important 压过 #main:fullscreen 的旧规则） */
body.v-arenafit.v-simfit .vops .v-simhead{padding:2px 6px!important;gap:5px!important;min-height:0!important;border-bottom-width:1px}
body.v-arenafit.v-simfit .vops .v-simhead .av{width:18px!important;height:18px!important;font-size:11px!important;border-radius:5px!important}
body.v-arenafit.v-simfit .vops .v-simhead b{font-size:11px!important;line-height:1.1!important}
body.v-arenafit.v-simfit .vops .v-simhead small{display:none!important}
body.v-arenafit.v-simfit .vops .v-simplayer .v-hud{padding:1px 4px!important;gap:3px!important;margin:0 0 2px!important;flex-wrap:nowrap!important;overflow:hidden!important}
body.v-arenafit.v-simfit .vops .v-simplayer .v-hud .st{padding:1px 3px!important;min-width:0!important;font-size:9.5px!important;line-height:1.05!important}
body.v-arenafit.v-simfit .vops .v-simplayer .v-hud .st small{font-size:7.5px!important;letter-spacing:0!important;margin:0!important}
body.v-arenafit.v-simfit .vops .v-simplayer .v-hud .st b{font-size:10.5px!important}
body.v-arenafit.v-simfit .vops .v-simplayer .v-hud .v-hp{height:9px!important;min-width:30px!important;flex:1 1 32px!important}
body.v-arenafit.v-simfit .vops>.vo-panel{padding:2px 5px!important;gap:4px!important;flex-wrap:nowrap!important;overflow:hidden!important;min-height:0!important}
body.v-arenafit.v-simfit .vops>.vo-panel .v-hint{display:none!important}
body.v-arenafit.v-simfit .vops>.vo-panel .vo-btn{min-height:34px!important;padding:5px 10px!important;font-size:11.5px!important;line-height:1.1!important}
/* 同屏对局：内边距和间距再收紧一点，单词区稳定在屏幕 2/3 左右 */
body.v-arenafit.v-simfit .vops{padding:4px 6px calc(4px + env(safe-area-inset-bottom,0px))!important;gap:5px!important}
/* 手机横屏（屏幕矮）：隐藏头像条，优先保证单词完整显示 */
@media(max-height:560px){
  body.v-arenafit.v-simfit .vops .v-simhead{display:none!important}
  body.v-arenafit.v-simfit .vops .v-simplayer .v-hud{padding:0 3px!important}
  body.v-arenafit.v-simfit .vops .v-simplayer .v-hud .st small{display:none!important}
  body.v-arenafit.v-simfit .vops>.vo-panel{padding:1px 4px!important}
  body.v-arenafit.v-simfit .vops>.vo-panel .vo-btn{min-height:30px!important;padding:3px 8px!important;font-size:10.5px!important}
}
/* 全屏 / 兼容全屏模式下也不许出现滚动条（旧规则带 ID 权重更高，必须显式覆盖） */
body.v-focusmode #main .v-simbody,#main:fullscreen .v-simbody,
body.v-focusmode #main .v-col,#main:fullscreen .v-col{overflow:hidden!important}
body.v-simfit .vops .v-simplayer .v-col,body.v-netfit .vops .v-simplayer .v-col{overflow:hidden}
body.v-simfit .vops .v-simplayer .v-col .v-tile,body.v-netfit .vops .v-simplayer .v-col .v-tile{flex:1 1 0;min-height:0;display:flex;align-items:center}
@keyframes vWaveIn{0%{opacity:.22;transform:translateY(16px) scale(.97)}100%{opacity:1;transform:none}}
.vops .v-simplayer .v-cols.v-wavein{animation:vWaveIn .34s ease-out}
/* 多设备：本人作答区吃满剩余高度，两列各自滚动，底部不再被导航遮住 */
body.v-arenafit.v-netfit .vops>#vplay{flex:1;min-height:0;display:flex;flex-direction:column;padding:8px;overflow:hidden}
body.v-arenafit.v-netfit .vops>#vplay .v-cols{flex:1;min-height:0;margin-top:6px}
body.v-arenafit.v-netfit .vops>#vplay .v-col{max-height:none;min-height:0;overflow:hidden;overscroll-behavior:contain}
body.v-arenafit.v-netfit .vops>#vplay .v-col .v-tile{flex:1 1 0;min-height:0;display:flex;align-items:center;justify-content:center;text-align:center;font-size:clamp(10px,min(1.9vw,1.85vh),14px);line-height:1.18;padding:3px 8px;white-space:normal;overflow:hidden}
body.v-arenafit.v-netfit .vops>#vplay .v-col .v-tile.xs{font-size:clamp(9px,min(1.6vw,1.6vh),12.5px);line-height:1.14}
body.v-arenafit.v-netfit .vops>#vplay .v-col .v-tile.xxs{font-size:clamp(8.5px,min(1.4vw,1.45vh),11px);line-height:1.1}
body.v-arenafit.v-netfit .vops>#vplay .v-opts{flex:1;min-height:0;overflow:auto}
body.v-arenafit .vops .v-opt{min-height:46px}
body.v-arenafit .vops .v-tile{min-height:44px}
@media(max-width:560px){
  body.v-arenafit .vops{padding:6px 7px calc(6px + env(safe-area-inset-bottom,0px));gap:6px}
  body.v-arenafit .vops>.vo-panel{padding:5px 7px;gap:5px}
  body.v-arenafit .vops>.vo-panel .v-hint{display:none}
  body.v-arenafit .vops>.vo-panel .vo-btn{min-height:36px;padding:6px 11px;font-size:12px}
  body.v-arenafit.v-simfit .vops>.v-simgrid{gap:5px}
  body.v-arenafit.v-netfit .vops>#vplay{padding:6px}
}
@media(max-height:560px){
  body.v-arenafit .vops{gap:5px;padding:5px 8px}
  body.v-arenafit .vops>.vo-panel{padding:4px 7px}
  body.v-arenafit .vops .v-opt{min-height:40px;padding:8px 6px;font-size:12px}
  body.v-arenafit .vops .v-tile{min-height:38px;padding:7px 6px;font-size:12px}
}

</style>`);

/* ---------- 工具 ---------- */
const VKEY={S:4,A:3,B:2,C:1};
const VMEDAL={S:{n:"王者之证",m:500,i:"👑"},A:{n:"星耀勋章",m:300,i:"🌟"},B:{n:"黄金勋章",m:200,i:"🥇"},C:{n:"青铜勋章",m:100,i:"🥉"}};
const VRANK=[[12000,"荣耀王者"],[8000,"最强王者"],[5000,"星耀"],[3000,"钻石"],[1500,"铂金"],[500,"黄金"],[0,"青铜"]];
const vRankOf=m=>{let r=VRANK[0][1];VRANK.forEach(x=>{if(m>=x[0])r=x[1]});return r};
/* 王者荣耀英雄名录：按官方英雄大厅名单整理（2026-12-09）。英雄头像取自王者荣耀官网英雄图鉴，仅用于课堂教学演示。 */
const HERO_NAMES="刀锋宝贝,绯泪,星葵,卡芬妮,索文,莉莉安,皮皮,弗洛伦,洛里昂,安奈特,王维,卢雅那,孙悟空,心魔六耳,元流之子(刺客),大禹,元流之子(辅助),蚩奼,孙权,元流之子(射手),空空儿,苍,影,少司缘,元流之子(坦克),元流之子(法师),敖隐,大司命,云中君,海诺,朵莉亚,亚连,姬小满,狂铁,莱西奥,赵怀真,海月,戈娅,宫本武藏,桑启,暃,金蝉,姜子牙,弈星,梦奇,艾琳,云缨,司空震,澜,夏洛特,阿古朵,蒙恬,廉颇,镜,白起,蒙犽,鲁班大师,西施,马超,曜,瑶,盘古,猪八戒,嫦娥,鬼谷子,李信,上官婉儿,元歌,米莱狄,马可波罗,张良,裴擒虎,杨玉环,公孙离,明世隐,后羿,女娲,苏烈,周瑜,百里玄策,百里守约,铠,芈月,亚瑟,盾山,沈梦溪,伽罗,司马懿,孙策,干将莫邪,狄仁杰,刘备,阿轲,刘邦,东皇太一,大乔,黄忠,诸葛亮,哪吒,太乙真人,蔡文姬,雅典娜,杨戬,钟馗,虞姬,李元芳,张飞,牛魔,橘右京,娜可露露,不知火舞,花木兰,兰陵王,王昭君,韩信,露娜,程咬金,安琪拉,貂蝉,关羽,老夫子,武则天,项羽,达摩,李白,典韦,曹操,甄姬,夏侯惇,吕布,扁鹊,孙膑,钟无艳,高渐离,刘禅,庄周,鲁班七号,孙尚香,嬴政,妲己,墨子,赵云,小乔".split(",");
const HERO_TITLES=["绝命锋影", "猩红之刺", "琉影龙痕", "幽蓝炮姬", "颠覆之子", "颠覆之子", "飞毛球", "百花剑豪", "永夜之魇", "风之守护", "空山遗客", "蛇焰使者", "齐天大圣", "孙悟空命格", "守望之诺", "鼎镇山河", "守望之诺", "五兵之主", "定旌之谋", "沉舟之志", "笑面诡手", "苍狼末裔", "黯羽东君", "聆愿之祝", "止戈之道", "万妙之心", "凌霄真龙", "肃归之戈", "流云之翼", "命运之引", "人鱼之歌", "追忆之刃", "武道奇才", "战车意志", "火鹰船长", "自在之心", "永夜之心", "沙海飞舟", "剑圣", "萤火之旅", "玉城之子", "渡世行者", "封神者", "天元之弈", "入梦之灵", "精灵之舞", "燎原之心", "雷霆之王", "鲨之猎刃", "玫瑰剑士", "山林之子", "秩序统将", "正义爆轰", "破镜之刃", "最终兵器", "烈炮小子", "神匠", "幻纱之灵", "冷晖之枪", "星辰之子", "鹿灵守心", "破晓之神", "无忧猛士", "寒月公主", "万物有灵", "谋世之战", "惊鸿之笔", "无间傀儡", "筑城者", "远游之枪", "言灵之书", "六合虎拳", "霓裳风华", "幻舞玲珑", "灵魂劫卜", "半神之弓", "至高创世", "不屈铁壁", "铁血都督", "嚣狂之镰", "静谧之眼", "破灭刃锋", "永恒之月", "圣骑之力", "无尽之盾", "爆弹怪猫", "破魔之箭", "寂灭之心", "光明之海", "淬命双剑", "断案大师", "仁德义枪", "信念之刃", "双面君主", "噬灭日蚀", "沧海之曜", "燃魂重炮", "绝代智谋", "桀骜炎枪", "炼金大师", "天籁弦音", "圣域余晖", "根源之目", "虚灵城判", "森之风灵", "王都密探", "禁血狂兽", "精英酋长", "神梦一刀", "鹰之守护", "明媚烈焰", "传说之刃", "暗影刀锋", "冰雪之华", "国士无双", "月光之女", "热烈之斧", "暗夜萝莉", "绝世舞姬", "一骑当千", "万古长明", "女帝", "霸王", "拳僧", "青莲剑仙", "狂战士", "鲜血枭雄", "洛神降临", "不羁之风", "无双之魔", "善恶怪医", "逆流之时", "野蛮之锤", "叛逆吟游", "暴走机关", "逍遥梦幻", "机关造物", "千金重弩", "王者独尊", "魅力之狐", "和平守望", "苍天翔龙", "恋之微风"];
const HERO_THEMES=[
  {emoji:"🗡️",bg:"linear-gradient(160deg,#7a1f14,#ff6b3d)",fx:["#ff6b3d","#ffd76a"]},
  {emoji:"❄️",bg:"linear-gradient(160deg,#123a63,#5ec8ff)",fx:["#5ec8ff","#d8f6ff"]},
  {emoji:"🌑",bg:"linear-gradient(160deg,#2a1246,#b57cff)",fx:["#b57cff","#3b185e"]},
  {emoji:"🛡️",bg:"linear-gradient(160deg,#5a4306,#ffd76a)",fx:["#ffd76a","#fff5cf"]},
  {emoji:"🏹",bg:"linear-gradient(160deg,#12401f,#7dff9b)",fx:["#7dff9b","#d8ffe2"]},
  {emoji:"🔮",bg:"linear-gradient(160deg,#4a1038,#ff7ec8)",fx:["#ff7ec8","#7a2a8a"]},
  {emoji:"⚡",bg:"linear-gradient(160deg,#4a3a06,#ffe066)",fx:["#ffe066","#fffbd6"]},
  {emoji:"🌸",bg:"linear-gradient(160deg,#4a1230,#ff9ec4)",fx:["#ff9ec4","#ffd76a"]}
];
const HERO_SPRITE='assets/hero-icons.webp',HERO_COLS=12,HERO_ROWS=12;
/* 官方头像雪碧图：12×12 网格（143 位英雄）。用百分比定位，任意方形尺寸都能精准取到对应头像。 */
function heroBg(h){const i=Math.max(0,h.icon|0),x=(i%HERO_COLS)/(HERO_COLS-1)*100,y=Math.floor(i/HERO_COLS)/(HERO_ROWS-1)*100;return 'background-image:url('+HERO_SPRITE+'),'+h.bg+';background-size:'+(HERO_COLS*100)+'% '+(HERO_ROWS*100)+'%,cover;background-position:'+x.toFixed(2)+'% '+y.toFixed(2)+'%,center;background-repeat:no-repeat'}
const HEROES=HERO_NAMES.map((name,i)=>{const t=HERO_THEMES[i%HERO_THEMES.length];return {id:"h"+String(i+1).padStart(3,"0"),name,title:HERO_TITLES[i]||"王者荣耀",emoji:t.emoji,bg:t.bg,skill:"王者归来",stars:3+(i%3),fx:t.fx,icon:i}});
/* ===== 英雄解锁体系元数据（手册第 13 章，2026-12-10） ===== */
const HERO_CLASSES={
  burst:{n:'词汇突袭型',i:'⚡',short:'词',task:'单词识记 / 词义匹配',passive:'词感敏锐',s1:'目标锁定',s2:'记忆回溯',ult:'词汇风暴',desc:'词义匹配小幅加分；提示词义方向；已学词汇命中率提高；连续命中后整组词汇高额战功'},
  blade:{n:'利刃拼写型',i:'🗡️',short:'拼',task:'拼写 / 单词书写',passive:'指尖节奏',s1:'字母斩',s2:'错刃回退',ult:'完美拼刃',desc:'拼写正确累积连击；强化正确字母；获得一次拼写容错；整词无错触发额外奖励'},
  order:{n:'秩序法师型',i:'🔮',short:'法',task:'语法 / 词性 / 规则判断',passive:'规则感知',s1:'法则标记',s2:'秩序护盾',ult:'语法审判',desc:'语法题判断更稳；标记语法关键点；抵抗干扰项失误；连续判对后压制对手'},
  build:{n:'构筑师型',i:'🧱',short:'句',task:'句式重组 / 句子构建',passive:'结构直觉',s1:'框架固定',s2:'构件调整',ult:'完整篇章',desc:'更易找到句子框架；先锁定主干；调整错放语块；还原句式后给团队增益'},
  patch:{n:'战场修补型',i:'🩹',short:'完',task:'完形填空',passive:'上下文嗅觉',s1:'补位',s2:'缝合',ult:'满血复原',desc:'缺口判断更准；快速锁定缺失成分；降低相邻空干扰；全对后半场增益'},
  scout:{n:'洞察侦察型',i:'👁️',short:'读',task:'阅读理解',passive:'线索直觉',s1:'视野展开',s2:'识破伪装',ult:'真相锁定',desc:'更易定位文本信息；高亮关键信息；降低干扰项迷惑；找到主旨后全局加成'},
  ear:{n:'听觉猎手型',i:'🎧',short:'听',task:'听力 / 辨音',passive:'声波捕捉',s1:'声纹追踪',s2:'杂音过滤',ult:'原声命中',desc:'对关键词更敏感；捕捉重复信息；抵抗环境干扰；抓住关键句后爆发'},
  writer:{n:'铸文者型',i:'✍️',short:'写',task:'写作 / 表达升级',passive:'语料储备',s1:'文句淬炼',s2:'表达修补',ult:'华章时刻',desc:'更易调用高级表达；优化当前表达；修正明显问题；高质量段落高分'},
  command:{n:'全能统帅型',i:'👑',short:'统',task:'综合 PK / 班级对战',passive:'统帅气场',s1:'号令',s2:'战场调度',ult:'决战号令',desc:'全队小幅增益；指定队友加成；调整队伍节奏；全队短时强化'}
};
const HERO_FIX={
  '刀锋宝贝':{r:3,c:'blade'},'皮皮':{r:3,c:'burst'},'安奈特':{r:3,c:'order'},'卡芬妮':{r:3,c:'patch'},
  '绯泪':{r:4,c:'burst'},'索文':{r:4,c:'build'},'弗洛伦':{r:4,c:'ear'},'王维':{r:4,c:'scout'},
  '星葵':{r:5,c:'scout'},'莉莉安':{r:5,c:'order'},'洛里昂':{r:5,c:'writer'},'卢雅那':{r:5,c:'command'}
};
const HERO_LIMITED=['武则天','嬴政'];
const HERO_HIDDEN='元流之子(刺客)';
const HERO_CLASS_KEYS=Object.keys(HERO_CLASSES);
const HERO_PRICE={3:{coin:300,star:10},4:{coin:800,star:25},5:{coin:1500,star:40}};
const HERO_GATE={3:'青铜',4:'黄金',5:'钻石'};
HEROES.forEach((h,i)=>{
  const f=HERO_FIX[h.name];
  h.rarity=f?f.r:(i%10<6?3:(i%10<9?4:5));
  h.limited=HERO_LIMITED.indexOf(h.name)>=0;
  h.cls=f?f.c:HERO_CLASS_KEYS[i%9];
  h.stars=h.rarity;
});
const HERO_PAGE_SIZE=12;
let heroPage=0;
const heroPages=()=>Math.ceil(HEROES.length/HERO_PAGE_SIZE);
const heroOf=id=>HEROES.find(h=>h.id===id)||HEROES[0];
/* 双版本 */
const VSETS={};
if(typeof UNITS!=="undefined")VSETS.basic={d:UNITS,n:"基础版",i:"📘",tag:"英汉配对 · 单词识别"};
if(typeof UNITS_ADV!=="undefined")VSETS.adv={d:UNITS_ADV,n:"进阶版",i:"🔥",tag:"词汇拓展 · 派生链与高频短语"};
if(typeof UNITS_BOOK!=="undefined")VSETS.book={d:UNITS_BOOK,n:"课本词汇",i:"📗",tag:"课本同步 · 四模块"};
if(typeof UNITS_HIGH!=="undefined")VSETS.high={d:UNITS_HIGH,n:"高阶版",i:"🏆",tag:"必考3500 · 搭配与考点"};
let vVer=VSETS.basic?"basic":(VSETS.adv?"adv":"basic");
const VD=()=>VSETS[vVer].d;
const VERKEYS=()=>Object.keys(VD());
const vMeritAll=()=>((state.vocab&&state.vocab.basic?state.vocab.basic.merit:0)+(state.vocab&&state.vocab.adv?state.vocab.adv.merit:0)+(state.vocab&&state.vocab.book?state.vocab.book.merit:0)+(state.vocab&&state.vocab.high?state.vocab.high.merit:0));
let AC=null,pkMuted=false,pkBgTimer=null,pkPulseStep=0,pkStartTimers=[];
function vBeep(f,d=0.08,t="square",v=0.04){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.type=t;o.frequency.value=f;g.gain.setValueAtTime(v,AC.currentTime);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+d)}catch(e){}}
/* 王者荣耀真实音效：答对播放技能音，最终胜利播放 Victory 音效 */
const PK_SFX={hit:new Audio('assets/hok-skill.wav'),win:new Audio('assets/hok-victory.wav')};
PK_SFX.hit.preload='auto';PK_SFX.win.preload='auto';PK_SFX.hit.volume=.5;PK_SFX.win.volume=.65;
let _lastHitSfx=0;
function playHitSfx(){
  if(pkMuted)return;
  try{const now=Date.now();if(now-_lastHitSfx<100)return;_lastHitSfx=now;const a=PK_SFX.hit.cloneNode(true);a.volume=.5;a.play().catch(()=>{})}catch(e){}
}
function playWinSfx(){
  if(pkMuted)return;
  try{const a=PK_SFX.win.cloneNode(true);a.volume=.65;a.play().catch(()=>{})}catch(e){}
}
/* 开战倒计时音 + 低频战斗节奏（Web Audio 合成，不依赖额外音频文件） */
function pkTone(freq,duration,volume,type='sine',delay=0){
  if(pkMuted)return;
  try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume().catch(()=>{});const t=AC.currentTime+delay,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(freq,t);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(volume,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+duration);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+duration+.02)}catch(e){}
}
function pkBattlePulse(){
  if(pkMuted||vPhase!=='play')return;
  const beat=pkPulseStep++%4;
  pkTone(beat===0?110:165,.12,beat===0?.035:.018,'triangle');
  if(beat===0)pkTone(55,.22,.028,'sine');
}
function startPkBattleAudio(){
  stopPkBattleAudio();if(pkMuted)return;
  pkPulseStep=0;pkTone(440,.12,.08,'square');pkTone(440,.12,.08,'square',.36);pkTone(440,.12,.08,'square',.72);pkTone(880,.28,.12,'square',1.08);
  playHitSfx();pkBgTimer=setInterval(pkBattlePulse,600);
}
function stopPkBattleAudio(){
  if(pkBgTimer){clearInterval(pkBgTimer);pkBgTimer=null}
  pkStartTimers.forEach(t=>clearTimeout(t));pkStartTimers=[];
  const ov=document.getElementById('pkStartFlash');if(ov)ov.remove();
}
function showPkStartFlash(){
  pkStartTimers.forEach(t=>clearTimeout(t));pkStartTimers=[];const old=document.getElementById('pkStartFlash');if(old)old.remove();
  const host=document.fullscreenElement||document.body;if(!host)return;
  const mode=(pk&&pk.mode)||'local';
  const modeName=mode==='solo'?'单人挑战':(mode==='net'?'多设备房间':'本机同屏对战');
  const ov=document.createElement('div');ov.id='pkStartFlash';ov.className='pk-opening pk-start-flash';
  ov.innerHTML='<div class="pk-opening-frame"></div><div class="pk-opening-lane"></div><div class="pk-opening-crest">'+
    '<div class="pk-opening-tag">WORD RIFT · 单词峡谷</div>'+
    '<div class="pk-opening-title">敌 军 还 有 <em>5</em> 秒 到 达 战 场</div>'+
    '<div class="pk-opening-rule"></div>'+
    '<div class="pk-opening-num">3</div>'+
    '<div class="pk-opening-cmd">'+VK_COMMS.incoming+'</div>'+
    '<div class="pk-opening-sub">'+modeName+' · 请做好准备</div></div>';
  host.appendChild(ov);
  /* 语音台词：与动画同步（②敌军还有 5 秒 → ③全军出击） */
  showPkStartFlash._spoken='';
  try{vkSpeak(VK_LINES[1]);showPkStartFlash._spoken='incoming';}catch(e){}
  const num=()=>ov.querySelector('.pk-opening-num');
  const setNum=n=>{const b=num();if(b){b.textContent=n;b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')}};
  pkTone(392,.14,.07,'sine');
  pkStartTimers.push(
    setTimeout(()=>{setNum('2');pkTone(440,.14,.07,'sine')},420),
    setTimeout(()=>{setNum('1');pkTone(494,.14,.07,'sine')},840),
    setTimeout(()=>{
      const b=num();if(b)b.remove();ov.classList.add('launched');
      const crest=ov.querySelector('.pk-opening-crest'),cmd=ov.querySelector('.pk-opening-cmd');
      if(crest){const e=document.createElement('div');e.className='pk-opening-launch';e.textContent=VK_COMMS.launch;crest.insertBefore(e,cmd)}
      if(cmd)cmd.textContent='';
      const sub=ov.querySelector('.pk-opening-sub');if(sub)sub.textContent='全军出击 · 计时开始';
      pkTone(784,.22,.09,'square');pkTone(1175,.3,.07,'square',.1);
      try{vkSpeak(VK_LINES[2]);showPkStartFlash._spoken+='+launch';}catch(e){}
    },1260),
    setTimeout(()=>ov.remove(),2000));
}
const vGood=()=>playHitSfx();
const vBad=()=>vBeep(160,.18,"sawtooth",.06);
const vWin=()=>[523,659,784,1047].forEach((f,i)=>setTimeout(()=>vBeep(f,.12),i*110));
const vFail=()=>[400,300,220,150].forEach((f,i)=>setTimeout(()=>vBeep(f,.16,"sawtooth",.05),i*130));
/* 发音：浏览器 TTS 优先；无英语语音 / TTS 静默失败时，自动切在线词典真人发音；
   再失败至少给提示音与单词提示，绝不让点击喇叭"没反应"。同屏多人各玩家独立发声不抢麦。 */
let vSpeechQueued=0,vSpeechOwner={slot:-1,t:0},vSpeechAudio=null;
function vSpeakTone(word){
  [660,880,660].forEach((f,i)=>setTimeout(()=>pkTone(f,.1,.05,'triangle',i*.09),i*90));
  try{toast('🔊 '+String(word||'').slice(0,22))}catch(e){}
}
function vSpeakFallback(word){
  try{
    if(vSpeechAudio){try{vSpeechAudio.pause()}catch(e){}}
    vSpeechAudio=new Audio('https://dict.youdao.com/dictvoice?audio='+encodeURIComponent(word)+'&type=2');
    vSpeechAudio.volume=1;
    let ok=false;
    vSpeechAudio.onplaying=function(){ok=true};
    vSpeechAudio.onerror=function(){if(!ok)vSpeakTone(word)};
    const pr=vSpeechAudio.play();
    if(pr&&pr.catch)pr.catch(function(){if(!ok)vSpeakTone(word)});
    setTimeout(function(){if(!ok)vSpeakTone(word)},1300);
  }catch(e){vSpeakTone(word)}
}
function speakEn(t,slot){
  const word=String(t||'').replace(/_{2,}/g,' ').trim();if(!word)return;
  const now=Date.now(),own=(typeof slot==='number'?slot:-1);
  if(isLocalSim()){
    if(vSpeechOwner.slot===own&&now-vSpeechOwner.t<260)return;
    if(vSpeechQueued>=2&&vSpeechOwner.slot!==own)return;
  }
  try{if('speechSynthesis' in window)speechSynthesis.cancel()}catch(e){}
  vSpeechOwner={slot:own,t:now};vSpeechQueued++;
  let finished=false,started=false;
  const finish=function(){if(finished)return;finished=true;vSpeechQueued=Math.max(0,vSpeechQueued-1)};
  const fallback=function(){if(started||finished)return;finish();vSpeakFallback(word)};
  const speakNow=function(){
    try{
      const u=new SpeechSynthesisUtterance(word);u.lang='en-US';u.rate=.85;u.pitch=1;
      u.onstart=function(){started=true};
      u.onend=finish;
      u.onerror=function(){finish();if(!started)vSpeakFallback(word)};
      const voices=speechSynthesis.getVoices();
      const v=voices.find(x=>/en[-_]US/i.test(x.lang||''))||voices.find(x=>/^en/i.test(x.lang||''));
      if(v)u.voice=v;
      speechSynthesis.speak(u);
      setTimeout(function(){if(!started)fallback()},600);
      setTimeout(finish,5000);
    }catch(e){fallback()}
  };
  try{
    if(!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window)){fallback();return}
    const voices=speechSynthesis.getVoices();
    if(!voices.some(x=>/^en/i.test(x.lang||''))){
      let waited=false;
      const onV=function(){
        if(waited)return;waited=true;
        try{speechSynthesis.removeEventListener('voiceschanged',onV)}catch(e){}
        if(speechSynthesis.getVoices().some(x=>/^en/i.test(x.lang||'')))speakNow();else fallback();
      };
      try{speechSynthesis.addEventListener('voiceschanged',onV)}catch(e){}
      setTimeout(function(){if(!waited)onV()},380);
      return;
    }
    speakNow();
  }catch(e){fallback()}
}
const vSpeak=(t,slot)=>speakEn(String(t).replace(/_{2,}/g," "),slot);
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function vfmt(ms){const s=Math.floor(ms/1000);return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")}
/* 每轮 PK 时限：本机同屏 10 分钟 / 多设备 12 分钟 / 单人 8 分钟。超时自动结束本轮并判为未完成 */
const PK_LOCAL_TIME_MS=10*60*1000,PK_NET_TIME_MS=12*60*1000;
const PK_FAST_MS=4*60*1000; /* 旧字段兼容保留，新规则不再使用极速加成 */
/* 单人挑战：一个人也能开一局，准确率 ≥85% 且 8 分钟内完成才算达标 */
const SOLO_TIME_MS=8*60*1000;
const SOLO_ACC=85;
const SOLO_REWARD=10;
const SOLO_DAILY_ONLY=true;   // 同一关卡同一账号每天只计一次积分，避免单人反复刷分
/* 每关整关 100 词，单人挑战随机抽取 70 词做短局；必须累计通过 2 个达标短局才解锁下一关 */
const SOLO_WORDS=70;
const SOLO_PASS_NEED=2;
/* 同步计时：多设备房间必须全员在同一时刻开赛，否则本局无效（不加分、不解锁） */
const PK_SYNC_LEAD=6000;   // 全员准备就绪后，统一倒计时 6 秒开赛
const PK_SYNC_TOL=2500;    // 实际开赛与统一时刻允许的最大偏差（毫秒），超出即判无效
let pkClockOff=0,pkClockN=0; // 服务端时间 - 本机时间，用响应 Date 头对齐各设备时钟
function pkClockFrom(res,t0,t1){
  try{
    const d=res&&res.headers&&res.headers.get('Date');if(!d)return;
    const sv=Date.parse(d);if(!sv)return;
    const sample=sv+Math.round((t1-t0)/2)-t1;
    if(!pkClockN)pkClockOff=sample;
    else if(Math.abs(sample-pkClockOff)>8000)pkClockOff=sample; // 时钟跳变直接重置
    else pkClockOff=Math.round(pkClockOff*0.7+sample*0.3);
    pkClockN++;
  }catch(e){}
}
/* 统一时间轴：房间开赛时刻与每局用时都以服务端时间为准 */
const vNow=()=>Date.now()+pkClockOff;
const seedCode=()=>Math.random().toString(36).slice(2,6).toUpperCase();

/* ---------- 模块状态 ---------- */
let vPhase="lobby"; // lobby|select|brief|ready|play|interim|result
let vUnit=null,vMode="match",vJump="",vLast=null;
let vs=null,vTimer=null,vsList=null; // vsList：本机同屏并发的每位玩家独立战场
let vFullscreenByUser=false,vGuardOn=false; // 主动退全屏标记 / 浏览器返回守卫
let pk=null; // PK 会话
const isLocalSim=()=>!!(pk&&pk.mode==='local'&&vsList);
let simRenderIndex=-1;
/* 战场槽位：优先用固定 _slot，兜底才回退 indexOf，避免异步回调中 vs 引用漂移导致重绘错面板 / 点不动 */
function vsSlot(x){if(x&&Number.isInteger(x._slot)&&x._slot>=0)return x._slot;return vsList?vsList.indexOf(x):-1}
function vocab(){
  if(!state.vocab)state.vocab={};
  /* v20261220a：旧扁平结构迁移后必须重新取 sv，否则后续写入落在已被丢弃的旧对象上（进度丢失） */
  if(state.vocab.best){const o=state.vocab;state.vocab={basic:{best:o.best,bestAcc:o.bestAcc||{},merit:o.merit||0,medals:o.medals||{S:0,A:0,B:0,C:0},hit:o.hit||0,miss:o.miss||0,mistakes:o.mistakes||{},attempts:o.attempts||{},passes:o.passes||{},finale:!!o.finale},adv:null}}
  const sv=state.vocab;
  const blank=()=>({best:{},bestAcc:{},merit:0,medals:{S:0,A:0,B:0,C:0},hit:0,miss:0,mistakes:{},attempts:{},passes:{},finale:false});
  if(!sv.basic)sv.basic=blank();if(!sv.adv)sv.adv=blank();if(!sv.book)sv.book=blank();if(!sv.high)sv.high=blank();
  const v=sv[vVer];
  if(!v)return null;
  if(!v.medals)v.medals={S:0,A:0,B:0,C:0};if(!v.best)v.best={};if(!v.mistakes)v.mistakes={};if(!v.bestAcc)v.bestAcc={};if(!v.attempts)v.attempts={};if(!v.passes)v.passes={};
  return v;
}
function vUnitAcc(v,k){if(v.bestAcc&&typeof v.bestAcc[k]==='number')return v.bestAcc[k];const r=v.best&&v.best[k];return (r==='S'||r==='A')?95:(r==='B'?80:0)}
function vClearedIn(v){return VERKEYS().filter(k=>vUnitAcc(v,k)>=80).length}
function vCleared(){return vClearedIn(vocab())}
/* ---------- 多账号：一人一账号，一人一份进度与积分 ---------- */
function vBlankBook(){return {best:{},bestAcc:{},merit:0,medals:{S:0,A:0,B:0,C:0},hit:0,miss:0,mistakes:{},finale:false,attempts:{},passes:{}}}
function vocabOfSid(sid){
  if(!sid)return null;
  if(state.identity&&state.identity.sid===sid)return vocab();
  const r=state.roster&&state.roster[sid];if(!r)return null;
  if(!r.vocab)r.vocab={};
  /* v20261220a：旧扁平结构迁移后必须重新取 sv，否则后续写入落在已被丢弃的旧对象上（进度丢失） */
  if(r.vocab.best){const o=r.vocab;r.vocab={basic:{best:o.best||{},bestAcc:o.bestAcc||{},merit:o.merit||0,medals:o.medals||{S:0,A:0,B:0,C:0},hit:o.hit||0,miss:o.miss||0,mistakes:o.mistakes||{},attempts:o.attempts||{},passes:o.passes||{},finale:!!o.finale},adv:null}}
  const sv=r.vocab;
  /* v20261220a：补齐 high —— 缺失时 vVer==='high' 会让 v 为 undefined，结算直接 TypeError */
  if(!sv.basic)sv.basic=vBlankBook();if(!sv.adv)sv.adv=vBlankBook();if(!sv.book)sv.book=vBlankBook();if(!sv.high)sv.high=vBlankBook();
  const v=sv[vVer];
  if(!v)return null;
  if(!v.medals)v.medals={S:0,A:0,B:0,C:0};if(!v.best)v.best={};if(!v.mistakes)v.mistakes={};if(!v.bestAcc)v.bestAcc={};if(!v.attempts)v.attempts={};if(!v.passes)v.passes={};
  return v;
}
function acctNameOf(sid){const r=state.roster&&state.roster[sid];return (r&&r.identity&&r.identity.name)||r&&r.name||''}
function addPointsToSid(sid,n,why){
  if(!sid||!n)return 0;
  if(state.identity&&state.identity.sid===sid){addPoints(n,why);return state.points}
  const r=state.roster&&state.roster[sid];if(!r)return 0;
  r.points=(r.points||0)+n;r.totalEarned=(r.totalEarned||0)+n;r.lastActive=new Date().toISOString();
  if(typeof cloudAwardToSid==='function')cloudAwardToSid(sid,n);
  return r.points;
}
/* 把一局的准确率/用时写进指定账号：最佳准确率 + 评级奖牌 */
/* ---------- 词汇积分：按用户最终确认口径执行 ---------- */
const VC_WEEK_NEED=5,VC_WEEK_BONUS=50,VC_WEEK_MORE=20,VC_PASS=20;
const VC_SET_BONUS=200,VC_MONTH_BONUS=500,VC_BOTH_DAYS=180,VC_BOTH_BONUS=1000;
function vAsDate(d){if(!d)return new Date();if(d instanceof Date)return new Date(d.getTime());const p=String(d).split('-');return new Date(+p[0],(+p[1]||1)-1,+(p[2]||1))}
function vDateKey(d){const x=vAsDate(d);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')}
function vWeekKey(d){const b=vAsDate(d),x=new Date(b.getFullYear(),b.getMonth(),b.getDate()),dow=(x.getDay()+6)%7;x.setDate(x.getDate()-dow);return vDateKey(x)}
function vWeekEndKey(wk){const p=String(wk).split('-').map(Number),x=new Date(p[0],p[1]-1,p[2]);x.setDate(x.getDate()+6);return vDateKey(x)}
function vMonthKey(d){const x=vAsDate(d);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')}
function vDocRoot(sid){
  if(!sid)return null;
  if(state.identity&&state.identity.sid===sid){vocab();if(!state.vocab)state.vocab={};return state.vocab}
  const r=state.roster&&state.roster[sid];if(!r)return null;if(!r.vocab)r.vocab={};
  const sv=r.vocab;if(!sv.basic)sv.basic=vBlankBook();if(!sv.adv)sv.adv=vBlankBook();if(!sv.book)sv.book=vBlankBook();if(!sv.high)sv.high=vBlankBook();return sv;
}
function vEnsureRoot(root){
  if(!root)return null;if(!root.rw||typeof root.rw!=='object')root.rw={};
  if(!root.rw.w||typeof root.rw.w!=='object')root.rw.w={};
  if(!root.rw.done||typeof root.rw.done!=='object')root.rw.done={};
  if(!root.rw.got||typeof root.rw.got!=='object')root.rw.got={};
  if(!root.rw.oldw||typeof root.rw.oldw!=='object')root.rw.oldw={};
  if(!root.rw.oldm||typeof root.rw.oldm!=='object')root.rw.oldm={};
  if(!root.rw.paid||typeof root.rw.paid!=='object')root.rw.paid={};
  Object.keys(root.rw.w).forEach(function(k){if(root.rw.w[k]===true)root.rw.oldw[k]=1});
  if(root.rw.m===true)root.rw.oldm.legacy=1;
  root.rw.p=+root.rw.p||0;root.rw.b=+root.rw.b||0;return root;
}
/* ---------- v20261220a：同一关只积一次分 ----------
   「首次过关」判定 = 该关已有达标成绩（bestAcc ≥80，兼容历史数据）或已记入 paid 账本。
   首次过关才发奖；重复过关（任何模式、任何次数）只更新成绩与尝试/通关统计，不再发任何积分。
   自然周 5 关、整库通关、同月整库、180 天双库同样只按「首次过关」计数，重复过关不计入。 */
function vPaidKey(ver,unit){return (ver||vVer)+'|'+(unit||vUnit)}
function vLevelPaid(root,ver,unit){
  const r=vEnsureRoot(root);if(!r)return true;
  const v=r[ver||vVer];
  if(v&&vUnitAcc(v,unit||vUnit)>=80)return true;   /* 历史已过关 → 视为已发过奖，迁移无需补账 */
  return !!r.rw.paid[vPaidKey(ver,unit)];
}
function vMarkLevelPaid(root,ver,unit){const r=vEnsureRoot(root);if(!r)return;r.rw.paid[vPaidKey(ver,unit)]=1}
/* 判定并占用「首次过关」名额：返回 true 表示本次是首次过关（调用方据此发奖） */
function vLevelFirstPay(sid,ver,unit){
  const root=vDocRoot(sid);if(!root)return false;
  if(vLevelPaid(root,ver,unit))return false;
  vMarkLevelPaid(root,ver,unit);return true;
}
function vClrCount(root,fromDate,toDate){
  const seen={};['basic','adv','book','high'].forEach(function(vn){const o=root&&root[vn];if(!o||!o.clr)return;Object.keys(o.clr).forEach(function(d){if(d<fromDate||d>toDate)return;const arr=o.clr[d];if(Array.isArray(arr))arr.forEach(function(t){seen[vn+'|'+t]=1})})});return Object.keys(seen).length;
}
function vBonus(root,sid,n,why){
  if(!root||!sid||!n)return;vEnsureRoot(root);root.rw.p+=n;root.rw.b+=n;addPointsToSid(sid,n,why);
}
function vClrAward(root,sid){
  if(!root||!sid)return;vEnsureRoot(root);const wk=vWeekKey(),cnt=vClrCount(root,wk,vWeekEndKey(wk));
  /* 自然周5关+50，第6关起每关再+20 */
  if(cnt>=VC_WEEK_NEED){const total=VC_WEEK_BONUS+Math.max(0,cnt-VC_WEEK_NEED)*VC_WEEK_MORE,old=root.rw.w[wk],paid=old&&typeof old==='object'?(+old.paid||0):(+old?VC_WEEK_BONUS:0),delta=total-paid;root.rw.w[wk]={paid:total,count:cnt};if(delta>0)vBonus(root,sid,delta,'自然周第'+cnt+'关额外奖励')}
}
function vMilestoneAward(root,sid){
  if(!root||!sid)return;vEnsureRoot(root);const today=vDateKey();
  ['basic','adv','high'].forEach(function(vn){
    const v=root[vn],keys=Object.keys(VSETS[vn].d);if(!v||!keys.length||keys.filter(function(k){return vUnitAcc(v,k)>=80}).length<keys.length)return;
    if(!root.rw.done[vn])root.rw.done[vn]={at:today};
    if(!root.rw.got[vn]){root.rw.got[vn]=1;vBonus(root,sid,VC_SET_BONUS,VSETS[vn].n+'整库通关奖励')}
  });
  const a=root.rw.done.basic&&root.rw.done.basic.at,b=root.rw.done.adv&&root.rw.done.adv.at;
  if(a&&!root.rw.got.month_basic){root.rw.got.month_basic=1;vBonus(root,sid,VC_MONTH_BONUS,'同自然月完成基础整库奖励')}
  if(b&&!root.rw.got.month_adv){root.rw.got.month_adv=1;vBonus(root,sid,VC_MONTH_BONUS,'同自然月完成进阶整库奖励')}
  const c=root.rw.done.high&&root.rw.done.high.at;if(c&&!root.rw.got.month_high){root.rw.got.month_high=1;vBonus(root,sid,VC_MONTH_BONUS,'同自然月完成高阶整库奖励')}
  if(a&&b&&!root.rw.got.both180){const days=Math.round((vAsDate(b)-vAsDate(a))/864e5);if(days>=0&&days<VC_BOTH_DAYS){root.rw.got.both180=1;vBonus(root,sid,VC_BOTH_BONUS,'180天内完成基础与进阶整库奖励')}}
}
function vClrRecord(sid,vObj,vn){
  const root=vDocRoot(sid);if(!root)return;const ver=vn||vVer,v=vObj||root[ver];if(!v)return;
  if(!v.clr||typeof v.clr!=='object')v.clr={};const today=vDateKey(),tag=ver+':'+vUnit,cur=Array.isArray(v.clr[today])?v.clr[today]:[];if(cur.indexOf(tag)<0)cur.push(tag);v.clr[today]=cur;
  const cut=vDateKey(new Date(Date.now()-190*864e5));['basic','adv','book','high'].forEach(function(k){const o=root[k];if(o&&o.clr)Object.keys(o.clr).forEach(function(d){if(d<cut)delete o.clr[d]})});
  vClrAward(root,sid);vMilestoneAward(root,sid);
}
/* v20261220a：返回 true 表示本次是该关「首次过关」（调用方据此决定是否发 PK / 单人奖励）。
   成绩（bestAcc / 评级 / 奖牌）每次照常更新，只有积分受「首次」限制。 */
function vAwardTo(sid,acc,timeMs,total){
  const v=vocabOfSid(sid);if(!v||typeof acc!=='number')return false;
  /* 必须在写入 bestAcc 之前判定，否则本次过关会把自己判成「历史已过关」 */
  const root=vDocRoot(sid),wasPaid=vLevelPaid(root,vVer,vUnit);
  if(acc>vUnitAcc(v,vUnit))v.bestAcc[vUnit]=acc;
  const rank=acc>=95?((timeMs<total*4000)?'S':'A'):'B',prev=v.best[vUnit]||'';
  if(!prev||VKEY[rank]>VKEY[prev]){const oldM=prev?VMEDAL[prev].m:0;if(prev)v.medals[prev]--;v.medals[rank]++;v.merit+=VMEDAL[rank].m-oldM;v.best[vUnit]=rank}
  if(acc>=80&&!wasPaid){
    vMarkLevelPaid(root,vVer,vUnit);
    vBonus(root,sid,VC_PASS,'词汇王者版通过一关');
    /* 只在首次过关时记 clr：重复过关不再计入自然周 / 整库 / 月 / 180 天等任何里程碑 */
    try{vClrRecord(sid,v,vVer)}catch(e){}
    return true;
  }
  /* v20261220a：重复过关仍补发「整库通关 / 同月整库 / 180 天双库」里程碑 —— 这些奖励本身已由
     rw.got 标志保证只发一次；补发是为了让改版前就已通关、但当时未发过里程碑的学生仍能拿到。 */
  if(acc>=80&&root){try{vMilestoneAward(root,sid)}catch(e){}}
  return false;
}
/* 每关尝试/通关次数：每次有效结算记一次尝试；准确率 ≥80%（与过关/积分同口径）记一次通关。
   达成率 = 通关次数 / 尝试次数，按关卡 key 存于当前词库版本，纳入跨设备同步。 */
function vRecordAttempt(sid,acc){
  const v=vocabOfSid(sid);if(!v||typeof acc!=='number')return;
  if(!v.attempts)v.attempts={};if(!v.passes)v.passes={};
  const k=vUnit;if(!k)return;
  v.attempts[k]=(v.attempts[k]||0)+1;
  if(acc>=80)v.passes[k]=(v.passes[k]||0)+1;
  /* 同设备多账号：非当前登录玩家的进度写在 roster 里，需单独推送到云端（当前账号由 cloudPush 负责） */
  if(!(state.identity&&state.identity.sid===sid)&&typeof window.__cloudSyncRosterSid==='function')window.__cloudSyncRosterSid(sid);
}
function vUnlocked(k){if(window.__teacherAuth==="1")return true;const keys=VERKEYS(),i=keys.indexOf(k);if(i<=0)return true;return vUnitAcc(vocab(),keys[i-1])>=80}
/* 已解锁的连续关数（第一关无条件计入）：多设备房间按各自账号判断有权限打哪一关 */
function vUnitIdx(k){return VERKEYS().indexOf(k)}
function vUnlockCount(){
  const keys=VERKEYS();let n=0;
  for(let i=0;i<keys.length;i++){
    if(i===0){n++;continue}
    if(vUnitAcc(vocab(),keys[i-1])>=80)n++;else break;
  }
  return Math.max(1,n);
}
function vUnlockedStrict(k){const i=vUnitIdx(k);return i>=0&&i<vUnlockCount()}
function vSectorOfIndex(n){let acc=0;for(const k of VERKEYS()){const L=VD()[k].words.length;if(n<=acc+L)return k;acc+=L}return VERKEYS()[VERKEYS().length-1]}
function recordMiss(word){const v=vocab();v.miss++;if(word)v.mistakes[word]=(v.mistakes[word]||0)+1}
function recordHit(){vocab().hit++}

/* ---------- PK 会话 ---------- */
function pkNew(mode,count){
  Object.keys(pkDraft).forEach(k=>delete pkDraft[k]);
  const md=mode||'local',cap=md==='net'?8:(md==='solo'?1:3),c=md==='solo'?1:Math.max(2,Math.min(cap,parseInt(count,10)||3));
  pk={mode:md,count:c,heroes:[],players:[],accounts:[],cur:0,room:'',roomData:null,submitting:false,justDone:null,mySlot:0};
}
/* 本机模式需选满 count 个英雄；房间模式每台设备只需选 1 个 */
function pkNeed(){return (pk&&pk.mode==='net')?1:(pk?pk.count:3)}
/* 把房间里的玩家快照同步到本机会话 */
function pkSyncPlayers(){
  if(!pk.roomData||!pk.roomData.players)return;
  pk.players=pk.roomData.players.map(p=>({hero:p.hero,sid:p.sid,name:p.name,acc:(typeof p.acc==='number'?p.acc:null),hp:(typeof p.hp==='number'?p.hp:100),timeMs:p.timeMs||0,hit:p.hit||0,miss:p.miss||0,done:p.done||0,total:p.total||0,win:!!p.win,timeout:!!p.timeout,seed:p.seed||'',combo:p.combo||0,ready:!!p.ready,left:!!p.left,started:!!p.started,syncOk:(typeof p.syncOk==='boolean'?p.syncOk:null),syncSkew:p.syncSkew||0,ucl:(typeof p.ucl==='number'?p.ucl:null)}));
}
const pkRoomPrefix='pkroom_';
const pkRoomSid=code=>pkRoomPrefix+String(code||'').toUpperCase();
/* v20261220a：房间请求统一加超时 —— 网络半开时不再无限等待，抛明确错误供上层提示（原来表现为「连接不上/卡死」） */
const PK_REQ_TIMEOUT=8000;
async function pkFetch(url,opt){
  let ctl=null,tm=null;
  if(typeof AbortController!=='undefined'){ctl=new AbortController();opt=Object.assign({},opt,{signal:ctl.signal});tm=setTimeout(function(){try{ctl.abort()}catch(e){}},PK_REQ_TIMEOUT)}
  try{return await fetch(url,opt)}
  catch(e){
    if(e&&e.name==='AbortError')throw new Error('网络超时（8 秒无响应），请检查网络后重试');
    throw new Error('网络异常：'+((e&&e.message)||'无法连接服务器'));
  }finally{if(tm)clearTimeout(tm)}
}
async function pkRoomReq(method,code,body){
  if(!CLOUD.url||!CLOUD.key)throw new Error('云端未配置');
  const url=CLOUD.url+'/rest/v1/'+CLOUD.table+'?sid=eq.'+encodeURIComponent(pkRoomSid(code));
  const opt={method,headers:cloudHeaders({'Content-Type':'application/json'})};
  if(body)opt.body=JSON.stringify(body);
  const qt0=Date.now();
  const r=await pkFetch(url,opt);
  pkClockFrom(r,qt0,Date.now());
  if(!r.ok)throw new Error('HTTP '+r.status);
  if(method==='GET'){
    const a=await r.json(),row=a[0]||null;
    /* v20261216b：兼容历史坏房间（data 为裸房间对象、缺少 pk 外壳），读时补壳并在下次写入时自愈 */
    if(row&&row.data&&!row.data.pk&&Array.isArray(row.data.players))row.data={pk:row.data};
    /* v20261220a：players 缺失/非数组时补空数组，避免 findIndex/filter 抛错导致「加入失败」 */
    if(row&&row.data&&row.data.pk&&!Array.isArray(row.data.pk.players))row.data.pk.players=[];
    return row;
  }
  return true;
}
/* v20261220a：房间写回统一走 CAS 乐观锁（rev 字段）。
   原来所有写回都是「GET 整份 → 改 → PATCH 整份」，两台设备并发时后写的一方会把房主刚写入的
   startAt 抹回 0、把刚加入的玩家槽位抹掉，全员卡在准备阶段 —— 这正是「多设备不能开始」的根因。
   现在 PATCH 带 data->pk->>rev 条件：只有 rev 没变才写入，冲突则重新 GET 再改再写（最多 6 次）。
   同机写操作串行排队，避免自己和自己抢。 */
let _pkWriteChain=Promise.resolve();
function pkRoomWrite(code,fn,opts){
  opts=opts||{};
  const maxTry=opts.retry||6;
  const run=async function(){
    let lastErr=null;
    for(let i=0;i<maxTry;i++){
      const row=await pkRoomReq('GET',code);
      if(!row||!row.data||!row.data.pk)throw new Error('房间不存在');
      const room=row.data.pk;
      if(!Array.isArray(room.players))room.players=[];
      const oldRev=(typeof room.rev==='number')?room.rev:null;
      const res=fn?fn(room):undefined;
      if(res===false)return room;                       /* fn 主动放弃写入（无需改动） */
      room.rev=(oldRev==null?1:oldRev+1);
      const cond=oldRev==null?'is.null':('eq.'+oldRev);
      const url=CLOUD.url+'/rest/v1/'+CLOUD.table+'?sid=eq.'+encodeURIComponent(pkRoomSid(code))+'&data->pk->>rev='+cond;
      const r=await pkFetch(url,{method:'PATCH',headers:cloudHeaders({'Content-Type':'application/json','Prefer':'return=representation'}),body:JSON.stringify({data:row.data,updated_at:new Date().toISOString()})});
      if(!r.ok)throw new Error('HTTP '+r.status);
      let arr=null;try{arr=await r.json()}catch(e){arr=null}
      if(Array.isArray(arr)&&arr.length)return room;      /* 写入成功 */
      lastErr=new Error('房间数据已被其他设备更新');
      await new Promise(function(rs){setTimeout(rs,120+Math.floor(Math.random()*180))});
    }
    throw lastErr||new Error('房间写入冲突，请重试');
  };
  const p=_pkWriteChain.then(run,run);
  _pkWriteChain=p.then(function(){},function(){});
  return p;
}
async function pkRoomCreate(code){
  if(!state.identity||!state.identity.sid)throw new Error('请先登录学生身份');
  const me={slot:0,sid:state.identity.sid,name:state.identity.name,hero:pk.heroes[0],acc:null,ready:false,left:false,started:false,syncOk:null,syncSkew:0,ucl:vUnlockCount()};
  const cap=Math.max(2,Math.min(8,parseInt(pk.count,10)||2));
  const data={pk:{code:code,unit:vUnit,set:vVer,count:cap,players:[me],createdAt:Date.now(),startAt:0,roundId:'',rev:1}};
  const payload={sid:pkRoomSid(code),name:'PK房 '+code,data:data,updated_at:new Date().toISOString()};
  /* v20261220a：房间号已存在时不能覆盖（会把房间里的人直接踢掉），直接报错让用户重新创建 */
  const ex=await pkRoomReq('GET',code);
  if(ex&&ex.data&&ex.data.pk)throw new Error('房间号已被占用，请重新创建');
  const r=await pkFetch(CLOUD.url+'/rest/v1/'+CLOUD.table+'?on_conflict=sid',{method:'POST',headers:cloudHeaders({'Content-Type':'application/json','Prefer':'resolution=merge-duplicates,return=minimal'}),body:JSON.stringify(payload)});
  if(!r.ok)throw new Error('HTTP '+r.status);
  pk.count=cap;pk.room=code;pk.roomData=data.pk;pk.mySlot=0;pkSyncPlayers();
}
async function pkRoomJoin(code){
  code=String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,4);
  if(code.length<4)throw new Error('请输入 4 位房间号');
  /* v20261220a：pk 会话为空时给明确提示，不再抛 TypeError */
  if(!pk)throw new Error('请先进入多设备对战大厅再加入房间');
  if(!pk.heroes||!pk.heroes.length)throw new Error('请先选择英雄');
  /* 断线重进：直接恢复自己原来的槽位与英雄，不再占新位置 */
  if(!state.identity||!state.identity.sid)throw new Error('请先用「姓名 + 学号 + 密码」登录学生身份，再加入房间');
  /* v20261213b：不同设备必须各自登录自己的账号。同号断线重进恢复原槽位；不同账号一律占新槽位。 */
  const mySid=state.identity.sid;
  let mySlot=-1,cap=2;
  const room=await pkRoomWrite(code,function(rm){
    cap=Math.max(2,Math.min(8,parseInt(rm.count,10)||2));
    const mine=rm.players.findIndex(function(p){return p&&p.sid===mySid&&!p.left});
    if(mine>=0){mySlot=mine;return false}          /* 已在房间：无需写入 */
    if(rm.startAt)throw new Error('本局已同步开赛，请等下一局');
    if(rm.players.filter(function(p){return !p.left}).length>=cap)throw new Error('房间已满（'+cap+' 人）');
    rm.players.push({slot:rm.players.length,sid:mySid,name:state.identity.name,hero:pk.heroes[0],hp:100,acc:null,ready:false,left:false,started:false,syncOk:null,syncSkew:0,ucl:vUnlockCount()});
    mySlot=rm.players.length-1;
  });
  pk.count=cap;pk.room=code;pk.roomData=room;pk.mySlot=mySlot;
  if(room.players[mySlot]&&room.players[mySlot].hero)pk.heroes=[room.players[mySlot].hero];
  if(room.unit&&VD()[room.unit])vUnit=room.unit;
  pkSyncPlayers();
}
async function pkRoomSubmit(){
  if(!pk||!pk.room)return;
  const slot=pk.mode==='net'?pk.mySlot:0,r=pk.players[slot];
  const room=await pkRoomWrite(pk.room,function(rm){
    const me=rm.players[slot];
    if(!me||!r)return false;
    Object.assign(me,{hero:r.hero,hp:r.hp,acc:r.acc,timeMs:r.timeMs,hit:r.hit,miss:r.miss,done:r.done,total:r.total,win:r.win,timeout:!!r.timeout,seed:r.seed,combo:r.combo,started:!!r.started,syncOk:(typeof r.syncOk==='boolean'?r.syncOk:null),syncSkew:r.syncSkew||0});
  });
  pk.roomData=room;
}
async function pkRoomPoll(){
  if(!pk||!pk.room)return;
  try{
    const row=await pkRoomReq('GET',pk.room);if(!row)return;
    pk.roomData=row.data.pk;
    let ps=pk.roomData.players;
    /* 多设备各自账号：本机槽位若还没写进云端（旧房间），自动补一次，避免「已准备却无法开赛」 */
    const me=pk.mode==='net'?ps[pk.mySlot]:null;
    if(me&&state.identity&&state.identity.sid&&(!me.sid||me.sid!==state.identity.sid)&&!pk.roomData.startAt){
      pkRoomPatchMe({}).catch(function(){});
    }
    /* 房主换关后其它设备跟随房间关卡（准备阶段） */
    if(vPhase==='ready'&&pk.roomData.unit&&VD()[pk.roomData.unit]&&pk.roomData.unit!==vUnit){
      vUnit=pk.roomData.unit;if(pk.heroes.length)pk.heroes=[pk.heroes[0]];
    }
    pkSyncPlayers();
    pkApplyTimeWarp();
    /* 开赛后 15 秒仍未进入战斗的设备，判为「未同时开赛」，不再拖住整局结算 */
    const st=pk.roomData.startAt||0;
    const missing=ps.some(p=>!p.left&&p.started!==true&&p.syncOk!==false&&st&&vNow()>st+15000);
    if(missing){
      await pkRoomPatchAll(room=>{room.players.forEach(p=>{if(!p.left&&p.started!==true&&p.syncOk!==false&&vNow()>st+15000)p.syncOk=false})});
      ps=pk.roomData.players;
    }
    const live=ps.filter(p=>!p.left);
    const done=live.every(p=>typeof p.acc==='number'||p.syncOk===false);
    if(live.length>=2&&done&&vPhase==='interim'){pkFinalize()}
  }catch(e){}
}
/* 单局结束后自动轮询整局战况，全员完成或判无效后自动出结果 */
let pkInterimTimer=null;
function pkStopInterim(){if(pkInterimTimer){clearInterval(pkInterimTimer);pkInterimTimer=null}}
function pkInterimPoll(){
  pkStopInterim();
  if(!pk||pk.mode!=='net'||!pk.room)return;
  pkInterimTimer=setInterval(()=>{
    if(!pk||pk.mode!=='net'||!pk.room||vPhase!=='interim'){pkStopInterim();return}
    pkRoomPoll();
  },2500);
}
function pkRanking(){
  const src=(pk.mode==='net'&&pk.roomData&&pk.roomData.players.length>=2)?pk.roomData.players:pk.players;
  const q=src.filter(p=>p&&!p.left&&p.syncOk!==false&&typeof p.acc==='number'&&p.acc>=80&&p.win!==false&&!p.timeout).slice().sort((a,b)=>a.timeMs-b.timeMs);
  return {qualified:q,winners:q.slice(0,2),src:src};
}
/* PK 计分规则（2026-12-18）：达标 = 准确率 ≥80%、未超时、正常完成、同步有效。
   本机与多设备均为所有达标者解锁下一关并 +10 分；用时只用于展示排名。 */
function pkScoring(r){
  const src=(r&&r.src)||[];
  function qiOf(p){return p?r.qualified.findIndex(q=>p.sid?q.sid===p.sid:q===p):-1}
  function rewardOf(p){return qiOf(p)>=0?10:0}
  function unlockOf(p){return qiOf(p)>=0}
  return {allFast:false,duo:src.length===2,rewardOf:rewardOf,unlockOf:unlockOf};
}

/* ---------- 单人挑战：8 分钟 / ≥85% ---------- */
const pkLimit=()=>((pk&&pk.mode==='solo')?SOLO_TIME_MS:((pk&&pk.mode==='net')?PK_NET_TIME_MS:PK_LOCAL_TIME_MS));
const pkLimitText=()=>((pk&&pk.mode==='solo')?'8 分钟':((pk&&pk.mode==='net')?'12 分钟':'10 分钟'));
const PK_TIME_MS=PK_LOCAL_TIME_MS; // 兼容旧调用/测试
/* 有效限时 = 基础限时 + 时间扭转加成（己方 +10s / 被敌方 −10s） */
const vsLimit=(s)=>Math.max(3000,pkLimit()+((s&&s.tBonus)||0));
const soloDayKey=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function soloClaimedToday(sid,k){
  const v=vocabOfSid(sid);if(!v)return false;
  v.soloClaim=v.soloClaim||{};return v.soloClaim[k]===soloDayKey();
}
function soloMarkToday(sid,k){const v=vocabOfSid(sid);if(!v)return;v.soloClaim=v.soloClaim||{};v.soloClaim[k]=soloDayKey()}
/* 单人挑战进度：同一关卡累计「达标短局」次数，满 2 次才解锁下一关；不达标不计 */
function soloPassOf(sid,k){const v=vocabOfSid(sid);if(!v)return 0;v.soloPass=v.soloPass||{};return v.soloPass[k]||0}
function soloSetPass(sid,k,n){const v=vocabOfSid(sid);if(!v)return;v.soloPass=v.soloPass||{};v.soloPass[k]=n}
function soloBestOf(sid,k){const v=vocabOfSid(sid);if(!v)return 0;v.soloBest=v.soloBest||{};return v.soloBest[k]||0}
function soloSetBest(sid,k,acc){const v=vocabOfSid(sid);if(!v)return;v.soloBest=v.soloBest||{};v.soloBest[k]=Math.max(v.soloBest[k]||0,acc)}
function soloClearBest(sid,k){const v=vocabOfSid(sid);if(!v)return;if(v.soloBest)delete v.soloBest[k]}

/* ---------- 多设备同步开赛 ----------
   规则：房间里所有在线玩家全部「准备」后，由房主写入同一个 startAt（服务端时间轴），
   各设备在同一毫秒开打、同一倒计时计时；实际开赛偏差超过 PK_SYNC_TOL 的玩家本局无效。 */
let pkWaitTimer=null,pkPollTimer=null,pkCountSec=-1;
function pkStopWait(){if(pkWaitTimer){clearTimeout(pkWaitTimer);pkWaitTimer=null}}
function pkStopPoll(){if(pkPollTimer){clearInterval(pkPollTimer);pkPollTimer=null}}
function pkCountdownEl(){
  let el=document.getElementById('pkSyncCount');
  if(!el){
    el=document.createElement('div');el.id='pkSyncCount';el.className='pk-sync-count';
    el.innerHTML='<b>6</b><span>全员统一计时 · 同一秒开赛</span>';
    document.body.appendChild(el);
  }
  return el;
}
function pkDropCountdown(){pkCountSec=-1;const el=document.getElementById('pkSyncCount');if(el)el.remove()}
/* 房主 = 房间里最靠前的在线玩家，掉线后自动由下一位接替 */
function pkIsStarter(){
  if(!pk||!pk.roomData)return false;
  const ps=pk.roomData.players||[];
  for(let i=0;i<ps.length;i++){if(!ps[i].left)return i===(pk.mySlot||0)}
  return false;
}
async function pkRoomPatchMe(patch){
  if(!pk||!pk.room)return null;
  const slot=pk.mySlot;
  const room=await pkRoomWrite(pk.room,function(rm){
    const me=rm.players[slot];
    if(!me)return false;
    Object.assign(me,patch||{});
    /* v20261213b：每次上报都把自己账号信息写进房间，防止不同设备不同玩家互相覆盖 */
    if(state.identity&&state.identity.sid){me.sid=state.identity.sid;me.name=state.identity.name}
    me.ucl=vUnlockCount();
  });
  pk.roomData=room;pkSyncPlayers();return room;
}
async function pkRoomPatchAll(fn){
  if(!pk||!pk.room)return null;
  const room=await pkRoomWrite(pk.room,fn);
  pk.roomData=room;pkSyncPlayers();return room;
}
async function pkSetReady(v){
  if(!pk||pk.mode!=='net'||!pk.room)return;
  if(pk.roomData&&pk.roomData.startAt){toast('已进入统一倒计时，本局不能再更改准备状态');return}
  /* 多设备：每位玩家只打自己已解锁的关卡；未解锁本关时自动退到本人最高可打关，不再卡住整房 */
  if(v&&!vUnlockedStrict(vUnit)&&pk.mode==='net'){
    const keys=VERKEYS(),can=Math.max(0,vUnlockCount()-1),safe=keys[Math.min(can,keys.length-1)];
    if(safe&&safe!==vUnit){vUnit=safe;toast('你尚未解锁原关卡，已自动切到你的最高可打关：'+(VD()[safe].en||safe));render()}
    else if(!vUnlockedStrict(vUnit)){toast('你还没有可打的关卡，请先完成第一关');return}
  }else if(v&&!vUnlockedStrict(vUnit)){
    toast('你还没解锁「'+(VD()[vUnit]?VD()[vUnit].en:vUnit)+'」：每人只打自己已解锁的关卡（第一关永远开放）');
    return;
  }
  pkStopWait();pkDropCountdown();
  try{await pkRoomPatchMe({ready:!!v})}catch(e){toast('准备状态同步失败：'+e.message);return}
  if(vPhase==='ready')render();
  pkMarkAllReady(pk.roomData);
  pkWaitTick();pkTryStartRound();
}
/* 全员就绪 → 写入统一开赛时刻（6 秒后），各设备倒计时同时开打。
   v20261220a：不再只允许「房主设备」开赛 —— 房主设备卡住/掉线会让整房永远开不了。
   现在房主立即开赛；其他设备在观察到「全员就绪且未开赛」持续 4 秒后也可尝试开赛，
   由 CAS 乐观锁保证只有一个设备写入成功（其余设备读到 startAt 后直接跟随），彻底消除「不能开始」。 */
let pkAllReadyAt=0;
function pkMarkAllReady(room){
  const live=((room&&room.players)||[]).filter(function(p){return !p.left});
  if(room&&room.startAt){pkAllReadyAt=0;return}
  if(live.length>=2&&live.every(function(p){return !!p.ready})){if(!pkAllReadyAt)pkAllReadyAt=Date.now()}
  else pkAllReadyAt=0;
}
async function pkTryStartRound(){
  if(!pk||pk.mode!=='net'||!pk.room||!pk.roomData)return;
  if(pk.roomData.startAt)return;
  const live=(pk.roomData.players||[]).filter(function(p){return !p.left});
  if(live.length<2)return;
  if(!live.every(function(p){return !!p.ready}))return;
  const isStarter=pkIsStarter();
  const waited=pkAllReadyAt&&(Date.now()-pkAllReadyAt>4000);
  if(!isStarter&&!waited)return;
  const startAt=vNow()+PK_SYNC_LEAD;
  let started=false,safeUnit=null;
  try{
    const room=await pkRoomWrite(pk.room,function(rm){
      if(rm.startAt)return false;                                  /* 其他设备已开赛：直接跟随，不覆盖 */
      const lv=(rm.players||[]).filter(function(p){return !p.left});
      if(lv.length<2||!lv.every(function(p){return !!p.ready}))return false;
      /* v20261213b：按「全员最高可打关的下限」自动选关，既保证公平又不卡开赛 */
      const keys=VERKEYS(),ucls=lv.map(function(p){return typeof p.ucl==='number'?p.ucl:keys.length}).concat([keys.length]);
      const common=Math.max(1,Math.min.apply(null,ucls));
      safeUnit=keys[Math.min(common-1,keys.length-1)]||rm.unit;
      rm.startAt=startAt;rm.roundId=Date.now().toString(36);rm.unit=safeUnit;rm.set=vVer;
      rm.players.forEach(function(p){p.started=false;p.syncOk=null;p.syncSkew=0;p.hp=100;p.acc=null;p.timeMs=0;p.hit=0;p.miss=0;p.done=0;p.total=0;p.win=false;p.timeout=false;p.seed=''});
      started=true;
    });
    pk.roomData=room;pkSyncPlayers();
  }catch(e){toast('开赛同步失败：'+e.message);return}
  pkAllReadyAt=0;
  if(safeUnit&&VD()[safeUnit]&&safeUnit!==vUnit)vUnit=safeUnit;
  if(vPhase==='ready'){render();pkWaitTick()}
}
function pkWaitTick(){
  pkStopWait();
  if(!pk||pk.mode!=='net'||vPhase!=='ready')return;
  const sa=pk.roomData&&pk.roomData.startAt;
  if(!sa){pkDropCountdown();return}
  const left=sa-vNow();
  if(left>60){
    const el=pkCountdownEl(),b=el.querySelector('b');
    const sec=Math.max(1,Math.ceil(left/1000));
    if(String(sec)!==b.textContent){b.textContent=String(sec);b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')}
    pkWaitTimer=setTimeout(pkWaitTick,100);
  }else{
    pkDropCountdown();pkNetBegin();
  }
}
function pkNetBegin(){
  if(!pk||pk.mode!=='net'||vPhase!=='ready')return;
  const sa=pk.roomData&&pk.roomData.startAt;if(!sa)return;
  /* 关卡 / 词库版本以房间为准，保证所有设备打同一套题 */
  if(pk.roomData.set&&VSETS[pk.roomData.set]&&pk.roomData.set!==vVer)vVer=pk.roomData.set;
  if(pk.roomData.unit&&VD()[pk.roomData.unit])vUnit=pk.roomData.unit;
  const me=pk.players[pk.mySlot];if(!me||me.left)return;
  const skew=Math.round(vNow()-sa);
  me.started=true;me.syncSkew=skew;me.syncOk=Math.abs(skew)<=PK_SYNC_TOL;
  pkRoomPatchMe({started:true,syncSkew:skew,syncOk:me.syncOk}).catch(()=>{});
  if(!me.syncOk)toast('⚠ 本机开赛偏差 '+(Math.abs(skew)/1000).toFixed(1)+' 秒，本局无效');
  pk.cur=pk.mySlot||0;
  vStart();
}
function pkReadyPoll(){
  pkStopPoll();
  if(!pk||pk.mode!=='net'||!pk.room)return;
  pkPollTimer=setInterval(async()=>{
    if(!pk||pk.mode!=='net'||!pk.room||vPhase!=='ready'){pkStopPoll();return}
    try{
      const row=await pkRoomReq('GET',pk.room);if(!row||!row.data||!row.data.pk)return;
      const sig=r=>r?(String(r.startAt||0)+'#'+(r.unit||'')+'#'+(r.players||[]).map(p=>[p.ready?1:0,p.left?1:0,p.acc===null||p.acc===undefined?'-':p.acc].join('')).join('|')):'';
      const before=sig(pk.roomData);
      pk.roomData=row.data.pk;pkSyncPlayers();
      const _ru=pk.roomData&&pk.roomData.unit;
      if(_ru&&VD()[_ru]&&_ru!==vUnit)vUnit=_ru;
      pkMarkAllReady(pk.roomData);   /* v20261220a：记录全员就绪起始时刻，供非房主设备兜底开赛 */
      if(sig(pk.roomData)!==before){if(vPhase==='ready')render();pkWaitTick()}
      if(vPhase==='ready'&&!pk.roomData.startAt)pkTryStartRound();
    }catch(e){}
  },1200);
}
async function pkLeaveRoom(){
  if(!pk||!pk.room)return;
  try{await pkRoomPatchMe({left:true,ready:false})}catch(e){}
  pkStopPoll();pkStopWait();pkDropCountdown();
  pk.room='';pk.roomData=null;pk.players=[];pk.mySlot=0;pk.heroes=[];
  vkResetWelcome();vPhase='lobby';render();toast('已退出房间');
}
async function pkKickPlayer(i){
  if(!pk||!pk.room)return;
  if(!pkIsStarter()){toast('只有房主可以移出玩家');return}
  if(!(i>=0)||i===(pk.mySlot||0))return;
  try{await pkRoomPatchAll(room=>{const p=room.players[i];if(p){p.left=true;p.ready=false}})}catch(e){toast('移出失败：'+e.message);return}
  toast('已移出该玩家');render();pkTryStartRound();
}

/* ---------- 视图 ---------- */
function vFitClasses(){
  /* 对局阶段（含同屏/多设备/单人）整屏铺满：隐藏页头与底部导航，战场独占视口 */
  const playing=vPhase==='play',local=playing&&isLocalSim();
  const net=playing&&!isLocalSim()&&!!pk&&(pk.mode==='net'||pk.mode==='solo');
  const b=document.body;
  const set=function(c,on){if(b.classList.contains(c)!==on)b.classList.toggle(c,on)};
  set('v-arenafit',playing);
  set('v-simfit',local);
  set('v-netfit',net);
  if(!window.__vFitBound){
    window.__vFitBound=1;
    const re=function(){try{vFitClasses()}catch(e){}};
    window.addEventListener('resize',re);
    window.addEventListener('orientationchange',function(){setTimeout(re,260)});
    document.addEventListener('fullscreenchange',function(){setTimeout(re,60)});
  }
}
function viewVocab(){
  vFitClasses();
  if(typeof UNITS==="undefined"&&typeof UNITS_ADV==="undefined"&&typeof UNITS_BOOK==="undefined"&&typeof UNITS_HIGH==="undefined")return '<div class="vops"><div class="vo-title">⚔ 词汇峡谷</div><div class="v-hint">词库文件未加载，请检查站点文件。</div></div>';
  let h;
  if(vPhase==="lobby")h=vLobbyHTML();
  else if(vPhase==="select")h=vSelectHTML();
  else if(vPhase==="brief")h=vBriefHTML();
  else if(vPhase==="ready")h=vReadyHTML();
  else if(vPhase==="interim")h=vInterimHTML();
  else if(vPhase==="result")h=vResultHTML();
  else h=vPlayHTML();
  return '<div class="vops">'+h+'</div>';
}
function vTitleHTML(){return '<div class="vo-title">⚔ 王者荣耀 · 词汇峡谷<small>HONOR OF KINGS · VOCAB ARENA</small></div>'}
/* 峡谷指令与课堂台词（2026-12-11）：只在展示层融入，不改对战数值与计分口径 */
const VK_COMMS={welcome:'欢迎来到单词峡谷，请选择你的英雄！',incoming:'敌军还有 5 秒到达战场，请做好准备！',launch:'全军出击！',
  praise:['不愧是你！秀到我了！','你很强！'],cheer:'没事再来！'};
/* 三句开场台词：选将 → 倒计时 → 出击。课堂播放走中文 TTS，老师也可照提词自己念 */
const VK_LINES=[VK_COMMS.welcome,VK_COMMS.incoming,VK_COMMS.launch];
const VK_LINE_TIP=['选将时念','倒计时时念','开打时喊'];
/* v20261214a：首次交互后允许发声；若开场白被拦截，用户一点屏幕就补播 */
try{
  const vkKick=function(){if(_vkPending){const t=_vkPending;_vkPending=null;setTimeout(function(){try{vkSpeak(t)}catch(e){}},0)}};
  document.addEventListener('pointerdown',vkKick,true);
  document.addEventListener('keydown',vkKick,true);
  document.addEventListener('touchstart',vkKick,true);
}catch(e){}
let vkVoiceOn=true,vkTimers=[],_vkVoiceUtter=null,_vkVoiceAt=0,_vkPending=null,_vkStarted=false;
try{if(localStorage.getItem('enghub_vkvoice')==='0')vkVoiceOn=false}catch(e){}
function vkSetVoice(on){
  vkVoiceOn=!!on;
  try{localStorage.setItem('enghub_vkvoice',vkVoiceOn?'1':'0')}catch(e){}
  if(!vkVoiceOn)vkStopVoice();
  return vkVoiceOn;
}
function vkStopVoice(){
  vkTimers.forEach(t=>clearTimeout(t));vkTimers=[];
  try{if('speechSynthesis' in window)speechSynthesis.cancel()}catch(e){}
  _vkVoiceUtter=null;
}
function vkTimerPush(t){vkTimers.push(t);if(vkTimers.length>10)vkTimers.shift()}
/* 中文朗读：优先 zh-CN 音色；无中文语音时等 voiceschanged 380ms 再试，仍无则静默（屏幕已有字幕与提示音兜底），绝不报错 */
function vkSpeak(text,opt){
  const t=String(text||'').trim();if(!t)return false;
  const force=!!(opt&&opt.force);
  if(!force&&!vkVoiceOn)return false;
  if(!force&&pkMuted)return false;
  try{if('speechSynthesis' in window)speechSynthesis.cancel()}catch(e){}
  const go=function(){
    try{
      const u=new SpeechSynthesisUtterance(t);
      u.lang='zh-CN';u.rate=.95;u.pitch=1.05;u.volume=1;
      const vs=speechSynthesis.getVoices();
      const v=vs.find(x=>/zh[-_]CN|zh[-_]Hans|cmn/i.test(x.lang||''))||vs.find(x=>/^zh/i.test(x.lang||''));
      if(v)u.voice=v;
      _vkStarted=false;
      u.onstart=function(){_vkStarted=true};
      u.onerror=function(){};
      _vkVoiceUtter=u;_vkVoiceAt=Date.now();
      speechSynthesis.speak(u);
      /* 800ms 还没开始发声 = 被浏览器自动播放策略拦了，记下来等下一次点击再补播 */
      setTimeout(function(){if(!_vkStarted){_vkPending=t}},800);
    }catch(e){}
  };
  try{
    if(!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window))return false;
    if(!speechSynthesis.getVoices().some(x=>/^zh/i.test(x.lang||''))){
      let done=false;
      const onV=function(){
        if(done)return;done=true;
        try{speechSynthesis.removeEventListener('voiceschanged',onV)}catch(e){}
        go();
      };
      try{speechSynthesis.addEventListener('voiceschanged',onV)}catch(e){}
      setTimeout(onV,380);
      return true;
    }
    go();return true;
  }catch(e){return false}
}
/* 单句点读：屏幕提示条同步显示台词，老师可照字口述 */
function vkVoiceLine(i,opt){
  const idx=Math.max(0,Math.min(VK_LINES.length-1,Number(i)||0));
  const ok=vkSpeak(VK_LINES[idx],opt);
  try{toast('🗣 '+VK_LINES[idx])}catch(e){}
  return ok;
}
/* 整套连播：① 0s → ② 1.8s → ③ 4.4s */
function vkPlayAll(opt){
  vkStopVoice();
  vkVoiceLine(0,opt);
  vkTimerPush(setTimeout(function(){vkVoiceLine(1,opt)},1800));
  vkTimerPush(setTimeout(function(){vkVoiceLine(2,opt)},4400));
  return true;
}
/* 进入选将页自动播第 1 句（60 秒内只播一次，避免每次重绘都响） */
function vkAutoWelcome(){
  try{
    /* v20261214a：选将（lobby/select）就自动念第 1 句；同一轮只念一次，回到大厅再重新解锁 */
    if(vPhase!=='lobby'&&vPhase!=='select')return false;
    if(!vkVoiceOn||pkMuted)return false;
    const now=Date.now();
    if(window.__vkWelcomed&&now-window.__vkWelcomed<8000)return false;
    window.__vkWelcomed=now;
    return vkVoiceLine(0);
  }catch(e){return false}
}
/* 回到大厅 / 换版本 / 退出房间后，允许再播一次开场白 */
function vkResetWelcome(){try{window.__vkWelcomed=0}catch(e){}}
function vLobbyHTML(){
  /* 新手礼包：首次进入自动弹出；多设备 PK 或已关闭过则自动补发默认 ★★★，避免无英雄可玩 */
  const _ha=heroAcct();
  if(!_ha.gift.picked){
    const _net=pk&&pk.mode==='net';
    if(window.__heroGiftAsked||_net)heroEnsureGift(state.identity&&state.identity.sid);
    else{window.__heroGiftAsked=1;setTimeout(()=>{try{openHeroGift()}catch(e){}},350)}
  }
  const v=vocab(),total=VERKEYS().length,c=vCleared(),r=heroRank().n;
  const medalSum=Object.values(v.medals).reduce((a,b)=>a+b,0);
  let h=vTitleHTML();
  h+='<div class="v-vers">';Object.keys(VSETS).forEach(k=>{h+='<button class="vo-btn '+(k===vVer?"on":"ghost")+'" data-vact="ver" data-v="'+k+'">'+VSETS[k].i+' '+VSETS[k].n+'</button>'});h+='</div>';
  h+='<div class="vo-panel"><div class="v-profile"><div class="v-insignia">'+(c>=total?"👑":"★")+'</div>'+
    '<div style="flex:1;min-width:150px"><div class="v-rankname">'+r+' 段位</div><div class="v-meta">'+VSETS[vVer].i+' '+VSETS[vVer].n+' · 已通关 <b style="color:#8dff9a">'+c+'/'+total+'</b> · 平均准确率 <b style="color:#8dff9a">'+heroAvgAcc()+'%</b> · 勋章 '+medalSum+' 枚</div>'+
    '<div class="v-prog"><i style="width:'+Math.round(c/total*100)+'%"></i></div></div><div class="v-merit"><b>'+vMeritAll()+'</b><small>荣誉</small></div></div>';
  const ms=[];["S","A","B","C"].forEach(k=>{if(v.medals[k])ms.push(VMEDAL[k].i+" "+VMEDAL[k].n+" ×"+v.medals[k])});
  if(ms.length)h+='<div class="v-medals">'+ms.map(x=>"<span>"+x+"</span>").join("")+'</div>';
  const mk=Object.entries(v.mistakes).sort((a,b)=>b[1]-a[1]).slice(0,8);
  if(mk.length)h+='<div style="margin-top:8px"><div class="v-meta" style="margin-bottom:4px">⚠ 常错词（点击听发音）</div><div class="v-mistakes">'+mk.map(([w,n])=>'<span data-vact="rev" data-w="'+esc(w)+'">'+esc(w)+' ×'+n+'</span>').join("")+'</div></div>';
  h+='</div>';
  /* 模式 / 人数 */
  const m=pk&&pk.mode?pk.mode:'local',cnt=pk&&pk.count?pk.count:(m==='net'?4:(m==='solo'?1:3));
  const countOpts=m==='net'?[2,3,4,5,6,7,8]:(m==='solo'?[]:[2,3]);
  h+='<div class="vo-panel"><div class="vo-sub">▸ 对战设置 · 本机 2–3 人同屏同时开战，多设备 2–8 人房间对战（全员准备后统一倒计时）</div><div class="v-opts-bar">'+
    '<label>模式</label><button class="vo-btn '+(m==='local'?"on":"ghost")+'" data-vact="pkMode" data-m="local">📱 本机同时 PK</button>'+
    '<button class="vo-btn '+(m==='net'?"on":"ghost")+'" data-vact="pkMode" data-m="net">🌐 多设备房间 PK</button>'+
    '<button class="vo-btn '+(m==='solo'?"on":"ghost")+'" data-vact="pkMode" data-m="solo">⚡ 单人挑战</button>'+
    (countOpts.length?'<label style="margin-left:8px">人数</label>'+countOpts.map(c=>'<button class="vo-btn '+(cnt===c?"on":"ghost")+'" data-vact="pkCount" data-c="'+c+'">'+c+' 人</button>').join(''):'')+'</div>'+
    (m==='net'?'<div class="v-hint" style="margin-top:6px">🌐 每台设备选 1 位英雄；房主创建房间时锁定人数（2–8 人），其他设备凭 4 位房间号加入，人数跟随房主。<b style="color:#ff9a8a">每人只打自己已解锁的关卡（第一关永远开放）</b>，房间关卡需全员都解锁才能开赛，解锁与积分各记各自账号。</div>':'')+
    (m==='solo'?'<div class="v-hint" style="margin-top:6px">⚡ <b>单人挑战</b>：一个人也能开打。每局随机抽 <b>70</b> 词，限时 <b style="color:#ff9a8a">8 分钟</b>、准确率 <b style="color:#ff9a8a">≥85%</b> 才算达标；同一关卡<b>累计 2 个达标短局</b>才<b>解锁下一关 + 10 积分</b>，并计入英雄战功（首通 +1 星章）。同一关卡每天只计一次积分，避免反复刷分。</div>':'');
  if(m==='net')h+='<div class="v-opts-bar" style="margin-top:8px"><label>房间号</label><input id="pkCodeIn" class="v-code" maxlength="4" placeholder="4位代号">'+
    '<button class="vo-btn ghost" data-vact="pkJoin">加入房间</button><button class="vo-btn ghost" data-vact="pkCreate">创建房间</button>'+
    (pk&&pk.room?'<span class="vo-badge g">已连接 '+pk.room+'</span>':'')+'</div>';
  h+='</div>';
  /* 配套语音台词：课堂播放（点任意一句即朗读）/ 老师口述提词 */
  h+='<div class="vo-panel vk-voice"><div class="vo-sub">▸ 配套语音台词 · 课堂播放 / 老师口述（点任意一句单独朗读）</div><div class="vk-script">'+
    '<button data-vact="vkLine" data-i="0"><b>①</b>'+VK_COMMS.welcome+' <i>— '+VK_LINE_TIP[0]+'</i></button>'+
    '<button data-vact="vkLine" data-i="1"><b>②</b>'+VK_COMMS.incoming+' <i>— '+VK_LINE_TIP[1]+'</i></button>'+
    '<button data-vact="vkLine" data-i="2"><b>③</b>'+VK_COMMS.launch+' <i>— '+VK_LINE_TIP[2]+'</i></button>'+
    '</div><div class="v-opts-bar"><button class="vo-btn vk-play" data-vact="vkPlayAll">🔊 播放整套开场台词</button>'+
    '<button class="vo-btn ghost" data-vact="vkVoice">'+(vkVoiceOn?'🔈 台词语音：开':'🔇 台词语音：关')+'</button></div></div>';
  setTimeout(vkAutoWelcome,280);
  /* 英雄状态条：段位 / 战功 / 星章 / 限免 / 商店 */
  h+=vHeroBarHTML();
  /* 寒暑假挑战 */
  h+=vHolidayCardHTML();
  /* 英雄选择 */
  const need=pkNeed();
  h+='<div class="vk-comm">🔊 '+VK_COMMS.welcome+'</div>';
  h+='<div class="vo-panel"><div class="vo-sub">▸ 选择英雄 · '+(m==='local'?'为 '+cnt+' 位召唤师各选 1 位不同英雄，同屏同时开战':(m==='solo'?'选择 1 位英雄出战 · 单人挑战词序同样随机打乱':'本设备选择 1 位英雄，其余玩家在各自设备选择'))+'</div>';
  const freeIds=heroFreeIds(),acctNow=heroAcct();
  const heroAvail=hh=>!!acctNow.owned[hh.id]||freeIds.indexOf(hh.id)>=0||(((acctNow.tickets||{})[hh.id])||0)>0;
  const availList=HEROES.filter(heroAvail);
  const showLocked=!availList.length;              /* 一个都没有时回退列全部，避免空网格死局 */
  const heroList=showLocked?HEROES:availList;
  const heroPageN=Math.max(1,Math.ceil(heroList.length/HERO_PAGE_SIZE));
  if(heroPage>=heroPageN)heroPage=heroPageN-1;
  if(heroPage<0)heroPage=0;
  const pageHeroes=heroList.slice(heroPage*HERO_PAGE_SIZE,(heroPage+1)*HERO_PAGE_SIZE);
  h+=(showLocked
    ? '<div class="v-hint" style="color:#ff9a8a;margin:-2px 0 10px">你还没有任何英雄：先点上方「🎁 新手礼包」领 3 位 ★★★，这里就只显示你能出战的英雄。</div>'
    : '<div class="v-hint" style="margin:-2px 0 10px">本页只显示<b style="color:#ffd76a">已解锁</b>的英雄（含本周限免 / 体验卡），可用共 <b>'+availList.length+'</b> 位；想解锁更多点上方「🛒 战功商店 / 轮换」。</div>');
  h+='<div class="v-heroes">';
  pageHeroes.forEach((hero,hi)=>{
    const picked=(pk&&pk.heroes||[]).indexOf(hero.id);
    const dis=picked>=0;
    const own=!!acctNow.owned[hero.id],free=freeIds.indexOf(hero.id)>=0;
    const ticket=(acctNow.tickets&&acctNow.tickets[hero.id])||0;
    const av=own||free||ticket>0;
    let tag='';
    if(free&&!own)tag+='<span class="hc-free">限免</span>';
    else if(ticket>0&&!own)tag+='<span class="hc-free">体验</span>';
    if(dis)tag+='<span class="pick">'+(m==='net'?'你的英雄':'玩家'+(picked+1))+'</span>';
    h+='<div class="hero-card '+(dis?'on':'')+(av?'':' lk')+'" data-vact="hero" data-h="'+hero.id+'" style="--i:'+hi+'">'+
      '<div class="art" style="'+heroBg(hero)+'"><span class="stars">'+'★'.repeat(hero.rarity)+'</span>'+tag+
      '<span class="hc-cls">'+HERO_CLASSES[hero.cls].short+'</span>'+(av?'':'<span class="hc-lock">锁</span>')+'</div>'+
      '<div class="nm">'+hero.name+'</div><div class="ti">'+hero.title+'</div>'+
      '<div class="hc-price">'+(own?'已拥有':(free?'本周限免':(ticket>0?'体验卡':'未解锁')))+'</div></div>';
  });
  h+='</div><div class="v-hero-pager"><button class="vo-btn ghost" data-vact="heroPage" data-p="0" '+(heroPage===0?'disabled':'')+'>⏮ 首页</button><button class="vo-btn ghost" data-vact="heroPage" data-p="'+(heroPage-1)+'" '+(heroPage===0?'disabled':'')+'>← 上一页</button><span class="v-pageinfo">第 '+(heroPage+1)+' / '+heroPageN+' 页 · 共 '+heroList.length+' 位英雄</span><button class="vo-btn ghost" data-vact="heroPage" data-p="'+(heroPage+1)+'" '+(heroPage>=heroPageN-1?'disabled':'')+'>下一页 →</button><button class="vo-btn ghost" data-vact="heroPage" data-p="'+(heroPageN-1)+'" '+(heroPage>=heroPageN-1?'disabled':'')+'>末页 ⏭</button></div>';
  h+='<div class="v-slots">';
  const chosen=pk&&pk.heroes?pk.heroes:[];
  if(m==='net'){
    const rp=(pk&&pk.roomData&&pk.roomData.players)||[];
    for(let i=0;i<cnt;i++){
      const r=rp[i],hid=r?r.hero:chosen[0],hero=hid?heroOf(hid):null;
      const isMe=i===(pk&&pk.mySlot||0);
      h+='<div class="v-slot '+(hero?"filled":"")+'"><div class="av" style="'+(hero?heroBg(hero):'background:rgba(255,255,255,.06)')+'">'+(hero?'':'?')+'</div><div><div class="who">玩家 '+(i+1)+(isMe?'（你）':'')+'</div><div class="st">'+(hero?(esc(r&&r.name||'玩家')+' · '+hero.name):'等待加入…')+'</div></div></div>';
    }
  }else{
    for(let i=0;i<cnt;i++){
      const hid=chosen[i],hero=hid?heroOf(hid):null;
      h+='<div class="v-slot '+(hero?"filled":"")+'"><div class="av" style="'+(hero?heroBg(hero):'background:rgba(255,255,255,.06)')+'">'+(hero?'':'?')+'</div><div><div class="who">'+(m==='solo'?'我（单人挑战）':'玩家 '+(i+1))+'</div><div class="st">'+(hero?hero.name+' 就位':'待选择英雄')+'</div></div></div>';
    }
  }
  h+='</div>';
  const ready=chosen.length>=need&&(m!=='net'||!!(pk&&pk.room));
  h+='<div class="v-opts-bar"><button class="vo-btn" data-vact="toSelect" '+(ready?'':'disabled')+'>▶ '+(m==='net'?'选择关卡并等待玩家':'选择关卡')+'</button>'+
    (!ready?'<span class="v-hint">'+(chosen.length<need?'先选择 '+(m==='net'?'1':'')+' 位英雄':(m==='net'?'请先创建或加入房间':''))+'</span>':'')+'</div></div>';
  h+='<div class="vo-panel"><div class="v-opts-bar" style="margin-bottom:8px"><button class="vo-btn ghost" data-vact="rules">📖 峡谷指令 · 开局流程 / 操作 / 课堂台词</button></div><div class="v-hint">⚔ 对战规则：每位召唤师在同一关卡作答，但各自的词汇顺序随机打乱。<b style="color:#ff9a8a">本机同屏限时 10 分钟、多设备限时 12 分钟</b>，超时自动结束且不计入排名；<b style="color:#ff9a8a">同一单词累计答错 2 次，随机追加 1 个单词</b>（防作弊）。结算时先筛选准确率 <b style="color:#f0c674">≥80%</b> 的召唤师，再按<b style="color:#f0c674">用时从短到长</b>排序。<b style="color:#f0c674">两人 PK</b>：只有<b style="color:#f0c674">用时更短且达标</b>的一位解锁下一关并 <b style="color:#f0c674">+10 分</b>，另一位不加分也不解锁；<b style="color:#f0c674">三人及以上</b>：达标<b style="color:#f0c674">前两名各 +10 分，第三名及以后不加分</b>。若<b style="color:#f0c674">全员都在 4 分钟内达标</b>，则<b style="color:#f0c674">全员解锁、各 +10 分</b>（两人、多人通用）。三人及以上本机同屏前两名解锁，<b style="color:#f0c674">多设备房间</b>则<b style="color:#f0c674">达标即解锁</b>。多设备房间<strong>必须全员准备、同一秒开赛</strong>：未同时开赛的设备本局无效，不加分也不解锁；规则见《英语学习台·完整部署指令手册》12.3。</div></div>';
  return h;
}
function vSelectHTML(){
  const v=vocab(),total=VERKEYS().length,c=vCleared();
  let h=vTitleHTML()+'<div class="vo-panel"><div class="vo-sub">▸ 选择作战关卡 · '+(pk&&pk.mode==='net'?'房间关卡 · 只能选自己已解锁的':'顺序解锁 · 只开放自己已解锁的')+'</div>';
  h+='<div class="v-hint" style="margin-bottom:8px">🔒 每人只开放自己已解锁的关卡：<b>第一关永远开放（课本词汇第一关全员开放）</b>，其余关卡要上一关准确率 ≥80%；多设备房间需<b>全员都解锁本关</b>才能开赛，解锁与积分各记各自账号。</div>';
  h+='<div class="v-jump" style="display:flex;gap:8px;margin-bottom:10px"><input class="v-input" id="vJump" type="number" min="1" placeholder="输入序号快速定位" style="flex:1"><button class="vo-btn ghost" data-vact="jump">定位</button></div>';
  h+='<div class="v-grid">';
  Object.keys(VD()).forEach(k=>{
    const u=VD()[k],b=v.best[k];
    const pubOpen=(vVer==='book'&&vUnitIdx(k)===0);
    if(!vUnlocked(k))h+='<div class="v-card lk"><span class="rk" style="color:#9fb3d9">🔒</span><h4>'+u.en+'</h4><p>上一关准确率 ≥80% 且限时内完成即解锁（所有达标者均解锁）</p></div>';
    else h+='<div class="v-card" data-vact="unit" data-u="'+k+'">'+(b?'<span class="rk">'+b+'</span>':'')+'<h4>'+u.en+'</h4><p>'+u.cn+' · '+u.words.length+' 题'+(vUnitAcc(v,k)?' · 最佳'+vUnitAcc(v,k)+'%':'')+(pubOpen?' · <b style="color:#8dff9a">全员开放</b>':'')+'</p></div>';
  });
  h+='</div><div style="margin-top:12px"><button class="vo-btn ghost" data-vact="backLobby">◀ 返回英雄大厅</button></div></div>';
  setTimeout(vkAutoWelcome,280);
  return h;
}
function vBriefHTML(){
  const u=VD()[vUnit],b=vocab().best[vUnit];
  const isAdv=vVer==="adv",m1=isAdv?"🔗 搭配配对":"🎯 英汉配对",m2=isAdv?"🔊 听音选答":"🔊 听音辨义";
  let h=vTitleHTML()+'<div class="vo-panel"><div style="display:flex;align-items:flex-start;gap:8px;flex-wrap:wrap;margin-bottom:8px">'+
    '<span class="vo-badge">'+u.en+'</span>'+(b?' <span class="vo-badge g">最佳 '+b+'</span>':'')+
    '<button class="vo-btn ghost" data-vact="backSelect" style="margin-left:auto;padding:6px 12px;font-size:12px">◀ 返回</button></div>'+
    '<div class="v-hint">本关 <b style="color:#8dff9a">'+u.words.length+'</b> 个目标。'+(isAdv?'将「搭配提示」与「正确答案」配对':'将英汉目标精准配对')+'；误判扣血。'+
      (pk&&pk.mode==='solo'
        ? '<b style="color:#ff9a8a">单人挑战：每局随机 '+SOLO_WORDS+' 词，限时 8 分钟、准确率 ≥85%</b> 才算达标；同一关卡<b>累计 '+SOLO_PASS_NEED+' 个达标短局</b>才解锁下一关并 +10 积分（每关仅首次过关计分，重复过关不积分）。同一单词错 2 次随机追加 1 个单词。'+(soloPassOf(state.identity&&state.identity.sid,vUnit)?('（本关已完成 <b>'+soloPassOf(state.identity&&state.identity.sid,vUnit)+'/'+SOLO_PASS_NEED+'</b> 个达标短局）'):'')
        : '<b style="color:#ff9a8a">本机同屏限时 10 分钟、多设备限时 12 分钟</b>，超时自动结束、不计入排名；同一单词错 2 次随机追加 1 个单词。多设备房间<strong>全员准备后同一秒开赛</strong>，未同时开赛者本局无效。')+
      '通关评级 S≥95% / A≥95% / B≥80% / 低于80% 打回。</div>'+
    '<div class="v-opts-bar"><button class="vo-btn '+(vMode==="match"?"on":"ghost")+'" data-vact="mode" data-m="match">'+m1+'</button>'+
    '<button class="vo-btn '+(vMode==="audio"?"on":"ghost")+'" data-vact="mode" data-m="audio">'+m2+'</button>'+
    '<button class="vo-btn" data-vact="startPK">'+(pk&&pk.mode==='solo'?'⚡ 开始单人挑战':(pk&&pk.mode==='net'?'🔗 进入同步准备室':'▶ 开始对战'))+'</button></div></div>';
  h+='<div class="vo-panel"><details><summary class="vo-sub" style="cursor:pointer">▸ 内容总览 · 先背再打</summary><div class="v-wordlist"><table>';
  u.words.forEach(([w,ph,cn])=>{h+='<tr><td><span class="w">'+esc(w)+'</span>'+(ph?' <span class="ph">['+esc(ph)+']</span>':"")+'</td><td>'+esc(cn)+'</td></tr>'});
  h+='</table></div></details></div>';
  return h;
}
/* ---------- 本机多账号：每位玩家登录自己的账号 ---------- */
/* 本机同屏 PK 要登录同学的账号，但学生端本机 roster 通常只有自己一个人，
   于是「账号列表里只有一个人、其他人显示不出来」。这里按需从云端拉「学号 + 姓名」
   补进 roster（只补身份，不覆盖任何做题数据），任何同学都能在本机登录一次。 */
let pkRosterAt=0,pkRosterBusy=false;
function pkPullRoster(force){
  if(typeof CLOUD==='undefined'||!CLOUD||!CLOUD.url||!CLOUD.key)return Promise.resolve(0);
  const now=Date.now();
  if(!force&&(pkRosterBusy||now-pkRosterAt<30000))return Promise.resolve(0);
  pkRosterBusy=true;
  return fetch(CLOUD.url+'/rest/v1/'+CLOUD.table+'?select=sid,name,updated_at',{headers:cloudHeaders()})
    .then(r=>r.ok?r.json():Promise.reject(new Error('HTTP '+r.status)))
    .then(rows=>{
      let n=0;
      (rows||[]).forEach(r=>{
        const sid=r.sid;if(!sid||sid.indexOf('pkroom_')===0)return;
        if(typeof badKey==='function'&&badKey(sid))return;
        if(!state.roster)state.roster={};
        const cur=state.roster[sid];
        if(!cur){state.roster[sid]={identity:{sid:sid,name:r.name||sid},lastActive:r.updated_at||null};n++}
        else if(!cur.identity){cur.identity={sid:sid,name:r.name||sid};n++}
        else if(r.name&&cur.identity.name!==r.name){cur.identity.name=r.name;n++}
      });
      pkRosterAt=now;
      if(n){try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}}
      return n;
    })
    .catch(()=>0)
    .then(n=>{pkRosterBusy=false;return n});
}
function pkAcctList(){
  const out=[];
  Object.keys(state.roster||{}).forEach(sid=>{
    if(!sid||sid.indexOf('pkroom_')===0)return;
    const r=state.roster[sid];if(!r||!r.identity)return;
    out.push({sid:sid,name:(r.identity.name||r.name||sid)});
  });
  out.sort((a,b)=>String(a.sid).localeCompare(String(b.sid)));
  return out;
}
const pkDraft={};
function pkAcctUsed(i){return (pk&&pk.accounts||[]).map((a,k)=>(k===i?null:(a&&a.sid)||null)).filter(Boolean)}
function pkBindAcct(i,sid,pin){
  if(!pk||pk.mode==='net')return false;
  i=parseInt(i,10);if(!(i>=0&&i<pk.count))return false;
  sid=String(sid||'').trim();pin=String(pin||'').trim();
  if(!sid){toast('请选择或输入学号');return false}
  if(!pin){toast('请输入该账号的密码');return false}
  const r=state.roster&&state.roster[sid];
  if(!r||!r.identity){toast('本机没有 '+sid+' 这个账号：先点「刷新名单」从云端拉取，或让该同学在本机登录一次');return false}
  const nm=(r.identity&&r.identity.name)||r.name||sid;
  if(pkAcctUsed(i).indexOf(sid)>=0){toast('该账号已被本轮其他玩家使用，请登录自己的账号');return false}
  if(r.studentPin){if(String(r.studentPin)!==pin){toast('密码不正确');return false}}
  else if(pin!=='985211'){toast('首次登录请使用初始密码 985211');return false}
  pk.accounts=pk.accounts||[];
  pk.accounts[i]={sid:sid,name:nm};
  if(!pk.players[i])pk.players[i]={hero:(pk.heroes||[])[i]||''};
  pk.players[i].sid=sid;pk.players[i].name=nm;
  if(!r.studentPin){r.studentPin=pin;save()}
  save();return true;
}
function pkAcctModal(i){
  i=parseInt(i,10);if(!(i>=0))return;
  const m=document.getElementById('modal');if(!m)return;
  m.innerHTML='<div class="sheet"><div class="sheet-head"><h3>玩家 '+(i+1)+' · 登录账号</h3></div><div class="sheet-body">'+
    '<div class="hint" style="margin-bottom:10px">本轮 <b>'+pk.count+' 人 PK 就要登录 '+pk.count+' 个账号</b>：积分、最佳准确率与解锁进度都记在各自账号上，赛后各自结算。列表里看不到同学时，点「刷新名单」从云端拉取全班账号。</div>'+
    '<div style="display:flex;gap:8px;margin-bottom:8px"><input id="pkAcctSearch" placeholder="搜索姓名或学号" style="flex:1;border:1px solid var(--line);border-radius:9px;padding:10px"><button class="btn" id="pkAcctPull" style="padding:10px 12px;white-space:nowrap">刷新名单</button></div>'+
    '<div id="pkAcctList" style="max-height:220px;overflow:auto;padding-right:2px"></div>'+
    '<input id="pkAcctSid" placeholder="学号" value="" style="width:100%;border:1px solid var(--line);border-radius:9px;padding:10px;margin-top:10px">'+
    '<input id="pkAcctPin" type="password" inputmode="numeric" autocomplete="off" placeholder="该账号的密码（首次为 985211）" style="width:100%;border:1px solid var(--line);border-radius:9px;padding:10px;margin-top:8px">'+
    '<button class="btn primary" id="pkAcctGo" style="width:100%;margin-top:12px;padding:12px">登录并继续</button>'+
    '</div></div>';
  m.classList.remove('hidden');
  const picked=()=>{const c=(pk.accounts&&pk.accounts[i])||null;return c?c.sid:''};
  let pick=picked();
  const sidEl=()=>document.getElementById('pkAcctSid');
  if(sidEl()&&pick)sidEl().value=pick;
  const paint=()=>{
    const box=document.getElementById('pkAcctList');if(!box)return;
    const rows=pkAcctList(),used=pkAcctUsed(i),cur=(pk.accounts&&pk.accounts[i])||null;
    box.innerHTML=rows.length?rows.map(r=>{
      const isUsed=used.indexOf(r.sid)>=0;
      return '<button class="pk-acct-pick'+(cur&&cur.sid===r.sid?' on':'')+(isUsed?' used':'')+'" data-pkacct="'+esc(r.sid)+'">'+(isUsed?'🚫 ':'👤 ')+'<b>'+esc(r.name)+'</b><small>'+esc(r.sid)+'</small></button>';
    }).join(''):'<div class="hint">本机还没有学生账号：点「刷新名单」从云端拉取全班，或直接输入学号 + 密码登录。</div>';
    box.querySelectorAll('[data-pkacct]').forEach(b=>{b.onclick=()=>{
      if(b.classList.contains('used')){toast('该账号已被本轮其他玩家使用');return}
      pick=b.dataset.pkacct;
      box.querySelectorAll('[data-pkacct]').forEach(x=>x.classList.remove('on'));b.classList.add('on');
      if(sidEl())sidEl().value=pick;
      const pi=document.getElementById('pkAcctPin');if(pi)pi.focus();
    }});
    const se=document.getElementById('pkAcctSearch');
    if(se)se.oninput=()=>{const q=se.value.trim().toLowerCase();box.querySelectorAll('[data-pkacct]').forEach(b=>{b.style.display=(!q||b.textContent.toLowerCase().indexOf(q)>=0)?'':'none'})};
  };
  paint();
  const pull=document.getElementById('pkAcctPull');
  if(pull)pull.onclick=()=>{
    pull.disabled=true;pull.textContent='拉取中…';
    pkPullRoster(true).then(n=>{pull.disabled=false;pull.textContent='刷新名单';paint();
      toast(n?'已从云端拉取 '+n+' 个账号':'名单没有变化（或云端不可用）')});
  };
  const go=document.getElementById('pkAcctGo');
  if(go)go.onclick=()=>{
    const pinEl=document.getElementById('pkAcctPin');
    const sid=(sidEl()&&sidEl().value.trim())||pick;
    if(pkBindAcct(i,sid,(pinEl&&pinEl.value)||'')){closeModal();render();toast('玩家 '+(i+1)+' 已登录')}
  };
  /* 打开弹窗顺手后台拉一次，拉到就刷新列表 */
  if(!pkRosterAt)pkPullRoster().then(n=>{if(n){paint();toast('已补充 '+n+' 个云端账号')}});
}
/* 学号：25 级 6 位（252101）；旧四位 2101 自动补 25 前缀 */
function vNormSid(s){s=String(s||'').trim();return /^2[12]\d{2}$/.test(s)?('25'+s):s}
/* 25 级六位，或旧式 21/22 开头四位/六位（2101 / 210101）都可登录；21→2521班、22→2522班 */
function vSidOK(s){const d=vNormSid(s);return /^2[5-9]\d{4}$/.test(d)||/^2[12]\d{4}$/.test(d)}
function pkAcctLogin(i){
  i=parseInt(i,10);if(!(i>=0))return;
  const d=pkDraft[i]||{};
  const sid=vNormSid(d.sid),pin=String(d.pin||'').trim();
  const focus=k=>{const e=document.querySelector('[data-pk'+k+'="'+i+'"]');if(e){try{e.focus()}catch(_){}}};
  if(!sid){toast('玩家 '+(i+1)+'：请先填学号（25 开头的六位数，如 252101）');focus('sid');return}
  if(!vSidOK(sid)){toast('学号应为 25 开头的六位数，如 252101');focus('sid');return}
  if(!pin){toast('玩家 '+(i+1)+'：请填密码（首次为 985211）');focus('pin');return}
  if(pkBindAcct(i,sid,pin)){
    delete pkDraft[i];
    render();window.scrollTo(0,0);
    toast('玩家 '+(i+1)+' 已登录：'+(acctNameOf(sid)||sid));
  }
}
function pkAcctClear(i){
  i=parseInt(i,10);if(!(i>=0))return;
  if(pk&&pk.accounts)pk.accounts[i]=null;
  if(pk&&pk.players&&pk.players[i]){pk.players[i].sid='';pk.players[i].name='玩家'+(i+1)}
  delete pkDraft[i];
  save();render();window.scrollTo(0,0);
  toast('玩家 '+(i+1)+' 已退出账号，请重新登录');
}
/* 登录框输入时写进草稿，避免重绘丢字 */
document.addEventListener('input',function(e){
  const t=e.target;if(!t||!t.dataset)return;
  const a=t.dataset.pksid,b=t.dataset.pkpin;
  if(a===undefined&&b===undefined)return;
  const i=parseInt(a!==undefined?a:b,10);if(!(i>=0))return;
  pkDraft[i]=pkDraft[i]||{};
  if(a!==undefined)pkDraft[i].sid=t.value;else pkDraft[i].pin=t.value;
});
document.addEventListener('keydown',function(e){
  if(e.key!=='Enter')return;
  const t=e.target;if(!t||!t.dataset||t.dataset.pkpin===undefined)return;
  const i=parseInt(t.dataset.pkpin,10);if(!(i>=0))return;
  e.preventDefault();pkAcctLogin(i);
});
function vReadyHTML(){
  if(!pk)return vLobbyHTML();
  if(pk.mode==='net'){
    /* 多设备：每台设备登录的账号若还没领过英雄，进准备室时默认补 3 位 ★★★ */
    if(!heroAcct().gift.picked)heroEnsureGift(state.identity&&state.identity.sid);
    const ps=(pk.roomData&&pk.roomData.players)||pk.players||[];
    const live=ps.filter(p=>!p.left),readyN=live.filter(p=>p.ready).length;
    const me=ps[pk.mySlot]||{},sa=pk.roomData&&pk.roomData.startAt;
    const needU=vUnitIdx(vUnit)+1,myLock=!vUnlockedStrict(vUnit);
    const ucls=live.map(p=>typeof p.ucl==='number'?p.ucl:999);
    const safeU=Math.min.apply(null,ucls.concat([needU]));
    const acctTag=live.filter(p=>p.sid).length;
    const acctTip=' · 已登录 '+acctTag+'/'+live.length+' 个不同账号';
    let h=vTitleHTML()+'<div class="vo-panel"><div class="vk-comm">🔊 '+VK_COMMS.incoming+'</div><div class="vo-sub">▸ 同步准备室 · 房间 '+esc(pk.room||'')+' · 关卡 '+esc(vUnit?VD()[vUnit].en:'')+'</div>';
    h+='<div class="v-sync-tip">⏱ <b>同时计时</b>：'+(sa?'统一开赛时刻已确定，倒计时结束<strong>同一秒开打</strong>':'已准备 '+readyN+' / '+live.length+' 人，<strong>全员准备后统一倒计时 6 秒开赛</strong>')+'。没有同时开赛的设备本局<span style="color:#ff9a8a">无效，不加积分、不解锁</span>。</div>';
    h+='<div class="v-sync-list">';
    live.forEach((p,i)=>{
      const hero=p.hero?heroOf(p.hero):null,idx=ps.indexOf(p);
      const ul=(typeof p.ucl==='number')?p.ucl:null,lock=(ul!==null&&ul<needU);
      h+='<div class="v-sync-row"><span class="av" style="'+(hero?heroBg(hero):'background:#25324d')+'"></span>'+
        '<div style="flex:1;min-width:0"><b>'+esc(p.name||('玩家'+(i+1)))+(idx===0?' <small style="color:#f0c674">房主</small>':'')+'</b>'+
        '<small>'+(hero?hero.name:'未选英雄')+(ul!==null?(' · 解锁前 '+ul+' 关'):'')+(lock?' · <span style="color:#ff9a8a">未解锁本关</span>':'')+(typeof p.syncSkew==='number'&&p.syncSkew?' · 上局开赛偏差 '+(p.syncSkew/1000).toFixed(1)+'s':'')+'</small></div>'+
        (lock?'<span class="vo-badge r">未解锁</span>':('<span class="vo-badge '+(p.ready?'g':'r')+'">'+(p.ready?'已准备':'未准备')+'</span>'))+
        (pkIsStarter()&&idx!==(pk.mySlot||0)?'<button class="vo-btn ghost v-kick" data-vact="pkKick" data-i="'+idx+'">移出</button>':'')+'</div>';
    });
    h+='</div>';
    h+='<div class="v-opts-bar" style="justify-content:center;margin-top:12px">'+
      '<button class="vo-btn '+(me.ready?'ghost':'')+(myLock?' lk':'')+'" data-vact="pkReady">'+(myLock?'🔒 你未解锁本关（点此看原因）':(me.ready?'✅ 已准备（点此取消）':'⚔ 我准备好了'))+'</button>'+
      (pkIsStarter()&&live.length>=2&&live.every(p=>p.ready)?'<button class="vo-btn ghost" data-vact="pkStartNow">🚀 立即统一开赛</button>':'')+
      '<button class="vo-btn ghost" data-vact="pkLeave">🚪 退出房间</button></div>';
    h+='<div class="v-hint" style="text-align:center;margin-top:8px">'+(myLock
      ? '<b style="color:#ff9a8a">你只解锁到第 '+(needU-1)+' 关</b>：每人只打自己已解锁的关卡（第一关永远开放），请让房主换到大家都解锁的关卡，或先按自己的进度打通前面关卡。'
      : (acctTag<live.length
        ? '<b style="color:#ff9a8a">还有设备没有登录账号</b>'+acctTip+'：每台设备都要用自己的「姓名 + 学号 + 密码」登录，全员登录后才能开赛。'
        : (live.length<2?'至少需要 2 台设备才能开赛，把房间号发给同学加入。':'各设备已登录不同账号'+acctTip+'：每人只打自己已解锁的关卡，开赛时自动取全员可打的最高关。全员准备后统一倒计时开赛；中途加入或掉线的设备按「未同时开赛」处理，本局无效。')))+'</div></div>';
    return h;
  }
  if(!pkRosterAt&&!pkRosterBusy)setTimeout(()=>{pkPullRoster().then(n=>{if(n&&vPhase==='ready'){render();toast('已从云端补充 '+n+' 个账号')}})},60);
  let h=vTitleHTML()+'<div class="vo-panel v-ready"><div class="vk-comm">🔊 '+VK_COMMS.incoming+'</div><div class="vo-sub">本机 '+pk.count+' 人同时就位 · 一人一个账号 · 同一倒计时开战</div>';
  h+='<div class="v-sync-tip">👥 本轮 <b>'+pk.count+' 人 PK，必须登录 '+pk.count+' 个<b style="color:#ffd76a">不同账号</b></b>：下面每位玩家都有独立登录框，填「学号 + 密码」点「登录」即可，积分 / 最佳准确率 / 解锁进度各记各自账号。</div>';
  h+='<div class="v-acct-list">';
  pk.players.forEach((p,i)=>{
    const hero=heroOf(p.hero),a=p.sid?acctNameOf(p.sid):'';
    if(p.sid){
      h+='<div class="v-acct-row ok"><span class="av" style="'+heroBg(hero)+'"></span>'+
        '<div class="v-acct-main"><b>玩家 '+(i+1)+' · '+esc(a||p.name||'已登录')+'</b>'+
        '<small>学号 '+esc(p.sid)+' · '+hero.name+' · '+hero.skill+'</small></div>'+
        '<span class="vo-badge g">已登录</span>'+
        '<button class="vo-btn ghost" data-vact="pkAcctClear" data-i="'+i+'" style="padding:6px 11px;font-size:12px;min-height:0">更换</button></div>';
    }else{
      const d=pkDraft[i]||{};
      h+='<div class="v-acct-row todo"><span class="av" style="'+heroBg(hero)+'"></span>'+
        '<div class="v-acct-main"><b>玩家 '+(i+1)+' · <span style="color:#ff9a8a">请登录账号</span></b>'+
        '<small>'+hero.name+' · '+hero.skill+'</small></div>'+
        '<span class="vo-badge r">待登录</span></div>'+
        '<div class="v-acct-login"><span class="v-acct-no">'+(i+1)+'</span>'+
        '<input class="v-acct-in" data-pksid="'+i+'" inputmode="numeric" autocomplete="off" placeholder="学号（如 2101）" value="'+esc(d.sid||'')+'">'+
        '<input class="v-acct-in" data-pkpin="'+i+'" type="password" inputmode="numeric" autocomplete="off" placeholder="密码（首次 985211）" value="'+esc(d.pin||'')+'">'+
        '<button class="vo-btn" data-vact="pkAcctLogin" data-i="'+i+'">登录</button>'+
        '<button class="vo-btn ghost" data-vact="pkAcct" data-i="'+i+'" title="本机名单里没有这位同学时，从全班名单里选">名单</button></div>';
    }
  });
  h+='</div>';
  const unlogged=pk.players.filter(p=>!p.sid).length;
  h+='<div class="v-hint" style="margin:10px 0 10px">'+(unlogged?'<b style="color:#ff9a8a">还有 '+unlogged+' 位未登录账号。</b>':'')+'点击开始后<strong>全员同一秒开打</strong>，每人独立题目、血量和倒计时。没在本机登录过的同学用初始密码 <b>985211</b>；如果那位同学改过密码，先让他在本机首页登录一次再来同屏 PK。名单里找不到人时点「🔄 刷新名单」。</div>'+
    '<div class="v-hint" style="margin-bottom:12px"><b style="color:#ff9a8a">每轮限时 '+pkLimitText()+'</b>，超时不计入排名；所有准确率 ≥80% 且限时内完成的玩家均解锁下一关并 +10 分，用时只用于排名展示。</div>'+
    '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="vo-btn ghost" data-vact="pkAcctPull">🔄 刷新名单</button><button class="vo-btn" data-vact="goPlay" style="flex:1">⚔ 全员同时开始战斗</button></div></div>';
  return h;
}
function vDuelStageHTML(){
  if(!pk||vPhase!=='play')return '';
  const local=isLocalSim()&&vsList&&vsList.length?vsList:null;
  const ps=local?local.map((st,i)=>{const pl=pk.players&&pk.players[i]||{};return {hero:heroOf(pl.hero),name:(pl.sid&&acctNameOf(pl.sid))||pl.name||('玩家 '+(i+1)),hp:Math.max(0,st.hp||0),ended:!!st.ended,slot:i}})
    :(pk.players||[]).map((pl,i)=>{return {hero:heroOf(pl.hero),name:(pl.sid&&acctNameOf(pl.sid))||pl.name||('玩家 '+(i+1)),hp:(i===(pk.mySlot||0)&&vs)?Math.max(0,vs.hp||0):Math.max(0,(pl&&pl.hp)||0),ended:!!pl.left,slot:i}});
  if(!ps.length)return '';
  const cell=ps.map((x,i)=>{
    const hero=x.hero||HEROES[0];
    return '<div class="v-dueler" data-duel="'+x.slot+'" style="--fx1:'+hero.fx[0]+';--fx2:'+hero.fx[1]+'">'+
      '<i class="dv-sword"></i><i class="dv-shield"></i><span class="dv-cmb"></span><div class="dv-av" style="'+heroBg(hero)+'"></div>'+
      '<div class="dv-nm">'+esc(x.name)+'</div><div class="dv-hp"><i style="width:'+x.hp+'%"></i></div>'+
      '<div class="dv-tag">'+(x.ended?'已倒下':'⚔ 攻击 / 🛡 防御')+'</div>'+(i<ps.length-1?'<span class="dv-vs">⚔</span>':'')+'</div>';
  }).join('');
  return '<div class="v-duelstage" id="vDuelStage"><div class="v-duelcap">⚔ 峡谷对战 · 攻击 / 防御（上方战况）</div><div class="v-duelrow">'+cell+'</div><div class="dv-fight">FIGHT!</div></div>';
}
function vDuelSync(){
  const stage=$('#vDuelStage');if(!stage||!pk)return;
  const local=isLocalSim()&&vsList?vsList:null;
  Array.prototype.forEach.call(stage.querySelectorAll('[data-duel]'),function(el){
    const i=+el.dataset.duel,st=local&&local[i],rp=!local&&pk.roomData&&pk.roomData.players&&pk.roomData.players[i],hp=st?Math.max(0,st.hp||0):(!local&&i===(pk.mySlot||0)&&vs?Math.max(0,vs.hp||0):(rp?Math.max(0,rp.hp||0):null));
    if(hp==null)return;
    const bar=el.querySelector('.dv-hp i');if(bar)bar.style.width=hp+'%';
    const tag=el.querySelector('.dv-tag');if(tag)tag.textContent=(st&&st.ended)?'已倒下':(hp<=0?'已倒下':'⚔ 攻击 / 🛡 防御');
  });
}
/* v20261213d：拳皇式战况表现——攻击位移 / 受击抖动 / 冲击波 / 飘伤害值 / 防御成功值 / 连击数 */
function vDuelPop(el,text,cls){
  if(!el)return null;
  const p=document.createElement('b');
  p.className='dv-pop '+(cls||'');p.textContent=text;
  const _oldZ=el.style.zIndex;el.style.zIndex='14';
  el.appendChild(p);
  setTimeout(function(){try{p.remove();el.style.zIndex=_oldZ}catch(e){}},980);
  return p;
}
function vDuelImpact(el){
  if(!el)return;
  const i=document.createElement('i');i.className='dv-impact';
  el.appendChild(i);
  setTimeout(function(){try{i.remove()}catch(e){}},460);
}
function vDuelVal(type,val){
  if(typeof val==='number'&&isFinite(val))return Math.max(0,Math.round(val));
  return type==='cut'?20:(type==='miss'||type==='def')?15:10;
}
function vDuelFx(simI,type,val,combo){
  const stage=$('#vDuelStage');if(!stage)return;
  const i=(typeof simI==='number'&&simI>=0)?simI:(isLocalSim()?0:((pk&&pk.mySlot)||0));
  const all=Array.prototype.slice.call(stage.querySelectorAll('[data-duel]'));
  if(!all.length)return;
  const me=stage.querySelector('[data-duel="'+i+'"]');
  const others=all.filter(function(el){return el!==me});
  const v=vDuelVal(type,val);
  const shake=function(){stage.classList.remove('dv-shake');void stage.offsetWidth;stage.classList.add('dv-shake');setTimeout(function(){try{stage.classList.remove('dv-shake')}catch(e){}},400)};
  const hurt=function(el,ms){if(!el)return;el.classList.remove('dv-hurt');void el.offsetWidth;el.classList.add('dv-hurt');setTimeout(function(){try{el.classList.remove('dv-hurt')}catch(e){}},ms||520)};
  const drain=function(el){if(!el)return;const bar=el.querySelector('.dv-hp i');if(bar){bar.classList.remove('dv-drain');void bar.offsetWidth;bar.classList.add('dv-drain');setTimeout(function(){try{bar.classList.remove('dv-drain')}catch(e){}},520)}};
  if(type==='atk'){
    if(me){me.classList.remove('dv-atk');void me.offsetWidth;me.classList.add('dv-atk');setTimeout(function(){try{me.classList.remove('dv-atk')}catch(e){}},700)}
    if(me&&combo>=2){const cb=me.querySelector('.dv-cmb');if(cb){cb.textContent='×'+combo;cb.classList.remove('on');void cb.offsetWidth;cb.classList.add('on')}}
    others.forEach(function(o,k){
      setTimeout(function(){hurt(o,520);vDuelPop(o,'−'+v,'dmg');vDuelImpact(o);drain(o)},80+k*50);
    });
    shake();
  }else if(type==='def'){
    if(me){me.classList.remove('dv-def');void me.offsetWidth;me.classList.add('dv-def');setTimeout(function(){try{me.classList.remove('dv-def')}catch(e){}},760)}
    vDuelPop(me,'防御成功 +'+v,'block');
  }else if(type==='miss'){
    hurt(me,520);vDuelPop(me,'受创 −'+v,'hurt');vDuelImpact(me);drain(me);shake();
  }else if(type==='timecut'){
    hurt(me,520);vDuelPop(me,'−'+v+'s','hurt');shake();
  }else if(type==='cut'||type==='heal'){
    if(me){me.classList.remove('dv-def');void me.offsetWidth;me.classList.add('dv-def');setTimeout(function(){try{me.classList.remove('dv-def')}catch(e){}},900)}
    vDuelPop(me,'+'+v+' HP','block');
  }
}
function vPlayHTML(){
  if(isLocalSim()){
    let h=vTitleHTML()+'<div class="vo-panel" style="margin-bottom:10px;display:flex;align-items:center;gap:8px;flex-wrap:wrap"><div class="v-hint" style="flex:1;min-width:220px">📱 本机 <b style="color:#ffd76a">'+(vsList?vsList.length:pk.count)+' 人同屏同时 PK</b>：全员固定并排，点击各自分区作答；倒计时同步，全员完成后统一结算。</div><button class="vo-btn ghost" data-vact="mute" style="padding:6px 12px;font-size:12px">'+(pkMuted?'🔇 音效关':'🔊 音效开')+'</button><button class="vo-btn v-fullscreen-exit" data-vact="fullscreen" title="退出全屏不会结束对局，随时可切回" style="padding:8px 14px;font-size:13px;font-weight:700;border:2px solid #ffd76a;background:rgba(240,198,116,.16);color:#fff5cf;min-height:36px">⛶ '+(document.fullscreenElement||document.body.classList.contains('v-focusmode')?'退出全屏':'全屏对战')+'</button><button class="vo-btn ghost" data-vact="abort" title="结束本局并回到大厅（会二次确认）" style="padding:6px 12px;font-size:12px">✕ 撤离</button></div><div class="v-simgrid" style="--sim-count:'+(vsList?vsList.length:pk.count)+'">';
    vsList.forEach((s,i)=>{h+=vSimPlayerHTML(i)});
    return h+'</div>';
  }
  const me=pk.players[pk.cur],hero=heroOf(me.hero);
  return vTitleHTML()+'<div class="vo-panel" style="margin-bottom:10px"><div class="v-turnbar"><div class="av" style="'+heroBg(hero)+'"></div>'+
    '<b style="color:#ffd76a">玩家 '+(pk.cur+1)+' · '+esc((me.sid&&(acctNameOf(me.sid)||me.name))||hero.name)+'</b><span class="v-meta">'+hero.name+' · 词序 '+me.seed+'</span>'+
    '<button class="vo-btn ghost" data-vact="mute" style="padding:6px 12px;font-size:12px">'+(pkMuted?'🔇 音效关':'🔊 音效开')+'</button>'+
    '<button class="vo-btn ghost" data-vact="mission" style="padding:6px 12px;font-size:12px">📋 任务</button>'+
    '<button class="vo-btn ghost" data-vact="hint" style="padding:6px 12px;font-size:12px">🔊 请求提示</button>'+
    '<button class="vo-btn ghost" data-vact="abort" style="margin-left:auto;padding:6px 12px;font-size:12px">✕ 撤离</button></div>'+
    '<div class="v-hud" id="vhud">'+vHudHTML()+'</div></div>'+
    '<div class="vo-panel" id="vplay">'+(vMode==="match"?vMatchHTML():vAudioHTML())+'</div>';
}
function vSimPlayerHTML(i){
  const old=vs;vs=vsList[i];simRenderIndex=i;
  const p=pk.players[i],hero=heroOf(p.hero),body=vMode==="match"?vMatchHTML():vAudioHTML();
  simRenderIndex=-1;vs=old;
  return '<section class="v-simplayer '+(vsList[i].ended?'ended':'')+'" data-simplayer="'+i+'"><div class="v-simhead"><div class="av" style="'+heroBg(hero)+'"></div><div><b>玩家 '+(i+1)+' · '+esc((p.sid&&(acctNameOf(p.sid)||p.name))||hero.name)+'</b><br><small>'+hero.name+' · 词序 '+esc(p.seed)+' · '+hero.skill+'</small></div><span class="vo-badge '+(vsList[i].ended?'g':'')+'" style="margin-left:auto">'+(vsList[i].ended?'已完成':'作战中')+'</span></div><div class="v-hud" id="vhud-'+i+'">'+vSimHudHTML(i)+'</div><div class="v-simbody" id="vplay-'+i+'">'+body+'</div></section>';
}
function vSimHudHTML(i){const old=vs;vs=vsList[i];const h=vHudHTML();vs=old;return h}
function vHudHTML(){
  const lim=vsLimit(vs),used=Math.max(0,vNow()-vs.t0),left=Math.max(0,lim-used),urgent=left<=60000;
  const slot=isLocalSim()?Math.max(0,vsSlot(vs)):-1,hhero=heroSkillHero(slot),hcls=hhero?HERO_CLASSES[hhero.cls]:null;
  return '<div class="st"><small>HP</small><b>'+vs.hp+'</b></div><div class="v-hp"><i style="width:'+Math.max(0,vs.hp)+'%"></i><span>'+vs.hp+'</span></div>'+
    '<div class="st"><small>命中</small><b>'+vs.hit+'</b></div><div class="st combo"><small>连击</small><b>'+vs.combo+'</b></div>'+
    '<div class="st skill" title="职业技能：对口题型答对额外战功；每局 1 次护盾（失误不扣 HP）；连续答对 45 个则己方恢复 20 生命值（上限 100）；单局上限 '+(HERO_SKILL_CAP)+' 战功"><small>技·'+(hcls?hcls.short:'能')+'</small><b>'+(vs.skillCoin||0)+'</b>'+(vs.shieldLeft?'<i class="sk-sh">盾</i>':'')+'</div>'+
    '<div class="st" title="'+('每轮限时 '+pkLimitText()+'，超时自动结束')+'"><small>剩余</small><b style="'+(urgent?'color:#ff6b6b;animation:vblink 1s infinite':'')+'">'+vfmt(left)+'</b></div>'+
    '<div class="st"><small>进度</small><b>'+Math.round(vs.done/vs.total*100)+'%</b></div>';
}
/* v20261214a：进阶版词条是「stress n.压力；忧虑；紧张」，两栏都像中文，无法配对。
   左栏只显示英文词头，右栏只显示中文释义（含派生链），原句放 title 里备查。 */
function vDispEn(w){
  const raw=String((w&&w[0])||'');
  if(vVer!=='adv')return raw;
  /* 先截到第一个中日韩/全角标点之前，再剥掉词性缩写与括号注释 */
  const cut=raw.search(/[\u4e00-\u9fa5\u3000-\u303f\uff00-\uffef]/);
  let head=(cut>=0?raw.slice(0,cut):raw);
  if(cut>=0)head=head.replace(/\([^)]*\)/g,' ');
  head=head.replace(/\b(n|v|vt|vi|adj|adv|prep|conj|pron|num|art|int|aux|abbr)\b\.?/gi,' ')
    .replace(/[^A-Za-z0-9'’\-\s\.\/&]/g,' ')
    .replace(/[\s\.&\/\-]+$/,'').replace(/\s+/g,' ').trim();
  return head||raw;
}
function vDispCn(w){
  const raw=String((w&&w[2])||'');
  if(vVer!=='adv')return raw;
  let out=raw.replace(/[A-Za-z][A-Za-z0-9'’\.\-\/]*/g,' ')
    .replace(/[&\\|<>_=+*#@$%^~`]+/g,' ')
    .replace(/\s*→\s*/g,' → ')
    .replace(/(\s*→\s*)+/g,' → ')
    .replace(/→\s*([；;，,])/g,'$1')
    .replace(/^[\s；;，,、。·→]+/,'')
    .replace(/[\s；;，,、。·→]+$/,'')
    .replace(/\s+/g,' ').trim();
  return out.length>=2?out:raw;
}
/* 文字越长字号越小，保证在固定格子里不裁字 */
function vTileSizeCls(t){
  const str=String(t||'');let w=0;
  for(let i=0;i<str.length;i++){w+=(str.charCodeAt(i)>255?2:1)}
  return w>32?' xxs':(w>18?' xs':'');
}
function vMatchHTML(){
  const lh=vVer==="adv"?"▸ 英文提示词":(vVer==="book"?"▸ 课本单词":"▸ 英文目标"),rh=vVer==="adv"?"▸ 中文释义 / 派生":(vVer==="book"?"▸ 中文释义":"▸ 中文情报");
  let h='<div class="v-cols'+(vs._waveNew?' v-wavein':'')+'"><div class="v-col"><div class="v-head">'+lh+'</div>';
  vs.wave.forEach(w=>{
    const t=vDispEn(w);
    h+='<div class="v-tile en'+vTileSizeCls(t)+(vs.doneIds[w[0]]?" done":(vs.selEn===w[0]?" sel":""))+'" data-vact="en" data-pi="'+(isLocalSim()?simRenderIndex:-1)+'" data-w="'+esc(w[0])+'" title="'+esc(w[0])+'">'+esc(t)+(vVer!=="adv"&&w[1]?' <span class="ph">['+esc(w[1])+']</span>':"")+'</div>';
  });
  h+='</div><div class="v-col"><div class="v-head">'+rh+'</div>';
  vs.waveCn.forEach(w=>{
    const t=vDispCn(w);
    h+='<div class="v-tile'+vTileSizeCls(t)+(vs.doneIds[w[0]]?" done":(vs.selCn===w[0]?" sel":""))+'" data-vact="cn" data-pi="'+(isLocalSim()?simRenderIndex:-1)+'" data-w="'+esc(w[0])+'" title="'+esc(w[0]+' '+w[2])+'">'+esc(t)+'</div>';
  });
  return h+'</div></div>';
}
function vAudioHTML(){
  let h='<div style="text-align:center;padding:8px 0"><div class="v-speaker" data-vact="spk" data-pi="'+(isLocalSim()?simRenderIndex:-1)+'" data-w="'+esc(vs.q.item[0])+'">🔊</div><div class="v-meta" style="margin-top:8px">点喇叭播放 · '+(vVer==="adv"?"听音选派生":"听音辨义")+'</div></div><div class="v-opts">';
  vs.q.opts.forEach(w=>{h+='<div class="v-opt'+(vs.q.answered?(w[0]===vs.q.item[0]?" good":(vs.q.picked===w[0]?" bad":"")):"")+'" data-vact="opt" data-pi="'+(isLocalSim()?simRenderIndex:-1)+'" data-w="'+esc(w[0])+'">'+esc(w[2])+'</div>'});
  return h+'</div>';
}
function meRow(p,i,rw,unlock){
  const hero=heroOf(p.hero),badSync=p.syncOk===false,ok=p.acc>=80&&p.win!==false&&!p.timeout&&!badSync&&!p.left;
  return '<div style="display:flex;align-items:center;gap:8px;padding:7px 9px;border:1px solid '+(ok?'rgba(240,198,116,.5)':'rgba(255,255,255,.12)')+';border-radius:8px;margin-bottom:6px;background:rgba(0,0,0,.2)">'+
    '<span class="mrow-av" style="'+heroBg(hero)+'"></span><div style="flex:1"><div style="font-size:12px;font-weight:800;color:#fff5cf">'+(i+1)+'. '+esc(p.name||'玩家')+' · '+hero.name+(p.left?'（已退出）':'')+'</div>'+
    '<div class="v-meta">准确率 '+(typeof p.acc==='number'?p.acc+'%':'—')+' · 用时 '+vfmt(p.timeMs||0)+(p.timeout?' · <b style="color:#ff6b6b">⏰超时</b>':'')+(badSync?' · <b style="color:#ff9a8a">未同时开赛</b>':'')+(typeof p.syncSkew==='number'&&p.syncSkew?' · 开赛偏差 '+(p.syncSkew/1000).toFixed(1)+'s':'')+' · 词序 '+esc(p.seed||'—')+(rw?' · <b style="color:#ffd76a">+'+rw+' 积分</b>':'')+(unlock?' · <b style="color:#8dff9a">下一关已解锁</b>':'')+'</div></div>'+
    '<span class="vo-badge '+(ok?'g':'r')+'">'+(badSync?'⛔无效':(p.timeout?'⏰超时':(ok?'达标':'未达标')))+'</span></div>';
}
function vInterimHTML(){
  const me=pk.players[pk.cur],hero=heroOf(me.hero),ok=me.acc>=80&&me.win!==false&&!me.timeout&&me.syncOk!==false;
  let h=vTitleHTML()+'<div class="vo-panel"><div class="vo-sub">▸ 本局战报 · 玩家 '+(pk.cur+1)+'</div>'+
    '<div style="text-align:center;margin-bottom:10px"><div class="v-interim-face" style="'+heroBg(hero)+'"></div><h3 style="color:#ffd76a;margin:4px 0">'+hero.name+'</h3></div>'+
    '<div class="v-stats" style="text-align:center">准确率 <b>'+me.acc+'%</b> ｜ 用时 <b>'+vfmt(me.timeMs)+'</b> ｜ 命中 <b>'+me.hit+'/'+me.total+'</b> ｜ 词序 <b>'+me.seed+'</b></div>';
  if(me.timeout)h+='<div class="v-unlock" style="border-color:#ff6b6b;color:#ffb0a5">⏰ 本轮用时达到上限（'+pkLimitText()+'），已自动结束，本轮不计入排名。</div>';
  if(me.syncOk===false){
    h+='<div class="v-unlock" style="border-color:#ff6b6b;color:#ffb0a5">⛔ 本机未在统一时刻开赛（偏差 '+(Math.abs(me.syncSkew||0)/1000).toFixed(1)+' 秒），本局无效：不加积分、不解锁。</div>';
  }
  if(pk.mode==='net'){
    h+='<div class="v-unlock">'+(me.syncOk===false?'⛔ 成绩已提交，但本局判为无效':(me.timeout?'⏰ 超时成绩已提交，无法参与排名':(ok?'✅ 成绩已提交，等待其他召唤师…':'⚠ 准确率未达 80%，已提交但无法参与排名')))+'</div>';
    const rs=pk.roomData&&pk.roomData.players?pk.roomData.players:[];
    rs.forEach((p,i)=>{h+=meRow(p,i)});
    h+='<div style="text-align:center;margin-top:10px"><button class="vo-btn ghost" data-vact="pkRefresh">🔄 刷新战况</button></div>';
  }else{
    h+='<div class="v-unlock">'+(me.timeout?'⏰ 超时，无法参与排名':(ok?'✅ 准确率 ≥80%，已参与排名':'⚠ 准确率未达 80%，无法参与排名'))+'</div>';
    h+='<div style="text-align:center;margin-top:10px">'+(pk.cur<pk.count-1?'<button class="vo-btn" data-vact="nextPlayer">▶ 下一位召唤师</button>':'<button class="vo-btn" data-vact="showResult">🏆 查看战绩</button>')+'</div>';
  }
  return h+'</div>';
}
function vResultHTML(){
  if(pk&&pk.mode==='solo')return vSoloResultHTML();
  heroGiftStep('result');
  const r=pkRanking(),me=pk.mode==='net'?pk.players[pk.mySlot||0]:pk.players[0];
  let h=vTitleHTML()+'<div class="vo-panel"><div class="vo-sub">▸ 最终战绩 · '+(pk.mode==='net'?'多设备：达标即解锁（≥80% 且 '+pkLimitText()+' 内完成）':'本机：所有达标者解锁并 +10（≥80% 且 '+pkLimitText()+' 内完成）')+'</div>';
  /* 获胜英雄登场：显示英雄名称、技能名与各自的标志性光环动画 */
  if(r.winners.length){
    h+='<div class="v-winners">';
    r.winners.forEach((p,i)=>{
      const hero=heroOf(p.hero);
      h+='<div class="v-winner '+(i?'runner':'')+' hero-'+hero.id+'" style="--fx1:'+hero.fx[0]+';--fx2:'+hero.fx[1]+'">'+
        '<div class="fx-ring"></div><div class="fx-ring r2"></div>'+
        '<i class="spark s1"></i><i class="spark s2"></i><i class="spark s3"></i><i class="spark s4"></i>'+
        '<div class="w-rank">'+(i?'🥈 亚军英雄':'👑 冠军英雄')+'</div>'+
        '<div class="w-emoji" style="'+heroBg(hero)+'"></div><div class="w-name">'+hero.name+'</div>'+
        '<div class="w-skill">标志技能 · '+hero.skill+'</div><div class="w-player">'+esc(p.name||'玩家')+'</div></div>';
    });
    h+='</div>';
  }
  h+='<div class="v-podium">';
  const order=[r.qualified[1],r.qualified[0],r.qualified[2]];
  [1,0,2].forEach((qi,idx)=>{
    const p=order[idx],cls=['p2','p1','p3'][idx];
    if(!p){h+='<div class="v-pod '+cls+'"><span class="av">👤</span><span class="rk">'+(idx===0?'🥈':idx===1?'👑':'🥉')+'</span><div class="nm">虚位以待</div><div class="sc">—</div></div>';return}
    const hero=heroOf(p.hero);
    h+='<div class="v-pod '+cls+'"><span class="av" style="'+heroBg(hero)+'"></span><span class="rk">'+(idx===0?'🥈':idx===1?'👑':'🥉')+'</span><div class="nm">'+esc(p.name||'玩家')+'</div><div class="sc">'+p.acc+'% · '+vfmt(p.timeMs)+'</div></div>';
  });
  h+='</div>';
  const net=pk.mode==='net';
  const sc=pkScoring(r);
  const meOk=!!(me&&typeof me.acc==='number'&&me.acc>=80&&me.win!==false&&!me.timeout);
  const myRank=net?r.winners.findIndex(w=>me&&w.sid===me.sid):-1;
  let info;
  if(net){
    const badSync=!!(me&&me.syncOk===false);
    const myRw=(vLast&&vLast.reward)||0;
    if(badSync){
      info='⛔ <b>本局未在同一时刻开赛</b>（偏差 '+(Math.abs(me.syncSkew||0)/1000).toFixed(1)+' 秒）· <b>本局无效</b>：不加积分、不解锁下一关。<br><span style="opacity:.85">规则：无论几人 PK 都必须同时计时，未同时开赛的成绩一律作废。</span>';
    }else if(!meOk){
      info='⚠ 本局未达标：需准确率 ≥80% 且在 '+pkLimitText()+' 内完成。下一关未解锁，本局不加积分。';
      info+='<br><span style="opacity:.85">本局达标 '+r.qualified.length+' 人'+(r.winners.length?(' · 最快 '+(r.winners[0].acc||0)+'% / '+vfmt(r.winners[0].timeMs||0)):'')+'</span>';
    }else{
      info='🏆 本局达标（准确率 ≥80% 且 '+pkLimitText()+' 内完成）· <b>下一关已解锁</b>！<br>✨ PK 积分：<b>+'+myRw+' 分</b> · 所有达标者均解锁并加分，用时只用于排名。';
      info+='<br><span style="opacity:.85">本局达标 '+r.qualified.length+' 人'+(r.winners.length?(' · 最快 '+(r.winners[0].acc||0)+'% / '+vfmt(r.winners[0].timeMs||0)):'')+'</span>';
    }
  }else{
    const rows=(vLast&&vLast.rows)||[],got=rows.filter(x=>x.reward),unl=rows.filter(x=>x.unlock);
    info=(unl.length?'🏆 <b>'+unl.length+' 名召唤师达标晋级</b> · 下一关已解锁（记在各自账号）！':'⚠ 无人达到 80%，下一关未解锁')
      +(got.length?'<br>✨ '+got.map(x=>esc(x.name||'玩家')+' +'+x.reward+'（达标奖励）').join(' ｜ ')+'，积分已记入各自账号。':'<br>本局不加积分。')
      +'<br><span style="opacity:.85">准确率 ≥80% 且 '+pkLimitText()+' 内完成的所有玩家均解锁并 +10 分。</span>';
  }
  h+='<div class="vk-comm vk-result">🔊 '+(meOk?VK_COMMS.praise[0]:VK_COMMS.cheer)+'</div>';
  h+='<div class="v-unlock">'+info+'</div>';
  /* 明细：本机按账号显示各自奖励 */
  const lrows=(vLast&&vLast.rows)||[];
  r.src.forEach((p,i)=>{
    const row=lrows.filter(x=>x.sid&&x.sid===p.sid)[0]||null;
    h+=meRow(p,i,row&&row.reward,row&&row.unlock);
  });
  h+='<div class="v-opts-bar" style="justify-content:center"><button class="vo-btn" data-vact="pkAgain">⚔ 再战一局</button><button class="vo-btn ghost" data-vact="backLobby">◀ 返回英雄大厅</button></div>';
  h+='</div>';
  return h;
}

/* ---------- 战斗引擎 ---------- */
function freshBattle(seed,cap){const u=VD()[vUnit];let pool=u.words;if(cap&&pool.length>cap)pool=shuffle(pool).slice(0,cap);return {hp:100,score:0,combo:0,bestCombo:0,hit:0,miss:0,done:0,total:pool.length,queue:shuffle(pool),wave:[],waveCn:[],doneIds:{},wordMiss:{},selEn:null,selCn:null,firstHit:false,q:null,t0:vNow(),seed:seed,ended:false,timeout:false,skillCoin:0,shieldLeft:1,ultCount:0,tBonus:0,skillPaid:false}}
function vStart(){
  stopVTimer();
  if(pk.mode==='local'){
    pkMuted=false; // 本机 PK 每局自动打开音效
    const t0=vNow(); // 全员同一时间轴，天然同时计时
    vsList=pk.players.map((p,i)=>{p.seed=seedCode();const s=freshBattle(p.seed);s.t0=t0;s._slot=i;return s});
    vs=vsList[0];vPhase="play";
    vsList.forEach((s,i)=>{vs=s;if(vMode==="match")vNextWave();else vNextQ()});
  }else{
    vsList=null;const me=pk.players[pk.cur];me.seed=seedCode();vs=freshBattle(me.seed,pk.mode==='solo'?SOLO_WORDS:0);
    /* 计时锚点 = 房间统一开赛时刻：所有人剩余时间、用时口径完全一致 */
    const anchor=(pk.roomData&&pk.roomData.startAt)?pk.roomData.startAt:null;
    if(anchor)vs.t0=anchor;
    vPhase="play";
    if(vMode==="match")vNextWave();else vNextQ();
  }
  vTimer=setInterval(()=>{
    if(vPhase!=="play")return;
    if(isLocalSim()){
      vsList.forEach((s,i)=>{if(!s.ended&&vNow()-s.t0>=vsLimit(s))vEnd(false,true,i)});
      vsList.forEach((s,i)=>{const el=$("#vhud-"+i);if(el)el.innerHTML=vSimHudHTML(i)});
    }else{
      if(!vs||vs.ended)return;
      if(vNow()-vs.t0>=vsLimit(vs)){vEnd(false,true);return}
      const el=$("#vhud");if(el)el.innerHTML=vHudHTML();
    }
  },500);
  render();window.scrollTo(0,0);
  setTimeout(function(){try{vSimReflow()}catch(e){}},110);
  setTimeout(function(){try{vSimReflow()}catch(e){}},380);
  if(pk.mode==='local')vEnterFullscreen(); // 2/3 人均强制全屏，浏览器拒绝时用铺满兼容模式
  vGuardPush();                            // 防手机侧滑/返回键把对局直接退掉
  startPkBattleAudio();showPkStartFlash();
}
const VWAVE_MAX=10;
/* 同屏：按面板实际可用高度算「一屏能放几行」，行数×2 = 本帧单词数；
   这样每格单词自动铺满整框，玩家不用再滚动/拉动，答完一帧直接翻下一帧。 */
function vSimWaveCap(){
  try{
    let body=document.querySelector('[data-simplayer="0"] .v-simbody');
    if(!body)body=document.getElementById('vplay');   /* 多设备：本人作答区 */
    if(body&&body.clientHeight>80){
      const col=body.querySelector('.v-col');
      const tile=body.querySelector('.v-tile');
      const head=body.querySelector('.v-head');
      const tcs=tile?window.getComputedStyle(tile):null;
      const fs=tcs?(parseFloat(tcs.fontSize)||12):12;
      const lh=tcs?(parseFloat(tcs.lineHeight)||fs*1.2):fs*1.2;
      const n=(isLocalSim()&&vsList&&vsList.length)||1;
      /* 每格至少要放得下两行字；3 人同屏列更窄，留三行余量，避免中文释义被裁掉 */
      const need=Math.max(26,Math.ceil(lh*(n>=3?3:2)+8));
      const hh=(head&&head.getBoundingClientRect().height)||16;
      const cs=col?window.getComputedStyle(col):null;
      const gap=(cs&&(parseFloat(cs.rowGap)||parseFloat(cs.gap)))||6;
      const colH=(col&&col.clientHeight)||body.clientHeight;
      const rows=Math.max(2,Math.floor((colH-hh-2+gap)/(need+gap)));
      return Math.max(3,Math.min(VWAVE_MAX,rows));
    }
  }catch(e){}
  const vh=(window.visualViewport&&window.visualViewport.height)||window.innerHeight||720;
  const rows=Math.max(2,Math.min(7,Math.floor((vh*0.64-86)/46)));
  return Math.max(3,Math.min(VWAVE_MAX,rows));
}
function vNextWave(){
  if(vs.done>=vs.total)return vEnd(true);
  const cap=vSimWaveCap();
  /* 队列里可能残留已答过的词（历史数据 / 旧逻辑加的词），必须先剔掉，否则会渲染成点不动的「已消灭」格 */
  const pool=shuffle((vs.queue||[]).filter(w=>!vs.doneIds[w[0]])),pick=[],rest=[],seen={};
  for(const w of pool){const key=vDispCn(w);if(pick.length<cap&&!seen[key]){seen[key]=1;pick.push(w)}else rest.push(w)}
  while(pick.length<cap&&rest.length)pick.push(rest.shift());
  if(!pick.length){vs.queue=[];return vEnd(true)}
  vs.wave=pick;vs.waveCn=shuffle(vs.wave);vs.queue=rest;vs.selEn=null;vs.selCn=null;vs._waveNew=true;vPaint();
}
/* 首屏渲染后按真实高度校正一次帧容量（开局还没答过题时才重发牌，不影响成绩） */
function vSimReflow(){
  if(vPhase!=='play')return false;
  const cap=vSimWaveCap();let changed=false;
  const arr=isLocalSim()?(vsList||[]):(vs?[vs]:[]);
  arr.forEach(function(s){
    if(!s||s.ended||s.done>0)return;
    if(!s.wave||!s.wave.length||s.wave.length===cap)return;
    const left=s.wave.filter(function(w){return !s.doneIds[w[0]]});
    s.queue=shuffle(left.concat(s.queue||[]));
    s.wave=[];s.waveCn=[];
    const keep=vs;vs=s;vNextWave();vs=keep;
    changed=true;
  });
  if(changed){try{render()}catch(e){}}
  return changed;
}
function vPaint(){
  vDuelSync();
  if(isLocalSim()){
    const i=vsSlot(vs),hud=$("#vhud-"+i),pl=$("#vplay-"+i);
    if(hud)hud.innerHTML=vHudHTML();
    if(pl){simRenderIndex=i;pl.innerHTML=vMode==="match"?vMatchHTML():vAudioHTML();simRenderIndex=-1}
    if(vs)vs._waveNew=false;
    return;
  }
  const hud=$("#vhud"),pl=$("#vplay");if(hud)hud.innerHTML=vHudHTML();if(pl)pl.innerHTML=vMode==="match"?vMatchHTML():vAudioHTML();
  if(vs)vs._waveNew=false;
}
/* v20261215a：同一关同一单词累计答错 2 次 → 不再追加复习词，只做时间攻防与语音提示 */
function vPenaltyWord(word,simI){
  if(!vs||!word)return;
  vs.wordMiss=vs.wordMiss||{};
  const n=(vs.wordMiss[word]||0)+1;vs.wordMiss[word]=n;
  if(n%2===0)vWrong2TimeCut(simI);
}
/* 同屏多人：提示写进各自玩家卡片底部，不再用一个全局 toast 互相刷掉 */
function vToast(msg,simI){
  if(!isLocalSim()||typeof simI!=='number'||simI<0)return toast(msg);
  const card=document.querySelector('[data-simplayer="'+simI+'"]');
  if(!card)return toast(msg);
  let el=card.querySelector('.v-simtoast');
  if(!el){el=document.createElement('div');el.className='v-simtoast';card.appendChild(el)}
  const hudEl=card.querySelector('.v-hud');
  if(hudEl)el.style.top=(hudEl.offsetTop+hudEl.offsetHeight+4)+'px';
  el.textContent=msg;el.classList.add('on');
  clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),1700);
}
/* ---------- 双向配对：先点英文、先点中文都可以 ---------- */
function vTileOf(simI,a,w){
  const root=isLocalSim()?document.querySelector('[data-simplayer="'+simI+'"]'):document;
  return root?root.querySelector('[data-vact="'+a+'"][data-w="'+CSS.escape(w)+'"]')||null:null;
}
function vPressTile(el){
  if(!el)return;el.classList.remove('v-press');void el.offsetWidth;el.classList.add('v-press');
  setTimeout(()=>{try{el.classList.remove('v-press')}catch(e){}},300);
}
function vPickEn(id){
  if(vs.ended||vs.doneIds[id])return;
  const simI=isLocalSim()?vsSlot(vs):-1;
  /* 已经先选了中文：这次点英文就是提交答案 */
  if(vs.selCn!=null)return vJudge(id,vs.selCn,simI);
  vs.selEn=id;vSpeak(id,simI);vBeep(700,.05);vPaint();
  vPressTile(vTileOf(simI,'en',id));
}
function vPickCn(id){
  if(vs.ended||vs.doneIds[id])return;
  const simI=isLocalSim()?vsSlot(vs):-1;
  /* 没有选中英文：把这一项当作先选中的中文，等英文来配 */
  if(vs.selEn==null){
    vs.selCn=id;vBeep(760,.05);vPaint();
    vPressTile(vTileOf(simI,'cn',id));
    vToast('已选中文，再点左侧对应英文即可',simI);
    return;
  }
  vJudge(vs.selEn,id,simI);
}
function vJudge(enId,cnId,simI){
  const battle=vs;
  const enEl=vTileOf(simI,'en',enId),cnEl=vTileOf(simI,'cn',cnId);
  vs.selEn=null;vs.selCn=null;
  if(enId===cnId){
    vs.doneIds[enId]=true;vs.hit++;recordHit();vs.combo++;vs.bestCombo=Math.max(vs.bestCombo,vs.combo);
    const gain=100+(vs.combo-1)*20;vs.score+=gain;vs.done++;
    if(enEl)enEl.classList.add('v-hit');if(cnEl)cnEl.classList.add('v-hit');
    vFxHit(simI,cnEl||enEl,gain,vs.combo);
    vToast("✔ 已消灭 ["+enId+"] +"+gain,simI);
    if(vs.combo>0&&vs.combo%COMBO_CUT_AT===0)vComboHeal(simI);
    heroSkillHit(vs,simI,"match");
    setTimeout(()=>{vs=battle;if(vs.ended)return;if(vs.done>=vs.total)vEnd(true,false,simI);else if(!vs.wave.some(x=>!vs.doneIds[x[0]]))vNextWave();else vPaint()},350);
  }else{
    vs.miss++;recordMiss(enId);vPenaltyWord(enId,simI);
    const shielded=heroSkillShield(vs,simI);
    if(!shielded)vs.combo=0;
    if(!shielded)vs.hp-=15;
    vs._err={en:enId,cn:cnId};
    vFxMiss(simI,enEl,cnEl,shielded);
    vPaint();
    const en1=vTileOf(simI,'en',enId),cn1=vTileOf(simI,'cn',cnId);
    if(en1)en1.classList.add("err");if(cn1)cn1.classList.add("err");
    setTimeout(()=>{vs=battle;if(vs.ended)return;vs._err=null;if(vs.hp<=0)vEnd(false,false,simI);else vPaint()},420);
    const hud=(simI>=0?$("#vhud-"+simI):null)||$("#vhud");if(hud)hud.innerHTML=vHudHTML();
    vToast("✖ 配对失败 -15 HP"+(shielded?"（护盾已吸收）":""),simI);
  }
}
/* ---------- 战斗特效引擎（动画 + 合成音效，不依赖额外音频文件） ---------- */
function vFxLayer(simI){
  if(isLocalSim()){
    const i=(typeof simI==='number'&&simI>=0)?simI:vsSlot(vs);
    const card=i>=0?document.querySelector('[data-simplayer="'+i+'"]'):null;
    if(card){
      let l=null;for(let k=0;k<card.children.length;k++){const c=card.children[k];if(c.classList&&c.classList.contains('v-fx')){l=c;break}}
      if(!l){l=document.createElement('div');l.className='v-fx';card.appendChild(l)}
      return l;
    }
  }
  const host=document.fullscreenElement||document.body;
  let l=document.getElementById('vfxGlobal');
  if(!l||l.parentElement!==host){
    if(l&&l.parentElement)l.parentElement.removeChild(l);
    l=document.createElement('div');l.id='vfxGlobal';l.className='v-fx global';host.appendChild(l);
  }
  return l;
}
function vFxXY(layer,el){
  const lr=layer.getBoundingClientRect();
  if(!lr.width&&!lr.height)return{x:0,y:0};
  if(!el)return{x:lr.width/2,y:lr.height*0.42};
  const r=el.getBoundingClientRect();
  return{x:Math.max(8,Math.min(lr.width-8,r.left-lr.left+r.width/2)),y:Math.max(8,Math.min(lr.height-8,r.top-lr.top+r.height/2))};
}
function vFxNode(layer,x,y,html,life){
  const w=document.createElement('div');w.className='v-fx-el';w.style.left=x+'px';w.style.top=y+'px';
  if(html)w.innerHTML=html;layer.appendChild(w);
  setTimeout(()=>{try{w.remove()}catch(e){}},life||1200);
  return w;
}
function vFxBurst(layer,x,y,good){
  const w=vFxNode(layer,x,y,'<i class="v-burst '+(good?'good':'bad')+'"></i>',760);
  for(let i=0;i<8;i++){
    const a=Math.PI*2*i/8+Math.random()*.55,d=34+Math.random()*30;
    const n=document.createElement('i');n.className='v-spark '+(good?'good':'bad');
    n.style.setProperty('--dx',(Math.cos(a)*d).toFixed(1)+'px');n.style.setProperty('--dy',(Math.sin(a)*d).toFixed(1)+'px');
    w.appendChild(n);
  }
  return w;
}
function vFxFloat(layer,x,y,text,bad){
  return vFxNode(layer,x,y-16,'<b class="v-float'+(bad?' bad':'')+'">'+text+'</b>',1000);
}
function vFxBanner(layer,main,sub,cls){
  const lr=layer.getBoundingClientRect();
  return vFxNode(layer,Math.max(70,lr.width/2),Math.max(52,lr.height*0.24),
    '<div class="v-banner '+(cls||'')+'"><b>'+main+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</div>',1360);
}
function vFxFlashCard(simI,cls,ms){
  if(!isLocalSim())return;
  const i=(typeof simI==='number'&&simI>=0)?simI:vsSlot(vs);
  const card=i>=0?document.querySelector('[data-simplayer="'+i+'"]'):null;
  if(!card)return;
  card.classList.remove(cls);void card.offsetWidth;card.classList.add(cls);
  setTimeout(()=>{try{card.classList.remove(cls)}catch(e){}},ms||620);
}
const VFX_COMBO={5:['UNSTOPPABLE','势不可挡'],8:['DOMINATING','主宰比赛'],10:['GODLIKE','超神']};
function vFxHit(simI,el,gain,combo){
  const layer=vFxLayer(simI);const xy=vFxXY(layer,el);
  vFxBurst(layer,xy.x,xy.y,true);
  vFxFloat(layer,xy.x,xy.y,'+'+gain,false);
  const first=!vs.firstHit;if(first)vs.firstHit=true;
  if(first)vFxBanner(layer,'FIRST BLOOD','首杀','blood');
  else if(VFX_COMBO[combo])vFxBanner(layer,VFX_COMBO[combo][0],VFX_COMBO[combo][1],'big comb');
  else if(combo>=2)vFxBanner(layer,'COMBO ×'+combo,'连击','combo');
  if(combo>=3){
    const root=isLocalSim()?document.querySelector('[data-simplayer="'+((typeof simI==='number'&&simI>=0)?simI:vsSlot(vs))+'"]'):document;
    const av=root?root.querySelector('.v-simhead .av, .v-turnbar .av'):null;
    if(av){const q=vFxXY(layer,av);vFxBurst(layer,q.x,q.y,true)}
  }
  vSfx('hit');if(first||combo>=2)vSfx('combo');
  const _dmg=10+Math.min(8,Math.max(0,combo||0))*2;
  vDuelFx(typeof simI==='number'&&simI>=0?simI:vsSlot(vs),'atk',_dmg,combo||0);
  vFxFlashCard(simI,'v-goodflash',620);
}
function vFxMiss(simI,enEl,cnEl,shielded){
  const layer=vFxLayer(simI);const xy=vFxXY(layer,cnEl||enEl);
  vFxBurst(layer,xy.x,xy.y,false);
  vFxFloat(layer,xy.x,xy.y,shielded?'盾':'−15',true);
  if(!shielded&&vs.bestCombo>=3)vFxBanner(layer,'MISS','连击中断','miss');
  vSfx(shielded?'block':'wrong');
  vDuelFx(typeof simI==='number'&&simI>=0?simI:vsSlot(vs),shielded?'def':'miss',15);
  vFxFlashCard(simI,'v-badflash',420);
}
function vFxBig(kind,simI){
  const layer=vFxLayer(simI);const lr=layer.getBoundingClientRect();
  const cx=lr.width/2||window.innerWidth/2,cy=(lr.height||window.innerHeight)*0.4;
  const box=document.createElement('div');
  box.innerHTML=kind==='ko'?'<div class="v-ko">K.O.<small>目标已倒下</small></div>'
    :(kind==='timeup'?'<div class="v-ko timeup">TIME UP<small>时间到</small></div>'
    :'<div class="v-ko victory">VICTORY<small>战斗胜利</small></div>');
  const ko=box.firstChild;ko.style.left=cx+'px';ko.style.top=cy+'px';layer.appendChild(ko);
  const vg=document.createElement('div');vg.className='v-vig'+(kind==='victory'?' gold':'');layer.appendChild(vg);
  setTimeout(()=>{try{ko.remove();vg.remove()}catch(e){}},1520);
}
function vNoise(dur,vol){
  if(pkMuted)return;
  try{
    AC=AC||new(window.AudioContext||window.webkitAudioContext)();
    if(AC.state==='suspended')AC.resume().catch(()=>{});
    const n=Math.max(1,Math.floor(AC.sampleRate*dur)),buf=AC.createBuffer(1,n,AC.sampleRate),d=buf.getChannelData(0);
    for(let i=0;i<n;i++){const k=1-i/n;d[i]=(Math.random()*2-1)*k*k}
    const src=AC.createBufferSource();src.buffer=buf;
    const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=1400;
    const g=AC.createGain();g.gain.setValueAtTime(vol,AC.currentTime);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+dur);
    src.connect(f);f.connect(g);g.connect(AC.destination);src.start();
  }catch(e){}
}
function vSfx(type){
  if(pkMuted)return;
  try{
    if(type==='hit'){playHitSfx();vNoise(.08,.045);pkTone(180,.1,.05,'square');pkTone(900,.06,.045,'triangle');pkTone(1350,.05,.03,'sine',.04)}
    else if(type==='block'){pkTone(1600,.07,.04,'square');pkTone(2400,.09,.03,'sine',.03);vNoise(.07,.028)}
    else if(type==='combo'){pkTone(680,.08,.05,'square');pkTone(900,.08,.05,'square',.08);pkTone(1200,.14,.055,'square',.16)}
    else if(type==='wrong'){vNoise(.2,.05);pkTone(150,.2,.06,'sawtooth');pkTone(72,.3,.05,'sine',.02)}
    else if(type==='ko'){vNoise(.4,.09);pkTone(58,.55,.09,'sine');pkTone(44,.65,.06,'sine',.06)}
    else if(type==='victory'){[523,659,784,1047,1319].forEach((f,i)=>pkTone(f,.24,.07,'triangle',i*.08))}
  }catch(e){}
}
function vNextQ(){
  if(vs.done>=vs.total)return vEnd(true);
  const u=VD()[vUnit],item=u.words[Math.floor(Math.random()*u.words.length)];
  const wrong=shuffle(u.words.filter(w=>w[0]!==item[0])).slice(0,3);
  vs.q={item:item,opts:shuffle([item].concat(wrong)),answered:false,picked:null};
  vPaint();if(!isLocalSim())setTimeout(()=>vSpeak(item[0]),250); // 同屏多人不自动抢播，由各玩家点自己的喇叭
}
function vPickOpt(id){
  if(vs.ended||vs.q.answered)return;
  const battle=vs,simI=isLocalSim()?vsSlot(vs):-1;
  vs.q.answered=true;vs.q.picked=id;
  if(id===vs.q.item[0]){vs.hit++;recordHit();vs.combo++;vs.bestCombo=Math.max(vs.bestCombo,vs.combo);vs.score+=120+vs.combo*20;vs.done++;vGood();vFxHit(simI,null,vs.score,vs.combo);vToast("✔ 命中目标 ["+vs.q.item[0]+"]",simI);if(vs.combo>0&&vs.combo%COMBO_CUT_AT===0)vComboHeal(simI);heroSkillHit(vs,simI,"audio")}
  else{vs.miss++;recordMiss(vs.q.item[0]);vPenaltyWord(vs.q.item[0],simI);const sh=heroSkillShield(vs,simI);if(!sh)vs.combo=0;if(!sh)vs.hp-=15;vBad();vToast("✖ 误击！目标为 ["+vs.q.item[0]+"]"+(sh?"（护盾已吸收）":""),simI)}
  vPaint();setTimeout(()=>{vs=battle;if(vs.ended)return;if(vs.hp<=0)vEnd(false,false,simI);else if(vs.done>=vs.total)vEnd(true,false,simI);else vNextQ()},battle.q.picked!==battle.q.item[0]?1100:650);
}
function vEnd(win,timedOut,simIndex){
  if(isLocalSim()){
    const i=Number.isInteger(simIndex)?simIndex:vsSlot(vs),s=vsList[i];
    if(!s||s.ended)return;s.ended=true;s.timeout=!!timedOut;
    const to=!!timedOut;if(to)win=false;
    const elapsed=Math.max(0,Math.min(vNow()-s.t0,vsLimit(s))),acc=s.hit+s.miss?Math.round(s.hit/(s.hit+s.miss)*100):0;
    Object.assign(pk.players[i],{acc:acc,timeMs:elapsed,hit:s.hit,miss:s.miss,done:s.done,total:s.total,win:win,timeout:to,combo:s.bestCombo,seed:s.seed});
    heroSkillPayout(s,i,!to);
    vSfx(to?'wrong':(s.hp<=0?'ko':'victory'));
    vFxBig(to?'timeup':(s.hp<=0?'ko':'victory'),i);
    if(to)toast('⏰ 玩家 '+(i+1)+' 超时，本轮不计入排名');
    if(vsList.every(x=>x.ended)){
      stopVTimer();pk.justDone=0;pkFinalize();return;
    }else{
      const card=document.querySelector('[data-simplayer="'+i+'"]'),hud=$("#vhud-"+i);
      if(card)card.classList.add("ended");if(hud)hud.innerHTML=vSimHudHTML(i);
      const badge=card&&card.querySelector(".vo-badge");if(badge){badge.textContent="已完成";badge.className="vo-badge g"}
      save();
    }
    return;
  }
  if(vs&&vs.ended)return; // 防止超时与手动结束重复触发
  if(vs)vs.ended=true;
  stopVTimer();stopPkBattleAudio();
  const to=!!timedOut;
  if(to)win=false; // 超时一律判为未完成，不参与排名
  if(win)vWin();else vFail();
  if(win)vSfx('victory');else vSfx(to?'wrong':'ko');
  setTimeout(()=>vFxBig(to?'timeup':(win?'victory':'ko'),-1),160);
  const elapsed=Math.max(0,Math.min(vNow()-vs.t0,vsLimit(vs))),acc=vs.hit+vs.miss?Math.round(vs.hit/(vs.hit+vs.miss)*100):0;
  const me=pk.players[pk.cur];
  Object.assign(me,{acc:acc,timeMs:elapsed,hit:vs.hit,miss:vs.miss,done:vs.done,total:vs.total,win:win,timeout:to,combo:vs.bestCombo,seed:vs.seed});
  heroSkillPayout(vs,-1,!to&&me.syncOk!==false);
  if(pk.mode==='solo'){soloFinish(me,elapsed,acc,to);return}
  pk.justDone=pk.cur;vPhase="interim";
  if(to)toast('⏰ 时间到！本轮超过 '+pkLimitText()+'，自动结束（本轮不计入排名）');
  if(pk.mode==='net'){pk.submitting=true;pkRoomSubmit().then(()=>{pk.submitting=false;render();pkRoomPoll();pkInterimPoll()}).catch(()=>{pk.submitting=false;render();pkInterimPoll()})}
  save();render();window.scrollTo(0,0);
}
/* 单人挑战结算：每局随机 70 词、限时 8 分钟、准确率 ≥85% 才算达标；
   同一关卡累计 2 个达标短局 → 解锁下一关 + 积分 + 战功/星章。不达标的局不计进度。 */
function soloFinish(me,elapsed,acc,to){
  const sid=(me&&me.sid)||(state.identity&&state.identity.sid)||'';
  vRecordAttempt(sid,acc);
  const ok=!to&&acc>=SOLO_ACC;   // 时间由计时器判定（含时间扭转加时），这里只看准确率与是否超时
  let reward=0,unlock=false,fresh=false,pass=soloPassOf(sid,vUnit),need=SOLO_PASS_NEED,done=false;
  if(ok){
    soloSetBest(sid,vUnit,acc);
    pass=Math.min(need,pass+1);
    soloSetPass(sid,vUnit,pass);
    if(pass>=need){
      done=true;unlock=true;
      const best=Math.max(acc,soloBestOf(sid,vUnit)||0);
      /* v20261220a：仅首次过关发积分；重复过关只更新成绩与解锁，不再发任何积分 */
      const first=vAwardTo(sid,best,elapsed,me.total);
      if(first){reward=SOLO_REWARD;fresh=true}
      if(reward)addPointsToSid(sid,reward,'单人挑战达标');
      heroSettle([{sid:sid,name:me.name,hero:me.hero,acc:best,timeMs:elapsed,reward:reward,unlock:true,ok:true,rank:1,hit:me.hit,miss:me.miss,timeout:false}]);
      soloSetPass(sid,vUnit,0);soloClearBest(sid,vUnit);
      try{playWinSfx()}catch(e){}
      toast('🏆 两个短局全部达标：'+acc+'% / '+vfmt(elapsed)+'，下一关已解锁'+(reward?('，+'+reward+' 积分'):'（本关已积过分，重复过关不再积分）'));
    }else{
      toast('✅ 第 '+pass+'/'+need+' 个达标短局已记录（'+acc+'% / '+vfmt(elapsed)+'），再达标一次即解锁下一关');
    }
  }else{
    toast('⚠ 本局未达标：需准确率 ≥85% 且 8 分钟内完成（本局 '+acc+'% / '+vfmt(elapsed)+'），不达标的局不计进度');
  }
  vLast={solo:true,ok:ok,acc:acc,timeMs:elapsed,hit:me.hit,miss:me.miss,total:me.total,sid:sid,name:me.name||'',hero:me.hero,reward:reward,unlock:unlock,daily:fresh,pass:pass,need:need,done:done};
  vPhase='result';save();render();window.scrollTo(0,0);
}
function vSoloResultHTML(){
  const d=vLast||{},hero=heroOf(d.hero),ok=!!d.ok;
  try{heroGiftStep('result')}catch(e){}
  const acc=typeof d.acc==='number'?d.acc:0,ms=d.timeMs||0;
  let h=vTitleHTML()+'<div class="vo-panel"><div class="vo-sub">▸ 单人挑战战报 · '+esc(vUnit?VD()[vUnit].en:'')+'</div>';
  h+='<div style="text-align:center;margin-bottom:10px"><div class="v-interim-face" style="'+heroBg(hero)+'"></div><h3 style="color:'+(ok?'#ffd76a':'#ffb0a5')+';margin:4px 0">'+(ok?'⚡ 挑战达标':'⚠ 挑战未达标')+'</h3></div>';
  h+='<div class="v-stats" style="text-align:center">准确率 <b style="color:'+(ok?'#8dff9a':'#ff9a8a')+'">'+acc+'%</b> ｜ 用时 <b>'+vfmt(ms)+'</b> ｜ 命中 <b>'+(d.hit||0)+'/'+(d.total||0)+'</b></div>';
  const need=d.need||SOLO_PASS_NEED,pass=d.pass||0;
  h+='<div class="v-unlock" style="border-color:'+(d.done?'rgba(141,255,154,.55)':(ok?'rgba(240,198,116,.55)':'rgba(255,107,107,.5)'))+';color:'+(d.done?'#d8ffdf':(ok?'#ffe9b8':'#ffb0a5'))+'">'+
     '⚡ 单人挑战：每局随机 <b>'+SOLO_WORDS+'</b> 词、限时 <b>8 分钟</b>、准确率 <b>≥85%</b> 才算达标；同一关卡累计 <b>'+need+' 个达标短局</b>才解锁下一关（本局 '+acc+'% / '+vfmt(ms)+'）。<br>'+
     '<span style="opacity:.85">本关达标进度：<b>'+pass+' / '+need+'</b></span><br>'+
     (d.done
       ? ('🏆 <b>两个短局全部达标，下一关已解锁</b>！'+(d.reward?('✨ 积分 <b>+'+d.reward+' 分</b>'):'✨ 本关已积过分：重复过关只记成绩与解锁，不再积分')+'<br><span style="opacity:.85">另计入英雄战功 +10；本关首次达标额外 +1 星章；最佳准确率与评级已更新。</span>')
       : (ok
         ? ('✅ 本局达标，进度 <b>'+pass+'/'+need+'</b>：<b>再通过 '+Math.max(0,need-pass)+' 个达标短局</b>即可解锁下一关并领取奖励。')
         : ((acc<SOLO_ACC?('准确率还差 <b>'+(SOLO_ACC-acc)+'</b> 个百分点'):'用时超过 <b>8 分钟</b>')+'：本局未达标、<b>不计进度</b>，也不加积分。')))+
     '</div>';
  h+='<div class="vk-comm vk-result">🔊 '+(ok?(d.done?VK_COMMS.praise[0]:VK_COMMS.praise[1]):VK_COMMS.cheer)+'</div>';
  h+='<div class="v-opts-bar" style="justify-content:center"><button class="vo-btn" data-vact="pkAgain">⚡ 再挑战一次</button><button class="vo-btn ghost" data-vact="backLobby">◀ 返回英雄大厅</button></div>';
  h+='</div>';
  return h;
}
function pkFinalize(){
  if(vPhase==='result')return; // 防止重复结算与重复发奖
  stopVTimer();stopPkBattleAudio();pkStopInterim();pkStopPoll();pkStopWait();pkDropCountdown();
  const r=pkRanking(),net=pk.mode==='net';
  if(net){
    /* 多设备：每台设备一个账号，各自结算自己的账号 */
    const me=pk.players[pk.mySlot||0];
    const mySid=me&&me.sid;
    const myRank=r.winners.findIndex(w=>w.sid===mySid);
    const myOk=!!(me&&!me.left&&me.syncOk!==false&&typeof me.acc==='number'&&me.acc>=80&&me.win!==false&&!me.timeout);
    const sc=pkScoring(r);
    const myUnlock=sc.unlockOf(me);   // 所有达标者均解锁
    if(mySid)vRecordAttempt(mySid,me.acc);
    /* v20261220a：PK 达标奖励同样只在「首次过关」时发放 */
    let pkReward=0,firstPay=false;
    if(myUnlock){
      playWinSfx();
      firstPay=vAwardTo(mySid,me.acc,me.timeMs,me.total);
      const v=vocabOfSid(mySid),total=VERKEYS().length;
      if(v&&vClearedIn(v)>=total&&!v.finale){v.finale=true;v.merit+=5000;toast('👑 '+VSETS[vVer].n+'全区域肃清！荣耀王者 +5000 战功')}
      if(firstPay)pkReward=sc.rewardOf(me);
      if(pkReward)addPoints(pkReward,"词汇PK达标奖励");
    }
    const rows=r.src.map((p,i)=>{
      const unlock=sc.unlockOf(p);
      const ok=!!(p&&!p.left&&p.syncOk!==false&&typeof p.acc==='number'&&p.acc>=80&&p.win!==false&&!p.timeout);
      const rw=(p.sid&&p.sid===mySid)?pkReward:0;
      return {sid:p.sid,name:p.name,hero:p.hero,acc:p.acc,timeMs:p.timeMs,reward:rw,unlock:unlock,ok:ok,rank:r.qualified.findIndex(q=>q.sid===p.sid)+1,hit:p.hit||0,miss:p.miss||0,timeout:!!p.timeout,left:!!p.left};
    });
    heroSettle(rows);
    vLast={ranking:r,iWin:myUnlock,reward:pkReward,rows:rows,allFast:sc.allFast,duo:sc.duo,firstPay:firstPay};
  }else{
    /* 本机同屏：一人一账号。所有限时内准确率 ≥80% 的玩家均解锁；积分仅首次过关发放。 */
    const sc=pkScoring(r);
    const rows=r.src.map(p=>{
      if(p.sid)vRecordAttempt(p.sid,p.acc);
      const idx=r.qualified.indexOf(p);
      const unlock=sc.unlockOf(p);
      let rw=0,firstPay=false;
      if(p.sid&&unlock){
        firstPay=vAwardTo(p.sid,p.acc,p.timeMs,p.total);
        const v=vocabOfSid(p.sid),total=VERKEYS().length;
        if(v&&vClearedIn(v)>=total&&!v.finale){v.finale=true;v.merit+=5000}
        if(firstPay){rw=sc.rewardOf(p);if(rw)addPointsToSid(p.sid,rw,'词汇PK达标奖励')}
      }
      const ok=!!(p&&!p.left&&p.syncOk!==false&&typeof p.acc==='number'&&p.acc>=80&&p.win!==false&&!p.timeout);
      return {sid:p.sid,name:p.name,hero:p.hero,acc:p.acc,timeMs:p.timeMs,reward:rw,unlock:unlock,ok:ok,rank:idx>=0?idx+1:0,hit:p.hit||0,miss:p.miss||0,timeout:!!p.timeout,left:!!p.left,firstPay:firstPay};
    });
    heroSettle(rows);
    const mySid=state.identity&&state.identity.sid;
    const myRow=rows.filter(x=>x.sid&&x.sid===mySid)[0]||null;
    const iWin=!!(myRow&&myRow.unlock);
    if(iWin)playWinSfx();
    const got=rows.filter(x=>x.reward);
    if(got.length)toast('🎖 '+got.map(x=>(x.name||'玩家')+' +'+x.reward).join('、')+' 已记入各自账号');
    else if(rows.some(x=>x.unlock))toast('✅ 本关已积过分：重复过关只更新成绩与解锁，不再积分');
    vLast={ranking:r,iWin:iWin,reward:myRow?myRow.reward:0,rows:rows,canUnlock:rows.some(x=>x.unlock),allFast:false,duo:sc.duo,firstPay:!!(myRow&&myRow.firstPay)};
  }
  save();vPhase='result';render();window.scrollTo(0,0);vGuardDrop();
}
function stopVTimer(){if(vTimer){clearInterval(vTimer);vTimer=null}}
function vEnterFullscreen(){
  vFullscreenByUser=false;
  try{
    const main=document.getElementById('main');
    if(document.fullscreenElement||document.body.classList.contains('v-focusmode'))return;
    if(main&&main.requestFullscreen)main.requestFullscreen().catch(()=>{document.body.classList.add('v-focusmode');vFitClasses()});
    else{document.body.classList.add('v-focusmode');vFitClasses()}
  }catch(e){document.body.classList.add('v-focusmode');vFitClasses()}
}
function vExitFullscreen(){
  /* 主动退出全屏：只切类，不整页重绘——对局中重建 DOM 会让正在点的单词失效，看起来像“点了没反应” */
  vFullscreenByUser=true;
  try{if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen().catch(()=>{});}catch(e){}
  document.body.classList.remove('v-focusmode');
  vFitClasses();
  if(vPhase!=='play')render();
}
function vToggleFullscreen(){
  if(document.fullscreenElement||document.body.classList.contains('v-focusmode'))vExitFullscreen();else vEnterFullscreen();
}
/* 全屏变化：对局中掉全屏（ESC、系统手势、转屏、浏览器强制）只做“铺满兜底”，
   绝不再闪「3-2-1 敌军还有 5 秒到达战场」——旧版正是在这里重放开赛倒计时，玩家以为对局重开/退出。 */
document.addEventListener('fullscreenchange',()=>{
  if(activeTab!=='vocab')return;
  if(vPhase==='play'){
    const fs=!!document.fullscreenElement;
    if(!fs&&!vFullscreenByUser&&!document.body.classList.contains('v-focusmode')){
      document.body.classList.add('v-focusmode');
      vFitClasses();
      toast('已切换为铺满模式，对局继续（结束对局请点「✕ 撤离」）');
      return;
    }
    if(vFullscreenByUser)vFullscreenByUser=false;
    vFitClasses();
    return;
  }
  render();
});

/* ---------- 英雄解锁体系（手册第 13 章，2026-12-10 落地） ----------
   货币：战功（coin，英雄解锁专用）、星章（stars，首次通关获得）；旧「勋章战功」merit 改称「荣誉」。
   段位：只由「通关数 + 平均准确率」决定。永久解锁写入 heroAcct.owned；限免/体验卡为临时使用权。 */
const HERO_RANKS=[
  {k:'bronze',n:'青铜',min:0,acc:0},
  {k:'silver',n:'白银',min:4,acc:75},
  {k:'gold',n:'黄金',min:10,acc:78},
  {k:'platinum',n:'铂金',min:18,acc:80},
  {k:'diamond',n:'钻石',min:26,acc:82},
  {k:'king',n:'王者',min:35,acc:85}
];
function heroRankIdx(r){return HERO_RANKS.findIndex(x=>x.k===((r&&r.k)||r))}
function heroRankIdxByLabel(n){const i=HERO_RANKS.findIndex(x=>x.n===n);return i<0?0:i}
function heroWeekKey(){const d=new Date(),one=new Date(d.getFullYear(),0,1);const day=Math.floor((d-one)/864e5)+1;return d.getFullYear()+'-W'+Math.ceil((day+one.getDay())/7)}
function heroHash(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h>>>0}
function heroRand(seed){let x=seed||1;return function(){x=(Math.imul(x,1103515245)+12345)>>>0;return x/4294967296}}
function heroRotate(arr,n,seed){const a=arr.slice(),rnd=heroRand(heroHash(seed));for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a.slice(0,Math.min(n,a.length))}
function heroAcctBlank(){return {coin:0,stars:0,owned:{},stats:{},starGot:{},gift:{picked:false,first:false,steps:{}},log:[],tickets:{},elite:false,claim:'',lastStreakBonus:0,ev:null}}
function heroFill(a){
  const b=heroAcctBlank();
  Object.keys(b).forEach(k=>{if(a[k]===undefined)a[k]=b[k]});
  if(!a.gift||typeof a.gift!=='object')a.gift={picked:false,first:false,steps:{}};
  if(!a.gift.steps||typeof a.gift.steps!=='object')a.gift.steps={};
  if(!a.ev||typeof a.ev!=='object')a.ev={k:'',cnt:{check:0,clear:0,ans:0,hit:0,pk:0},got:{},token:0,last:''};
  return a;
}
function heroAcct(){if(!state.heroAcct)state.heroAcct=heroAcctBlank();return heroFill(state.heroAcct)}
function heroAcctFor(sid){
  if(!sid)return null;
  if(state.identity&&state.identity.sid===sid)return heroAcct();
  const r=state.roster&&state.roster[sid];if(!r)return null;
  if(!r.heroAcct)r.heroAcct=heroAcctBlank();
  return heroFill(r.heroAcct);
}
function heroOwnedFor(sid,h){const a=heroAcctFor(sid);return !!(a&&h&&a.owned[h.id])}
function heroCoinTo(sid,n,why){
  const a=heroAcctFor(sid);if(!a||!n)return 0;
  a.coin+=n;
  a.log.push({t:Date.now(),n:n,w:why});if(a.log.length>240)a.log=a.log.slice(-240);
  return a.coin;
}
function heroStarTo(sid,n,why){
  const a=heroAcctFor(sid);if(!a||!n)return 0;
  a.stars+=n;
  a.log.push({t:Date.now(),n:n,w:why,s:1});if(a.log.length>240)a.log=a.log.slice(-240);
  return a.stars;
}
function heroFreeIds(){const pool=HEROES.filter(h=>!h.limited&&h.rarity<5).map(h=>h.id);return heroRotate(pool,3,'free|'+heroWeekKey())}
function heroShopIds(){
  const five=HEROES.filter(h=>!h.limited&&h.rarity===5).map(h=>h.id);
  const r5=heroRotate(five,1,'shop5|'+heroWeekKey());
  const rest=HEROES.filter(h=>!h.limited&&r5.indexOf(h.id)<0).map(h=>h.id);
  return r5.concat(heroRotate(rest,5,'shop|'+heroWeekKey()));
}
function heroAvgAcc(){const v=vocab();let s=0,n=0;VERKEYS().forEach(k=>{const a=vUnitAcc(v,k);if(a){s+=a;n++}});return n?Math.round(s/n):0}
function heroRank(){const c=vCleared(),a=heroAvgAcc();let r=HERO_RANKS[0];HERO_RANKS.forEach(x=>{if(c>=x.min&&a>=x.acc)r=x});return r}
function heroRankOK(label){return heroRankIdx(heroRank())>=heroRankIdxByLabel(label)}
function heroProfOf(sid,hid){const a=heroAcctFor(sid),st=a&&a.stats&&a.stats[hid];return {g:(st&&st.g)||0,best:(st&&st.best)||0}}
function heroProfOK(sid,hid){const p=heroProfOf(sid,hid);return p.g>=3&&p.best>=80}

/* ---------- 职业技能 · 对战实效 ----------
 * 原则：技能只影响「战功」与「护盾/回血」，不改命中率、用时、排名与解锁判定。
 * task: 对口题型（match=词义配对 / audio=听音选词 / any=全部）；coin: 对口答对额外战功；
 * ult: 大招触发连击数；ultCoin: 大招战功；每局技能战功上限 HERO_SKILL_CAP。
 */
const HERO_SKILL={
  burst :{task:'match',coin:2,ult:5,ultCoin:8},
  blade :{task:'match',coin:2,ult:4,ultCoin:10},
  order :{task:'audio',coin:2,ult:4,ultCoin:10},
  build :{task:'match',coin:3,ult:6,ultCoin:12},
  patch :{task:'match',coin:2,ult:5,ultCoin:8},
  scout :{task:'audio',coin:2,ult:6,ultCoin:10},
  ear   :{task:'audio',coin:3,ult:3,ultCoin:10},
  writer:{task:'match',coin:3,ult:6,ultCoin:12},
  command:{task:'any',coin:1,ult:4,ultCoin:12}
};
const HERO_SKILL_CAP=30;   /* 单局技能战功上限 */
const HERO_SKILL_HP=10;    /* 大招回血 */
const HERO_ULT_MAX=2;      /* 每位英雄每轮最多释放 2 次大招 */
const ULT_TIME_MS=10000;   /* 时间扭转：己方剩余 +10 秒 / 敌方剩余 −10 秒 */
const HERO_ULT_MIN_RARITY=5; /* 五星（高等级）英雄的大招为「时间扭转」，其余为回血 */
function heroSkillSlot(simI){
  if(!pk)return 0;
  if(Number.isInteger(simI)&&simI>=0)return simI;
  return pk.mode==='local'?(pk.cur||0):(pk.mySlot||0);
}
function heroSkillSid(simI){
  const slot=heroSkillSlot(simI),acc=(pk&&pk.accounts&&pk.accounts[slot])||null;
  return (acc&&acc.sid)||(pk&&pk.players&&pk.players[slot]&&pk.players[slot].sid)||(state.identity&&state.identity.sid)||'';
}
function heroSkillHero(simI){
  const slot=heroSkillSlot(simI),pl=pk&&pk.players&&pk.players[slot];
  return pl?heroOf(pl.hero):null;
}
function heroSkillOwned(simI,hero){return !!(hero&&heroOwnedFor(heroSkillSid(simI),hero))}
/* 答对一次：累计技能战功 + 检查大招 */
function heroSkillHit(s,simI,kind){
  if(!s)return 0;
  const hero=heroSkillHero(simI);if(!hero)return 0;
  const cfg=HERO_SKILL[hero.cls];if(!cfg)return 0;
  const cls=HERO_CLASSES[hero.cls];
  s.skillCoin=s.skillCoin||0;
  let add=0;
  if(cfg.task==='any'||cfg.task===kind)add=cfg.coin;
  if(add&&s.skillCoin<HERO_SKILL_CAP){
    const give=Math.min(add,HERO_SKILL_CAP-s.skillCoin);
    s.skillCoin+=give;
    if(!heroSkillOwned(simI,hero))toast('🎖 '+cls.n+' 被动生效（限免 / 体验卡不计战功）');
    else toast('🎖 '+cls.passive+' 生效 +'+give+' 技能战功');
  }
  /* v20261213b：旧「大招 / 时间扭转」与旧连击减时全部作废；时间只由下方连击 45 的攻防规则改变 */
  return s.skillCoin;
}
/* 高等级（五星）英雄大招：时间扭转 —— 己方剩余时间 +10 秒，所有敌方剩余时间 −10 秒。
   计时口径：剩余 = 时限 − (vNow() − t0)，所以己方 t0 += 10s（剩余变多），敌方 t0 −= 10s（剩余变少）。
   多设备房间：把自己累计的 plus/minus 写进房间玩家字段，各端轮询后按 startAt 重算 t0。 */
function heroUltTimeWarp(hero,simI){
  /* 已作废（v20261213b）：保留空函数仅为兼容旧测试钩子，不再改变任何时间 */
  return null;
}
/* 多设备：按房间数据里的 startAt + 自己的 plus − 对手的 minus 重算本机计时锚点 */
function pkApplyTimeWarp(){
  if(!pk||pk.mode!=='net'||!pk.roomData||!vs||vs.ended)return;
  const ps=pk.roomData.players||[],slot=pk.mySlot||0,my=ps[slot];if(!my)return;
  let minus=0;
  ps.forEach((p,i)=>{if(p&&!p.left&&i!==slot)minus+=(p.minus||0)});
  vs.tBonus=(my.plus||0)-minus;
}
/* v20261218 连击回血：同设备与多设备每连续答对 45 题，己方恢复 20 HP（上限 100）。
   连击中断后重新累计；不再改变任何玩家时间。单人模式不触发 PK 连击奖励。 */
const COMBO_CUT_AT=45;
const COMBO_CUT_MS=20000; /* 旧字段兼容保留，新规则不再使用 */
const COMBO_HEAL=20;
function vComboHeal(simI){
  const idx=(isLocalSim()&&Number.isInteger(simI)&&simI>=0)?simI:vsSlot(vs);
  const self=isLocalSim()?vsList[idx]:vs;
  if(!self||self.ended)return false;
  const before=self.hp;
  self.hp=Math.min(100,Math.max(0,(self.hp||0)+COMBO_HEAL));
  const healed=self.hp-before;
  if(isLocalSim()){
    vsList.forEach(function(o,i){const el=$("#vhud-"+i);if(el)el.innerHTML=vSimHudHTML(i)});
    vDuelSync();
  }else if(pk&&pk.mode==='net'&&pk.room){
    const slot=pk.mySlot||0;
    pkRoomPatchAll(function(room){const p=room.players[slot];if(p)p.hp=self.hp}).catch(function(){});
    if(pk.roomData&&pk.roomData.players&&pk.roomData.players[slot])pk.roomData.players[slot].hp=self.hp;
    if(pk.players[slot])pk.players[slot].hp=self.hp;
    const el=$("#vhud");if(el)el.innerHTML=vHudHTML();
    vDuelSync();
  }else return false;
  vDuelFx(idx,'heal',healed);
  vFxBanner(vFxLayer(simI),'生命值 +'+healed+'（'+self.hp+'/100）','连击 45 · 生命恢复','combo');
  vSfx('ko');
  vToast('连击 45！生命值 +'+healed+'（当前 '+self.hp+'/100）',simI);
  return true;
}
const vComboTimeCut=vComboHeal;
const WRONG2_CUT_MS=2000;

/* v20261215a：同一关同一单词连错两次 → 该玩家 −2 秒、其他玩家各 +2 秒（可多次触发）。
   只改时间不改统计，不再追加复习词；同时中文语音播报（强制播放，避免被自动播放策略吞掉）。 */
function vWrong2TimeCut(simI){
  if(!vs||vs.ended)return false;
  const idx=(isLocalSim()&&Number.isInteger(simI)&&simI>=0)?simI:vsSlot(vs);
  const alone=isLocalSim()?(!vsList||vsList.length<2):(!pk||pk.mode!=='net');
  if(isLocalSim()){
    const self=vsList[idx];if(!self||self.ended)return false;
    self.tBonus=(self.tBonus||0)-WRONG2_CUT_MS;               /* 己方 −2 秒 */
    if(vsList.length>1)vsList.forEach(function(o,i){if(i!==idx&&o&&!o.ended)o.tBonus=(o.tBonus||0)+WRONG2_CUT_MS}); /* 其他玩家各 +2 秒 */
    vsList.forEach(function(o,i){const el=$("#vhud-"+i);if(el)el.innerHTML=vSimHudHTML(i)});
  }else if(pk&&pk.mode==='net'&&pk.room){
    const slot=pk.mySlot||0;
    pkRoomPatchAll(function(room){
      const me=room.players[slot];if(me)me.plus=(me.plus||0)-WRONG2_CUT_MS;
      (room.players||[]).forEach(function(p,i){if(i!==slot&&p)p.plus=(p.plus||0)+WRONG2_CUT_MS});
    }).catch(function(){});
    pkApplyTimeWarp();
    const el=$("#vhud");if(el)el.innerHTML=vHudHTML();
  }else{
    vs.tBonus=(vs.tBonus||0)-WRONG2_CUT_MS;                   /* 单人只有自己 */
    const el=$("#vhud");if(el)el.innerHTML=vHudHTML();
  }
  const line=alone?'你已经连续两次错误，时间扣2秒':'你已经连续两次错误，时间扣2秒，其他玩家各加2秒';
  try{vkSpeak(line,{force:true})}catch(e){}
  vDuelFx(idx,'timecut',2);
  vFxBanner(vFxLayer(simI),'自己 −2s'+(alone?'':' · 对手 +2s'),'同词错 2 次','miss');
  vToast('⚠ 同一单词错 2 次，自己剩余 −2 秒'+(alone?'':'，其他玩家各 +2 秒'),simI);
  return true;
}
/* 首次配对失误：每局 1 次护盾，免扣 HP（失误仍计入，不影响准确率） */
function heroSkillShield(s,simI){
  if(!s)return false;
  if((s.shieldLeft||0)<=0)return false;
  s.shieldLeft--;
  const hero=heroSkillHero(simI),cls=hero?HERO_CLASSES[hero.cls]:null;
  toast('🛡 '+(cls?cls.s2:'英雄护盾')+' 生效：本次失误不扣 HP（失误仍计入准确率）');
  return true;
}
/* 对局有效时发放技能战功（超时 / 未同时开赛不算） */
function heroSkillPayout(s,simI,valid){
  if(!s||s.skillPaid)return 0;
  s.skillPaid=true;
  if(!valid||!s.skillCoin)return 0;
  const hero=heroSkillHero(simI);if(!hero)return 0;
  if(!heroSkillOwned(simI,hero))return 0;
  const sid=heroSkillSid(simI);
  if(!sid)return 0;
  return heroCoinTo(sid,s.skillCoin,'技能战功 · '+hero.name);
}

function heroCanPick(sid,h){const a=heroAcctFor(sid);if(!a||!h)return false;if(a.owned[h.id])return true;if(heroFreeIds().indexOf(h.id)>=0)return true;return ((a.tickets&&a.tickets[h.id])||0)>0}
function heroMedalSum(){const v=vocab();return ['S','A','B','C'].reduce((n,k)=>n+(v.medals[k]||0),0)}
function heroClassAvg(){
  const sid=state.identity&&state.identity.sid;
  const cid=(sid&&typeof classOf==='function')?classOf(sid):'';
  const r=state.roster||{};let s=0,n=0;
  Object.keys(r).forEach(k=>{
    if(cid&&typeof classOf==='function'&&classOf(k)!==cid)return;
    const vv=r[k]&&r[k].vocab;if(!vv)return;
    const bk=vv[vVer]||vv.basic;if(!bk)return;
    let ss=0,nn=0;VERKEYS().forEach(u=>{const a=vUnitAcc(bk,u);if(a){ss+=a;nn++}});
    if(nn){s+=Math.round(ss/nn);n++}
  });
  return n?Math.round(s/n):0;
}

/* ---- 购买 / 兑换 / 领取 ---- */
function heroBuy(hid,cur){
  const h=heroOf(hid),a=heroAcct(),p=HERO_PRICE[h.rarity];
  if(!p){toast('限定英雄不出售，请等主题活动');return false}
  if(a.owned[hid]){toast('已拥有该英雄');return false}
  if(!heroRankOK(HERO_GATE[h.rarity])){toast('段位不足：需「'+HERO_GATE[h.rarity]+'」段位');return false}
  if(cur==='star'){
    if(a.stars<p.star){toast('星章不足（需 '+p.star+' 枚）');return false}
    a.stars-=p.star;
  }else{
    if(a.coin<p.coin){toast('战功不足（需 '+p.coin+'）');return false}
    a.coin-=p.coin;
  }
  a.owned[hid]=1;
  a.log.push({t:Date.now(),n:-(cur==='star'?p.star:p.coin),w:'解锁 '+h.name+'（'+(cur==='star'?'星章':'战功')+'）',buy:hid,cur:cur});
  save();toast('🎉 已永久解锁 '+h.name);return true;
}
function heroExchangeMedal(){
  const v=vocab(),a=heroAcct();
  if(heroMedalSum()<5){toast('勋章不足 5 枚（当前 '+heroMedalSum()+' 枚）');return}
  const pool=HEROES.filter(h=>!h.limited&&h.rarity===5&&!a.owned[h.id]);
  if(!pool.length){toast('★★★★★ 英雄已全部拥有');return}
  let left=5;['C','B','A','S'].forEach(k=>{while(left>0&&(v.medals[k]||0)>0){v.medals[k]--;left--}});
  const hid=pool[Math.floor(Math.random()*pool.length)].id;
  a.owned[hid]=1;a.log.push({t:Date.now(),n:0,w:'5 枚勋章兑换 '+heroOf(hid).name});
  save();toast('🎖 已兑换 '+heroOf(hid).name);
}
function heroUnlockHidden(){
  const a=heroAcct(),h=HEROES.find(x=>x.name===HERO_HIDDEN);
  if(!h){toast('隐藏英雄未配置');return}
  if(a.owned[h.id]){toast('隐藏英雄已解锁');return}
  if(heroMedalSum()<35){toast('需集齐 35 枚勋章（当前 '+heroMedalSum()+' 枚）');return}
  a.owned[h.id]=1;a.elite=true;a.log.push({t:Date.now(),n:0,w:'35 枚勋章解锁隐藏英雄 '+h.name});
  save();toast('👑 隐藏英雄 '+h.name+' 已解锁');
}
function heroClassClaim(){
  const a=heroAcct(),key=heroWeekKey();
  if(a.claim===key){toast('本周已领取过班级奖励');return}
  const avg=heroClassAvg();
  if(avg<85){toast('全班平均准确率 '+avg+'%，需 ≥85%');return}
  const pool=HEROES.filter(h=>!h.limited&&h.rarity===4&&!a.owned[h.id]);
  if(!pool.length){toast('★★★★ 英雄已全部拥有');return}
  const hid=pool[0].id;a.owned[hid]=1;a.claim=key;
  a.log.push({t:Date.now(),n:0,w:'班级均分 '+avg+'% 领取 '+heroOf(hid).name});
  save();toast('🏅 班级达标，已领取 '+heroOf(hid).name);
}

/* ---- 新手礼包 / 首局 / 新手 3 步 ---- */
function heroGiftPick(hid,sid){
  const mine=(!sid)||(state.identity&&state.identity.sid===sid);
  const a=mine?heroAcct():heroAcctFor(sid);
  if(!a||a.gift.picked)return false;
  const h=heroOf(hid)||heroOf('h001');
  a.gift.picked=true;a.owned[h.id]=1;
  const pool=HEROES.filter(x=>!x.limited&&x.rarity===3&&!a.owned[x.id]&&x.id!==h.id).map(x=>x.id);
  heroRotate(pool,2,'gift|'+(sid||((state.identity&&state.identity.sid)||''))).forEach(id=>{a.owned[id]=1});
  a.log.push({t:Date.now(),n:0,w:'新手礼包：'+h.name+' + 2 位随机 ★★★'});
  save();
  if(mine)toast('🎁 新手礼包已发放：'+h.name+' + 2 位随机 ★★★');
  return true;
}
/* 默认送英雄：账号还没领过新手指引时直接发 3 位 ★★★（多设备 PK 进房前自动补，与同设备人人有英雄可打保持一致） */
function heroEnsureGift(sid){
  sid=String(sid||(state.identity&&state.identity.sid)||'');
  if(!sid)return false;
  const a=heroAcctFor(sid);
  if(!a||a.gift.picked)return false;
  const got=heroGiftPick('h001',sid);
  if(got){
    const nm=acctNameOf(sid)||sid;
    toast('🎁 已为 '+(nm===sid?sid:nm)+' 默认赠送 3 位 ★★★ 英雄，可直接选将');
  }
  return !!got;
}
/* 多设备房间首关：直接赠送 1 位自选英雄（每账号一次），保证进房即可开打 */
function heroNetGrant(sid,hid){
  const a=heroAcctFor(sid);if(!a||!hid)return false;
  if(a.owned[hid])return true;
  if(a.netFree)return false;
  const h=heroOf(hid);if(!h||h.limited)return false;
  a.owned[hid]=1;a.netFree=1;
  a.log.push({t:Date.now(),n:0,w:'房间对战首关赠送：'+h.name});
  save();return true;
}
function heroGiftStep(k){
  const a=heroAcct();if(!a.gift.picked||a.gift.steps[k])return;
  a.gift.steps[k]=1;
  if(a.gift.steps.pick&&a.gift.steps.play&&a.gift.steps.result&&!a.gift.bonus){
    a.gift.bonus=1;a.coin+=200;a.log.push({t:Date.now(),n:200,w:'新手 3 步奖励'});
    save();toast('🌟 完成新手 3 步：+200 战功');
  }else save();
}
function heroGiftFirstBattle(sid){
  const a=heroAcctFor(sid);if(!a||a.gift.first)return;
  a.gift.first=true;
  const pool=HEROES.filter(h=>!h.limited&&h.rarity===3&&!a.owned[h.id]);
  if(pool.length){
    const h=pool[Math.floor(Math.random()*pool.length)];
    a.owned[h.id]=1;a.log.push({t:Date.now(),n:0,w:'首局对战奖励 '+h.name});
    if(a===heroAcct())toast('🎁 首局对战奖励：'+h.name);
  }
}

/* ---- 结算：熟练度 / 战功 / 星章 / 班级排名 ---- */
function heroSettle(rows){
  if(!rows||!rows.length)return;
  const okRows=rows.filter(r=>r&&r.sid&&r.ok);
  okRows.forEach(r=>{
    const a=heroAcctFor(r.sid);if(!a)return;
    const h=heroOf(r.hero);
    if(h){
      if(!a.stats[h.id])a.stats[h.id]={g:0,best:0};
      a.stats[h.id].g++;
      if((r.acc||0)>a.stats[h.id].best)a.stats[h.id].best=r.acc||0;
    }
    if(!h||!a.owned[h.id]){
      /* 限免 / 体验卡：不计战功与解锁进度；体验卡消耗 1 次 */
      if(h&&a.tickets&&a.tickets[h.id]>0)a.tickets[h.id]--;
      return;
    }
    heroCoinTo(r.sid,10,'单局结算达标');
    if(r.unlock){
      const key=vVer+'|'+vUnit;
      if(!a.starGot[key]){a.starGot[key]=1;heroStarTo(r.sid,1,'首次通关 '+vUnit)}
    }
  });
  /* 班级单局排名前三：同班至少 2 人达标才计入，避免单人刷分 */
  const groups={};
  okRows.forEach(r=>{const cid=(typeof classOf==='function')?classOf(r.sid):'';(groups[cid||'—']=groups[cid||'—']||[]).push(r)});
  Object.keys(groups).forEach(cid=>{
    const g=groups[cid];if(g.length<2)return;
    g.sort((x,y)=>((y.acc||0)-(x.acc||0))||((x.timeMs||0)-(y.timeMs||0)));
    g.slice(0,3).forEach((r,i)=>{if(!heroOwnedFor(r.sid,heroOf(r.hero)))return;heroCoinTo(r.sid,[20,15,10][i],'班级单局第'+(i+1)+'名')});
  });
  rows.forEach(r=>{if(r&&r.sid)hdTrackRow(r)});
  heroGiftFirstBattle(state.identity&&state.identity.sid);
  heroGiftStep('play');
}

/* ---- 界面：英雄状态条 / 英雄详情 / 商店 / 新手礼包 ---- */
function vHeroBarHTML(){
  const a=heroAcct(),rk=heroRank();
  const free=heroFreeIds().map(id=>heroOf(id).name).join(' / ');
  return '<div class="vo-panel v-herobar"><div class="hb-row">'+
    '<span class="hb-rank">段位 · '+rk.n+'</span>'+
    '<span>战功 <b>'+a.coin+'</b></span>'+
    '<span>星章 <b>'+a.stars+'</b></span>'+
    '<span>勋章 <b>'+heroMedalSum()+'</b></span>'+
    '<span class="hb-free">本周限免：'+free+'</span>'+
    '<button class="vo-btn ghost" data-vact="heroShop">🛒 战功商店 / 轮换</button>'+
    (a.gift.picked?'':'<button class="vo-btn" data-vact="heroGift">🎁 新手礼包</button>')+
    '</div><div class="v-hint" style="margin-top:6px">段位只由「通关数 + 平均准确率」决定（当前通关 <b>'+vCleared()+'</b> 关 · 平均 <b>'+heroAvgAcc()+'%</b>）；★★★ 青铜可解锁、★★★★ 黄金、★★★★★ 钻石。限免 / 体验卡不计战功与解锁进度。</div></div>';
}
function openHeroGift(){
  const m=document.getElementById('modal');if(!m)return;
  const opts=['刀锋宝贝','皮皮','安奈特'].map(n=>HEROES.find(x=>x.name===n)).filter(Boolean);
  m.innerHTML='<div class="sheet hs-sheet"><div class="sheet-head"><h3>新手礼包 · 自选 1 位 ★★★</h3></div><div class="sheet-body">'+
    '<div class="hint">首次登录赠送 3 位 ★★★：自选 1 位 + 系统随机 2 位；完成首局对战再送 1 位，完成新手 3 步（选英雄、打完一关、查看战绩）额外送 200 战功。</div>'+
    '<div class="hg-grid">'+opts.map(h=>'<button class="hg-pick" data-gift="'+h.id+'"><span style="'+heroBg(h)+'"></span><b>'+h.name+'</b><small>'+HERO_CLASSES[h.cls].n+'</small></button>').join('')+'</div>'+
    '<button class="btn ghost" id="hgLater" style="width:100%;margin-top:12px">稍后再说</button></div></div>';
  m.classList.remove('hidden');
  m.querySelectorAll('[data-gift]').forEach(b=>b.onclick=()=>{heroGiftPick(b.dataset.gift);closeModal();render()});
  const lt=document.getElementById('hgLater');if(lt)lt.onclick=()=>closeModal();
}
function openHeroModal(hid){
  const h=heroOf(hid),c=HERO_CLASSES[h.cls],a=heroAcct(),own=!!a.owned[hid],p=HERO_PRICE[h.rarity];
  const m=document.getElementById('modal');if(!m)return;
  const prof=a.stats[hid]||{g:0,best:0};
  let acts='';
  if(own){
    acts='<div class="hint">✅ 已拥有 · 熟练度 '+prof.g+' 局 · 最佳 '+(prof.best||0)+'%'+(heroProfOK(state.identity&&state.identity.sid,hid)?' · 可进排位 / 房间对战':' · 房间对战不限熟练度（首关可直接用）')+'</div>';
  }else if(h.limited){
    acts='<div class="hint">限定英雄：不出售、不参与轮换，只能通过主题活动代币、隐藏成就、节日与月考获得。</div>';
  }else{
    const gate=HERO_GATE[h.rarity],ok=heroRankOK(gate);
    acts='<div class="hint">解锁价：<b>'+p.coin+' 战功</b> 或 <b>'+p.star+' 星章</b> · 段位要求：'+gate+(ok?'（已满足）':'（未满足）')+' · 当前战功 '+a.coin+' / 星章 '+a.stars+'</div>'+
      '<div style="display:flex;gap:8px;margin-top:10px"><button class="btn primary" data-hero-buy="coin" style="flex:1"'+(ok?'':' disabled')+'>战功购买</button><button class="btn ghost" data-hero-buy="star" style="flex:1"'+(ok?'':' disabled')+'>星章兑换</button></div>';
  }
  const skills=own?('<div class="hc-skills">'+[['被动',c.passive],['一技能',c.s1],['二技能',c.s2],['连击奖励','连续答对 45 个：己方恢复 20 生命值（上限 100）']].map(x=>'<div class="hc-skill"><b>'+x[0]+'</b>'+x[1]+'</div>').join('')+'<p>'+c.desc+'</p></div>')
    :'<div class="hint">未解锁只展示立绘与简介，购买后可查看技能文案。</div>';
  const sk=HERO_SKILL[h.cls]||HERO_SKILL.command;
  const taskN=sk.task==='any'?'任意题型':(sk.task==='match'?'词义配对':'听音选词');
  const effect=own?('<div class="hint" style="margin-top:8px;border-left:3px solid rgba(240,198,116,.55);padding-left:8px">▸ 实战效果：对口题型「'+taskN+'」答对 +'+sk.coin+' 战功；每局 1 次「'+c.s2+'」可挡一次失误（不扣 HP，仍计准确率）；<b>连续答对 45 个触发时间攻防：自己 +20 秒、其他玩家各 −20 秒</b>；单局技能战功上限 '+HERO_SKILL_CAP+'。限免 / 体验卡不计战功。旧版大招与时间扭转已作废。</div>'):'';
  m.innerHTML='<div class="sheet hs-sheet"><div class="sheet-head"><h3>'+h.name+'</h3></div><div class="sheet-body">'+
    '<div class="hc-top"><div class="hc-big" style="'+heroBg(h)+'"></div><div><div class="hc-rar">'+'★'.repeat(h.rarity)+'</div>'+
    '<div class="hint">'+c.i+' '+c.n+' · '+c.task+'</div><div class="hint">'+h.title+(h.limited?' · 限定':' · 战功商店')+'</div>'+
    '<div class="hint">熟练度 '+prof.g+' 局 · 最佳 '+(prof.best||0)+'%</div></div></div>'+
    skills+effect+acts+'<button class="btn ghost" id="heroClose" style="width:100%;margin-top:12px">关闭</button></div></div>';
  m.classList.remove('hidden');
  m.querySelectorAll('[data-hero-buy]').forEach(b=>{b.onclick=()=>{if(heroBuy(hid,b.dataset.heroBuy)){closeModal();render()}}});
  const cl=document.getElementById('heroClose');if(cl)cl.onclick=()=>closeModal();
}
function openHeroShop(){
  const a=heroAcct(),shop=heroShopIds(),rk=heroRank();
  const item=id=>{
    const h=heroOf(id),p=HERO_PRICE[h.rarity],own=!!a.owned[id],gate=HERO_GATE[h.rarity],ok=heroRankIdx(rk)>=heroRankIdxByLabel(gate);
    return '<div class="hs-card'+(own?' own':'')+'"><span class="hs-art" style="'+heroBg(h)+'"></span>'+
      '<div class="hs-info"><b>'+h.name+'</b><small>'+'★'.repeat(h.rarity)+' · '+HERO_CLASSES[h.cls].n+'</small>'+
      '<small>'+(own?'已拥有':(ok?('战功 '+p.coin+' · 星章 '+p.star):('需'+gate+'段位')))+'</small></div>'+
      (own?'':'<div class="hs-btns"><button class="vo-btn ghost" data-buy="coin" data-h="'+id+'"'+(ok?'':' disabled')+'>战功</button><button class="vo-btn ghost" data-buy="star" data-h="'+id+'"'+(ok?'':' disabled')+'>星章</button></div>')+
      '</div>';
  };
  const m=document.getElementById('modal');if(!m)return;
  m.innerHTML='<div class="sheet hs-sheet"><div class="sheet-head"><h3>🛒 英雄商店 · '+heroWeekKey()+'</h3></div><div class="sheet-body">'+
    '<div class="hint">每周一刷新 6 位可兑换英雄（至少 1 位 ★★★★★），轮换池与战功商店独立，当月不重复上架；未兑换即等下轮，不补发。本周限免：'+heroFreeIds().map(id=>heroOf(id).name).join('、')+'。</div>'+
    '<div class="hs-list">'+shop.map(item).join('')+'</div>'+
    '<div class="hs-extra"><button class="vo-btn ghost" data-vact2="medal">🎖 5 枚勋章换 ★★★★★</button>'+
    '<button class="vo-btn ghost" data-vact2="hidden">👑 35 枚勋章解锁隐藏英雄</button>'+
    '<button class="vo-btn ghost" data-vact2="class">🏅 班级均分 ≥85% 领 ★★★★</button></div>'+
    '<button class="vo-btn ghost" id="hsClose" style="width:100%;margin-top:10px">关闭</button></div></div>';
  m.classList.remove('hidden');
  m.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{if(heroBuy(b.dataset.h,b.dataset.buy)){closeModal();render()}});
  m.querySelectorAll('[data-vact2]').forEach(b=>b.onclick=()=>{
    const k=b.dataset.vact2;
    if(k==='medal')heroExchangeMedal();else if(k==='hidden')heroUnlockHidden();else heroClassClaim();
    closeModal();render();
  });
  const cl=document.getElementById('hsClose');if(cl)cl.onclick=()=>closeModal();
}

/* ---- 峡谷指令：把开局流程 / 六条操作 / 规则 / 课堂台词融入展示层（不改计分） ---- */
function openRulesModal(){
  const m=document.getElementById('modal');if(!m)return;
  const sec=(t,b)=>'<div class="vk-rule-sec"><h4>'+t+'</h4>'+b+'</div>';
  const li=(k,v)=>'<div class="vk-line"><span class="vk-key">'+k+'</span><span>'+v+'</span></div>';
  const body=
    sec('一、开局流程指令',
      li('1 选择英雄','点击英雄卡片选定己方角色。本机同屏为每人各选 1 位不同英雄；多设备为每台设备选 1 位。')+
      li('2 征召倒计时','选定英雄 → 选择关卡 → 进入同步准备室。<b>几方都选定英雄并全员准备后，统一倒计时 6 秒开赛</b>；房主也可直接点「立即统一开赛」。')+
      li('3 开战','点「开始对战 / 全员同时开始战斗」进入单词对战；开战闪屏会显示「'+VK_COMMS.launch+'」。'))+
    sec('二、对战交互操作指令',
      li('发射 launch','先点英文或先点中文都可以：先点的那一项亮金框，再点另一侧对应项即提交答案、发起攻击。答对绿光爆裂 + 战功飘字 + 连击横幅，答错红闪震动并 −15 HP。')+
      li('火箭 rocket','点击 HUD 上的技能格查看英雄技能。对口答对结算战功、每局 1 次护盾；同设备或多设备连续答对 45 个触发生命恢复（己方 +20 HP，上限 100），<b>不改时间、命中、失误、准确率、排名与解锁</b>。')+
      li('任务 mission','对局中点「📋 任务」查看本轮单词任务与消灭进度（查看不暂停计时，请尽快返回）。')+
      li('移动','切换对局状态：全屏对战 / 退出全屏、返回大厅、再战一局、切换关卡等界面切换。')+
      li('取消 cancel','选将时再次点击已选英雄可取消；准备室可取消准备；对局中「撤离」放弃本局（本局不计奖励）。')+
      li('请求 require','点「🔊 请求提示」朗读当前单词并给出首字母 / 释义方向；点英文卡片或喇叭可反复听发音，不影响准确率。'))+
    sec('三、游戏规则',
      '<p>屏幕展示英文单词，学生点击对应的中文释义。<b>回答正确</b>：消灭目标、连击 +1、获得战功；<b>回答错误</b>：己方 −15 HP（英雄护盾可挡一次，但仍记一次失误）。率先完成本关目标且 HP 未归零者胜出。</p>'+
      '<p>PK 结算：本机同屏 10 分钟、多设备 12 分钟，所有准确率 ≥80% 且限时内完成的玩家均解锁下一关并 +10 分，用时只用于排名展示。单人挑战为 70 词 / 8 分钟 / ≥85%，累计 2 个达标短局解锁下一关。</p>'+
      '<p style="color:#ffb0a5">口径说明：本平台按准确率与是否限时完成结算，<b>不以打空对方血量判定胜负</b>；HP 用于即时反馈与护盾展示，不改变排名与解锁。同设备与多设备每连对 45 题恢复 20 HP（上限 100），不再触发连击加减时间。</p>'+
      '<p>词汇积分：每达标通过一关 +20 分；自然周（周一~周日）通过不同关卡满 5 关额外 +50 分，第 6 关起当周每再过一个不同关卡再 +20 分。基础或进阶整库全部通关各 +200；同一自然月内完成基础或进阶整库各 +500；180 天内完成两个整库再 +1000。同一关重复通过同一周只计 1 个不同关卡。</p>')+
    sec('四、配套语音台词（课堂播放 / 老师口述）',
      '<p style="opacity:.8">点下面任意一句即可朗读（中文 TTS）；也可以由老师照着提词自己念，节奏与动画同步。</p>'+
      '<div class="vk-script">'+
      '<button type="button" data-vkline="0"><b>① 选将</b>'+VK_COMMS.welcome+' <i>— 学生进入英雄大厅时</i></button>'+
      '<button type="button" data-vkline="1"><b>② 倒计时</b>'+VK_COMMS.incoming+' <i>— 开战 5→3→2→1 时</i></button>'+
      '<button type="button" data-vkline="2"><b>③ 出击</b>'+VK_COMMS.launch+' <i>— 倒计时结束、开打瞬间</i></button>'+
      '</div>'+
      '<p style="margin-top:8px">鼓励语：'+VK_COMMS.praise[0]+' / '+VK_COMMS.praise[1]+'；失误安抚：'+VK_COMMS.cheer+'</p>'+
      '<p style="opacity:.8">选将页有「🔊 播放整套开场台词」按钮（三句连播）；开战闪屏会自动念第 ② ③ 句；台词语音可在选将页一键开关，不影响音效。</p>');
  m.innerHTML='<div class="sheet hs-sheet"><div class="sheet-head"><h3>📖 峡谷指令 · 玩法与课堂台词</h3></div><div class="sheet-body">'+body+'<button class="btn ghost" id="vkClose" style="width:100%;margin-top:12px">关闭</button></div></div>';
  m.classList.remove('hidden');
  const cl=document.getElementById('vkClose');if(cl)cl.onclick=()=>closeModal();
  m.querySelectorAll('[data-vkline]').forEach(function(b){b.onclick=function(){vkVoiceLine(Number(b.dataset.vkline)||0)}});
}
function openMissionModal(){
  const m=document.getElementById('modal');if(!m)return;
  const u=VD()[vUnit]||{en:'',words:[]},done=vs?Object.keys(vs.doneIds||{}).length:0,total=vs?vs.total:u.words.length;
  const wave=(vs&&vs.wave)||[];
  const list=wave.map(w=>'<li>'+esc(w[0])+' — '+esc(w[2])+(vs.doneIds[w[0]]?' ✔':'')+'</li>').join('');
  const all=u.words.slice(0,20).map(w=>'<li>'+esc(w[0])+' — '+esc(w[2])+'</li>').join('');
  m.innerHTML='<div class="sheet hs-sheet"><div class="sheet-head"><h3>📋 本轮单词任务</h3></div><div class="sheet-body">'+
    '<div class="hint">'+esc(u.en)+' · 已消灭 <b style="color:#8dff9a">'+done+'</b> / '+total+' · 限时 '+pkLimitText()+'（查看任务不暂停计时）</div>'+
    '<div class="vk-rule-sec"><p>'+(list?'当前这一屏的单词：':'本关目标词表（先背再打，节选前 20 个）：')+'</p><ol>'+(list||all)+'</ol></div>'+
    '<button class="btn ghost" id="msClose" style="width:100%;margin-top:10px">返回对战</button></div></div>';
  m.classList.remove('hidden');
  const cl=document.getElementById('msClose');if(cl)cl.onclick=()=>closeModal();
}
function openRocketModal(){
  const m=document.getElementById('modal');if(!m)return;
  const slot=isLocalSim()?Math.max(0,vsSlot(vs)):0;
  const hid=(pk&&pk.heroes&&pk.heroes[slot])||(pk&&pk.heroes&&pk.heroes[0])||'';
  const hero=hid?heroOf(hid):null;
  if(!hero){toast('请先选择英雄');return}
  const c=HERO_CLASSES[hero.cls],sk=HERO_SKILL[hero.cls]||HERO_SKILL.burst;
  const warp=hero.rarity>=HERO_ULT_MIN_RARITY;
  const own=heroSkillOwned(slot);
  m.innerHTML='<div class="sheet hs-sheet"><div class="sheet-head"><h3>🚀 火箭 · '+esc(hero.name)+' 技能</h3></div><div class="sheet-body">'+
    '<div class="hint">职业：'+esc(c.n)+' · '+esc(c.task)+' · 稀有度 '+hero.rarity+' 星'+(own?'':' · 限免 / 体验卡对局不计战功')+'</div>'+
    '<div class="vk-rule-sec"><h4>实战效果</h4>'+
      '<p>被动 / 一技能 / 二技能：对口题型答对额外 <b>+'+sk.coin+'</b> 战功（单局上限 '+HERO_SKILL_CAP+'）；每局 1 次护盾可挡一次 −15 HP（仍记失误）。</p>'+
      '<p>连击奖励：<b style="color:#ffd76a">连续答对 45 个：自己恢复 20 生命值（上限 100）</b>（达到即触发、可多次；不再改变任何玩家时间）。</p>'+
      '<p style="color:#ffb0a5">失误惩罚：同一关同一单词连错两次，<b>该玩家剩余 −2 秒、其他玩家各 +2 秒</b>（不再追加复习词；同时语音提示，可多次触发）。</p>'+
      '<p style="color:#ffb0a5">火箭 / 技能<b>只影响战功与护盾</b>，不改命中、失误、准确率、排名和解锁；旧版大招 / 时间扭转已作废。</p></div>'+
    '<button class="btn ghost" id="rkClose" style="width:100%;margin-top:10px">返回对战</button></div></div>';
  m.classList.remove('hidden');
  const cl=document.getElementById('rkClose');if(cl)cl.onclick=()=>closeModal();
}
function vkRequestHint(){
  if(!vs||vs.ended){toast('当前没有进行中的对战');return}
  const simI=isLocalSim()?vsSlot(vs):-1;
  let w=vs.selEn||((vs.q&&vs.q.item)||[])[0]||'';
  if(!w){const nx=(vs.wave||[]).find(x=>!vs.doneIds[x[0]]);w=nx?nx[0]:''}
  if(!w){toast('本轮没有待作答的单词');return}
  const row=(VD()[vUnit].words||[]).find(x=>x[0]===w)||[];
  const cn=row[2]||'';
  speakEn(w,simI);
  vBeep(880,.06);
  vToast('🔊 请求支援：'+w+' · '+(cn?cn.slice(0,1)+'…（释义方向） · ':'')+'首字母 '+w[0]+' · 共 '+w.length+' 个字母',simI);
}

/* ---- 打卡联动：+5 战功、连续 7 天 +50、25% 概率体验卡 ---- */
window.__heroCheckinHook=function(){
  const a=heroAcct();
  hdTrackCheck(state.identity&&state.identity.sid);
  heroCoinTo(state.identity&&state.identity.sid,5,'每日打卡');
  const st=state.streak||0;
  if(st>=7&&st%7===0&&a.lastStreakBonus!==st){a.lastStreakBonus=st;heroCoinTo(state.identity&&state.identity.sid,50,'连续打卡 '+st+' 天')}
  if(Math.random()<0.25){
    const pool=HEROES.filter(h=>!h.limited&&!a.owned[h.id]);
    if(pool.length){const h=pool[Math.floor(Math.random()*pool.length)];a.tickets[h.id]=(a.tickets[h.id]||0)+1;a.log.push({t:Date.now(),n:0,w:'签到体验卡 '+h.name});toast('🎫 获得 1 局体验卡：'+h.name)}
  }
};

/* ---------- 寒暑假挑战（限时活动 · 2026-12-10 上线） ----------
 * 玩法：挑战期内累计打卡 / 首通关卡 / 答题量（均准≥85%）/ 关键对局，领活动代币，
 *       代币可兑换限定英雄、战功、星章。数据存 heroAcct.ev，随 heroAcct 一起进 DATA_FIELDS。
 * 口径：换期不清零——往期攒下的代币、任务进度与已领奖励全部保留，可跨期继续累积与兑换；以前的积分永不清零。
 * 边界：不改变 PK 计分与解锁判定，只做加法奖励；限免 / 体验卡对局照常计入答题与对局数。 */
const HOLIDAY_CFG=[
  {k:'winter',n:'寒假挑战',i:'寒',from:[12,1],to:[2,28],tip:'期末冲刺 + 寒假长线：每天练一点，攒代币换限定英雄'},
  {k:'summer',n:'暑假挑战',i:'暑',from:[7,1],to:[8,31],tip:'暑假 62 天：长线闯关 + 对局，代币换限定英雄'}
];
const HOLIDAY_TASKS=[
  {k:'check',n:'累计打卡',need:10,unit:'天',rw:30,tip:'每日打卡（阅读 / 练习 / 词汇任一模块）'},
  {k:'clear',n:'首次通关',need:12,unit:'关',rw:40,tip:'词汇峡谷首通关卡，重复通关不计'},
  {k:'ans',n:'答题量 · 均准 ≥85%',need:400,unit:'题',rw:30,acc:85,tip:'对局内答题总数，且累计平均准确率不低于 85%'},
  {k:'pk',n:'关键对局',need:6,unit:'局',rw:40,tip:'完成结算的 PK 局数（本机 / 多设备均计，不算超时与撤离）'},
  {k:'all',n:'四项全清',need:4,unit:'项',rw:20,tip:'领取上面四项后自动达成'}
];
const HOLIDAY_SHOP=[
  {k:'limit',n:'限定英雄 1 位',cost:80,tip:'武则天 / 嬴政，优先补未拥有的'},
  {k:'coin',n:'战功 500',cost:40,tip:'直接进英雄战功账户'},
  {k:'star',n:'星章 5 枚',cost:30,tip:'直接进星章账户'}
];
function hdPad2(n){return (n<10?'0':'')+n}
function hdDate(d){return (d.getMonth()+1)+'-'+hdPad2(d.getDate())}
function hdToday(){const d=new Date();return d.getFullYear()+'-'+hdPad2(d.getMonth()+1)+'-'+hdPad2(d.getDate())}
function hdWindow(cfg,y){
  const cross=(cfg.to[0]<cfg.from[0])||(cfg.to[0]===cfg.from[0]&&cfg.to[1]<cfg.from[1]);
  const s=new Date(y,cfg.from[0]-1,cfg.from[1],0,0,0,0);
  const e=new Date(cross?y+1:y,cfg.to[0]-1,cfg.to[1],23,59,59,999);
  return {cfg:cfg,s:s,e:e,key:cfg.k+'-'+s.getFullYear()};
}
function holidayNow(){
  const now=new Date(),y=now.getFullYear();
  let hit=null,next=null;
  HOLIDAY_CFG.forEach(cfg=>{
    [y-1,y,y+1].forEach(yy=>{
      const w=hdWindow(cfg,yy);
      if(now>=w.s&&now<=w.e)hit=w;
      else if(w.s>now&&(!next||w.s<next.s))next=w;
    });
  });
  const w=hit||next;if(!w)return null;
  w.state=hit?'active':'soon';
  w.left=Math.max(0,Math.ceil((w.e-now)/864e5));
  w.await=Math.max(0,Math.ceil((w.s-now)/864e5));
  w.total=Math.round((w.e-w.s)/864e5)+1;
  return w;
}
function hdBlank(){return {k:'',cnt:{check:0,clear:0,ans:0,hit:0,pk:0},got:{},token:0,last:''}}
function hdAcct(sid){
  const a=heroAcctFor(sid);if(!a)return null;
  const w=holidayNow();if(!w||w.state!=='active')return null;
  if(!a.ev||typeof a.ev!=='object')a.ev=hdBlank();
  const ev=a.ev;
  if(!ev.cnt||typeof ev.cnt!=='object')ev.cnt={check:0,clear:0,ans:0,hit:0,pk:0};
  if(!ev.got||typeof ev.got!=='object')ev.got={};
  if(ev.k!==w.key){ev.k=w.key}  /* 换期不清零：往期攒下的代币、任务进度与已领记录全部保留，可跨期继续累积与兑换 */
  return ev;
}
function hdCur(ev,t){
  if(!ev)return 0;
  if(t.k==='all')return HOLIDAY_TASKS.filter(x=>x.k!=='all'&&ev.got[x.k]).length;
  return ev.cnt[t.k]||0;
}
function hdAccPct(ev){const a=(ev&&ev.cnt.ans)||0,h=(ev&&ev.cnt.hit)||0;return a?Math.round(h/a*100):0}
function hdDone(ev,t){
  if(!ev)return false;
  if(t.k==='all')return HOLIDAY_TASKS.filter(x=>x.k!=='all').every(x=>!!ev.got[x.k]);
  if((ev.cnt[t.k]||0)<t.need)return false;
  if(t.acc&&hdAccPct(ev)<t.acc)return false;
  return true;
}
function hdClaim(k){
  const sid=state.identity&&state.identity.sid,ev=hdAcct(sid);
  if(!ev){toast('挑战未开启，或还没登录学生账号');return false}
  const t=HOLIDAY_TASKS.filter(x=>x.k===k)[0];if(!t)return false;
  if(ev.got[k]){toast('该项奖励已领取');return false}
  if(!hdDone(ev,t)){toast('任务还没完成，继续加油');return false}
  ev.got[k]=1;ev.token=(ev.token||0)+t.rw;
  toast('挑战任务完成：+'+t.rw+' 活动代币');
  return true;
}
function hdShopOK(it,ev){
  if(!ev||(ev.token||0)<it.cost)return false;
  if(it.k==='limit'){const a=heroAcct();return HEROES.filter(h=>h.limited&&!a.owned[h.id]).length>0}
  return true;
}
function hdBuy(k){
  const sid=state.identity&&state.identity.sid,ev=hdAcct(sid);
  if(!ev)return false;
  const it=HOLIDAY_SHOP.filter(x=>x.k===k)[0];if(!it)return false;
  if((ev.token||0)<it.cost){toast('活动代币不足：还差 '+(it.cost-(ev.token||0))+' 枚');return false}
  if(k==='limit'){
    const a=heroAcct(),lim=HEROES.filter(h=>h.limited&&!a.owned[h.id]);
    if(!lim.length){toast('两位限定英雄都已在阵容中');return false}
    const h=lim[0];a.owned[h.id]=1;ev.token-=it.cost;
    a.log.push({t:Date.now(),n:0,w:'寒暑假挑战兑换 '+h.name});if(a.log.length>240)a.log=a.log.slice(-240);
    toast('兑换成功：限定英雄 '+h.name);
    return true;
  }
  ev.token-=it.cost;
  if(k==='coin')heroCoinTo(sid,500,'寒暑假挑战兑换');
  else if(k==='star')heroStarTo(sid,5,'寒暑假挑战兑换');
  toast('兑换成功：'+it.n);
  return true;
}
/* 打卡联动：同一天只记 1 次 */
function hdTrackCheck(sid){
  const ev=hdAcct(sid);if(!ev)return;
  const tk=hdToday();
  if(ev.last===tk)return;
  ev.last=tk;ev.cnt.check=(ev.cnt.check||0)+1;
}
/* 对局联动：一局只记 1 次；超时 / 撤离不计对局数 */
function hdTrackRow(r){
  if(!r||!r.sid||r.left||r.timeout)return;
  const ev=hdAcct(r.sid);if(!ev)return;
  ev.cnt.pk=(ev.cnt.pk||0)+1;
  const h=(r.hit||0)+(r.miss||0);
  if(h){ev.cnt.ans=(ev.cnt.ans||0)+h;ev.cnt.hit=(ev.cnt.hit||0)+(r.hit||0)}
  if(r.unlock)ev.cnt.clear=(ev.cnt.clear||0)+1;
}
/* 大厅卡片 */
function vHolidayCardHTML(){
  const w=holidayNow();if(!w)return '';
  if(w.state==='soon'){
    return '<div class="vo-panel hv-card"><div class="hv-head"><span class="hv-ico">'+w.cfg.i+'</span><div><b>'+w.cfg.n+'</b>'+
      '<small>未开启 · '+w.await+' 天后开始（'+hdDate(w.s)+' — '+hdDate(w.e)+'）</small></div></div>'+
      '<div class="v-hint" style="margin-top:6px">'+w.cfg.tip+'</div>'+
      '<div class="hv-acts"><button class="vo-btn ghost" data-vact="holiday">查看挑战规则</button></div></div>';
  }
  const ev=hdAcct(state.identity&&state.identity.sid);
  const tok=ev?(ev.token||0):0,done=ev?HOLIDAY_TASKS.filter(t=>ev.got[t.k]).length:0;
  return '<div class="vo-panel hv-card"><div class="hv-head"><span class="hv-ico">'+w.cfg.i+'</span><div><b>'+w.cfg.n+' · 进行中</b>'+
    '<small>剩 '+w.left+' / '+w.total+' 天 · 已领 '+done+'/'+HOLIDAY_TASKS.length+' 项 · 活动代币 <b class="hv-tok">'+tok+'</b></small></div></div>'+
    '<div class="hv-bar"><i style="width:'+Math.round(done/HOLIDAY_TASKS.length*100)+'%"></i></div>'+
    '<div class="hv-acts"><button class="vo-btn" data-vact="holiday">'+w.cfg.i+' 查看挑战任务</button><span class="v-hint">'+w.cfg.tip+'</span></div></div>';
}
/* 挑战弹窗：任务 + 兑换 */
function openHoliday(){
  const m=document.getElementById('modal');if(!m)return;
  const w=holidayNow();if(!w){toast('当前没有可用的寒暑假挑战');return}
  const sid=state.identity&&state.identity.sid,ev=hdAcct(sid);
  const tok=ev?(ev.token||0):0;
  const gotN=ev?HOLIDAY_TASKS.filter(t=>ev.got[t.k]).length:0;
  const limOwn=HEROES.filter(h=>h.limited&&heroAcct().owned[h.id]).length;
  const tasks=HOLIDAY_TASKS.map(t=>{
    const cur=hdCur(ev,t),ok=hdDone(ev,t),got=ev&&ev.got[t.k];
    const pct=Math.min(100,Math.round(cur/t.need*100));
    return '<div class="hv-task'+(got?' got':'')+'"><div class="hv-trow"><b>'+t.n+'</b><span class="hv-rw">+'+t.rw+' 代币</span></div>'+
      '<div class="hv-bar"><i style="width:'+pct+'%"></i></div>'+
      '<div class="hv-trow"><small>'+cur+' / '+t.need+' '+t.unit+' · '+t.tip+(t.acc?' · 当前均准 '+hdAccPct(ev)+'%':'')+'</small>'+
      '<button class="vo-btn ghost" data-hvclaim="'+t.k+'"'+((ok&&!got)?'':' disabled')+'>'+(got?'已领取':'领取')+'</button></div></div>';
  }).join('');
  const shop=HOLIDAY_SHOP.map(it=>{
    const ok=hdShopOK(it,ev);
    return '<div class="hv-item"><div style="flex:1;min-width:0"><b>'+it.n+'</b><small>'+it.tip+'</small></div>'+
      '<span class="hv-cost">'+it.cost+' 代币</span><button class="vo-btn ghost" data-hvbuy="'+it.k+'"'+(ok?'':' disabled')+'>兑换</button></div>';
  }).join('');
  m.innerHTML='<div class="sheet hs-sheet"><div class="sheet-head"><h3>'+w.cfg.i+' '+w.cfg.n+' · '+w.key+'</h3></div><div class="sheet-body">'+
    '<div class="hint">挑战期 '+hdDate(w.s)+' — '+hdDate(w.e)+'（共 '+w.total+' 天'+(w.state==='active'?('，剩 '+w.left+' 天'):('，'+w.await+' 天后开始'))+'）。换期不清零：往期攒下的代币与任务进度全部保留，可跨期继续累积与兑换（以前的积分不会清零）；限免 / 体验卡对局照常计入答题与对局数。</div>'+
    '<div class="hv-sum"><span>活动代币 <b class="hv-tok">'+tok+'</b></span><span>已领任务 <b>'+gotN+'/'+HOLIDAY_TASKS.length+'</b></span><span>限定英雄 <b>'+limOwn+'/2</b></span>'+(ev?'':'<span>未登录：进度需登录学生账号后记录</span>')+'</div>'+
    '<div class="vo-sub" style="margin-top:12px">▸ 挑战任务</div>'+tasks+
    '<div class="vo-sub" style="margin-top:14px">▸ 代币兑换</div><div class="hv-shop">'+shop+'</div>'+
    '<button class="vo-btn ghost" id="hvClose" style="width:100%;margin-top:12px">关闭</button></div></div>';
  m.classList.remove('hidden');
  m.querySelectorAll('[data-hvclaim]').forEach(b=>b.onclick=()=>{if(hdClaim(b.dataset.hvclaim)){openHoliday();render()}});
  m.querySelectorAll('[data-hvbuy]').forEach(b=>b.onclick=()=>{if(hdBuy(b.dataset.hvbuy)){openHoliday();render()}});
  const cl=document.getElementById('hvClose');if(cl)cl.onclick=()=>closeModal();
}

/* ---------- 对局内二次确认（替代 confirm，防止全屏被强制退出 / 连点误确认） ---------- */
function vAskConfirm(msg,onYes,opt){
  try{
    const host=document.getElementById('main')||document.body;
    let bar=document.getElementById('vConfirmBar');
    if(bar)bar.remove();
    bar=document.createElement('div');bar.id='vConfirmBar';bar.className='v-confirm-bar';
    bar.innerHTML='<div class="vc-msg">'+msg+'</div><div class="vc-btns"><button type="button" class="ghost" data-vc="no">取消，继续对战</button><button type="button" class="danger" data-vc="yes">确认</button></div>';
    host.appendChild(bar);
    const done=ok=>{clearTimeout(bar._t);try{bar.remove()}catch(e){};if(ok)onYes()};
    bar.querySelector('[data-vc="no"]').onclick=()=>done(false);
    bar.querySelector('[data-vc="yes"]').onclick=()=>done(true);
    bar._t=setTimeout(()=>{try{bar.remove()}catch(e){}},(opt&&opt.ms)||8000);
    return true;
  }catch(e){return false}
}
/* ---------- 浏览器返回守卫：对局中按手机侧滑/返回键不再直接离开页面 ---------- */
function vGuardPush(){
  try{
    if(vGuardOn)return;
    history.pushState({__vGuard:1},'');vGuardOn=true;
  }catch(e){}
}
function vGuardDrop(){
  if(!vGuardOn)return;
  vGuardOn=false;
  try{if(history.state&&history.state.__vGuard)history.back()}catch(e){}
}
window.addEventListener('popstate',()=>{
  if(activeTab==='vocab'&&vPhase==='play'){
    vGuardOn=false;vGuardPush();
    toast('对局进行中：如确需结束，请点「✕ 撤离」并确认');
    return;
  }
  vGuardOn=false;
});
/* 误刷新 / 关标签页前提醒一次（移动端支持有限，桌面端有效） */
window.addEventListener('beforeunload',e=>{
  if(activeTab==='vocab'&&vPhase==='play'){e.preventDefault();e.returnValue='对局进行中，离开会丢失本局进度';return e.returnValue}
});

/* ---------- 动作分发 ---------- */
function vocabAction(el){
  if(el.classList&&el.classList.contains('skill')&&vPhase==='play'){openRocketModal();return}
  const a=el.dataset.vact;
  if(a==='rules'){openRulesModal();return}
  if(a==='mission'){openMissionModal();return}
  if(a==='hint'){vkRequestHint();return}
  if(isLocalSim()&&['en','cn','spk','opt'].includes(a)){
    let i=Number(el.dataset.pi);
    /* data-pi 缺失或越界（历史/重绘异常）时，从所在玩家面板推导槽位，保证"点了有反应" */
    if(!Number.isInteger(i)||i<0||!vsList[i]){
      const card=el.closest&&el.closest('[data-simplayer]');
      if(card){const ci=Number(card.getAttribute('data-simplayer'));if(Number.isInteger(ci))i=ci}
    }
    if(!Number.isInteger(i)||!vsList[i]||vsList[i].ended)return;
    vs=vsList[i];
  }
  if(a==="ver"){if(el.dataset.v!==vVer){vVer=el.dataset.v;vkResetWelcome();vPhase="lobby";vBeep(600,.05);render();window.scrollTo(0,0)}}
  else if(a==="pkMode"){
    const md=el.dataset.m||'local';
    const cap=md==='net'?8:(md==='solo'?1:3);
    const id=state.identity||{},sidOK=!!(id.sid&&vSidOK(id.sid));
    /* 单人挑战 / 多设备房间都要有学生账号，否则进度与积分无处记录 */
    if((md==='net'||md==='solo')&&!sidOK){
      toast('先登录学生身份（姓名 + 25 开头的六位学号）才能开'+(md==='solo'?'单人挑战':'多设备房间'));
      if(typeof openIdentityModal==='function')openIdentityModal();
      else toast('请到「数据」页填写姓名和学号');
      return;
    }
    if(!pk||pk.mode!==md)pkNew(md,md==='solo'?1:Math.max(2,Math.min(cap,(pk&&pk.count)||3)));
    /* 从准备室 / 对局 / 结算页切模式时先回大厅，避免“点了没反应” */
    if(vPhase==='play'||vPhase==='ready'||vPhase==='interim'||vPhase==='result')vPhase='lobby';
    /* 多设备：默认直接送 3 位 ★★★（与同设备口径一致），并收起新手自选窗，别卡住流程 */
    if(md==='net'){
      const mm=document.getElementById('modal');
      if(mm&&/新手礼包/.test(mm.innerHTML||'')){try{closeModal()}catch(e){}}
      heroEnsureGift(id.sid);
    }
    try{render()}catch(e){toast('界面刷新失败：'+(e&&e.message||e));console.error(e)}
    window.scrollTo(0,0);
    toast(md==='solo'?'已进入「单人挑战」：先选 1 位英雄，再点「选择关卡」':(md==='net'?'已进入「多设备房间 PK」':'已进入「本机同时 PK」'));
  }
  else if(a==="pkCount"){const max=pk&&pk.mode==='net'?8:3,c=Math.max(2,Math.min(max,parseInt(el.dataset.c,10)||3));if(pk){if(pk.room){toast('房间人数已锁定，请先撤离房间再修改');return}pk.count=c;pk.heroes=pk.heroes.slice(0,c);pk.players=[];pk.accounts=(pk.accounts||[]).slice(0,c);if(pk.mySlot>=c)pk.mySlot=0}render()}
  else if(a==="heroShop"){openHeroShop()}
  else if(a==="heroGift"){openHeroGift()}
  else if(a==="holiday"){openHoliday()}
  else if(a==="heroPage"){
    const p=parseInt(el.dataset.p,10);const ac=heroAcct(),fr=heroFreeIds();
    const n=HEROES.filter(hh=>!!ac.owned[hh.id]||fr.indexOf(hh.id)>=0||(((ac.tickets||{})[hh.id])||0)>0).length;
    const pages=Math.max(1,Math.ceil((n||HEROES.length)/HERO_PAGE_SIZE));
    heroPage=Math.max(0,Math.min(pages-1,Number.isFinite(p)?p:0));render();return;
  }
  else if(a==="hero"){
    if(!pk)pkNew('local',3);
    const hid=el.dataset.h,idx=pk.heroes.indexOf(hid),need=pkNeed();
    const hh=heroOf(hid),ac=heroAcct(),own=!!ac.owned[hid],free=heroFreeIds().indexOf(hid)>=0,tk=((ac.tickets||{})[hid]||0)>0;
    if(!own&&!free&&!tk){openHeroModal(hid);return}
    if(pk.mode==='net'&&!own){
      /* 多设备房间：与同设备口径一致，不设熟练度门槛；未拥有的英雄首关直接赠送（每账号 1 位） */
      if(heroNetGrant(state.identity&&state.identity.sid,hid))toast('🎁 房间对战首关：已赠送英雄「'+hh.name+'」');
      else{toast('该英雄未拥有：房间对战每人可赠送 1 位，本账号已用完');openHeroModal(hid);return}
    }
    if(pk.mode==='net'){
      /* 房间模式：每台设备只选 1 位英雄，重复点击取消 */
      if(idx>=0){pk.heroes=[];pk.roomData&&pk.roomData.players&&(pk.roomData.players[pk.mySlot].hero=null)}
      else{pk.heroes=[hid];vBeep(660,.05)}
      pk.players=[];
    }else{
      if(idx>=0){pk.heroes.splice(idx,1);pk.players=[]}
      else{
        if(pk.heroes.length>=pk.count){toast('最多选 '+pk.count+' 位英雄，请先取消一位');return}
        pk.heroes.push(hid);pk.players=[];vBeep(660,.05);
      }
    }
    if(idx<0&&pk.heroes.indexOf(hid)>=0)heroGiftStep('pick');
    render();
  }
  else if(a==="pkCreate"){
    if(!state.identity){toast('请先在数据页填写姓名和学号');openIdentityModal&&openIdentityModal();return}
    heroEnsureGift(state.identity.sid);
    if(pk.heroes.length<1){toast('请先选择英雄');return}
    if(!(pk.count>=2&&pk.count<=8)){toast('多设备人数需为 2–8 人');return}
    const code=(Math.random().toString(36).slice(2,6)).toUpperCase();
    toast('正在创建房间…');
    pkRoomCreate(code).then(()=>{toast('房间号 '+code+' · 分享给其他玩家');render()}).catch(e=>toast('创建失败：'+e.message));
  }
  else if(a==="pkJoin"){
    if(!state.identity){toast('请先在数据页填写姓名和学号');openIdentityModal&&openIdentityModal();return}
    heroEnsureGift(state.identity.sid);
    if(pk.heroes.length<1){toast('请先选择英雄');return}
    const code=($("#pkCodeIn")||{}).value||'';
    pkRoomJoin(code).then(()=>{toast('已加入房间 '+pk.room);render()}).catch(e=>toast('加入失败：'+e.message));
  }
  else if(a==="pkRefresh"){pkRoomPoll().then(()=>render())}
  else if(a==="pkReady"){const me=pk.players[pk.mySlot]||{};pkSetReady(!me.ready)}
  else if(a==="pkAcct"){pkAcctModal(parseInt(el.dataset.i,10))}
  else if(a==="pkAcctLogin"){pkAcctLogin(parseInt(el.dataset.i,10))}
  else if(a==="pkAcctClear"){pkAcctClear(parseInt(el.dataset.i,10))}
  else if(a==="pkAcctPull"){toast('正在从云端拉取名单…');pkPullRoster(true).then(n=>{render();toast(n?'已从云端补充 '+n+' 个账号':'名单没有变化（或云端不可用）')})}
  else if(a==="pkStartNow"){pkTryStartRound()}
  else if(a==="pkLeave"){pkLeaveRoom()}
  else if(a==="pkKick"){pkKickPlayer(parseInt(el.dataset.i,10))}
  else if(a==="toSelect"){
    const need=pkNeed();
    if(!pk||pk.heroes.length<need){toast('请先选择 '+(pk&&pk.mode==='net'?'1 位英雄':(pk?pk.count:3)+' 位不同英雄'));return}
    if(pk.mode==='net'&&!pk.room){toast('请先创建或加入房间');return}
    vPhase="select";render();window.scrollTo(0,0);
  }
  else if(a==="backLobby"){stopPkBattleAudio();vGuardDrop();vExitFullscreen();vkResetWelcome();vPhase="lobby";render();window.scrollTo(0,0)}
  else if(a==="backSelect"){vPhase="select";render();window.scrollTo(0,0)}
  else if(a==="unit"){
    if(!vUnlocked(el.dataset.u)){toast("🔒 上一关准确率需 ≥80% 且限时内完成才能解锁（所有达标者均解锁）（手册 12.3）");vBeep(160,.15,"sawtooth",.05);return}
    vUnit=el.dataset.u;
    /* 房间模式：房主（slot 0）改关卡后同步给房间，其他玩家跟随房主 */
    if(pk.mode==='net'&&pk.room){
      if((pk.mySlot||0)===0){
        pk.roomData.unit=vUnit;
        /* v20261216b：房间行 data 必须是 {pk:{...}}（与 pkRoomCreate / pkRoomPatchMe 一致）；
           旧版直接写 pk.roomData 会丢掉 pk 外壳，导致其它设备读取 row.data.pk 为 undefined、无法加入 / 准备 / 开赛。
           这里统一走 pkRoomPatchAll：先取房间最新快照再改 unit，避免覆盖刚加入的玩家，也不破坏外壳 */
        pkRoomPatchAll(function(room){room.unit=vUnit;room.set=vVer}).catch(function(){});
      }else if(pk.roomData.unit&&pk.roomData.unit!==vUnit){
        vUnit=pk.roomData.unit;toast('已切换到房间关卡：'+VD()[vUnit].en);
      }
    }
    vPhase="brief";render();window.scrollTo(0,0);
  }
  else if(a==="mode"){vMode=el.dataset.m;render()}
  else if(a==="startPK"){
    const _id=state.identity||{};
    if(!(_id.sid&&vSidOK(_id.sid))){
      toast('请先登录学生身份：姓名 + 25 开头的六位学号 + 密码');
      if(typeof openIdentityModal==='function')openIdentityModal();
      return;
    }
    if(!pk||pk.heroes.length<pkNeed()){toast('请先选择英雄');return}
    if(pk.mode==='net'&&!pk.room){toast('请先创建或加入房间');return}
    if(pk.mode==='solo'){
      /* 单人挑战：直接用自己的账号开打，不需要准备室与多人账号登录 */
      const sid=state.identity.sid,nm=state.identity.name||'我';
      pk.accounts=[{sid:sid,name:nm}];
      pk.players=[{hero:pk.heroes[0],sid:sid,name:nm,acc:null,timeMs:0,hit:0,miss:0,done:0,total:0,win:false,timeout:false,seed:''}];
      pk.cur=0;vStart();return;
    }
    if(pk.mode==='net'){
      /* 房间模式：先进同步准备室，全员准备后由房主写入统一开赛时刻，各设备同一秒开打 */
      pkSyncPlayers();
      if(pk.roomData&&pk.roomData.startAt){toast('本局已同步开赛，请等下一局');return}
      if(typeof pk.mySlot!=='number')pk.mySlot=0;
      pk.cur=pk.mySlot;vPhase="ready";render();window.scrollTo(0,0);
      pkReadyPoll();pkSetReady(true);
    }else{
      pk.accounts=Array.isArray(pk.accounts)?pk.accounts:[];
      pk.players=pk.heroes.map((hid,i)=>{const a=pk.accounts[i]||{};return {hero:hid,sid:a.sid||'',name:a.name||('玩家'+(i+1)),acc:null,timeMs:0,hit:0,miss:0,done:0,total:0,win:false,timeout:false,seed:''}});
      pk.cur=0;vPhase="ready";render();window.scrollTo(0,0);
    }
  }
  else if(a==="goPlay"){
    if(pk.mode!=='net'){
      const miss=pk.players.findIndex(p=>!p.sid);
      if(miss>=0){toast('请先为玩家 '+(miss+1)+' 登录账号');pkAcctModal(miss);return}
      const sids=pk.players.map(p=>p.sid);
      if(new Set(sids).size!==sids.length){toast('每位玩家必须使用不同账号');return}
    }
    vStart();
  }
  else if(a==="fullscreen"){
    const wasFs=!!(document.fullscreenElement||document.body.classList.contains('v-focusmode'));
    vToggleFullscreen();
    if(vPhase==='play')toast(wasFs?'已退出全屏，对局继续；如要结束本局请点「✕ 撤离」':'已进入全屏对战');
    return;
  }
  else if(a==="mute"){
    pkMuted=!pkMuted;if(pkMuted)stopPkBattleAudio();else if(vPhase==='play')startPkBattleAudio();
    /* 对局中只改按钮文字，不整页重绘：重建 DOM 会打断正在点的单词 */
    const mb=document.querySelectorAll('[data-vact="mute"]');
    if(mb.length)mb.forEach(b=>{b.textContent=pkMuted?'🔇 音效关':'🔊 音效开'});
    else render();
  }
  else if(a==="vkLine"){vkVoiceLine(+el.dataset.i||0);return}
  else if(a==="vkPlayAll"){vkPlayAll();return}
  else if(a==="vkVoice"){const on=vkSetVoice(!vkVoiceOn);render();toast(on?'🔈 台词语音已开启（点台词可试听）':'🔇 台词语音已关闭，老师可照提词自己念')}
  else if(a==="nextPlayer"){pk.cur++;vPhase="ready";render();window.scrollTo(0,0)}
  else if(a==="showResult"){pkFinalize()}
  else if(a==="pkAgain"){
    if(pk.mode==='net'){
      pkStopPoll();pkStopWait();pkDropCountdown();
      pkRoomPatchAll(room=>{room.startAt=0;room.roundId='';room.players.forEach(p=>{p.acc=null;p.timeMs=0;p.hit=0;p.miss=0;p.done=0;p.total=0;p.win=false;p.timeout=false;p.seed='';p.ready=false;p.started=false;p.syncOk=null;p.syncSkew=0;p.plus=0;p.minus=0;p.hp=100})})
        .then(()=>{vPhase='ready';render();window.scrollTo(0,0);pkReadyPoll()})
        .catch(e=>toast('重置本局失败：'+e.message));
    }else if(pk.mode==='solo'){
      const sid=(state.identity&&state.identity.sid)||'',nm=(state.identity&&state.identity.name)||'我';
      pk.players=[{hero:(pk.heroes||[])[0],sid:sid,name:nm,acc:null,timeMs:0,hit:0,miss:0,done:0,total:0,win:false,timeout:false,seed:''}];
      pk.cur=0;vPhase='brief';render();window.scrollTo(0,0);
    }else{
      pk.players=pk.heroes.map((hid,i)=>{const a=(pk.accounts||[])[i]||{};return {hero:hid,sid:a.sid||'',name:a.name||('玩家'+(i+1)),acc:null,timeMs:0,hit:0,miss:0,done:0,total:0,win:false,timeout:false,seed:''}});
      pk.cur=0;vPhase="ready";render();window.scrollTo(0,0);
    }
  }
  else if(a==="abort"){
    const n=(isLocalSim()&&vsList)?vsList.length:((pk&&pk.count)||1);
    const msg=isLocalSim()
      ? ('确认撤离本次对战？<br><b style="color:#ff8a7a">本机 '+n+' 位玩家的本局进度都会作废</b>（不计入奖励、不解锁），回到大厅。')
      : '确认撤离本次对战？本局进度不计入奖励。';
    vAskConfirm(msg,()=>{stopVTimer();stopPkBattleAudio();pkStopInterim();pkStopPoll();pkStopWait();pkDropCountdown();vGuardDrop();vExitFullscreen();vPhase="lobby";render()});
  }
  else if(a==="rev"){vSpeak(el.dataset.w,isLocalSim()?vsSlot(vs):-1)}
  else if(a==="jump"){
    const n=parseInt(($("#vJump")||{}).value,10);
    const total=VERKEYS().reduce((s,k)=>s+VD()[k].words.length,0);
    if(!n||n<1||n>total){toast("序号超出范围（1–"+total+"）");return}
    const target=vSectorOfIndex(n);
    if(!vUnlocked(target)){toast("🔒 该关卡未解锁：上一关准确率需 ≥80% 且限时内完成（所有达标者均解锁；手册 12.3）");vBeep(160,.15,"sawtooth",.05);return}
    vUnit=target;vPhase="brief";render();window.scrollTo(0,0);
  }
  else if(vPhase!=="play")return;
  else if(a==="en")vPickEn(el.dataset.w);
  else if(a==="cn")vPickCn(el.dataset.w);
  else if(a==="spk"){const pi=Number(el.dataset.pi),w=el.dataset.w||(vs&&vs.q&&vs.q.item[0]);if(w)speakEn(w,isLocalSim()&&pi>=0&&vsList&&vsList[pi]?pi:(vs?vsSlot(vs):-1))}
  else if(a==="opt")vPickOpt(el.dataset.w);
}

/* 对外暴露 */
window.viewVocab=viewVocab;
window.vocabAction=vocabAction;
window._vdbg={VK_COMMS:VK_COMMS,openRulesModal:openRulesModal,openMissionModal:openMissionModal,openRocketModal:openRocketModal,vkRequestHint:vkRequestHint,VERKEYS:VERKEYS,vocab:vocab,vEnd:vEnd,vStart:vStart,vNow:vNow,pkClockOff:()=>pkClockOff,pkClockN:()=>pkClockN,pkLimit:pkLimit,pkLimitText:pkLimitText,pkRanking:pkRanking,pkScoring:pkScoring,testPK:(m,ps)=>{pk={mode:m,players:ps||[],room:m==="net"?"T121":"",mySlot:0,roomData:m==="net"?{players:ps||[]}:null}},testVS:(h,list)=>{vs=h;vsList=list||null},vSoloResultHTML:vSoloResultHTML,soloFinish:soloFinish,PK_LOCAL_TIME_MS:PK_LOCAL_TIME_MS,PK_NET_TIME_MS:PK_NET_TIME_MS,SOLO_TIME_MS:SOLO_TIME_MS,SOLO_ACC:SOLO_ACC,
  pkNetBegin:pkNetBegin,pkWaitTick:pkWaitTick,pkTryStartRound:pkTryStartRound,pkSetReady:pkSetReady,pkReadyPoll:pkReadyPoll,pkLeaveRoom:pkLeaveRoom,pkIsStarter:pkIsStarter,
  pkRoomJoin:pkRoomJoin,pkRoomPatchMe:pkRoomPatchMe,pkRoomPatchAll:pkRoomPatchAll,pkSyncPlayers:pkSyncPlayers,
  pkRoomWrite:pkRoomWrite,pkRoomReq:pkRoomReq,pkRoomCreate:pkRoomCreate,pkRoomSubmit:pkRoomSubmit,pkFetch:pkFetch,PK_REQ_TIMEOUT:PK_REQ_TIMEOUT,pkMarkAllReady:pkMarkAllReady,
  vLevelPaid:vLevelPaid,vMarkLevelPaid:vMarkLevelPaid,vLevelFirstPay:vLevelFirstPay,vPaidKey:vPaidKey,vEnsureRoot:vEnsureRoot,
  pkBindAcct:pkBindAcct,pkAcctModal:pkAcctModal,pkAcctList:pkAcctList,pkAcctLogin:pkAcctLogin,pkAcctClear:pkAcctClear,pkDraft:()=>pkDraft,pkPullRoster:pkPullRoster,acctNameOf:acctNameOf,vocabOfSid:vocabOfSid,addPointsToSid:addPointsToSid,vs:()=>vs,setUnit:k=>{vUnit=k},getUnit:()=>vUnit,unitKeys:()=>Object.keys(VD()),last:()=>vLast,setVs:(k,v)=>{if(vs)vs[k]=v},vUnlocked:vUnlocked,vAwardTo:vAwardTo,vRecordAttempt:vRecordAttempt,vClrRecord:vClrRecord,vClrCount:vClrCount,vClrAward:vClrAward,vMilestoneAward:vMilestoneAward,vDocRoot:vDocRoot,vWeekKey:vWeekKey,vMonthKey:vMonthKey,vWeekEndKey:vWeekEndKey,VC_WEEK_NEED:VC_WEEK_NEED,VC_PASS:VC_PASS,VC_SET_BONUS:VC_SET_BONUS,VC_MONTH_BONUS:VC_MONTH_BONUS,VC_BOTH_BONUS:VC_BOTH_BONUS,VC_WEEK_BONUS:VC_WEEK_BONUS,VC_MONTH_BONUS:VC_MONTH_BONUS,
  VK_COMMS:VK_COMMS,VK_LINES:VK_LINES,vkSpeak:vkSpeak,vkVoiceLine:vkVoiceLine,vkPlayAll:vkPlayAll,vkSetVoice:vkSetVoice,vkStopVoice:vkStopVoice,vkAutoWelcome:vkAutoWelcome,vkResetWelcome:vkResetWelcome,vkVoiceOn:()=>vkVoiceOn,vDispEn:vDispEn,vDispCn:vDispCn,setVer:k=>{vVer=k},vTileSizeCls:vTileSizeCls,
  HEROES:HEROES,HERO_CLASSES:HERO_CLASSES,HERO_PRICE:HERO_PRICE,HERO_RANKS:HERO_RANKS,HERO_GATE:HERO_GATE,heroAcct:heroAcct,heroAcctFor:heroAcctFor,heroBuy:heroBuy,heroGiftPick:heroGiftPick,heroEnsureGift:heroEnsureGift,heroNetGrant:heroNetGrant,heroSettle:heroSettle,heroRank:heroRank,heroAvgAcc:heroAvgAcc,heroFreeIds:heroFreeIds,heroShopIds:heroShopIds,heroProfOK:heroProfOK,heroProfOf:heroProfOf,heroMedalSum:heroMedalSum,heroExchangeMedal:heroExchangeMedal,heroClassClaim:heroClassClaim,heroUnlockHidden:heroUnlockHidden,openHeroModal:openHeroModal,openHeroShop:openHeroShop,openHeroGift:openHeroGift,HERO_SKILL:HERO_SKILL,HERO_SKILL_CAP:HERO_SKILL_CAP,HERO_ULT_MAX:HERO_ULT_MAX,ULT_TIME_MS:ULT_TIME_MS,HERO_ULT_MIN_RARITY:HERO_ULT_MIN_RARITY,heroUltTimeWarp:heroUltTimeWarp,pkApplyTimeWarp:pkApplyTimeWarp,vComboHeal:vComboHeal,vComboTimeCut:vComboTimeCut,COMBO_CUT_AT:COMBO_CUT_AT,COMBO_CUT_MS:COMBO_CUT_MS,COMBO_HEAL:COMBO_HEAL,vWrong2TimeCut:vWrong2TimeCut,WRONG2_CUT_MS:WRONG2_CUT_MS,vDuelStageHTML:vDuelStageHTML,vDuelFx:vDuelFx,vDuelSync:vDuelSync,vDuelPop:vDuelPop,vSimWaveCap:vSimWaveCap,vSimReflow:vSimReflow,VWAVE_MAX:VWAVE_MAX,pkRoomJoin:pkRoomJoin,pkRoomPatchMe:pkRoomPatchMe,pkSetReady:pkSetReady,pkTryStartRound:pkTryStartRound,heroSkillHit:heroSkillHit,heroSkillShield:heroSkillShield,heroSkillPayout:heroSkillPayout,heroSkillSlot:heroSkillSlot,heroSkillOwned:heroSkillOwned,vToast:vToast,speakEn:speakEn,vSpeechState:()=>({queued:vSpeechQueued,owner:vSpeechOwner.slot}),setVsList:a=>{vsList=a},vsList:()=>vsList,vNextWave:vNextWave,words:(k)=>{const u=VD()[k||vUnit];return u?u.words:[]},holidayNow:holidayNow,hdAcct:hdAcct,hdDone:hdDone,hdClaim:hdClaim,hdBuy:hdBuy,hdTrackCheck:hdTrackCheck,hdTrackRow:hdTrackRow,hdAccPct:hdAccPct,hdCur:hdCur,vHolidayCardHTML:vHolidayCardHTML,openHoliday:openHoliday,HOLIDAY_TASKS:HOLIDAY_TASKS,HOLIDAY_SHOP:HOLIDAY_SHOP,HOLIDAY_CFG:HOLIDAY_CFG,vHudHTML:vHudHTML,vPickCn:vPickCn,vPickEn:vPickEn,vJudge:vJudge,vPickOpt:vPickOpt,vFxLayer:vFxLayer,vFxBig:vFxBig,vFxHit:vFxHit,vSfx:vSfx,freshBattle:freshBattle,vEnd:vEnd,vStart:vStart,vPaint:vPaint,setVsObj:o=>{vs=o},getVs:()=>vs,vHeroBarHTML:vHeroBarHTML,pk:()=>pk,setPk:o=>{pk=o},pkNew:pkNew,pkRanking:pkRanking,phase:()=>vPhase,setPhase:p=>{vPhase=p},render:()=>render(),pkFinalize:pkFinalize,PK_TIME_MS:PK_TIME_MS,PK_FAST_MS:PK_FAST_MS,pkScoring:pkScoring,SOLO_TIME_MS:SOLO_TIME_MS,SOLO_ACC:SOLO_ACC,SOLO_WORDS:SOLO_WORDS,SOLO_PASS_NEED:SOLO_PASS_NEED,soloPassOf:soloPassOf,soloSetPass:soloSetPass,soloBestOf:soloBestOf,setUnit:u=>{vUnit=u},getUnit:()=>vUnit,vkeys:()=>VERKEYS().slice(),vver:()=>vVer,unlocked:k=>vUnlocked(k),unlockedStrict:k=>vUnlockedStrict(k),unlockCount:()=>vUnlockCount(),unitIdx:k=>vUnitIdx(k),bestAccOf:k=>vUnitAcc(vocab(),k),vLastGet:()=>vLast,pkLimit:pkLimit,pkLimitText:pkLimitText,PK_LOCAL_TIME_MS:PK_LOCAL_TIME_MS,PK_NET_TIME_MS:PK_NET_TIME_MS,showPkStartFlash:showPkStartFlash,vsLimit:vsLimit,soloClaimedToday:soloClaimedToday,soloMarkToday:soloMarkToday,soloFinish:soloFinish,playHitSfx:playHitSfx,playWinSfx:playWinSfx,vPenaltyWord:vPenaltyWord,sims:()=>vsList,setSim:i=>{if(vsList&&vsList[i])vs=vsList[i]},isLocalSim:isLocalSim,setMode:m=>{vMode=m},audioActive:()=>!!pkBgTimer,muted:()=>pkMuted,startAudio:startPkBattleAudio,stopAudio:stopPkBattleAudio,pkSyncDebug:()=>({off:pkClockOff,n:pkClockN,wait:!!pkWaitTimer,poll:!!pkPollTimer,vnow:vNow(),now:Date.now(),sa:(pk&&pk.roomData&&pk.roomData.startAt)||0})};
if(!state.vocab)save();
if(activeTab==="vocab")render();
})();

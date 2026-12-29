/* 橘猫测试助手 - 页面面板（Shadow DOM 隔离，不污染宿主页面样式） */
(function () {
  "use strict";
  if (window.__octhPanelLoaded) return;
  window.__octhPanelLoaded = true;
  const U = window.OCTHUtils;
  const SKILLS = window.OCTHSKILLS || [];
  const VERSION = "0.6.7";

  const ICONS = {
    swap: '<path d="M4 7h13M13 3l4 4-4 4M20 17H7M11 13l-4 4 4 4"/>',
    shield: '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
    braces: '<path d="M8 4c-2 0-3 1-3 3v3c0 1-.5 2-2 2 1.5 0 2 1 2 2v3c0 2 1 3 3 3M16 4c2 0 3 1 3 3v3c0 1 .5 2 2 2-1.5 0-2 1-2 2v3c0 2-1 3-3 3"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    text: '<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
    cam: '<rect x="3" y="7" width="18" height="13" rx="3"/><circle cx="12" cy="13" r="3.5"/><path d="M8 7l1.5-3h5L16 7"/>',
    cursor: '<path d="M6 3l13 9-7 1.5L9 20z"/>',
    edit: '<path d="M4 20h4L20 8l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    link: '<path d="M10 14a5 5 0 007 0l3-3a5 5 0 00-7-7l-1.5 1.5M14 10a5 5 0 00-7 0l-3 3a5 5 0 007 7L12.5 18.5"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="3"/><path d="M5 15H4a1 1 0 01-1-1V4a1 1 0 011-1h10a1 1 0 011 1v1"/>',
    table: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 10h18M3 15h18M10 10v10M16 10v10"/>',
    key: '<circle cx="8" cy="15" r="5"/><path d="M11.5 11.5L21 2M16 7l3 3M13.5 9.5l2 2"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.5 4.5l1.5 1.5M18 18l1.5 1.5M19.5 4.5L18 6M6 18l-1.5 1.5"/>',
    moon: '<path d="M20 14A8.5 8.5 0 1110 4a7 7 0 0010 10z"/>',
    contrast: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 010 18z" fill="currentColor" stroke="none"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5A2.5 2.5 0 1112 12v1.5"/><circle cx="12" cy="17" r="1" fill="currentColor" stroke="none"/>',
    gear: '<circle cx="12" cy="12" r="3.5"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5M16 5.2a3.5 3.5 0 010 5.6M17.5 14.8c2.1.7 3.5 2.6 3.5 5.2"/>',
    replay: '<path d="M20 12a8 8 0 11-2.3-5.6M20 3v5h-5"/>',
    bug: '<rect x="7" y="8" width="10" height="12" rx="5"/><path d="M12 8V4M8.5 5L6 2.5M15.5 5L18 2.5M7 13H3M21 13h-4M7.5 18L4 20.5M16.5 18L20 20.5M12 12v8"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z"/>',
    compare: '<rect x="3" y="4" width="7.5" height="16" rx="2"/><rect x="13.5" y="4" width="7.5" height="16" rx="2"/>',
    record: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5" fill="currentColor" stroke="none"/>',
    gauge: '<path d="M4 15a8 8 0 1116 0"/><path d="M12 15l4.5-5"/><circle cx="12" cy="15" r="1.4" fill="currentColor" stroke="none"/><path d="M3 19h18"/>',
    linkoff: '<path d="M9 15l-2.5 2.5a3.5 3.5 0 01-5-5L4 10M15 9l2.5-2.5a3.5 3.5 0 015 5L20 14M4 4l16 16"/>',
    bell: '<path d="M6 16v-5a6 6 0 0112 0v5l1.5 3h-15z"/><path d="M10 21a2.2 2.2 0 004 0"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16.5 9"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1" fill="currentColor" stroke="none"/><circle cx="4.5" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="4.5" cy="18" r="1" fill="currentColor" stroke="none"/>',
    download: '<path d="M12 3v11M7 10l5 5 5-5"/><path d="M4 19h16"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
    code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/>'
  };
  const icon = (name, size) =>
    '<svg viewBox="0 0 24 24" width="' + (size || 19) + '" height="' + (size || 19) +
    '" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + ICONS[name] + "</svg>";

  const CSS = `
  :host{all:initial}
  *{box-sizing:border-box;margin:0;padding:0;font-family:-apple-system,"PingFang SC","Microsoft YaHei",sans-serif}
  .ball{position:fixed;z-index:2147483646;width:88px;height:80px;cursor:pointer;user-select:none;touch-action:none;will-change:transform}
  .ball .catflip{width:84px;height:75px;margin:2px auto 0;pointer-events:none;position:relative}
  .ball .catbreath{position:absolute;inset:0;transform-origin:50% 92%}
  .ball .catimg{position:absolute;inset:0;width:84px;height:75px;object-fit:contain;pointer-events:none;opacity:0}
  .ball.sleeping.anim .catflip{animation:catbreathe 2.8s ease-in-out infinite}
  @keyframes catbreathe{0%,100%{transform:scale(1,1)}50%{transform:scale(1.025,1.05)}}
  .zzz{position:absolute;right:8px;top:0;font-weight:800;color:#007aff;font-size:15px;display:none;pointer-events:none;text-shadow:0 1px 2px #fff}
  .ball.sleeping.anim .zzz{display:block;animation:float 2.8s ease-in-out infinite}
  .ball.paused .catflip,.ball.paused .zzz,.ball.paused .recdot{animation-play-state:paused!important}
  @media (prefers-reduced-motion:reduce){.ball .catflip,.ball .zzz,.ball .recdot{animation:none!important}}
  @keyframes breathe{0%,100%{transform:scale(1)}50%{transform:scale(1.15)}}
  @keyframes float{0%{opacity:0;transform:translateY(4px) scale(.8)}40%{opacity:1}100%{opacity:0;transform:translateY(-11px) scale(1.15)}}
  .panel{position:fixed;z-index:2147483647;width:320px;max-width:calc(100vw - 16px);max-height:min(82vh,560px);overflow-y:scroll;border-radius:20px;padding:12px;box-shadow:0 12px 34px rgba(17,24,39,.22);font-size:13px;line-height:1.45}
  .panel.light{background:#f4f6fb;color:#111827}
  .panel.dark{background:#0b0e14;color:#f5f7fb}
  .head{display:flex;align-items:center;gap:9px}
  .title{font-size:15px;font-weight:700}
  .ver{font-size:11px;font-weight:400;margin-left:5px}
  .light .ver{color:#8a95a5}.dark .ver{color:#7d8798}
  .tagline{font-size:11px;margin-top:1px}
  .light .tagline{color:#5f6b7a}.dark .tagline{color:#a9b2c2}
  .icons{margin-left:auto;display:flex;gap:8px}
  .ic{width:28px;height:28px;border-radius:9px;display:flex;align-items:center;justify-content:center;cursor:pointer;border:none}
  .light .ic{background:#eef3fa;color:#007aff}.dark .ic{background:#222936;color:#0a84ff}
  .card{margin-top:8px;border-radius:13px;padding:10px 11px;border:1px solid}
  .light .card{background:#fff;border-color:#e6ebf2}.dark .card{background:#171b24;border-color:#2a303c}
  .env{display:flex;justify-content:space-between;align-items:center;gap:10px}
  .env .host{font-size:13px;font-weight:700;word-break:break-all}
  .who{font-size:11.5px;margin-top:2px}
  .light .who,.light .sub{color:#5f6b7a}.dark .who,.dark .sub{color:#a9b2c2}
  .sub{font-size:11.5px}
  .btn-primary{color:#fff;font-size:12px;font-weight:600;border-radius:9px;padding:6px 11px;cursor:pointer;white-space:nowrap;border:none}
  .light .btn-primary{background:#007aff}.dark .btn-primary{background:#0a84ff}
  .btn{font-size:12px;font-weight:600;border-radius:9px;padding:6px 10px;cursor:pointer;border:1px solid}
  .light .btn{background:#eef3fa;color:#007aff;border-color:#e6ebf2}
  .dark .btn{background:#222936;color:#0a84ff;border-color:#2a303c}
  .btn-danger{color:#ff3b30!important}
  .cred{display:flex;align-items:center;gap:10px;cursor:pointer}
  .cred .n{font-size:13px;font-weight:600}
  .fmt{margin-left:auto;font-size:10.5px;font-weight:600;border-radius:8px;padding:5px 8px;white-space:nowrap}
  .light .fmt{background:#eef3fa;color:#007aff}.dark .fmt{background:#222936;color:#0a84ff}
  .grid{display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:1fr;gap:7px;margin-top:8px}
  .gbtn{border-radius:13px;height:60px;padding:5px 3px;text-align:center;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;border:1px solid;background:none;color:inherit;width:100%}
  .light .gbtn{background:#fff;border-color:#e6ebf2}.dark .gbtn{background:#171b24;border-color:#2a303c}
  .gbtn:hover{border-color:#007aff}
  .gbtn .e{width:26px;height:26px;flex:none;border-radius:9px;display:flex;align-items:center;justify-content:center;margin-bottom:4px}
  .light .gbtn .e{background:#eef3fa;color:#007aff}.dark .gbtn .e{background:#222936;color:#0a84ff}
  .gbtn .n{font-size:12.5px;font-weight:600;white-space:nowrap;line-height:1.3;height:17px}
  .foot{margin-top:10px;font-size:11px;text-align:center}
  .light .foot{color:#a3adbb}.dark .foot{color:#5d6779}
  .back{font-size:12.5px;font-weight:600;cursor:pointer;background:none;border:none;padding:0;white-space:nowrap;flex:none}
  .light .back{color:#007aff}.dark .back{color:#0a84ff}
  .vtitle{font-size:14.5px;font-weight:700}
  .list{margin-top:9px;display:flex;flex-direction:column;gap:7px}
  .row{border-radius:13px;padding:9px 11px;display:flex;align-items:center;gap:10px;cursor:pointer;border:1px solid;text-align:left;color:inherit;width:100%}
  .light .row{background:#fff;border-color:#e6ebf2}.dark .row{background:#171b24;border-color:#2a303c}
  .row .e{width:30px;height:30px;flex:none;border-radius:10px;display:flex;align-items:center;justify-content:center}
  .light .row .e{background:#eef3fa;color:#007aff}.dark .row .e{background:#222936;color:#0a84ff}
  .row .n{font-size:13px;font-weight:600}
  .row .s{font-size:11.5px;margin-top:2px}
  .light .row .s{color:#8a95a5}.dark .row .s{color:#7d8798}
  .arrow{margin-left:auto;flex:none}
  .light .arrow{color:#c3ccd9}.dark .arrow{color:#454f61}
  label.f{display:block;font-size:11.5px;font-weight:600;margin:10px 0 4px}
  input[type=text],input[type=password],input[type=number],textarea,select{width:100%;border-radius:9px;border:1px solid;padding:7px 9px;font-size:12.5px;background:transparent;color:inherit}
  .light input,.light textarea,.light select{border-color:#e6ebf2;background:#fff}
  .dark input,.dark textarea,.dark select{border-color:#2a303c;background:#171b24}
  textarea{resize:vertical;min-height:64px;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12px}
  .actions{display:flex;gap:7px;flex-wrap:wrap;margin-top:10px}
  .out{margin-top:10px;border-radius:9px;padding:9px 10px;font-size:11.5px;white-space:pre-wrap;word-break:break-all;font-family:ui-monospace,Menlo,Consolas,monospace;max-height:200px;overflow:auto}
  .light .out{background:#eef3fa}.dark .out{background:#222936}
  .err{color:#ff3b30}.ok{color:#34c759}
  .tabs{display:flex;gap:5px;flex-wrap:wrap;margin-top:9px}
  .tab{font-size:12px;font-weight:600;border-radius:9px;padding:6px 10px;cursor:pointer;border:1px solid}
  .light .tab{background:#fff;border-color:#e6ebf2;color:#5f6b7a}
  .dark .tab{background:#171b24;border-color:#2a303c;color:#a9b2c2}
  .tab.on{color:#fff;border-color:transparent}
  .light .tab.on{background:#007aff}.dark .tab.on{background:#0a84ff}
  .check{display:flex;align-items:center;gap:7px;font-size:12px;margin-top:8px;cursor:pointer}
  .empty{text-align:center;padding:16px 8px}
  .toast{position:fixed;z-index:2147483647;left:50%;bottom:28px;transform:translateX(-50%);background:#111827;color:#fff;font-size:13px;border-radius:12px;padding:10px 16px;box-shadow:0 8px 24px rgba(0,0,0,.3);max-width:86vw;word-break:break-all}
  table.preview{border-collapse:collapse;font-size:11px;margin-top:8px;width:100%}
  table.preview td,table.preview th{border:1px solid #c3ccd9;padding:4px 6px;max-width:110px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .md{font-size:12px;line-height:1.65;white-space:pre-wrap;word-break:break-word}
  .md b{font-weight:700}
  .guide{font-size:12px;line-height:1.55}
  .guide b{font-weight:700}
  .gtitle{font-size:11.5px;font-weight:700;margin:11px 2px 0}
  .light .gtitle{color:#5f6b7a}.dark .gtitle{color:#a9b2c2}
  .gbtn{position:relative}
  .gbadge{position:absolute;top:6px;right:6px;min-width:17px;height:17px;border-radius:9px;background:#ff3b30;color:#fff;font-size:10px;font-weight:700;display:flex;align-items:center;justify-content:center;padding:0 4px}
  .ball .badge{position:absolute;top:0;right:0;min-width:19px;height:19px;border-radius:10px;background:#ff3b30;color:#fff;font-size:10.5px;font-weight:700;display:flex;align-items:center;justify-content:center;padding:0 5px;box-shadow:0 2px 6px rgba(0,0,0,.3);pointer-events:none}
  .ball .recdot{position:absolute;bottom:2px;left:2px;width:15px;height:15px;border-radius:50%;background:#ff3b30;border:2.5px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.3);pointer-events:none;animation:breathe 1.2s ease-in-out infinite}
  mark{background:#ffe58f;color:inherit;border-radius:2px;padding:0 1px}
  mark.cur{background:#ff9500;color:#fff}
  .searchbar{display:flex;gap:6px;align-items:center;margin-top:10px}
  .searchbar input{flex:1}
  .searchbar .cnt{font-size:11.5px;white-space:nowrap}
  .catbubble{position:fixed;z-index:2147483647;max-width:230px;background:rgba(17,24,39,.82);color:#fff;font-size:12.5px;line-height:1.5;border-radius:14px;padding:9px 12px;box-shadow:0 8px 22px rgba(0,0,0,.28);pointer-events:none;opacity:0;transition:opacity .6s ease}
  .catbubble.show{opacity:1}
  .recassert{position:fixed;z-index:2147483647;background:#007aff;color:#fff;border:none;border-radius:999px;padding:8px 14px;font-size:12.5px;font-weight:700;box-shadow:0 8px 22px rgba(0,122,255,.4);cursor:pointer;display:none}
  .recassert:hover{background:#0066d6}
  .stepassert{background:rgba(52,199,89,.16);border-radius:8px;padding:2px 7px;font-weight:700}
  .stepdel{border:none;background:none;color:#ff3b30;font-size:12px;cursor:pointer;padding:0 2px;font-weight:700}
  .warnline{color:#ff3b30;font-weight:700;font-size:12px;line-height:1.6;margin-top:8px}
  .shotmask{position:fixed;inset:0;z-index:2147483647;cursor:crosshair;user-select:none;background:#000;overflow:hidden}
  .shotmask>img{width:100vw;height:100vh;display:block;pointer-events:none}
  .shothover{position:absolute;border:2px solid #34c759;background:rgba(52,199,89,.12);pointer-events:none;display:none;z-index:2}
  .shotsel{position:absolute;border:2px solid #007aff;box-shadow:0 0 0 9999px rgba(0,0,0,.45);display:none;z-index:3}
  .shotsel canvas{position:absolute;inset:0;width:100%;height:100%}
  .shotsize{position:absolute;left:0;background:#007aff;color:#fff;font-size:11px;font-weight:600;border-radius:6px;padding:2px 7px;white-space:nowrap;pointer-events:none}
  .shothandle{position:absolute;width:10px;height:10px;background:#fff;border:2px solid #007aff;border-radius:3px;z-index:4}
  .shotbar{position:absolute;top:14px;left:50%;transform:translateX(-50%);display:flex;gap:8px;align-items:center;background:rgba(17,24,39,.9);color:#fff;border-radius:14px;padding:8px 12px;font-size:13px;white-space:nowrap;z-index:6;max-width:96vw;overflow-x:auto}
  .shotbar button{background:#007aff;color:#fff;border:none;border-radius:9px;padding:6px 12px;font-size:12.5px;font-weight:600;cursor:pointer;flex:none}
  .shotbar button.ghost{background:rgba(255,255,255,.16)}
  .shottools{position:absolute;z-index:6;background:rgba(17,24,39,.92);border-radius:14px;padding:8px 10px;box-shadow:0 10px 28px rgba(0,0,0,.4);max-width:calc(100vw - 12px)}
  .shotrow{display:flex;gap:5px;align-items:center;flex-wrap:wrap}
  .shotrow+.shotrow{margin-top:6px}
  .shotrow button{background:rgba(255,255,255,.12);color:#fff;border:none;border-radius:8px;padding:5px 8px;font-size:12px;cursor:pointer;white-space:nowrap}
  .shotrow button b{margin-right:3px}
  .shotrow button.on{background:#007aff}
  .shotrow button.primary{background:#007aff;font-weight:700}
  .shotsep{width:1px;height:20px;background:rgba(255,255,255,.25);margin:0 3px;flex:none}
  .shotcolor{display:inline-block;width:18px;height:18px;border-radius:50%;cursor:pointer;border:2px solid rgba(255,255,255,.5);flex:none}
  .shotcolor.on{border-color:#fff;box-shadow:0 0 0 2px #007aff}
  .shotmag{position:absolute;z-index:5;display:none;pointer-events:none;background:rgba(17,24,39,.92);border-radius:12px;padding:6px;color:#fff}
  .shotmag canvas{display:block;border-radius:6px}
  .shotmaginfo{font-size:11px;line-height:1.5;margin-top:4px;font-family:ui-monospace,Menlo,Consolas,monospace}
  .shotmaginfo i{display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:5px;border:1px solid rgba(255,255,255,.6);vertical-align:-1px}
  .shotocr{position:absolute;z-index:7;left:50%;top:70px;transform:translateX(-50%);width:min(520px,92vw);background:rgba(17,24,39,.95);color:#fff;border-radius:14px;padding:12px;box-shadow:0 10px 28px rgba(0,0,0,.4)}
  .shotocr textarea{width:100%;min-height:110px;background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:10px;padding:8px;font-size:13px}
  .shotocrtext{font-size:13px;line-height:1.6;margin-bottom:8px}
  .shotpin{position:fixed;z-index:2147483640;background:#fff;border-radius:10px;box-shadow:0 12px 34px rgba(0,0,0,.35);padding:6px;cursor:move;user-select:none}
  .shotpin img{width:100%;display:block;border-radius:6px;pointer-events:none}
  .shotpin button{position:absolute;top:-10px;right:-10px;width:24px;height:24px;border-radius:50%;border:none;background:#ff3b30;color:#fff;cursor:pointer;font-size:12px;box-shadow:0 3px 8px rgba(0,0,0,.3)}
  .shottexteditor{position:absolute;z-index:8}
  .shottexteditor textarea{width:260px;max-width:70vw;min-height:34px;background:rgba(255,255,255,.92);border:2px solid #007aff;border-radius:8px;padding:5px 8px;outline:none;resize:both;line-height:1.35;font-family:inherit}
  .shottexteditor .hint{font-size:10.5px;color:#fff;background:rgba(17,24,39,.85);border-radius:6px;padding:2px 7px;margin-top:3px;display:inline-block}
  .shottools select{width:auto;background:rgba(255,255,255,.12);color:#fff;border:none;border-radius:8px;padding:5px 4px;font-size:12px}
  .shotpin span{display:block;font-size:10.5px;color:#5f6b7a;text-align:center;padding-top:4px;white-space:nowrap;overflow:hidden}
  .bubble{position:fixed;z-index:2147483647;width:240px;background:#111827;color:#fff;font-size:12.5px;line-height:1.5;border-radius:14px;padding:11px 13px;box-shadow:0 10px 28px rgba(0,0,0,.32);cursor:pointer}
  .scrollbox{max-height:380px;overflow-y:auto;padding-right:2px}
  /* 主页宫格滚动区：默认露约 3 行，向下滑动看其余，底部渐隐暗示可滑 */
  .home-scroll{max-height:240px;overflow-y:auto;padding-right:3px;scrollbar-width:thin;-webkit-mask-image:linear-gradient(to bottom,#000 calc(100% - 24px),transparent 100%);mask-image:linear-gradient(to bottom,#000 calc(100% - 24px),transparent 100%)}
  .panel,.home-scroll,.scrollbox,.help-scroll,.rec-timeline,.out,.rec-code,.perf-out{scrollbar-width:thin;scrollbar-color:rgba(142,152,168,.55) transparent}
  .panel::-webkit-scrollbar,.home-scroll::-webkit-scrollbar,.scrollbox::-webkit-scrollbar,.help-scroll::-webkit-scrollbar,.rec-timeline::-webkit-scrollbar,.out::-webkit-scrollbar,.rec-code::-webkit-scrollbar,.perf-out::-webkit-scrollbar{width:6px;height:6px}
  .panel::-webkit-scrollbar-track,.home-scroll::-webkit-scrollbar-track,.scrollbox::-webkit-scrollbar-track,.help-scroll::-webkit-scrollbar-track,.rec-timeline::-webkit-scrollbar-track,.out::-webkit-scrollbar-track,.rec-code::-webkit-scrollbar-track,.perf-out::-webkit-scrollbar-track{background:transparent}
  .panel::-webkit-scrollbar-thumb,.home-scroll::-webkit-scrollbar-thumb,.scrollbox::-webkit-scrollbar-thumb,.help-scroll::-webkit-scrollbar-thumb,.rec-timeline::-webkit-scrollbar-thumb,.out::-webkit-scrollbar-thumb,.rec-code::-webkit-scrollbar-thumb,.perf-out::-webkit-scrollbar-thumb{border-radius:3px;background:rgba(142,152,168,.55)}
  /* 帮助页：纯文字列表统一排版，无卡片/边框/按钮感，内部滚动常显滚动条 */
  .help-scroll{max-height:454px;overflow-y:scroll;padding-right:6px;margin-top:2px;margin-bottom:14px;cursor:default}
  .help-intro{display:flex;align-items:center;gap:10px;padding:4px 2px 10px}
  .help-intro img{width:40px;height:40px;flex:none;border-radius:50%;object-fit:cover}
  .help-gtitle{font-size:11px;font-weight:700;letter-spacing:.06em;margin:14px 2px 2px}
  .light .help-gtitle{color:#8a95a5}.dark .help-gtitle{color:#7d8798}
  .help-item{display:flex;gap:8px;align-items:flex-start;padding:8px 2px;border-bottom:1px solid}
  .light .help-item{border-color:#e6ebf2}.dark .help-item{border-color:#2a303c}
  .help-item .e{flex:none;display:flex;margin-top:1px}
  .light .help-item .e{color:#5f6b7a}.dark .help-item .e{color:#a9b2c2}
  .help-item .n{font-size:13px;font-weight:700;line-height:1.45}
  .help-item .w{font-size:12px;line-height:1.55;margin-top:1px}
  .help-item .u{font-size:11.5px;line-height:1.55;margin-top:1px}
  .light .help-item .u{color:#5f6b7a}.dark .help-item .u{color:#a9b2c2}
  .help-faq{padding:8px 2px;border-bottom:1px solid}
  .light .help-faq{border-color:#e6ebf2}.dark .help-faq{border-color:#2a303c}
  .help-faq .q{font-size:12.5px;font-weight:700;line-height:1.5}
  .help-faq .a{font-size:12px;line-height:1.6;margin-top:2px}
  .light .help-faq .a{color:#5f6b7a}.dark .help-faq .a{color:#a9b2c2}
  .help-about{padding:8px 2px 14px;font-size:12px;line-height:1.65;white-space:pre-wrap;word-break:break-word}
  .light .help-about{color:#5f6b7a}.dark .help-about{color:#a9b2c2}
  .dark::-webkit-scrollbar-thumb,.dark .home-scroll::-webkit-scrollbar-thumb{background:rgba(169,178,194,.5)}
  .home-scroll .gtitle:first-child{margin-top:7px}
  /* 操作录制：概览/时间线/分组/已保存卡片 */
  .rec-head{display:flex;align-items:flex-start;gap:8px}
  .rec-title{font-size:13.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:170px}
  .rec-meta{font-size:11px;margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:190px}
  .light .rec-meta{color:#5f6b7a}.dark .rec-meta{color:#a9b2c2}
  .rec-status{margin-left:auto;flex:none;font-size:11px;font-weight:700;border-radius:999px;padding:3px 9px}
  .rec-status.done{background:rgba(0,122,255,.12);color:#007aff}
  .dark .rec-status.done{color:#0a84ff}
  .rec-status.live{background:rgba(255,59,48,.13);color:#ff3b30}
  .rec-chips{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
  .rec-chip{font-size:11px;font-weight:600;border-radius:8px;padding:3px 8px}
  .light .rec-chip{background:#eef3fa;color:#5f6b7a}.dark .rec-chip{background:#222936;color:#a9b2c2}
  .rec-chip b{font-weight:800}
  .light .rec-chip b{color:#111827}.dark .rec-chip b{color:#f5f7fb}
  .rec-chip.assert b{color:#1d9e4b}
  .rec-sec{font-size:11.5px;font-weight:700;margin:12px 0 6px}
  .light .rec-sec{color:#5f6b7a}.dark .rec-sec{color:#a9b2c2}
  .rec-timeline{max-height:300px;overflow-y:auto;padding:2px 2px 0 0}
  .rec-step{display:flex;gap:8px;position:relative;padding-bottom:6px}
  .rec-step:last-child{padding-bottom:1px}
  .rec-step::before{content:"";position:absolute;left:10px;top:23px;bottom:-1px;width:2px;border-radius:1px}
  .light .rec-step::before{background:#e6ebf2}.dark .rec-step::before{background:#2a303c}
  .rec-step:last-child::before{display:none}
  .rec-num{flex:none;width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;position:relative;z-index:1}
  .light .rec-num{background:#eef3fa;color:#007aff}.dark .rec-num{background:#222936;color:#0a84ff}
  .rec-step.assert .rec-num{background:#34c759;color:#fff}
  .rec-stepcard{flex:1;min-width:0;border:1px solid;border-radius:11px;padding:6px 8px}
  .light .rec-stepcard{background:#fbfcfe;border-color:#e6ebf2}.dark .rec-stepcard{background:#1c212c;border-color:#2a303c}
  .rec-step.assert .rec-stepcard{border-color:rgba(52,199,89,.55);background:rgba(52,199,89,.09)}
  .rec-stepline{display:flex;align-items:center;gap:6px}
  .rec-acticon{flex:none;display:flex}
  .light .rec-acticon{color:#007aff}.dark .rec-acticon{color:#0a84ff}
  .rec-step.assert .rec-acticon{color:#1d9e4b}
  .rec-act{flex:none;font-size:12px;font-weight:700}
  .rec-target{flex:1;min-width:0;font-size:12px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .rec-value{font-size:11.5px;margin-top:2px;word-break:break-all}
  .light .rec-value{color:#5f6b7a}.dark .rec-value{color:#a9b2c2}
  .rec-value b{font-weight:700}
  .light .rec-value b{color:#111827}.dark .rec-value b{color:#f5f7fb}
  .rec-loc{font-size:10.5px;margin-top:2px;font-family:ui-monospace,Menlo,Consolas,monospace;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .light .rec-loc{color:#a3adbb}.dark .rec-loc{color:#5d6779}
  .rec-gap{font-size:10.5px;margin-top:2px}
  .light .rec-gap{color:#a3adbb}.dark .rec-gap{color:#5d6779}
  .rec-btnrow{display:flex;gap:7px}
  .rec-btnrow .btn,.rec-btnrow .btn-primary{flex:1;display:flex;align-items:center;justify-content:center;gap:5px;white-space:nowrap}
  .rec-saved{border:1px solid;border-radius:12px;padding:9px 10px;margin-top:7px}
  .light .rec-saved{background:#fbfcfe;border-color:#e6ebf2}.dark .rec-saved{background:#1c212c;border-color:#2a303c}
  .rec-saved .nm{font-size:12.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .rec-ops{display:flex;gap:5px;margin-top:7px}
  .rec-ops .btn{flex:1;display:flex;align-items:center;justify-content:center;gap:4px;padding:5px 2px;font-size:11px;white-space:nowrap}
  .rec-pw{margin-top:10px;border:1px solid;border-radius:12px;padding:10px}
  .light .rec-pw{background:#fbfcfe;border-color:#e6ebf2}.dark .rec-pw{background:#1c212c;border-color:#2a303c}
  .rec-pw-head{display:flex;align-items:center;gap:6px;font-size:12.5px;font-weight:700}
  .rec-pw-head .btn{margin-left:auto;padding:4px 9px;font-size:11px}
  .rec-opt{display:flex;gap:7px;align-items:flex-start;margin-top:8px;font-size:12px;cursor:pointer;line-height:1.45}
  .rec-opt input{margin-top:2px;flex:none}
  .rec-code{margin-top:8px;border-radius:9px;padding:9px 10px;font-size:11px;line-height:1.55;white-space:pre;overflow:auto;max-height:220px;font-family:ui-monospace,Menlo,Consolas,monospace}
  .light .rec-code{background:#eef3fa}.dark .rec-code{background:#0b0e14}
  .perf-out{max-height:300px;overflow-y:scroll;padding-right:3px}
  .perf-hero{display:flex;align-items:center;gap:10px}
  .perf-hero .big{font-size:21px;font-weight:800;line-height:1.15;letter-spacing:-.5px}
  .perf-hero .big small{font-size:12px;font-weight:600;margin-left:2px}
  .perf-grade{margin-left:auto;font-size:12px;font-weight:700;border-radius:999px;padding:4px 11px;white-space:nowrap}
  .perf-grade.good{background:rgba(52,199,89,.16);color:#1d9e4b}
  .perf-grade.ok{background:rgba(0,122,255,.13);color:#007aff}
  .dark .perf-grade.ok{color:#0a84ff}
  .perf-grade.warn{background:rgba(255,149,0,.16);color:#d97c00}
  .perf-grade.bad{background:rgba(255,59,48,.14);color:#ff3b30}
  .perf-grade.unknown{background:rgba(142,152,168,.18);color:#8a95a5}
  .perf-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px}
  .perf-stat{border-radius:10px;padding:6px 6px;text-align:center}
  .light .perf-stat{background:#eef3fa}.dark .perf-stat{background:#222936}
  .perf-stat .v{font-size:14px;font-weight:800;line-height:1.2;white-space:nowrap}
  .perf-stat .v small{font-size:10.5px;font-weight:600}
  .perf-stat .k{font-size:11px;font-weight:600;margin-top:1px}
  .perf-stat .n{font-size:10px;line-height:1.3;margin-top:1px}
  .light .perf-stat .n{color:#8a95a5}.dark .perf-stat .n{color:#7d8798}
  .perf-rank-title{font-size:12.5px;font-weight:700;margin:10px 0 1px}
  .perf-rank-title .sub2{font-size:11px;font-weight:400}
  .light .perf-rank-title .sub2{color:#5f6b7a}.dark .perf-rank-title .sub2{color:#a9b2c2}
  .perf-row{padding:4px 0}
  .perf-row + .perf-row{border-top:1px solid}
  .light .perf-row + .perf-row{border-color:#e6ebf2}.dark .perf-row + .perf-row{border-color:#2a303c}
  .perf-line{display:flex;align-items:center;gap:8px}
  .perf-badge{flex:none;width:20px;height:20px;border-radius:7px;display:flex;align-items:center;justify-content:center;font-size:11.5px;font-weight:800}
  .light .perf-badge{background:#eef3fa;color:#5f6b7a}.dark .perf-badge{background:#222936;color:#a9b2c2}
  .perf-badge.r1{background:#ff3b30;color:#fff}
  .perf-badge.r2{background:#ff9500;color:#fff}
  .perf-badge.r3{background:#ffcc00;color:#5c4700}
  .perf-name{flex:1;min-width:0;font-size:12.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .perf-meta{font-size:11px;white-space:nowrap}
  .light .perf-meta{color:#8a95a5}.dark .perf-meta{color:#7d8798}
  .perf-ms{flex:none;font-size:13px;font-weight:800;white-space:nowrap}
  .perf-ms small{font-size:10.5px;font-weight:600}
  .perf-bar{height:5px;border-radius:3px;margin:4px 0 0 28px;overflow:hidden}
  .light .perf-bar{background:#eef3fa}.dark .perf-bar{background:#222936}
  .perf-bar i{display:block;height:100%;border-radius:3px;background:#007aff}
  .dark .perf-bar i{background:#0a84ff}
  .perf-bar i.r1{background:#ff3b30}.perf-bar i.r2{background:#ff9500}.perf-bar i.r3{background:#ffcc00}
  `;

  const host = document.createElement("div");
  host.id = "octh-root";
  const shadow = host.attachShadow({ mode: "open" });
  const style = document.createElement("style");
  style.textContent = CSS;
  shadow.appendChild(style);
  const rootEl = document.createElement("div");
  shadow.appendChild(rootEl);
  document.documentElement.appendChild(host);

  let state = null;
  let view = "home";
  let viewArg = null;
  let panelOpen = false;
  let lastFill = null; // 快速填表单：本次填充记录，用于清空

  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  function toast(text) {
    const t = document.createElement("div");
    t.className = "toast";
    t.textContent = text;
    shadow.appendChild(t);
    setTimeout(() => t.remove(), 3200);
  }
  let catBubbleEl = null, catBubbleTimer = null;
  function catBubble(text, holdMs) {
    if (!catBubbleEl) {
      catBubbleEl = document.createElement("div");
      catBubbleEl.className = "catbubble";
      shadow.appendChild(catBubbleEl);
    }
    clearTimeout(catBubbleTimer);
    catBubbleEl.textContent = text;
    catBubbleEl.classList.add("show");
    positionCatBubble();
    if (holdMs) catBubbleTimer = setTimeout(() => catBubbleEl.classList.remove("show"), holdMs);
  }
  function positionCatBubble() {
    if (!catBubbleEl || !catBubbleEl.classList.contains("show")) return;
    const cp = catAbs();
    catBubbleEl.style.left = Math.max(8, Math.min(innerWidth - 238, cp.x + 44 > innerWidth / 2 ? cp.x - 228 : cp.x + 92)) + "px";
    catBubbleEl.style.top = Math.max(8, cp.y + 8) + "px";
  }
  async function copyText(text, label) {
    try { await navigator.clipboard.writeText(text); toast((label || "已复制") + "：" + String(text).slice(0, 60)); return true; }
    catch (e) { toast("复制失败，请手动复制"); return false; }
  }
  function send(msg) {
    return new Promise((resolve) => {
      chrome.runtime.sendMessage(msg, (res) => {
        if (chrome.runtime.lastError) resolve({ ok: false, error: chrome.runtime.lastError.message });
        else resolve(res || { ok: false });
      });
    });
  }
  async function loadState() {
    const res = await send({ type: "octh:get-state" });
    if (!res || !res.ok || !res.state) {
      // 后台无响应时不能让面板静默白屏：给默认空状态并提示
      state = { settings: { theme: "system", ballEnabled: true, ballPos: null, catAnim: true, onboarded: true, remindDays: 1, reminded: {} },
        rules: [], intercept: [], mocks: [], links: [], environments: [], recordings: [] };
      setTimeout(() => toast("读取配置失败：" + ((res && res.error) || "后台无响应") + "，请刷新页面重试"), 300);
      return state;
    }
    state = res.state;
    return state;
  }
  async function save(patch) {
    Object.assign(state, patch);
    const res = await send({ type: "octh:set-state", patch });
    if (!res || !res.ok) toast("保存失败：" + ((res && res.error) || "后台无响应") + "，刚才的修改可能没存上");
    return res;
  }
  function isDark() {
    const t = state.settings.theme;
    if (t === "dark") return true;
    if (t === "light") return false;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  const THEMES = [["light", "浅色", "sun"], ["dark", "深色", "moon"], ["system", "跟随系统", "contrast"]];
  function themeInfo() { return THEMES.find((t) => t[0] === state.settings.theme) || THEMES[2]; }
  function currentRule() { return U.findRule(state.rules, location.href); }
  function currentAccount(rule) {
    if (!rule) return null;
    return (rule.accounts || []).find((a) => a.current) || null;
  }

  /* ---------- 动态橘猫（悬浮入口状态机） ----------
     帧动画做密：醒（蜷睡→抬头→伸懒腰→站立）、走路 8 帧循环、
     转身 8 帧（侧面→三-quarter→正面→三-quarter→反向侧面，不镜像翻转）、
     回窝（站立→坐下→趴下→蜷睡）。走路/转身精灵硬切（交叉淡入的
     半透明双影是频闪主因），醒/睡过渡保留短淡入；帧图按重心+地面线注册。
     睡觉本体呼吸+Zzz；拖动停步趴好；截图隐藏；设置可关动态，
     prefers-reduced-motion 时自动静态。 */
  const CAT_W = 84, CAT_H = 75;
  const CAT_FRAMES = ["sleep", "stretch", "stand",
    "settle1", "settle2", "settle3", "settle4", "settle5", "settle6", "settle7", "settle8",
    "walk1", "walk2", "walk3", "walk4", "walk5", "walk6", "walk7", "walk8",
    "turn1", "turn2", "turn3", "turn4", "turn5", "turn6", "turn7", "turn8"];
  const CAT_WALK = ["walk1", "walk2", "walk3", "walk4", "walk5", "walk6", "walk7", "walk8"];
  const ball = document.createElement("div");
  ball.className = "ball sleeping";
  ball.title = "橘猫测试助手（拖动移动，点击展开）";
  ball.innerHTML = '<div class="catflip"><img class="catimg" alt="橘猫"><img class="catimg" alt=""></div><span class="zzz">Z</span>' +
    '<span class="badge" style="display:none"></span><span class="recdot" style="display:none" title="录制中"></span>';
  shadow.appendChild(ball);
  const catFlip = ball.querySelector(".catflip");
  const catImgs = ball.querySelectorAll(".catimg");
  let catLayer = 0;
  const catFrameUrl = (name) => chrome.runtime.getURL("assets/cat-" + name + ".webp");
  for (const f of CAT_FRAMES) { const pre = new Image(); pre.src = catFrameUrl(f); if (pre.decode) pre.decode().catch(() => {}); }
  let catState = "sleep"; // sleep|wake|walk|turn|return|settle|drag|static
  let catFrame = "", catFlipFrame = false;
  let catX = 0, catY = 0, catDir = 1, catBob = 0, catFaceLeft = false; // transform 偏移、朝向与走路起伏
  let catTimers = [], catRaf = 0, catLastTs = 0, catWalkIdx = 0, catDistAcc = 0, catDistTotal = 0;
  let catGlide = null, catWatchdog = 0, catBaseX = 0, catBaseY = 0; // 上跑道滑行、rAF 看门狗、球基准位缓存
  let runway = null; // {minX,maxX,y} 面板顶边跑道（绝对坐标）
  function catAnimOn() {
    return !!(state && state.settings.catAnim !== false) &&
      !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }
  // 双层交叉淡入：新帧在上层淡入，旧帧同步淡出，避免硬切与拖影
  function setCatFrame(name, fadeMs, flip) {
    if (catFrame === name && !flip === !catFlipFrame) return;
    const first = !catFrame;
    catFrame = name; catFlipFrame = !!flip;
    const next = catImgs[1 - catLayer], cur = catImgs[catLayer];
    next.src = catFrameUrl(name);
    next.style.transform = flip ? "scaleX(-1)" : "none";
    const fade = first ? 0 : (fadeMs == null ? 200 : fadeMs);
    next.style.transition = "opacity " + fade + "ms ease-in-out";
    cur.style.transition = "opacity " + fade + "ms ease-in-out";
    next.style.opacity = "1";
    cur.style.opacity = "0";
    catLayer = 1 - catLayer;
  }
  let catTransMs = -1;
  function applyCatTransform(ms) {
    if (ms !== catTransMs) { catTransMs = ms; ball.style.transition = ms ? "transform " + ms + "ms cubic-bezier(.22,.61,.36,1)" : "none"; }
    ball.style.transform = "translate(" + catX + "px," + catY + "px)";
    catFlip.style.transform = "translateY(" + catBob.toFixed(2) + "px)";
  }
  function catAbs() { return { x: catBaseX + catX, y: catBaseY + catY }; }
  function cacheCatBase() { catBaseX = ball.offsetLeft; catBaseY = ball.offsetTop; }
  function clearCatTimers() { for (const t of catTimers) clearTimeout(t); catTimers = []; }
  function catLater(fn, ms) { catTimers.push(setTimeout(fn, ms)); }
  function stopCatRaf() { if (catRaf) cancelAnimationFrame(catRaf); catRaf = 0; catLastTs = 0; }
  // rAF 单链兜底：预览 iframe/后台页 rAF 可能被节流或不投递，
  // 看门狗发现走路状态长时间没帧就用定时器驱动同一循环，猫不会原地僵住
  function ensureCatLoop() {
    if (!catRaf) catRaf = requestAnimationFrame(catLoop);
    if (!catWatchdog) {
      catWatchdog = setInterval(() => {
        if (catState !== "walk" && catState !== "return") {
          clearInterval(catWatchdog); catWatchdog = 0; return;
        }
        if (performance.now() - (catLastTs || 0) > 110) catLoop(performance.now());
      }, 33);
    }
  }
  // 多帧序列：[[帧名, 停留ms, 淡入ms], ...]，逐帧交叉淡入后回调
  function playCatSeq(steps, done) {
    let i = 0;
    const step = () => {
      if (i >= steps.length) { if (done) done(); return; }
      const s = steps[i++];
      setCatFrame(s[0], s[2], s[3]);
      catLater(step, s[1]);
    };
    step();
  }
  function catSleep() {
    clearCatTimers(); stopCatRaf(); catGlide = null; cacheCatBase();
    catState = catAnimOn() ? "sleep" : "static";
    catX = 0; catY = 0; catDir = catFaceLeft ? -1 : 1; catBob = 0;
    setCatFrame("sleep", 90, catFaceLeft);
    ball.classList.toggle("sleeping", catAnimOn());
    ball.classList.toggle("anim", catAnimOn());
    applyCatTransform(0);
  }
  function computeRunway(panel) {
    if (!panel) return null;
    const r = panel.getBoundingClientRect();
    return {
      minX: Math.max(2, r.left + 2),
      maxX: Math.max(2, r.left + r.width - 90),
      y: Math.max(2, r.top - CAT_H + 8)
    };
  }
  function catWake(panel) {
    if (!catAnimOn()) { catSleep(); return; }
    ball.classList.add("anim");
    ball.classList.remove("sleeping");
    runway = computeRunway(panel) || runway;
    if (catState === "walk" || catState === "turn" || catState === "wake") return;
    clearCatTimers(); stopCatRaf();
    catState = "wake";
    catBob = 0; applyCatTransform(0);
    const fl = catFaceLeft;
    playCatSeq([
      ["settle7", 300, 90, fl], ["settle6", 300, 90, fl], ["settle5", 320, 90, fl],
      ["settle4", 340, 90, fl], ["stretch", 760, 120, fl], ["stand", 420, 120, fl]
    ], () => { if (catState === "wake") startCatWalk(); });
  }
  function startCatWalk() {
    if (!panelOpen || !catAnimOn()) { catReturn(); return; }
    const panel = rootEl.querySelector(".panel");
    runway = computeRunway(panel) || runway;
    if (!runway) { catReturn(); return; }
    cacheCatBase();
    catState = "walk";
    const targetX = Math.max(runway.minX, Math.min(runway.maxX, catBaseX + catX)) - catBaseX;
    const targetY = runway.y - catBaseY;
    // 默认右上角猫已贴跑道右端：朝有空间的一侧走，不先原地转身
    if (runway.maxX - (catBaseX + targetX) < 40) catDir = -1;
    else if (catBaseX + targetX - runway.minX < 40) catDir = 1;
    else catDir = catFaceLeft ? -1 : 1;
    // 上跑道滑行在循环里插值（CSS transition 会被下一帧取消造成瞬移）
    catGlide = { fx: catX, fy: catY, tx: targetX, ty: targetY, t0: performance.now(), dur: 520 };
    catWalkIdx = 0; catDistAcc = 0;
    setCatFrame(CAT_WALK[0], 60, catDir < 0);
    ensureCatLoop();
  }
  function catReturn() {
    if (!catAnimOn()) { catSleep(); return; }
    if (catState === "sleep" && catX === 0 && catY === 0) return;
    clearCatTimers();
    ball.classList.remove("sleeping");
    catState = "return";
    catGlide = null;
    catDistAcc = 0;
    ensureCatLoop();
  }
  // 走路推进：按行进距离换帧（步频与速度同步）+ 身体起伏
  function catWalkAdvance(dist) {
    catDistAcc += dist; catDistTotal += dist;
    catBob = -Math.abs(Math.sin(catDistTotal / 24 * Math.PI)) * 1.4;
    // 每 6px 换一帧：8 帧一循环位移 48px ≈ 步幅，脚落地不滑步；硬切无双影
    if (catDistAcc >= 6) {
      catDistAcc %= 6;
      catWalkIdx = (catWalkIdx + 1) % CAT_WALK.length;
      setCatFrame(CAT_WALK[catWalkIdx], 0, catDir < 0);
    }
  }
  // 到头转身：走转身帧序列（不镜像），转完朝向翻转继续走
  function catTurn() {
    catState = "turn";
    catBob = 0; applyCatTransform(0);
    const toLeft = catDir > 0;
    const turnFrames = ["turn1", "turn2", "turn3", "turn4", "turn5", "turn6", "turn7", "turn8"];
    const seq = (toLeft ? turnFrames : turnFrames.slice().reverse())
      .map((f) => [f, 105, 0]); // 小弧线带步转身 8 帧硬切，无交叉淡入双影
    // 转身帧本身已朝向目标方向、不镜像；走路帧向左时才镜像
    playCatSeq(seq, () => {
      if (catState !== "turn") return;
      catDir = toLeft ? -1 : 1; catFaceLeft = toLeft;
      if (!panelOpen) { catReturn(); return; }
      catState = "walk";
      catWalkIdx = 0; catDistAcc = 0;
      setCatFrame(CAT_WALK[0], 0, catDir < 0);
      applyCatTransform(0);
      ensureCatLoop();
    });
  }
  function catLoop(ts) {
    catRaf = 0;
    if (catState !== "walk" && catState !== "return") return;
    if (document.hidden) { // 不可见时降频等待，绝不让循环链断掉
      catLastTs = ts;
      catRaf = requestAnimationFrame(catLoop);
      return;
    }
    const dt = catLastTs ? Math.min(100, ts - catLastTs) : 16;
    catLastTs = ts;
    if (catState === "walk") {
      if (!panelOpen) { catReturn(); }
      else if (catGlide) { // 滑上跑道：缓出插值，步态按实际位移走
        const g = catGlide, k = Math.min(1, (ts - g.t0) / g.dur), e = 1 - Math.pow(1 - k, 3);
        const nx = g.fx + (g.tx - g.fx) * e, ny = g.fy + (g.ty - g.fy) * e;
        catWalkAdvance(Math.hypot(nx - catX, ny - catY));
        catX = nx; catY = ny;
        if (k >= 1) catGlide = null;
        applyCatTransform(0);
      } else {
        const absX = catBaseX + catX;
        const room = catDir > 0 ? runway.maxX - absX : absX - runway.minX;
        if (room <= 0.5) { catTurn(); return; }
        // 靠近端点减速缓入，起步加速，步态不突兀
        const ease = Math.max(0.3, Math.min(1, room / 34));
        const step = Math.min(room, 0.046 * dt * ease);
        catX += catDir * step;
        catY = runway.y - catBaseY;
        catWalkAdvance(step);
        applyCatTransform(0);
      }
    } else { // return：走回原位，近窝减速，再坐下→趴下→蜷睡
      const dx = -catX, dy = -catY;
      const dist = Math.hypot(dx, dy);
      if (dist <= 2) {
        catX = 0; catY = 0; catBob = 0;
        applyCatTransform(0);
        catState = "settle";
        catFaceLeft = catDir < 0; applyCatTransform(0);
        const fl = catFaceLeft;
        playCatSeq([
          ["settle1", 300, 80, fl], ["settle2", 340, 80, fl], ["settle3", 340, 80, fl],
          ["settle4", 380, 90, fl], ["settle5", 420, 90, fl], ["settle6", 460, 90, fl],
          ["settle7", 520, 90, fl]
        ], () => { if (catState === "settle") catSleep(); });
        return;
      }
      catDir = dx < -4 ? -1 : 1;
      const speed = Math.max(42, Math.min(128, dist * 1.6)); // px/s，远快近慢
      const step = Math.min(dist, speed * dt / 1000);
      catX += dx / dist * step;
      catY += dy / dist * step;
      catWalkAdvance(step);
      applyCatTransform(0);
    }
    positionCatBubble();
    if (catState === "walk" || catState === "return") ensureCatLoop();
  }
  document.addEventListener("visibilitychange", () => {
    ball.classList.toggle("paused", document.hidden);
    if (!document.hidden && (catState === "walk" || catState === "return")) {
      catLastTs = 0;
      ensureCatLoop();
    }
  });
  // 面板位置/高度变化时同步跑道；猫在走时贴回顶边
  function catSyncRunway(panel) {
    const r = computeRunway(panel);
    if (!r) return;
    runway = r;
    if (catState === "walk" && !catGlide) {
      cacheCatBase();
      catY = runway.y - catBaseY;
      catX = Math.max(runway.minX, Math.min(runway.maxX, catBaseX + catX)) - catBaseX;
      applyCatTransform(0);
      ensureCatLoop();
    }
  }
  setCatFrame("sleep", 0);
  function placeBall() {
    const pos = state && state.settings.ballPos;
    if (pos) { ball.style.left = pos.x + "px"; ball.style.top = pos.y + "px"; ball.style.right = "auto"; ball.style.bottom = "auto"; }
    else { ball.style.right = "18px"; ball.style.top = "18px"; ball.style.left = "auto"; ball.style.bottom = "auto"; }
    ball.style.display = state && state.settings.ballEnabled ? "" : "none";
    cacheCatBase();
    if (!panelOpen) catSleep();
  }
  let drag = null;
  ball.addEventListener("pointerdown", (e) => {
    drag = { x: e.clientX, y: e.clientY, left: ball.offsetLeft, top: ball.offsetTop, moved: false };
    try { ball.setPointerCapture(e.pointerId); } catch (err) { /* 合成事件无活动指针 */ }
  });
  ball.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
    if (drag.moved) {
      if (catState !== "drag") { // 拖动停步趴好
        clearCatTimers(); stopCatRaf();
        catState = "drag";
        ball.classList.remove("sleeping");
        setCatFrame("settle5", 120, catFaceLeft);
      }
      ball.style.left = Math.max(-catX, Math.min(innerWidth - 88 - catX, drag.left + dx)) + "px";
      ball.style.top = Math.max(-catY, Math.min(innerHeight - 80 - catY, drag.top + dy)) + "px";
      ball.style.right = "auto"; ball.style.bottom = "auto";
      const p = rootEl.querySelector(".panel");
      if (panelOpen && p) positionPanel(p);
      if (recording) placeAssertBtn();
      positionCatBubble();
    }
  });
  ball.addEventListener("pointerup", async () => {
    if (!drag) return;
    const moved = drag.moved;
    drag = null;
    if (moved) {
      // 把猫的视觉位置折回原位，松手处就是新家
      ball.style.left = Math.max(0, Math.min(innerWidth - 88, ball.offsetLeft + catX)) + "px";
      ball.style.top = Math.max(0, Math.min(innerHeight - 80, ball.offsetTop + catY)) + "px";
      catX = 0; catY = 0; catDir = 1;
      applyCatTransform(0);
      state.settings.ballPos = { x: ball.offsetLeft, y: ball.offsetTop };
      await save({ settings: state.settings });
      if (recording) { catSleep(); }
      else if (panelOpen) {
        const p = rootEl.querySelector(".panel");
        if (p) positionPanel(p);
        catState = "wake"; setCatFrame("stand", 280);
        catLater(() => startCatWalk(), 350);
      } else catReturn();
    } else if (recording) {
      stopRecordingDirect();
    } else {
      panelOpen = !panelOpen;
      render();
    }
  });

  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.type === "octh:ping") { sendResponse({ ok: true }); return; }
    if (msg.type === "octh:toggle-ball") {
      (async () => {
        await loadState();
        state.settings.ballEnabled = !state.settings.ballEnabled;
        if (!state.settings.ballEnabled) panelOpen = false;
        await save({ settings: state.settings });
        render(); placeBall();
        sendResponse({ ok: true, enabled: state.settings.ballEnabled });
      })();
      return true;
    }
  });

  /* ---------- 渲染框架 ---------- */
  // 面板在悬浮球旁边展开、不遮住球：球在上半屏面板在其下方，下半屏在其上方；
  // 横向与球同侧对齐，整体钳制在视口内。球始终保留可见，点球可收起面板。
  function positionPanel(panel) {
    const bx = ball.offsetLeft, by = ball.offsetTop, pw = panel.offsetWidth, ph = panel.offsetHeight;
    let left = bx + 44 > innerWidth / 2 ? bx + 88 - pw : bx;
    let top = by + 40 <= innerHeight / 2 ? by + 86 : by - ph - 8;
    if (top + ph > innerHeight - 8) top = Math.max(8, innerHeight - ph - 8);
    // 顶边给猫留跑道：空间够时面板顶部至少留出猫身高度
    if (top < CAT_H - 6 && CAT_H - 6 + ph <= innerHeight - 8) top = CAT_H - 6;
    // 面板太高钳制后可能盖住猫：横向让开，保证橘猫始终可见
    if (top < by + 80 && top + ph > by) {
      const aside = bx + 44 > innerWidth / 2 ? bx - pw - 8 : bx + 94;
      if (aside >= 8 && aside + pw <= innerWidth - 8) left = aside;
    }
    panel.style.left = Math.max(8, Math.min(innerWidth - pw - 8, left)) + "px";
    panel.style.top = Math.max(8, top) + "px";
  }
  let wasPanelOpen = false;
  function render() {
    const opened = panelOpen && !wasPanelOpen;
    const closed = !panelOpen && wasPanelOpen;
    wasPanelOpen = panelOpen;
    rootEl.innerHTML = "";
    if (!panelOpen || !state) {
      if (closed) catReturn();
      return;
    }
    const panel = document.createElement("div");
    panel.className = "panel " + (isDark() ? "dark" : "light");
    panel.style.left = "8px"; panel.style.top = "8px";
    rootEl.appendChild(panel);
    const views = { home: vHome, accounts: vAccounts, credential: vCredential, intercept: vIntercept,
      json: vJson, date: vDate, screenshot: vScreenshot, links: vLinks,
      table: vTable, skills: vSkills, skill: vSkill, help: vHelp, settings: vSettings, onboarding: vOnboarding,
      patrol: vPatrol, replay: vReplay, errors: vErrors, envswitch: vEnvSwitch, apicompare: vApiCompare, record: vRecord, perf: vPerf, deadlinks: vDeadLinks, reminder: vReminder };
    (views[view] || vHome)(panel);
    positionPanel(panel);
    if (opened) catWake(panel);
    else catSyncRunway(panel);
  }
  function go(v, arg) { view = v; viewArg = arg; render(); }
  function header(panel, title, tagline, showBack) {
    const h = document.createElement("div");
    h.className = "head";
    h.innerHTML =
      (showBack ? '<button class="back" data-act="back">‹ 返回</button>' : "") +
      '<div><div class="title">' + esc(title) + (showBack ? "" : '<span class="ver">v' + VERSION + "</span>") + "</div>" +
      (tagline ? '<div class="tagline">' + esc(tagline) + "</div>" : "") + "</div>" +
      '<div class="icons">' +
      '<button class="ic" data-act="theme" title="主题：' + themeInfo()[1] + '（点击切换 浅色→深色→跟随系统）">' + icon(themeInfo()[2]) + "</button>" +
      '<button class="ic" data-act="help" title="使用说明">' + icon("help") + "</button></div>";
    panel.appendChild(h);
    h.querySelector('[data-act="theme"]').onclick = async () => {
      const i = THEMES.findIndex((t) => t[0] === state.settings.theme);
      state.settings.theme = THEMES[(i + 1) % THEMES.length][0];
      await save({ settings: state.settings }); render();
      toast("主题已切换：" + themeInfo()[1]);
    };
    h.querySelector('[data-act="help"]').onclick = () => go("help");
    const back = h.querySelector('[data-act="back"]');
    if (back) back.onclick = () => go(view === "skill" ? "skills" : "home");
  }

  /* ---------- 功能说明卡（每个功能点开先看说明） ---------- */
  function guideCard(panel, purpose, steps, note) {
    const card = document.createElement("div");
    card.className = "card guide";
    card.innerHTML = "<div>" + esc(purpose) + "</div>" +
      "<div style=\"margin-top:4px\">" + esc(steps) + "</div>" +
      (note ? "<div style=\"margin-top:4px\">⚠ " + esc(note) + "</div>" : "");
    panel.appendChild(card);
    return card;
  }

  /* ---------- 主面板 ---------- */
  const GROUPS = [
    ["常用", [
      ["swap", "一键换账号", "accounts"], ["shield", "接口拦截", "intercept"], ["spark", "Skills模板", "skills"],
      ["braces", "JSON格式化", "json"], ["cal", "日期时间戳", "date"],
      ["cam", "页面截图", "screenshot"], ["cursor", "XPath定位", "locator"], ["edit", "快速填表单", "fill"],
      ["link", "常用网址", "links"], ["copy", "复制环境信息", "envcopy"], ["table", "导出网页表格", "table"]
    ]],
    ["高级", [
      ["users", "权限巡检", "patrol"], ["replay", "请求重放", "replay"], ["bug", "错误收集", "errors"],
      ["globe", "环境切换", "envswitch"], ["compare", "接口对比", "apicompare"], ["record", "操作录制", "record"],
      ["gauge", "性能速测", "perf"], ["linkoff", "死链检查", "deadlinks"], ["bell", "账号有效期", "reminder"]
    ]]
  ];
  function vHome(panel) {
    header(panel, "橘猫测试助手", "测试环境账号与工具", false);
    const rule = currentRule();
    const acc = currentAccount(rule);
    const env = document.createElement("div");
    env.className = "card env";
    env.innerHTML = "<div><div class=\"host\">" + esc(location.host) + "</div>" +
      '<div class="who">' + (rule
        ? "规则 " + esc(rule.pattern) + " · 当前账号：" + esc(acc ? acc.name : "未记录")
        : "未命中域名规则，点「一键换账号」添加") + "</div></div>" +
      '<button class="btn-primary" data-act="switch">换账号 ▾</button>';
    panel.appendChild(env);
    env.querySelector('[data-act="switch"]').onclick = () => go("accounts");

    const cred = document.createElement("div");
    cred.className = "card cred";
    cred.innerHTML = '<span style="color:#007aff;display:flex">' + icon("key") + "</span>" +
      '<div><div class="n">复制登录凭证</div><div class="sub">Cookie · Token · Authorization，默认打码</div></div>' +
      '<span class="fmt">选格式复制</span>';
    cred.onclick = () => go("credential");
    panel.appendChild(cred);

    const homeScroll = document.createElement("div");
    homeScroll.className = "home-scroll";
    panel.appendChild(homeScroll);
    for (const [gname, buttons] of GROUPS) {
      const gt = document.createElement("div");
      gt.className = "gtitle";
      gt.textContent = gname;
      homeScroll.appendChild(gt);
      const grid = document.createElement("div");
      grid.className = "grid";
      grid.style.marginTop = "8px";
      for (const [ic, name, act] of buttons) {
        const b = document.createElement("button");
        b.className = "gbtn";
        b.innerHTML = '<span class="e">' + icon(ic) + '</span><span class="n">' + name + "</span>" +
          (act === "errors" && errLog.length ? '<span class="gbadge">' + (errLog.length > 99 ? "99+" : errLog.length) + "</span>" : "");
        b.onclick = () => {
          if (act === "screenshot") startScreenshot();
          else if (act === "locator") startLocator();
          else if (act === "fill") fillTestData();
          else if (act === "envcopy") copyEnvInfo();
          else if (act === "record") startRecordingDirect();
          else go(act);
        };
        grid.appendChild(b);
      }
      homeScroll.appendChild(grid);
    }
    const foot = document.createElement("div");
    foot.className = "foot";
    foot.innerHTML = '数据只存本地 · <a href="#" data-act="settings" style="color:inherit;text-decoration:underline">设置</a>';
    panel.appendChild(foot);
    foot.querySelector('[data-act="settings"]').onclick = (e) => { e.preventDefault(); go("settings"); };
    if (!state.settings.onboarded) {
      const ob = document.createElement("div");
      ob.className = "card";
      ob.innerHTML = '<div class="n" style="font-weight:600">第一次用？三步上手</div>' +
        '<div class="sub" style="margin-top:4px">添加域名规则 → 保存账号快照 → 一键切换</div>' +
        '<div class="actions"><button class="btn-primary" data-a="start">开始引导</button>' +
        '<button class="btn" data-a="skip">跳过</button></div>';
      panel.insertBefore(ob, env);
      ob.querySelector('[data-a="start"]').onclick = () => go("onboarding");
      ob.querySelector('[data-a="skip"]').onclick = async () => {
        state.settings.onboarded = true; await save({ settings: state.settings }); render();
      };
    }
  }

  /* ---------- 一键换账号 ---------- */
  function storageKeys() {
    const keys = [];
    try { for (let i = 0; i < localStorage.length; i++) keys.push({ area: "local", key: localStorage.key(i) }); } catch (e) {}
    try { for (let i = 0; i < sessionStorage.length; i++) keys.push({ area: "session", key: sessionStorage.key(i) }); } catch (e) {}
    return keys;
  }
  function readStorage(picked) {
    const out = {};
    for (const p of picked) {
      try { out[p.area + ":" + p.key] = (p.area === "local" ? localStorage : sessionStorage).getItem(p.key); } catch (e) {}
    }
    return out;
  }
  function writeStorage(map) {
    for (const [k, v] of Object.entries(map || {})) {
      const idx = k.indexOf(":");
      const area = k.slice(0, idx), key = k.slice(idx + 1);
      try {
        const store = area === "local" ? localStorage : sessionStorage;
        if (v === null) store.removeItem(key); else store.setItem(key, v);
      } catch (e) {}
    }
  }
  function snapshotJwtInfo(snap) {
    if (!snap) return "";
    for (const v of Object.values(snap.storage || {})) {
      if (U.looksLikeJwt(v)) {
        const exp = U.jwtExpiry(v);
        if (exp) return " · Token 到期 " + U.fmtDate(exp, "MM-DD HH:mm");
      }
    }
    return "";
  }
  /* 面板是内容脚本，chrome.permissions 在内容脚本里不存在（直调会抛 TypeError
     且无任何提示，v0.6.4 添加规则点了没反应就是这个原因）。统一发消息给后台
     申请；后台被手势限制拒绝时会开授权页兜底。 */
  async function requestPermission(origins) {
    if (!origins || !origins.length) return false;
    const res = await send({ type: "octh:request-permission", origins });
    if (res && res.granted) return true;
    // 后台可能在等授权页时被回收、消息提前断开；授权页里点了允许的话权限其实已生效，复查一次
    const chk = await send({ type: "octh:has-permission-origins", origins });
    return !!(chk && chk.granted);
  }
  async function ensurePermissionForRule(rule) {
    return requestPermission(U.ruleToOrigins(rule.pattern));
  }
  function prodGuard(rule) {
    if (U.isProductionLike(location.hostname) && !rule.allowProd) {
      toast("当前域名像生产环境，默认禁止切换/填充。可在该规则上单独开启。");
      return false;
    }
    return true;
  }

  function vAccounts(panel) {
    header(panel, "一键换账号", "快照切换为主，账密填充为辅", true);
    guideCard(panel, "一键切换测试账号，不用反复登出登录。", "①添加域名规则（如 test*.example.com）并授权 ②登录后保存快照 ③点「切换」。", "快照失效时重新登录再保存；生产域名默认禁止切换。");
    const rule = currentRule();
    const body = document.createElement("div");
    panel.appendChild(body);

    // 规则管理
    const ruleCard = document.createElement("div");
    ruleCard.className = "card";
    ruleCard.innerHTML = '<div style="font-weight:600">域名规则</div>' +
      '<div class="sub" style="margin-top:3px">一条规则绑定一组账号，通配如 test*.example.com、localhost:*</div>' +
      '<div class="list" data-r="rules"></div>' +
      '<label class="f">新增规则</label><input type="text" data-r="pattern" placeholder="如 test*.example.com">' +
      '<div class="actions"><button class="btn-primary" data-r="add">添加规则并授权</button></div>';
    body.appendChild(ruleCard);
    const rulesEl = ruleCard.querySelector('[data-r="rules"]');
    if (!state.rules.length) rulesEl.innerHTML = '<div class="sub">还没有规则，先在下面添加一条。</div>';
    for (const r of state.rules) {
      const row = document.createElement("div");
      row.className = "row"; row.style.cursor = "default";
      row.innerHTML = '<div style="min-width:0"><div class="n">' + esc(r.pattern) + (rule && r.id === rule.id ? "（当前命中）" : "") + "</div>" +
        '<div class="s">' + (r.accounts || []).length + " 个账号" + (r.allowProd ? " · 已允许生产域名" : "") + "</div></div>" +
        '<span class="arrow"><button class="btn" data-a="prod">' + (r.allowProd ? "关闭生产" : "允许生产") + '</button> ' +
        '<button class="btn btn-danger" data-a="del">删除</button></span>';
      row.querySelector('[data-a="del"]').onclick = async () => {
        if (!confirm("删除规则 " + r.pattern + " 及其账号快照？")) return;
        state.rules = state.rules.filter((x) => x.id !== r.id);
        await save({ rules: state.rules }); toast("规则已删除：" + r.pattern); render();
      };
      row.querySelector('[data-a="prod"]').onclick = async () => {
        r.allowProd = !r.allowProd;
        await save({ rules: state.rules });
        toast(r.allowProd ? "已允许该规则在生产域名切换/填充，请谨慎" : "已关闭生产域名切换/填充");
        render();
      };
      rulesEl.appendChild(row);
    }
    ruleCard.querySelector('[data-r="add"]').onclick = async (e) => {
      const btn = e.currentTarget;
      const pattern = ruleCard.querySelector('[data-r="pattern"]').value.trim();
      if (!pattern) { toast("先输入域名规则"); return; }
      if (btn.disabled) return;
      btn.disabled = true; btn.textContent = "授权中…";
      try {
        const r = { id: uid(), pattern, allowProd: false, accounts: [] };
        const granted = await ensurePermissionForRule(r);
        state.rules.push(r);
        await save({ rules: state.rules });
        toast(granted ? "规则已添加并授权" : "规则已添加，但未授权该域名（切换时需授权）");
        render();
      } catch (err) {
        btn.disabled = false; btn.textContent = "添加规则并授权";
        toast("添加失败：" + (err && err.message || err));
      }
    };

    if (!rule) {
      const tip = document.createElement("div");
      tip.className = "card empty";
      tip.innerHTML = '<div class="sub">当前页面 ' + esc(location.host) + " 未命中任何规则。<br>添加匹配当前域名的规则后，这里会显示账号列表。</div>";
      body.appendChild(tip);
      return;
    }

    // 账号列表
    const accCard = document.createElement("div");
    accCard.className = "card";
    accCard.innerHTML = '<div style="font-weight:600">账号（规则 ' + esc(rule.pattern) + "）</div>" +
      '<div class="list" data-a="list"></div>';
    body.appendChild(accCard);
    const listEl = accCard.querySelector('[data-a="list"]');
    if (!rule.accounts.length) listEl.innerHTML = '<div class="sub">还没有账号。登录后在下方保存快照，或录入账密。</div>';
    for (const acc of rule.accounts) {
      const row = document.createElement("div");
      row.className = "row"; row.style.cursor = "default";
      const snapInfo = acc.snapshot
        ? "快照 " + U.fmtDate(new Date(acc.snapshot.savedAt), "MM-DD HH:mm") + snapshotJwtInfo(acc.snapshot)
        : "无快照";
      row.innerHTML = '<div style="min-width:0"><div class="n">' + esc(acc.name) + (acc.current ? "（当前）" : "") + "</div>" +
        '<div class="s">' + esc(acc.username || "") + " · " + snapInfo + "</div></div>" +
        '<span class="arrow" style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">' +
        (acc.snapshot ? '<button class="btn-primary" data-a="switch">切换</button>' : "") +
        (acc.username ? '<button class="btn" data-a="fill">填账密</button>' : "") +
        '<button class="btn btn-danger" data-a="del">删</button></span>';
      const sw = row.querySelector('[data-a="switch"]');
      if (sw) sw.onclick = async () => {
        if (!prodGuard(rule)) return;
        if (!(await ensurePermissionForRule(rule))) { toast("未授权该域名，无法读写 Cookie"); return; }
        const res = await send({ type: "octh:apply-snapshot", url: location.href, cookies: acc.snapshot.cookies });
        if (!res.ok) { toast("切换失败：" + res.error); return; }
        writeStorage(acc.snapshot.storage);
        rule.accounts.forEach((a) => (a.current = a.id === acc.id));
        await save({ rules: state.rules });
        toast("已切换到 " + acc.name + "，刷新页面…");
        setTimeout(() => location.reload(), 400);
      };
      const fill = row.querySelector('[data-a="fill"]');
      if (fill) fill.onclick = () => {
        if (!prodGuard(rule)) return;
        fillLoginForm(acc);
      };
      row.querySelector('[data-a="del"]').onclick = async () => {
        if (!confirm("删除账号 " + acc.name + "？")) return;
        rule.accounts = rule.accounts.filter((a) => a.id !== acc.id);
        await save({ rules: state.rules }); toast("账号已删除：" + acc.name); render();
      };
      listEl.appendChild(row);
    }

    // 保存快照 / 录入账密
    const keys = storageKeys();
    const addCard = document.createElement("div");
    addCard.className = "card";
    addCard.innerHTML = '<div style="font-weight:600">保存当前登录为快照 / 录入账号</div>' +
      '<label class="f">账号名称</label><input type="text" data-n="name" placeholder="如 管理员 / 测试员">' +
      '<label class="f">用户名（可选，账密填充用）</label><input type="text" data-n="username" autocomplete="off">' +
      '<label class="f">密码（可选，只存本机）</label><input type="password" data-n="password" autocomplete="off">' +
      (keys.length
        ? '<label class="f">快照包含的 storage 键（勾选 token 等登录相关键）</label>' +
          keys.map((k, i) => '<label class="check"><input type="checkbox" data-k="' + i + '"' +
            (/token|auth|session|user/i.test(k.key) ? " checked" : "") + "> " + esc(k.area + " · " + k.key) + "</label>").join("")
        : '<div class="sub" style="margin-top:8px">当前页无 localStorage/sessionStorage 数据，快照只含 Cookie。</div>') +
      '<div class="actions"><button class="btn-primary" data-n="snap">保存快照</button>' +
      '<button class="btn" data-n="save">只存账密</button></div>' +
      '<div class="sub" style="margin-top:8px">快照含 HttpOnly Cookie。Token 过期、单点登录踢旧会话时快照会失效，重新登录再保存即可。</div>';
    body.appendChild(addCard);
    const readForm = () => ({
      name: addCard.querySelector('[data-n="name"]').value.trim(),
      username: addCard.querySelector('[data-n="username"]').value.trim(),
      password: addCard.querySelector('[data-n="password"]').value
    });
    addCard.querySelector('[data-n="snap"]').onclick = async () => {
      const f = readForm();
      if (!f.name) { toast("先给账号起个名字"); return; }
      if (!(await ensurePermissionForRule(rule))) { toast("未授权该域名，无法读取 Cookie"); return; }
      const picked = keys.filter((k, i) => {
        const cb = addCard.querySelector('[data-k="' + i + '"]');
        return cb && cb.checked;
      });
      const res = await send({ type: "octh:snapshot-cookies", url: location.href });
      if (!res.ok) { toast("保存失败：" + res.error); return; }
      rule.accounts.forEach((a) => (a.current = false));
      rule.accounts.push({
        id: uid(), name: f.name, username: f.username, password: f.password, current: true,
        snapshot: { savedAt: Date.now(), cookies: res.cookies, storage: readStorage(picked) }
      });
      await save({ rules: state.rules });
      toast("快照已保存：" + f.name + "（" + res.cookies.length + " 个 Cookie）");
      render();
    };
    addCard.querySelector('[data-n="save"]').onclick = async () => {
      const f = readForm();
      if (!f.name || !f.username) { toast("名称和用户名必填"); return; }
      rule.accounts.push({ id: uid(), name: f.name, username: f.username, password: f.password, current: false, snapshot: null });
      await save({ rules: state.rules });
      toast("账号已保存"); render();
    };
  }

  function fillLoginForm(acc) {
    const pw = document.querySelector('input[type="password"]');
    if (!pw) { toast("当前页没找到密码框，请先打开登录页"); return; }
    const form = pw.closest("form") || document;
    const userInput = [...form.querySelectorAll('input[type="text"],input[type="email"],input[type="tel"],input:not([type])')]
      .find((i) => i.offsetParent !== null);
    const setVal = (input, v) => {
      const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), "value").set;
      setter.call(input, v);
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
    };
    if (userInput) setVal(userInput, acc.username || "");
    setVal(pw, acc.password || "");
    const hasCaptcha = [...document.querySelectorAll('input')].some((i) =>
      /验证码|captcha|code/i.test((i.placeholder || "") + (i.name || "") + (i.id || "")) && i !== pw && i !== userInput);
    if (hasCaptcha) { toast("账密已填，请完成验证码后手动登录"); return; }
    const submit = form.querySelector('button[type="submit"],input[type="submit"]') ||
      [...form.querySelectorAll("button")].find((b) => /登录|登陆|sign in|log in/i.test(b.textContent));
    if (submit) { toast("账密已填，自动提交…"); setTimeout(() => submit.click(), 300); }
    else toast("账密已填，请手动点登录");
  }

  /* ---------- 复制登录凭证 ---------- */
  function vCredential(panel) {
    header(panel, "复制登录凭证", "默认打码，点击明文；凭证等同登录态，勿外发勿入库", true);
    guideCard(panel, "取出 Cookie/Token，粘到 Postman 等工具调接口。", "①选来源 ②点「读取凭证」 ③选格式复制。", "凭证等于登录态，别外发、别入库。");
    const body = document.createElement("div");
    panel.appendChild(body);
    const rule = currentRule();
    const sources = [{ id: "current", name: "当前页面登录态" }];
    if (rule) for (const a of rule.accounts) if (a.snapshot) sources.push({ id: a.id, name: "快照：" + a.name, acc: a });
    body.innerHTML =
      '<div class="card"><label class="f" style="margin-top:0">凭证来源</label>' +
      '<select data-c="src">' + sources.map((s) => '<option value="' + s.id + '">' + esc(s.name) + "</option>").join("") + "</select>" +
      '<div class="actions"><button class="btn-primary" data-c="load">读取凭证</button></div>' +
      '<div data-c="result"></div></div>';
    const resultEl = body.querySelector('[data-c="result"]');
    body.querySelector('[data-c="load"]').onclick = async () => {
      const srcId = body.querySelector('[data-c="src"]').value;
      let cookies = [], storage = {};
      if (srcId === "current") {
        if (rule && !(await ensurePermissionForRule(rule))) { toast("未授权该域名，无法读取 Cookie"); return; }
        const res = await send({ type: "octh:current-cookies", url: location.href });
        if (!res.ok) { toast("读取失败：" + res.error); return; }
        cookies = res.cookies;
        storage = {};
        try { for (let i = 0; i < localStorage.length; i++) storage[localStorage.key(i)] = localStorage.getItem(localStorage.key(i)); } catch (e) {}
      } else {
        const acc = sources.find((s) => s.id === srcId).acc;
        cookies = acc.snapshot.cookies;
        for (const [k, v] of Object.entries(acc.snapshot.storage || {})) storage[k.split(":").slice(1).join(":")] = v;
      }
      let token = "";
      for (const [k, v] of Object.entries(storage)) {
        if (U.looksLikeJwt(v) || /token/i.test(k)) { token = String(v).replace(/^Bearer\s+/i, ""); if (U.looksLikeJwt(token)) break; }
      }
      const formats = U.credentialFormats({ url: location.href, cookies, token, storage });
      const labels = { cookie: "Cookie 请求头", bearer: "Authorization (Bearer)", curl: "cURL", postman: "Postman 环境 JSON", playwright: "Playwright storageState", jmeter: "JMeter 请求头" };
      resultEl.innerHTML =
        '<div class="sub" style="margin-top:12px">' + cookies.length + " 个 Cookie" + (token ? "，已找到 Token" : "，未找到 Token") +
        (token && U.jwtExpiry(token) ? "，Token 到期 " + U.fmtDate(U.jwtExpiry(token)) : "") + "</div>" +
        Object.keys(labels).map((k) =>
          '<label class="f">' + labels[k] + '</label>' +
          '<div class="out" data-fmt="' + k + '" title="点击显示明文">' + esc(U.maskValue(formats[k]) || "（无）") + "</div>" +
          '<div class="actions"><button class="btn" data-copy="' + k + '">复制' + labels[k] + "</button></div>"
        ).join("") +
        '<div class="sub" style="margin-top:10px">只读当前已登录状态，不绕过登录与权限校验。凭证过期时重新登录再取。</div>';
      toast("凭证已读取：" + cookies.length + " 个 Cookie" + (token ? "，含 Token" : "，未找到 Token") + "。默认打码，点内容看明文");
      resultEl.querySelectorAll("[data-fmt]").forEach((el) => {
        el.onclick = () => { el.textContent = formats[el.dataset.fmt] || "（无）"; toast("已显示明文，请勿外发"); };
      });
      resultEl.querySelectorAll("[data-copy]").forEach((btn) => {
        btn.onclick = () => {
          const v = formats[btn.dataset.copy];
          if (!v) { toast("该格式无内容"); return; }
          copyText(v, "已复制（勿外发）");
        };
      });
    };
  }

  /* ---------- 接口拦截 ---------- */
  function vIntercept(panel) {
    header(panel, "接口拦截", "改请求头 · 重定向 · 屏蔽 · 响应 Mock", true);
    guideCard(panel, "不改代码干预接口：改头、重定向、屏蔽、Mock 假数据。", "填 URL 过滤和内容 → 添加规则；Mock 添加后刷新页面。", "只对已授权域名生效；Mock 只拦页面 JS 请求。");
    const body = document.createElement("div");
    panel.appendChild(body);

    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = '<div style="font-weight:600">请求规则</div>' +
      '<div class="sub" style="margin-top:3px">URL 过滤用 * 通配，如 */api/orders*。规则对已授权域名生效。</div>' +
      '<div class="list" data-i="list"></div>' +
      '<label class="f">类型</label><select data-i="type">' +
      '<option value="header">改请求头</option><option value="redirect">URL 重定向</option><option value="block">屏蔽请求</option></select>' +
      '<label class="f">URL 过滤</label><input type="text" data-i="filter" placeholder="*/api/*">' +
      '<div data-i="headerFields"><label class="f">请求头名</label><input type="text" data-i="hname" placeholder="Authorization">' +
      '<label class="f">请求头值（留空=删除该头）</label><input type="text" data-i="hvalue" placeholder="Bearer xxx"></div>' +
      '<div data-i="redirectFields" style="display:none"><label class="f">重定向到（完整 URL）</label><input type="text" data-i="to" placeholder="https://test2.example.com/api"></div>' +
      '<div class="actions"><button class="btn-primary" data-i="add">添加规则</button></div>';
    body.appendChild(card);
    const listEl = card.querySelector('[data-i="list"]');
    if (!state.intercept.length) listEl.innerHTML = '<div class="sub">暂无规则。</div>';
    for (const r of state.intercept) {
      const row = document.createElement("div");
      row.className = "row"; row.style.cursor = "default";
      const desc = r.type === "header" ? "改头 " + r.headerName : r.type === "redirect" ? "重定向 → " + r.redirectTo : "屏蔽";
      row.innerHTML = '<div style="min-width:0"><div class="n">' + esc(r.urlFilter) + '</div><div class="s">' + esc(desc) + "</div></div>" +
        '<span class="arrow" style="display:flex;gap:6px"><button class="btn" data-a="toggle">' + (r.enabled ? "停用" : "启用") + '</button>' +
        '<button class="btn btn-danger" data-a="del">删</button></span>';
      row.querySelector('[data-a="toggle"]').onclick = async () => { r.enabled = !r.enabled; await save({ intercept: state.intercept }); toast("拦截规则已" + (r.enabled ? "启用" : "停用") + "：" + r.urlFilter); render(); };
      row.querySelector('[data-a="del"]').onclick = async () => {
        state.intercept = state.intercept.filter((x) => x.id !== r.id);
        await save({ intercept: state.intercept }); toast("拦截规则已删除：" + r.urlFilter); render();
      };
      listEl.appendChild(row);
    }
    const typeSel = card.querySelector('[data-i="type"]');
    typeSel.onchange = () => {
      card.querySelector('[data-i="headerFields"]').style.display = typeSel.value === "header" ? "" : "none";
      card.querySelector('[data-i="redirectFields"]').style.display = typeSel.value === "redirect" ? "" : "none";
    };
    card.querySelector('[data-i="add"]').onclick = async () => {
      const urlFilter = card.querySelector('[data-i="filter"]').value.trim();
      if (!urlFilter) { toast("先填 URL 过滤"); return; }
      const r = { id: uid(), enabled: true, type: typeSel.value, urlFilter };
      if (r.type === "header") {
        r.headerName = card.querySelector('[data-i="hname"]').value.trim();
        r.headerValue = card.querySelector('[data-i="hvalue"]').value;
        r.headerOp = r.headerValue ? "set" : "remove";
        if (!r.headerName) { toast("先填请求头名"); return; }
      }
      if (r.type === "redirect") {
        r.redirectTo = card.querySelector('[data-i="to"]').value.trim();
        if (!/^https?:\/\//.test(r.redirectTo)) { toast("重定向目标需完整 URL"); return; }
      }
      state.intercept.push(r);
      await save({ intercept: state.intercept });
      toast("拦截规则已添加并生效：" + urlFilter); render();
    };

    // Mock
    const mock = document.createElement("div");
    mock.className = "card";
    mock.innerHTML = '<div style="font-weight:600">响应 Mock</div>' +
      '<div class="sub" style="margin-top:3px">hook 页面 fetch/XMLHttpRequest，只覆盖页面 JS 发起的请求。添加后刷新页面生效。</div>' +
      '<div class="list" data-m="list"></div>' +
      '<label class="f">URL 包含</label><input type="text" data-m="url" placeholder="/api/items">' +
      '<label class="f">方法</label><select data-m="method"><option>*</option><option>GET</option><option>POST</option><option>PUT</option><option>DELETE</option></select>' +
      '<label class="f">状态码</label><input type="number" data-m="status" value="200">' +
      '<label class="f">响应体（JSON）</label><textarea data-m="body" placeholder=\'{"code":0,"data":[]}\'></textarea>' +
      '<div class="actions"><button class="btn-primary" data-m="add">添加 Mock</button>' +
      '<button class="btn" data-m="apply">应用到当前页</button></div>';
    body.appendChild(mock);
    const mList = mock.querySelector('[data-m="list"]');
    if (!state.mocks.length) mList.innerHTML = '<div class="sub">暂无 Mock。</div>';
    for (const r of state.mocks) {
      const row = document.createElement("div");
      row.className = "row"; row.style.cursor = "default";
      row.innerHTML = '<div style="min-width:0"><div class="n">' + esc(r.method + " " + r.urlIncludes) + '</div><div class="s">状态 ' + r.status + "</div></div>" +
        '<span class="arrow" style="display:flex;gap:6px"><button class="btn" data-a="toggle">' + (r.enabled ? "停用" : "启用") + '</button>' +
        '<button class="btn btn-danger" data-a="del">删</button></span>';
      row.querySelector('[data-a="toggle"]').onclick = async () => { r.enabled = !r.enabled; await save({ mocks: state.mocks }); await applyMocks(); toast("Mock 已" + (r.enabled ? "启用" : "停用") + "：" + r.urlIncludes + "，刷新页面更稳妥"); render(); };
      row.querySelector('[data-a="del"]').onclick = async () => {
        state.mocks = state.mocks.filter((x) => x.id !== r.id);
        await save({ mocks: state.mocks }); await applyMocks(); toast("Mock 已删除：" + r.urlIncludes); render();
      };
      mList.appendChild(row);
    }
    mock.querySelector('[data-m="add"]').onclick = async () => {
      const urlIncludes = mock.querySelector('[data-m="url"]').value.trim();
      if (!urlIncludes) { toast("先填 URL 包含"); return; }
      state.mocks.push({
        id: uid(), enabled: true, urlIncludes,
        method: mock.querySelector('[data-m="method"]').value,
        status: Number(mock.querySelector('[data-m="status"]').value) || 200,
        body: mock.querySelector('[data-m="body"]').value
      });
      await save({ mocks: state.mocks });
      await applyMocks();
      toast("Mock 已添加并应用，刷新页面更稳妥"); render();
    };
    mock.querySelector('[data-m="apply"]').onclick = async () => { await applyMocks(); toast("已应用到当前页"); };
  }
  async function applyMocks() {
    const res = await send({ type: "octh:inject-mock" });
    if (!res || !res.ok) toast("Mock 应用失败：" + ((res && res.error) || "后台无响应"));
    return res;
    window.postMessage({ source: "octh-mock", rules: state.mocks }, "*");
  }

  /* ---------- JSON格式化 ---------- */
  function vJson(panel) {
    header(panel, "JSON格式化", "格式化 · 比对 · JWT · JSONPath · 正则 · Cron", true);
    guideCard(panel, "格式化/压缩 JSON、比对、JWT、编解码，及 JSONPath/正则/文本对比/Cron。", "选页签 → 粘贴内容 → 点按钮 → 复制结果；超长 JSON 用搜索框找键和值。", "全在本地算，不上传；JWT 只解码不验签。");
    const body = document.createElement("div");
    body.innerHTML = '<div class="card">' +
      '<div class="tabs" data-j="tabs">' +
      ["format|格式化", "compare|双栏比对", "jwt|JWT 解码", "codec|URL/Base64", "jsonpath|JSONPath", "regex|正则测试", "diff|文本对比", "cron|Cron 解析"].map((t, i) => {
        const [k, label] = t.split("|");
        return '<button class="tab' + (i === 0 ? " on" : "") + '" data-tab="' + k + '">' + label + "</button>";
      }).join("") + "</div><div data-j=\"pane\"></div></div>";
    panel.appendChild(body);
    const pane = body.querySelector('[data-j="pane"]');
    const tabs = body.querySelectorAll("[data-tab]");
    const show = (tab) => {
      tabs.forEach((t) => t.classList.toggle("on", t.dataset.tab === tab));
      if (tab === "format") {
        pane.innerHTML = '<label class="f">JSON</label><textarea data-j="in" placeholder=\'{"a":1}\'></textarea>' +
          '<div class="actions"><button class="btn-primary" data-j="fmt">格式化</button>' +
          '<button class="btn" data-j="min">压缩</button><button class="btn" data-j="copy">复制结果</button></div>' +
          '<div class="searchbar"><input type="text" data-j="q" placeholder="搜索键或值，如 needle">' +
          '<span class="cnt" data-j="cnt"></span>' +
          '<button class="btn" data-j="prev">上一个</button><button class="btn" data-j="next">下一个</button>' +
          '<button class="btn" data-j="clear">清除</button></div>' +
          '<div class="out" data-j="out" style="max-height:240px"></div>';
        const inp = pane.querySelector('[data-j="in"]'), out = pane.querySelector('[data-j="out"]');
        const qIn = pane.querySelector('[data-j="q"]'), cnt = pane.querySelector('[data-j="cnt"]');
        let resultText = "", matchList = [], curIdx = -1;
        const renderOut = () => {
          if (!matchList.length) { out.textContent = resultText; return; }
          let html = "", last = 0;
          matchList.forEach((m, i) => {
            html += esc(resultText.slice(last, m.index)) +
              '<mark data-mi="' + i + '"' + (i === curIdx ? ' class="cur"' : "") + ">" +
              esc(resultText.slice(m.index, m.index + m.length)) + "</mark>";
            last = m.index + m.length;
          });
          out.innerHTML = html + esc(resultText.slice(last));
          const cur = out.querySelector("mark.cur");
          if (cur) cur.scrollIntoView({ block: "center" });
        };
        const doSearch = (jump) => {
          const kw = qIn.value;
          if (!kw) { matchList = []; curIdx = -1; cnt.textContent = ""; renderOut(); return; }
          const r = U.findJsonMatches(resultText, kw, 500);
          matchList = r.matches;
          curIdx = matchList.length ? 0 : -1;
          cnt.textContent = r.total
            ? (curIdx + 1) + "/" + r.total + (r.truncated ? "（只高亮前500）" : "")
            : "无匹配";
          renderOut();
          if (jump) toast(r.total ? "找到 " + r.total + " 处" + (r.truncated ? "，只高亮前 500 处" : "") : "无匹配");
        };
        const step = (d) => {
          if (!matchList.length) { toast(qIn.value ? "无匹配" : "先输入搜索词"); return; }
          curIdx = (curIdx + d + matchList.length) % matchList.length;
          cnt.textContent = (curIdx + 1) + "/" + cnt.textContent.split("/")[1];
          renderOut();
        };
        const run = (indent) => {
          try {
            resultText = JSON.stringify(JSON.parse(inp.value), null, indent);
            out.classList.remove("err"); toast(indent ? "JSON 已格式化" : "JSON 已压缩");
          } catch (e) {
            resultText = "JSON 不合法：" + e.message;
            out.classList.add("err"); toast("JSON 不合法，请看下方错误");
          }
          doSearch(false);
        };
        pane.querySelector('[data-j="fmt"]').onclick = () => run(2);
        pane.querySelector('[data-j="min"]').onclick = () => run(0);
        pane.querySelector('[data-j="copy"]').onclick = () => copyText(resultText);
        qIn.addEventListener("input", () => doSearch(false));
        qIn.addEventListener("keydown", (e) => { if (e.key === "Enter") step(e.shiftKey ? -1 : 1); });
        pane.querySelector('[data-j="prev"]').onclick = () => step(-1);
        pane.querySelector('[data-j="next"]').onclick = () => step(1);
        pane.querySelector('[data-j="clear"]').onclick = () => { qIn.value = ""; doSearch(false); toast("搜索已清除"); };
      } else if (tab === "compare") {
        pane.innerHTML = '<label class="f">左侧 JSON</label><textarea data-j="a"></textarea>' +
          '<label class="f">右侧 JSON</label><textarea data-j="b"></textarea>' +
          '<div class="actions"><button class="btn-primary" data-j="cmp">比对</button></div><div class="out" data-j="out"></div>';
        pane.querySelector('[data-j="cmp"]').onclick = () => {
          const out = pane.querySelector('[data-j="out"]');
          try {
            const a = JSON.parse(pane.querySelector('[data-j="a"]').value);
            const b = JSON.parse(pane.querySelector('[data-j="b"]').value);
            const diffs = U.jsonDiff(a, b);
            out.textContent = diffs.length
              ? diffs.map((d) => d.path + "\n  左：" + JSON.stringify(d.left) + "\n  右：" + JSON.stringify(d.right)).join("\n")
              : "两份 JSON 完全一致";
            toast(diffs.length ? "比对完成：" + diffs.length + " 处差异" : "比对完成：完全一致");
          } catch (e) { out.textContent = "JSON 不合法：" + e.message; toast("JSON 不合法，请看下方错误"); }
        };
      } else if (tab === "jwt") {
        pane.innerHTML = '<label class="f">JWT（可带 Bearer 前缀）</label><textarea data-j="in" placeholder="eyJ..."></textarea>' +
          '<div class="actions"><button class="btn-primary" data-j="dec">解码</button></div><div class="out" data-j="out"></div>' +
          '<div class="sub" style="margin-top:8px">只解码不验签，签名校验需服务端密钥。</div>';
        pane.querySelector('[data-j="dec"]').onclick = () => {
          const out = pane.querySelector('[data-j="out"]');
          const d = U.decodeJwt(pane.querySelector('[data-j="in"]').value);
          if (!d) { out.textContent = "不是合法 JWT"; toast("不是合法 JWT"); return; }
          const exp = d.payload.exp ? "\n过期时间：" + U.fmtDate(new Date(d.payload.exp * 1000)) +
            (d.payload.exp * 1000 < Date.now() ? "（已过期）" : "") : "";
          out.textContent = "Header:\n" + JSON.stringify(d.header, null, 2) + "\nPayload:\n" + JSON.stringify(d.payload, null, 2) + exp;
          toast("JWT 已解码（只解码不验签）");
        };
      } else if (["jsonpath", "regex", "diff", "cron"].includes(tab)) {
        renderTextTab(pane, tab);
      } else {
        pane.innerHTML = '<label class="f">文本</label><textarea data-j="in"></textarea>' +
          '<div class="actions">' +
          '<button class="btn" data-j="ue">URL 编码</button><button class="btn" data-j="ud">URL 解码</button>' +
          '<button class="btn" data-j="be">Base64 编码</button><button class="btn" data-j="bd">Base64 解码</button>' +
          '<button class="btn" data-j="copy">复制结果</button></div><div class="out" data-j="out"></div>';
        const inp = pane.querySelector('[data-j="in"]'), out = pane.querySelector('[data-j="out"]');
        const run = (fn) => { try { out.textContent = fn(inp.value); toast("处理完成，结果在下方"); } catch (e) { out.textContent = "处理失败：" + e.message; toast("处理失败，请看下方错误"); } };
        pane.querySelector('[data-j="ue"]').onclick = () => run(encodeURIComponent);
        pane.querySelector('[data-j="ud"]').onclick = () => run(decodeURIComponent);
        pane.querySelector('[data-j="be"]').onclick = () => run((s) => btoa(unescape(encodeURIComponent(s))));
        pane.querySelector('[data-j="bd"]').onclick = () => run((s) => decodeURIComponent(escape(atob(s))));
        pane.querySelector('[data-j="copy"]').onclick = () => copyText(out.textContent);
      }
    };
    tabs.forEach((t) => (t.onclick = () => show(t.dataset.tab)));
    show("format");
  }

  /* ---------- 日期时间戳 ---------- */
  function vDate(panel) {
    header(panel, "日期时间戳", "快捷范围 · 秒/毫秒互转 · 格式复制", true);
    guideCard(panel, "快速拿日期范围和时间戳，不用手算。", "点复制粘到筛选框；或输入时间戳/日期互转。", "秒和毫秒都认，自动区分。");
    const body = document.createElement("div");
    const ranges = [["today", "今天"], ["yesterday", "昨天"], ["last7", "近 7 天"], ["last30", "近 30 天"], ["thisMonth", "本月"], ["lastMonth", "上月"]];
    body.innerHTML = '<div class="card"><div style="font-weight:600">快捷范围（点复制）</div><div data-d="ranges"></div></div>' +
      '<div class="card"><div style="font-weight:600">时间戳互转</div>' +
      '<label class="f">时间戳（秒或毫秒）</label><input type="text" data-d="ts" placeholder="如 1767225600">' +
      '<div class="actions"><button class="btn" data-d="now">填当前时间戳</button><button class="btn-primary" data-d="toDate">转日期</button></div>' +
      '<label class="f">日期时间</label><input type="text" data-d="dt" placeholder="2026-01-01 00:00:00">' +
      '<div class="actions"><button class="btn-primary" data-d="toTs">转时间戳</button></div>' +
      '<div class="out" data-d="out"></div></div>';
    panel.appendChild(body);
    const rangesEl = body.querySelector('[data-d="ranges"]');
    for (const [kind, label] of ranges) {
      const r = U.dateRange(kind);
      const start = U.fmtDate(r.start, "YYYY-MM-DD"), end = U.fmtDate(r.end, "YYYY-MM-DD");
      const row = document.createElement("div");
      row.className = "row"; row.style.marginTop = "9px";
      row.innerHTML = '<div><div class="n">' + label + '</div><div class="s">' + start + " ~ " + end + "</div></div>" +
        '<span class="arrow" style="display:flex;gap:6px"><button class="btn" data-c="range">复制范围</button>' +
        '<button class="btn" data-c="start">复制起</button><button class="btn" data-c="end">复制止</button></span>';
      row.querySelector('[data-c="range"]').onclick = () => copyText(start + " ~ " + end);
      row.querySelector('[data-c="start"]').onclick = () => copyText(start);
      row.querySelector('[data-c="end"]').onclick = () => copyText(end);
      rangesEl.appendChild(row);
    }
    const tsIn = body.querySelector('[data-d="ts"]'), dtIn = body.querySelector('[data-d="dt"]'), out = body.querySelector('[data-d="out"]');
    body.querySelector('[data-d="now"]').onclick = () => { tsIn.value = Math.floor(Date.now() / 1000); toast("已填当前时间戳（秒）"); };
    body.querySelector('[data-d="toDate"]').onclick = () => {
      const d = U.tsToDate(tsIn.value.trim());
      out.textContent = d ? U.fmtDate(d) + "\n" + U.fmtDate(d, "YYYY-MM-DD") + "\nISO: " + d.toISOString() : "时间戳不合法";
      toast(d ? "已转成日期，结果在下方" : "时间戳不合法");
      if (d) dtIn.value = U.fmtDate(d);
    };
    body.querySelector('[data-d="toTs"]').onclick = () => {
      const d = new Date(dtIn.value.trim().replace(" ", "T"));
      out.textContent = isNaN(d) ? "日期不合法，格式如 2026-01-01 00:00:00"
        : "秒：" + Math.floor(d.getTime() / 1000) + "\n毫秒：" + d.getTime();
      toast(isNaN(d) ? "日期不合法，格式如 2026-01-01 00:00:00" : "已转成时间戳，结果在下方");
    };
  }

  /* ---------- 文本小工具（原文本处理，并入 JSON格式化页页签） ---------- */
  function renderTextTab(pane, tab) {
      if (tab === "jsonpath") {
        pane.innerHTML = '<label class="f">JSON</label><textarea data-t="json" placeholder=\'{"data":{"list":[{"id":1}]}}\'></textarea>' +
          '<label class="f">JSONPath（支持 $.a.b[0]、$..key、$.a[*].b）</label><input type="text" data-t="expr" placeholder="$.data.list[*].id">' +
          '<div class="actions"><button class="btn-primary" data-t="run">提取</button></div><div class="out" data-t="out"></div>';
        pane.querySelector('[data-t="run"]').onclick = () => {
          const out = pane.querySelector('[data-t="out"]');
          try {
            const obj = JSON.parse(pane.querySelector('[data-t="json"]').value);
            const res = U.jsonPath(obj, pane.querySelector('[data-t="expr"]').value);
            out.textContent = res.length ? JSON.stringify(res, null, 2) : "未匹配到任何值";
            toast(res.length ? "提取到 " + res.length + " 个值" : "未匹配到任何值");
          } catch (e) { out.textContent = "失败：" + e.message; toast("提取失败，请看下方错误"); }
        };
      } else if (tab === "regex") {
        pane.innerHTML = '<label class="f">正则表达式</label><input type="text" data-t="re" placeholder="1[3-9]\\d{9}">' +
          '<label class="f">待测文本</label><textarea data-t="text"></textarea>' +
          '<div class="actions"><button class="btn-primary" data-t="run">测试</button></div><div class="out" data-t="out"></div>';
        pane.querySelector('[data-t="run"]').onclick = () => {
          const out = pane.querySelector('[data-t="out"]');
          try {
            const re = new RegExp(pane.querySelector('[data-t="re"]').value, "g");
            const matches = [...pane.querySelector('[data-t="text"]').value.matchAll(re)];
            out.textContent = matches.length
              ? "匹配 " + matches.length + " 处：\n" + matches.map((m, i) => (i + 1) + ". " + m[0] + "（位置 " + m.index + "）").join("\n")
              : "无匹配";
            toast(matches.length ? "匹配 " + matches.length + " 处" : "无匹配");
          } catch (e) { out.textContent = "正则不合法：" + e.message; toast("正则不合法，请看下方错误"); }
        };
      } else if (tab === "diff") {
        pane.innerHTML = '<label class="f">左侧文本</label><textarea data-t="a"></textarea>' +
          '<label class="f">右侧文本</label><textarea data-t="b"></textarea>' +
          '<div class="actions"><button class="btn-primary" data-t="run">对比</button></div><div class="out" data-t="out"></div>';
        pane.querySelector('[data-t="run"]').onclick = () => {
          const diffs = U.lineDiff(pane.querySelector('[data-t="a"]').value, pane.querySelector('[data-t="b"]').value);
          pane.querySelector('[data-t="out"]').innerHTML = diffs.map((d) =>
            '<span class="' + (d.type === "add" ? "ok" : d.type === "del" ? "err" : "") + '">' +
            (d.type === "add" ? "+ " : d.type === "del" ? "- " : "  ") + esc(d.text) + "</span>").join("\n");
          const changed = diffs.filter((d) => d.type !== "same").length;
          toast(changed ? "对比完成：" + changed + " 行不同" : "对比完成：两段文本一致");
        };
      } else {
        pane.innerHTML = '<label class="f">Cron 表达式（分 时 日 月 周）</label><input type="text" data-t="cron" placeholder="0 9 * * 1-5">' +
          '<div class="actions"><button class="btn-primary" data-t="run">解析</button></div><div class="out" data-t="out"></div>';
        pane.querySelector('[data-t="run"]').onclick = () => {
          const out = pane.querySelector('[data-t="out"]');
          const expr = pane.querySelector('[data-t="cron"]').value;
          try {
            const next = U.nextCronRuns(expr, 5);
            out.textContent = U.describeCron(expr) + "\n下次执行：\n" + next.map((d) => U.fmtDate(d)).join("\n");
            toast("Cron 已解析，下次执行时间在下方");
          } catch (e) { out.textContent = "解析失败：" + e.message; toast("Cron 解析失败，请看下方错误"); }
        };
      }
  }

  /* ---------- 页面截图：QQ 式框选编辑层（智能选窗/放大镜/标注/贴图/长图/提取文字） ---------- */
  let pendingShot = null; // {dataUrl, long:boolean}
  const SHOT_COLORS = ["#ff3b30", "#ff9500", "#ffcc00", "#34c759", "#007aff", "#af52de", "#111827", "#ffffff"];
  const SHOT_TOOLS = [
    ["rect", "▭", "矩形"], ["ellipse", "◯", "椭圆"], ["arrow", "↗", "箭头"],
    ["pen", "✎", "画笔"], ["highlight", "🖍", "荧光笔"], ["mosaic", "▦", "马赛克"],
    ["text", "T", "文字"], ["seq", "①", "序号"]
  ];
  async function captureVisible() {
    panelOpen = false; render(); ball.style.display = "none";
    await new Promise((r) => setTimeout(r, 220));
    const res = await send({ type: "octh:capture" });
    ball.style.display = state.settings.ballEnabled ? "" : "none";
    return res;
  }
  function showShot(dataUrl, isLong) {
    pendingShot = { dataUrl, long: !!isLong };
    panelOpen = true;
    go("screenshot");
  }
  // 智能选窗候选：截图前收集页面元素矩形（截图后页面被冻结图盖住，靠这份坐标匹配）
  function collectElementRects() {
    const rects = [];
    const els = document.body ? document.body.querySelectorAll("*") : [];
    for (const el of els) {
      if (rects.length >= 4000) break;
      if (el === host || host.contains(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 12 || r.height < 12) continue;
      if (r.bottom < 0 || r.right < 0 || r.top > innerHeight || r.left > innerWidth) continue;
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") continue;
      rects.push({ x: Math.max(0, r.left), y: Math.max(0, r.top),
        w: Math.min(r.width, innerWidth), h: Math.min(r.height, innerHeight) });
    }
    return rects;
  }
  const measureCtx = document.createElement("canvas").getContext("2d");
  function measureTextStroke(s) {
    const fs = s.fontSize || 15 + (s.width || 3) * 2;
    measureCtx.font = "bold " + fs + "px sans-serif";
    const lines = String(s.text || "").split("\n");
    const w = Math.max(10, ...lines.map((l) => measureCtx.measureText(l || " ").width));
    const lh = fs * 1.35;
    return { fs, lh, lines, w, h: lh * lines.length };
  }
  // 一笔标注的绘制（编辑层与面板标注共用）；坐标为 CSS 像素相对选区，k 为导出缩放
  function drawStroke(ctx, s, k, sampleColor) {
    ctx.save();
    ctx.strokeStyle = s.color; ctx.fillStyle = s.color;
    ctx.lineWidth = s.width * k; ctx.lineCap = "round"; ctx.lineJoin = "round";
    const X = (v) => v * k;
    if (s.tool === "rect") ctx.strokeRect(X(s.x), X(s.y), X(s.w), X(s.h));
    else if (s.tool === "ellipse") {
      ctx.beginPath();
      ctx.ellipse(X(s.x + s.w / 2), X(s.y + s.h / 2), Math.abs(X(s.w / 2)), Math.abs(X(s.h / 2)), 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (s.tool === "arrow") {
      ctx.beginPath(); ctx.moveTo(X(s.x), X(s.y)); ctx.lineTo(X(s.x + s.w), X(s.y + s.h)); ctx.stroke();
      const ang = Math.atan2(s.h, s.w), len = Math.max(12, s.width * 4);
      ctx.beginPath();
      ctx.moveTo(X(s.x + s.w), X(s.y + s.h));
      ctx.lineTo(X(s.x + s.w - len * Math.cos(ang - 0.45)), X(s.y + s.h - len * Math.sin(ang - 0.45)));
      ctx.moveTo(X(s.x + s.w), X(s.y + s.h));
      ctx.lineTo(X(s.x + s.w - len * Math.cos(ang + 0.45)), X(s.y + s.h - len * Math.sin(ang + 0.45)));
      ctx.stroke();
    } else if (s.tool === "pen" || s.tool === "highlight") {
      if (s.tool === "highlight") { ctx.globalAlpha = 0.35; ctx.lineWidth = s.width * 4 * k; }
      ctx.beginPath();
      s.points.forEach((p, i) => (i ? ctx.lineTo(X(p.x), X(p.y)) : ctx.moveTo(X(p.x), X(p.y))));
      ctx.stroke();
    } else if (s.tool === "mosaic") {
      const block = 12;
      for (const p of s.points) {
        ctx.fillStyle = sampleColor ? sampleColor(p.x, p.y) : "#888";
        ctx.fillRect(X(Math.floor(p.x / block) * block), X(Math.floor(p.y / block) * block), X(block), X(block));
      }
    } else if (s.tool === "text") {
      const m = measureTextStroke(s);
      ctx.font = "bold " + X(m.fs) + "px sans-serif";
      ctx.textAlign = "left"; ctx.textBaseline = "top";
      if (s.bg) {
        ctx.save(); ctx.fillStyle = "rgba(255,255,255,.75)";
        const pad = 6;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(X(s.x - pad), X(s.y - pad / 2), X(m.w + pad * 2), X(m.h + pad), X(6));
        else ctx.rect(X(s.x - pad), X(s.y - pad / 2), X(m.w + pad * 2), X(m.h + pad));
        ctx.fill(); ctx.restore();
        ctx.fillStyle = s.color;
      }
      m.lines.forEach((line, i) => ctx.fillText(line, X(s.x), X(s.y + i * m.lh)));
    } else if (s.tool === "seq") {
      const r = 11 + s.width;
      ctx.beginPath(); ctx.arc(X(s.x), X(s.y), X(r), 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.font = "bold " + X(r + 2) + "px sans-serif";
      ctx.fillText(String(s.n), X(s.x), X(s.y) + 1);
    }
    ctx.restore();
  }
  function pinShot(dataUrl) {
    const pin = document.createElement("div");
    pin.className = "shotpin";
    pin.innerHTML = '<img alt=""><button title="关闭贴图">✕</button><span>贴图 · 拖动移动 · 滚轮缩放 · 双击关闭</span>';
    const img = pin.querySelector("img");
    img.src = dataUrl;
    img.onload = () => {
      const w = Math.min(img.naturalWidth / (devicePixelRatio || 1), innerWidth * 0.6);
      pin.style.width = Math.max(160, w) + "px";
    };
    pin.style.left = Math.max(10, innerWidth * 0.55) + "px";
    pin.style.top = "70px";
    shadow.appendChild(pin);
    pin.querySelector("button").onclick = () => { pin.remove(); toast("贴图已关闭"); };
    pin.ondblclick = () => { pin.remove(); toast("贴图已关闭"); };
    pin.addEventListener("pointerdown", (e) => {
      if (e.target.tagName === "BUTTON") return;
      const sx = e.clientX - pin.offsetLeft, sy = e.clientY - pin.offsetTop;
      const move = (ev) => {
        pin.style.left = Math.max(0, Math.min(ev.clientX - sx, innerWidth - 60)) + "px";
        pin.style.top = Math.max(0, Math.min(ev.clientY - sy, innerHeight - 40)) + "px";
      };
      const up = () => { document.removeEventListener("pointermove", move, true); document.removeEventListener("pointerup", up, true); };
      document.addEventListener("pointermove", move, true);
      document.addEventListener("pointerup", up, true);
    });
    pin.addEventListener("wheel", (e) => {
      e.preventDefault();
      const w = Math.max(80, Math.min(pin.offsetWidth * (e.deltaY < 0 ? 1.1 : 0.9), innerWidth));
      pin.style.width = w + "px";
    }, { passive: false });
    toast("已贴图到屏幕（只在当前页，刷新后消失）");
  }
  async function ocrCanvas(canvas) {
    if (!window.TextDetector) return { ok: false, error: "当前浏览器不支持内置文字识别。替代办法：复制图片粘到微信/QQ 里提取文字，或保存后用系统 OCR。" };
    try {
      let detector;
      try { detector = new TextDetector({ languages: ["zh", "en"] }); }
      catch (e) { detector = new TextDetector(); }
      const bitmap = await createImageBitmap(canvas);
      const blocks = await detector.detect(bitmap);
      const text = blocks.slice()
        .sort((a, b) => (a.boundingBox.y - b.boundingBox.y) || (a.boundingBox.x - b.boundingBox.x))
        .map((b) => b.rawValue).join("\n");
      return { ok: true, text, count: blocks.length };
    } catch (e) {
      return { ok: false, error: "识别失败：" + e.message + "。可复制图片到微信/QQ 提取文字。" };
    }
  }
  async function startScreenshot() {
    panelOpen = false; render(); ball.style.display = "none";
    await new Promise((r) => setTimeout(r, 220));
    const rects = collectElementRects();
    const res = await send({ type: "octh:capture" });
    ball.style.display = state.settings.ballEnabled ? "" : "none";
    if (!res.ok) { panelOpen = true; render(); toast("截图失败：" + res.error); return; }
    const img = new Image();
    img.onload = () => openShotEditor(img, rects);
    img.onerror = () => toast("截图失败：图片加载异常");
    img.src = res.dataUrl;
  }
  function openShotEditor(img, rects) {
    const vw = innerWidth, vh = innerHeight;
    const scale = img.width / vw; // 设备像素 / CSS 像素
    const srcCanvas = document.createElement("canvas");
    srcCanvas.width = img.width; srcCanvas.height = img.height;
    const srcCtx = srcCanvas.getContext("2d", { willReadFrequently: true });
    srcCtx.drawImage(img, 0, 0);
    const pixelAt = (cx, cy) => {
      const x = Math.max(0, Math.min(img.width - 1, Math.floor(cx * scale)));
      const y = Math.max(0, Math.min(img.height - 1, Math.floor(cy * scale)));
      const d = srcCtx.getImageData(x, y, 1, 1).data;
      return U.formatColor(d[0], d[1], d[2]);
    };

    const mask = document.createElement("div");
    mask.className = "shotmask";
    mask.innerHTML =
      '<img alt="">' +
      '<div class="shothover"></div>' +
      '<div class="shotsel"><canvas></canvas><div class="shotsize"></div>' +
      ["nw", "n", "ne", "e", "se", "s", "sw", "w"].map((h) =>
        '<i class="shothandle" data-h="' + h + '"></i>').join("") + "</div>" +
      '<div class="shotmag"><canvas width="120" height="120"></canvas><div class="shotmaginfo"></div></div>' +
      '<div class="shotbar"><span>拖拽框选 · 单击选元素 · Alt+点击复制颜色 · Esc 取消</span>' +
      '<button data-shot="full">截全屏</button>' +
      '<button data-shot="long">截长图</button>' +
      '<button class="ghost" data-shot="cancel">取消</button></div>' +
      '<div class="shottools" style="display:none">' +
      '<div class="shotrow">' + SHOT_TOOLS.map(([t, ic, name]) =>
        '<button data-tool="' + t + '" title="' + name + '"><b>' + ic + "</b>" + name + "</button>").join("") +
      '<span class="shotsep"></span>' +
      SHOT_COLORS.map((c) => '<i class="shotcolor" data-color="' + c + '" style="background:' + c + '" title="' + c + '"></i>').join("") +
      '<span class="shotsep"></span>' +
      [2, 4, 7].map((w) => '<button data-width="' + w + '" title="粗细 ' + w + '"><b style="font-size:' + (8 + w) + 'px">●</b></button>').join("") +
      "</div>" +
      '<div class="shotrow">' +
      '<select data-opt="fontsize" title="文字字号">' +
      [14, 18, 24, 32].map((n) => '<option value="' + n + '"' + (n === 18 ? " selected" : "") + ">字号" + n + "</option>").join("") +
      "</select>" +
      '<button data-opt="textbg" title="文字半透明背景底">背景底</button>' +
      '<button data-act="pastetext" title="把剪贴板文字贴到截图上">粘贴文字</button>' +
      '<button data-act="deltext" title="删除选中的文字">删文字</button>' +
      '<span class="shotsep"></span>' +
      '<button data-act="undo" title="撤销 Ctrl+Z">↩ 撤销</button>' +
      '<button data-act="redo" title="重做 Ctrl+Y">↪ 重做</button>' +
      '<span class="shotsep"></span>' +
      '<button data-act="ocr">提取文字</button>' +
      '<button data-act="pin">贴图</button>' +
      '<button data-act="save">保存 PNG</button>' +
      '<button data-act="copy">复制图片</button>' +
      '<button data-act="cancel">取消</button>' +
      '<button class="primary" data-act="done" title="复制并完成 Enter">✓ 完成</button>' +
      "</div></div>" +
      '<div class="shotocr" style="display:none"></div>';
    mask.querySelector("img").src = img.src;
    shadow.appendChild(mask);
    const hover = mask.querySelector(".shothover");
    const selEl = mask.querySelector(".shotsel");
    const anno = selEl.querySelector("canvas");
    const sizeEl = selEl.querySelector(".shotsize");
    const mag = mask.querySelector(".shotmag");
    const magCtx = mag.querySelector("canvas").getContext("2d");
    const magInfo = mag.querySelector(".shotmaginfo");
    const bar = mask.querySelector(".shotbar");
    const tools = mask.querySelector(".shottools");
    const ocrBox = mask.querySelector(".shotocr");

    let sel = null;            // 当前选区 {x,y,w,h} CSS 像素
    let tool = null, color = SHOT_COLORS[0], width = 3;
    let fontSize = 18, textBg = false, selectedText = -1, textEditor = null;
    let strokes = [], redoStack = [];
    let drag = null;           // {mode:'new'|'move'|'resize'|'draw', ...}
    let lastMouse = { x: vw / 2, y: vh / 2 };

    const cleanup = () => { mask.remove(); document.removeEventListener("keydown", onKey, true); document.removeEventListener("paste", onPaste, true); };
    const cancel = () => { cleanup(); toast("已取消截图"); };
    const sampleInSel = (x, y) => sel ? pixelAt(sel.x + x, sel.y + y).hex : "#888";
    function redrawAnno(preview) {
      if (!sel) return;
      anno.width = Math.max(1, Math.round(sel.w * scale));
      anno.height = Math.max(1, Math.round(sel.h * scale));
      const ctx = anno.getContext("2d");
      for (const s of strokes.concat(preview ? [preview] : [])) drawStroke(ctx, s, scale, sampleInSel);
      if (selectedText >= 0 && strokes[selectedText] && strokes[selectedText].tool === "text") {
        const t = strokes[selectedText], m = measureTextStroke(t);
        ctx.save(); ctx.strokeStyle = "#007aff"; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.5;
        ctx.strokeRect((t.x - 7) * scale, (t.y - 5) * scale, (m.w + 14) * scale, (m.h + 10) * scale);
        ctx.restore();
      }
    }
    function layout() {
      if (!sel) { selEl.style.display = "none"; tools.style.display = "none"; return; }
      hover.style.display = "none";
      selEl.style.display = "block";
      selEl.style.left = sel.x + "px"; selEl.style.top = sel.y + "px";
      selEl.style.width = sel.w + "px"; selEl.style.height = sel.h + "px";
      sizeEl.textContent = Math.round(sel.w * scale) + " × " + Math.round(sel.h * scale);
      sizeEl.style.top = sel.y > 30 ? "-26px" : "6px";
      const pos = { nw: [0, 0], n: [50, 0], ne: [100, 0], e: [100, 50], se: [100, 100], s: [50, 100], sw: [0, 100], w: [0, 50] };
      selEl.querySelectorAll(".shothandle").forEach((h) => {
        const [px, py] = pos[h.dataset.h];
        h.style.left = "calc(" + px + "% - 5px)"; h.style.top = "calc(" + py + "% - 5px)";
        h.style.cursor = { nw: "nwse", se: "nwse", ne: "nesw", sw: "nesw", n: "ns", s: "ns", e: "ew", w: "ew" }[h.dataset.h] + "-resize";
      });
      anno.style.cursor = tool ? "crosshair" : "move";
      tools.style.display = "block";
      const p = U.toolbarPos(sel, vw, vh, tools.offsetWidth, tools.offsetHeight);
      tools.style.left = p.left + "px"; tools.style.top = p.top + "px";
      redrawAnno();
    }
    function setSel(r) { sel = U.clampRect(r, vw, vh); hover.style.display = "none"; layout(); }
    function exportCanvas() {
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(sel.w * scale));
      c.height = Math.max(1, Math.round(sel.h * scale));
      const ctx = c.getContext("2d");
      ctx.drawImage(srcCanvas, sel.x * scale, sel.y * scale, sel.w * scale, sel.h * scale, 0, 0, c.width, c.height);
      for (const s of strokes) drawStroke(ctx, s, scale, sampleInSel);
      return c;
    }
    function finishCopy() {
      if (!sel) return;
      exportCanvas().toBlob(async (blob) => {
        try {
          await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
          cleanup(); toast("截图已复制，可粘贴到缺陷单");
        } catch (e) { toast("复制图片失败，请用保存 PNG"); }
      });
    }

    function hitText(p) {
      for (let i = strokes.length - 1; i >= 0; i--) {
        const t = strokes[i];
        if (t.tool !== "text") continue;
        const m = measureTextStroke(t);
        if (p.x >= t.x - 7 && p.x <= t.x + m.w + 7 && p.y >= t.y - 5 && p.y <= t.y + m.h + 5) return i;
      }
      return -1;
    }
    function closeTextEditor(commit) {
      if (!textEditor) return;
      const { el, idx, x, y } = textEditor;
      const text = el.querySelector("textarea").value.replace(/\s+$/, "");
      textEditor = null; el.remove();
      if (!commit || !text) { redrawAnno(); return; }
      if (idx >= 0 && strokes[idx]) {
        Object.assign(strokes[idx], { text, color, fontSize, bg: textBg });
        selectedText = idx; toast("文字已更新，可拖动移位");
      } else {
        strokes.push({ tool: "text", x, y, text, color, width, fontSize, bg: textBg });
        selectedText = strokes.length - 1; redoStack = [];
        toast("文字已贴好，可拖动移位、双击编辑");
      }
      redrawAnno();
    }
    function openTextEditor(p, idx) {
      closeTextEditor(true);
      const exist = idx >= 0 ? strokes[idx] : null;
      if (exist) { color = exist.color; fontSize = exist.fontSize || 18; textBg = !!exist.bg; markTools(); syncTextOpts(); }
      const el = document.createElement("div");
      el.className = "shottexteditor";
      el.style.left = Math.max(0, Math.min(p.x, sel.w - 60)) + "px";
      el.style.top = Math.max(0, Math.min(p.y, sel.h - 30)) + "px";
      el.innerHTML = '<textarea placeholder="输入文字，Shift+Enter 换行"></textarea>' +
        '<br><span class="hint">Enter 贴好 · Esc 取消</span>';
      selEl.appendChild(el);
      const ta = el.querySelector("textarea");
      ta.value = exist ? exist.text : "";
      ta.style.fontSize = fontSize + "px";
      ta.style.color = color;
      ta.style.fontWeight = "700";
      if (textBg) ta.style.background = "rgba(255,255,255,.75)";
      textEditor = { el, idx, x: exist ? exist.x : p.x, y: exist ? exist.y : p.y };
      ta.focus(); ta.select();
      ta.addEventListener("keydown", (e) => {
        e.stopPropagation();
        if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); closeTextEditor(true); }
        else if (e.key === "Escape") { e.preventDefault(); closeTextEditor(false); toast("已取消贴文字"); }
      });
      ta.addEventListener("pointerdown", (e) => e.stopPropagation());
      ta.addEventListener("blur", () => setTimeout(() => closeTextEditor(true), 120));
    }
    function pasteTextAt(text, p) {
      const clean = String(text || "").replace(/\r\n/g, "\n").trim();
      if (!clean) { toast("剪贴板里没有文字"); return; }
      const at = p || { x: Math.max(8, sel.w / 2 - 90), y: Math.max(8, sel.h / 2 - 20) };
      strokes.push({ tool: "text", x: at.x, y: at.y, text: clean, color, width, fontSize, bg: textBg });
      selectedText = strokes.length - 1; redoStack = []; redrawAnno();
      toast("已粘贴文字，可拖动移位、双击编辑");
    }
    function syncTextOpts() {
      const fsSel = tools.querySelector('[data-opt="fontsize"]');
      if (fsSel) fsSel.value = String(fontSize);
      const bgBtn = tools.querySelector('[data-opt="textbg"]');
      if (bgBtn) bgBtn.classList.toggle("on", textBg);
    }
    function markTools() {
      tools.querySelectorAll("[data-tool]").forEach((b) => b.classList.toggle("on", b.dataset.tool === tool));
      tools.querySelectorAll("[data-color]").forEach((b) => b.classList.toggle("on", b.dataset.color === color));
      tools.querySelectorAll("[data-width]").forEach((b) => b.classList.toggle("on", Number(b.dataset.width) === width));
      if (sel) anno.style.cursor = tool ? "crosshair" : "move";
    }
    tools.querySelectorAll("[data-tool]").forEach((b) => {
      b.onclick = () => { tool = tool === b.dataset.tool ? null : b.dataset.tool; markTools(); };
    });
    tools.querySelectorAll("[data-color]").forEach((b) => { b.onclick = () => { color = b.dataset.color; markTools(); }; });
    tools.querySelectorAll("[data-width]").forEach((b) => { b.onclick = () => { width = Number(b.dataset.width); markTools(); }; });
    width = 4; markTools();
    tools.querySelector('[data-opt="fontsize"]').onchange = (e) => { fontSize = Number(e.target.value); toast("文字字号：" + fontSize); };
    tools.querySelector('[data-opt="textbg"]').onclick = (e) => {
      textBg = !textBg; e.currentTarget.classList.toggle("on", textBg);
      if (selectedText >= 0 && strokes[selectedText]) { strokes[selectedText].bg = textBg; redrawAnno(); }
      toast(textBg ? "文字背景底已开" : "文字背景底已关");
    };
    tools.querySelectorAll("[data-act]").forEach((b) => {
      b.onclick = async () => {
        const act = b.dataset.act;
        if (act === "pastetext") {
          try { pasteTextAt(await navigator.clipboard.readText()); }
          catch (err) { toast("读不到剪贴板，请按 Ctrl+V 粘贴"); }
        } else if (act === "deltext") {
          if (selectedText < 0 || !strokes[selectedText]) { toast("先点选一段贴好的文字"); return; }
          strokes.splice(selectedText, 1); selectedText = -1; redrawAnno(); toast("文字已删除");
        } else if (act === "cancel") cancel();
        else if (act === "done" || act === "copy") finishCopy();
        else if (act === "undo") {
          if (!strokes.length) { toast("没有可撤销的标注"); return; }
          redoStack.push(strokes.pop()); redrawAnno(); toast("已撤销一笔");
        } else if (act === "redo") {
          if (!redoStack.length) { toast("没有可重做的标注"); return; }
          strokes.push(redoStack.pop()); redrawAnno(); toast("已重做一笔");
        } else if (act === "save") {
          const a = document.createElement("a");
          a.href = exportCanvas().toDataURL("image/png");
          a.download = "截图-" + location.hostname + "-" + U.fmtDate(new Date(), "YYYYMMDD-HHmmss") + ".png";
          a.click(); cleanup(); toast("截图已下载：" + a.download);
        } else if (act === "pin") {
          const url = exportCanvas().toDataURL("image/png");
          cleanup(); pinShot(url);
        } else if (act === "ocr") {
          ocrBox.style.display = "block";
          ocrBox.innerHTML = '<div class="shotocrtext">识别中…</div>';
          const r = await ocrCanvas(exportCanvas());
          if (!r.ok) {
            ocrBox.innerHTML = '<div class="shotocrtext">' + esc(r.error) + '</div>' +
              '<div class="shotrow"><button data-ocr="close">关闭</button></div>';
            toast("提取文字不可用，已给出替代办法");
          } else if (!r.text) {
            ocrBox.innerHTML = '<div class="shotocrtext">没识别到文字，换个区域再试。</div>' +
              '<div class="shotrow"><button data-ocr="close">关闭</button></div>';
            toast("没识别到文字");
          } else {
            ocrBox.innerHTML = '<textarea readonly></textarea>' +
              '<div class="shotrow"><button class="primary" data-ocr="copy">复制文字</button>' +
              '<button data-ocr="close">关闭</button></div>';
            ocrBox.querySelector("textarea").value = r.text;
            ocrBox.querySelector('[data-ocr="copy"]').onclick = () => copyText(r.text, "文字已复制");
            toast("识别完成，共 " + r.count + " 段");
          }
          const closeBtn = ocrBox.querySelector('[data-ocr="close"]');
          if (closeBtn) closeBtn.onclick = () => { ocrBox.style.display = "none"; };
        }
      };
    });
    bar.querySelector('[data-shot="cancel"]').onclick = cancel;
    bar.querySelector('[data-shot="full"]').onclick = () => { setSel({ x: 0, y: 0, w: vw, h: vh }); toast("已选全屏，可标注后完成"); };
    bar.querySelector('[data-shot="long"]').onclick = () => { cleanup(); captureLongShot(); };

    function updateMag(x, y) {
      if (sel && !drag) { mag.style.display = "none"; return; }
      mag.style.display = "block";
      const zoom = 6, view = 120 / zoom; // CSS 像素视野
      magCtx.imageSmoothingEnabled = false;
      magCtx.fillStyle = "#000"; magCtx.fillRect(0, 0, 120, 120);
      magCtx.drawImage(srcCanvas,
        (x - view / 2) * scale, (y - view / 2) * scale, view * scale, view * scale,
        0, 0, 120, 120);
      magCtx.strokeStyle = "#007aff"; magCtx.lineWidth = 1;
      magCtx.strokeRect(57, 57, 6, 6);
      const c = pixelAt(x, y);
      magInfo.innerHTML = '<i style="background:' + c.hex + '"></i>' + c.hex + "<br>" + c.rgb;
      let left = x + 18, top = y + 18;
      if (left + 136 > vw) left = x - 154;
      if (top + 170 > vh) top = y - 186;
      mag.style.left = Math.max(4, left) + "px";
      mag.style.top = Math.max(4, top) + "px";
    }
    mask.addEventListener("pointermove", (e) => {
      lastMouse = { x: e.clientX, y: e.clientY };
      if (drag) {
        const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
        if (drag.mode === "new") {
          const r = U.normRect(drag.start, lastMouse);
          if (r.w > 3 || r.h > 3) { drag.moved = true; sel = r; layout(); }
        } else if (drag.mode === "move") {
          sel = U.moveRect(drag.orig, dx, dy, vw, vh); layout();
        } else if (drag.mode === "resize") {
          sel = U.resizeRect(drag.orig, drag.handle, dx, dy, vw, vh); layout();
        } else if (drag.mode === "textmove") {
          const t = strokes[drag.idx];
          if (t) { t.x = drag.orig.x + dx; t.y = drag.orig.y + dy; redrawAnno(); }
        } else if (drag.mode === "draw") {
          const p = { x: e.clientX - sel.x, y: e.clientY - sel.y };
          if (drag.stroke.points) {
            const last = drag.stroke.points[drag.stroke.points.length - 1];
            if (Math.hypot(p.x - last.x, p.y - last.y) >= 3) drag.stroke.points.push(p);
          } else { drag.stroke.w = p.x - drag.stroke.x; drag.stroke.h = p.y - drag.stroke.y; }
          redrawAnno(drag.stroke);
        }
        updateMag(e.clientX, e.clientY);
        return;
      }
      if (!sel) {
        const hit = U.pickElementRect(rects, e.clientX, e.clientY, vw, vh);
        if (hit) {
          hover.style.display = "block";
          hover.style.left = hit.x + "px"; hover.style.top = hit.y + "px";
          hover.style.width = hit.w + "px"; hover.style.height = hit.h + "px";
        } else hover.style.display = "none";
      }
      updateMag(e.clientX, e.clientY);
    });
    mask.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".shotbar,.shottools,.shotocr")) return;
      e.preventDefault();
      const x = e.clientX, y = e.clientY;
      if (e.altKey) { copyText(pixelAt(x, y).hex, "颜色已复制"); return; }
      const handle = e.target.closest(".shothandle");
      if (handle && sel) {
        drag = { mode: "resize", handle: handle.dataset.h, sx: x, sy: y, orig: { ...sel } };
        return;
      }
      if (sel && x >= sel.x && x <= sel.x + sel.w && y >= sel.y && y <= sel.y + sel.h) {
        const p = { x: x - sel.x, y: y - sel.y };
        const hitIdx = (!tool || tool === "text") ? hitText(p) : -1;
        if (hitIdx >= 0) {
          selectedText = hitIdx; redrawAnno();
          drag = { mode: "textmove", sx: x, sy: y, orig: { x: strokes[hitIdx].x, y: strokes[hitIdx].y }, idx: hitIdx };
          return;
        }
        if (tool === "text") { selectedText = -1; openTextEditor(p, -1); return; }
        selectedText = -1;
        if (!tool) { drag = { mode: "move", sx: x, sy: y, orig: { ...sel } }; return; }
        if (tool === "seq") {
          strokes.push({ tool, x: p.x, y: p.y, n: U.nextSeq(strokes), color, width });
          redoStack = []; redrawAnno(); return;
        }
        const stroke = { tool, x: p.x, y: p.y, w: 0, h: 0, color, width };
        if (tool === "pen" || tool === "highlight" || tool === "mosaic") stroke.points = [p];
        drag = { mode: "draw", sx: x, sy: y, stroke };
        return;
      }
      // 选区外按下：重新框选（单击则智能选元素）
      drag = { mode: "new", sx: x, sy: y, start: { x, y }, moved: false };
      strokes = []; redoStack = [];
    });
    mask.addEventListener("pointerup", (e) => {
      if (!drag) return;
      const d = drag; drag = null;
      if (d.mode === "new") {
        if (!d.moved) {
          const hit = U.pickElementRect(rects, e.clientX, e.clientY, vw, vh);
          if (hit) { setSel(hit); toast("已选中元素区域，可拖边调整或直接标注"); }
          else { sel = null; layout(); toast("没选中元素，拖拽框选一块区域"); }
        } else if (sel && (sel.w < 8 || sel.h < 8)) {
          sel = null; layout(); toast("选区太小，重新拖拽框选");
        } else layout();
      } else if (d.mode === "draw") {
        strokes.push(d.stroke); redoStack = []; redrawAnno();
      } else layout();
      updateMag(e.clientX, e.clientY);
    });
    mask.addEventListener("dblclick", (e) => {
      if (!sel || e.target.closest(".shotbar,.shottools,.shotocr,.shottexteditor")) return;
      const p = { x: e.clientX - sel.x, y: e.clientY - sel.y };
      const idx = hitText(p);
      if (idx >= 0) { selectedText = idx; openTextEditor({ x: strokes[idx].x, y: strokes[idx].y }, idx); }
    });
    const onPaste = (e) => {
      if (!sel || textEditor) return;
      const text = e.clipboardData && e.clipboardData.getData("text");
      if (!text) return;
      e.preventDefault();
      const inSel = lastMouse.x >= sel.x && lastMouse.x <= sel.x + sel.w &&
        lastMouse.y >= sel.y && lastMouse.y <= sel.y + sel.h;
      pasteTextAt(text, inSel ? { x: lastMouse.x - sel.x, y: lastMouse.y - sel.y } : null);
    };
    document.addEventListener("paste", onPaste, true);
    const onKey = (e) => {
      if (e.key === "Escape") { e.preventDefault(); cancel(); return; }
      if ((e.key === "Delete" || e.key === "Backspace") && selectedText >= 0 && strokes[selectedText]) {
        e.preventDefault();
        strokes.splice(selectedText, 1); selectedText = -1; redrawAnno(); toast("文字已删除");
        return;
      }
      if (!sel) {
        if (e.key.toLowerCase() === "c") copyText(pixelAt(lastMouse.x, lastMouse.y).hex, "颜色已复制");
        return;
      }
      if (e.key === "Enter") { e.preventDefault(); finishCopy(); }
      else if (e.key.startsWith("Arrow")) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        const dx = e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0;
        const dy = e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0;
        sel = U.moveRect(sel, dx, dy, vw, vh); layout();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (strokes.length) { redoStack.push(strokes.pop()); redrawAnno(); }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        if (redoStack.length) { strokes.push(redoStack.pop()); redrawAnno(); }
      }
    };
    document.addEventListener("keydown", onKey, true);
    layout();
    toast("拖拽框选，或单击选中页面元素");
  }
  async function captureLongShot() {
    const doc = document.documentElement;
    const totalH = Math.max(doc.scrollHeight, document.body ? document.body.scrollHeight : 0);
    const plan = U.longShotPlan({ scrollHeight: totalH, viewportHeight: innerHeight, dpr: devicePixelRatio || 1 });
    const origX = scrollX, origY = scrollY;
    panelOpen = false; render(); ball.style.display = "none";
    catBubble("正在截长图，共 " + plan.segments.length + " 段…");
    const canvas = document.createElement("canvas");
    let ctx = null, yOut = 0;
    try {
      for (const seg of plan.segments) {
        scrollTo(origX, seg.scrollY);
        await new Promise((r) => setTimeout(r, 650)); // 等渲染 + 避开 captureVisibleTab 限频
        const res = await send({ type: "octh:capture" });
        if (!res.ok) throw new Error(res.error || "截图失败");
        const img = await new Promise((resolve, reject) => {
          const i = new Image(); i.onload = () => resolve(i); i.onerror = reject; i.src = res.dataUrl;
        });
        const scale = img.width / innerWidth;
        if (!ctx) {
          canvas.width = img.width;
          canvas.height = Math.round(plan.totalHeightCss * scale);
          ctx = canvas.getContext("2d");
        }
        ctx.drawImage(img, 0, seg.cropTopCss * scale, img.width, seg.heightCss * scale,
          0, yOut, img.width, seg.heightCss * scale);
        yOut += seg.heightCss * scale;
      }
    } catch (e) {
      ball.style.display = state.settings.ballEnabled ? "" : "none";
      scrollTo(origX, origY);
      catBubble("长图失败：" + e.message, 2500);
      return;
    }
    ball.style.display = state.settings.ballEnabled ? "" : "none";
    scrollTo(origX, origY);
    showShot(canvas.toDataURL("image/png"), true);
    toast("长图完成" + (plan.truncated ? "（页面太长，已截前 " + plan.totalHeightCss + "px）" : "") +
      "。固定定位元素可能重复出现，可在下方标注。");
  }
  function vScreenshot(panel) {
    header(panel, "页面截图", "框选 · 标注 · 提取文字 · 长图 · 贴图", true);
    const body = document.createElement("div");
    body.innerHTML = '<div class="card">' +
      '<div class="sub">点「框选截图」拖拽选区域（单击可选元素），选区可拖边调整，工具栏里标注/提取文字/贴图/保存。截不到浏览器地址栏和跨域 iframe 里的内容。</div>' +
      '<div class="actions"><button class="btn-primary" data-s="shot">框选截图</button>' +
      '<button class="btn" data-s="long">截长图</button></div>' +
      '<div data-s="stage">' + (pendingShot ? "" : '<div class="sub" style="margin-top:10px">还没有长图。长图截完会显示在这里标注。</div>') + "</div></div>";
    panel.appendChild(body);
    body.querySelector('[data-s="shot"]').onclick = () => startScreenshot();
    body.querySelector('[data-s="long"]').onclick = () => captureLongShot();
    if (pendingShot) mountAnnotator(body.querySelector('[data-s="stage"]'), pendingShot.dataUrl);
  }
  // 长图在面板里标注：工具与框选编辑层一致（坐标按图片像素折算）
  function mountAnnotator(stageEl, dataUrl) {
    stageEl.innerHTML =
      '<div class="tabs">' + SHOT_TOOLS.map(([t, ic, name], i) =>
        '<button class="tab' + (i === 0 ? " on" : "") + '" data-tool="' + t + '">' + ic + " " + name + "</button>").join("") + "</div>" +
      '<div class="tabs">' + SHOT_COLORS.map((c) =>
        '<i class="shotcolor" data-color="' + c + '" style="background:' + c + ';width:20px;height:20px" title="' + c + '"></i>').join("") +
      [2, 4, 7].map((w) => '<button class="tab" data-width="' + w + '">粗细' + w + "</button>").join("") +
      [14, 18, 24, 32].map((n) => '<button class="tab" data-fontsize="' + n + '">字号' + n + "</button>").join("") +
      '<button class="tab" data-opt="textbg">背景底</button></div>' +
      '<canvas style="width:100%;margin-top:10px;border-radius:10px;border:1px solid #c3ccd9;cursor:crosshair"></canvas>' +
      '<div class="actions"><button class="btn" data-s="pastetext">粘贴文字</button>' +
      '<button class="btn" data-s="deltext">删文字</button>' +
      '<button class="btn" data-s="undo">撤销</button>' +
      '<button class="btn" data-s="redo">重做</button>' +
      '<button class="btn" data-s="ocr">提取文字</button>' +
      '<button class="btn" data-s="pin">贴图</button>' +
      '<button class="btn-primary" data-s="copy">复制图片</button>' +
      '<button class="btn" data-s="dl">下载 PNG</button></div>' +
      '<div data-s="ocrOut"></div>';
    const canvas = stageEl.querySelector("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();
    let tool = "rect", color = SHOT_COLORS[0], width = 4, k = 1;
    let fontSize = 18, textBg = false, selectedText = -1, textEditor = null;
    stageEl.style.position = "relative";
    const strokes = [], redoStack = [];
    const srcC = document.createElement("canvas");
    let srcCtx = null;
    img.onload = () => {
      canvas.width = img.width; canvas.height = img.height;
      k = Math.max(1, img.width / 900);
      srcC.width = img.width; srcC.height = img.height;
      srcCtx = srcC.getContext("2d", { willReadFrequently: true });
      srcCtx.drawImage(img, 0, 0);
      redraw();
    };
    img.src = dataUrl;
    const sample = (x, y) => {
      if (!srcCtx) return "#888";
      const d = srcCtx.getImageData(
        Math.max(0, Math.min(img.width - 1, Math.floor(x * k))),
        Math.max(0, Math.min(img.height - 1, Math.floor(y * k))), 1, 1).data;
      return U.rgbToHex(d[0], d[1], d[2]);
    };
    function redraw(preview) {
      ctx.drawImage(img, 0, 0);
      for (const s of strokes.concat(preview ? [preview] : [])) drawStroke(ctx, s, k, sample);
    }
    stageEl.querySelectorAll("[data-tool]").forEach((t) => {
      t.onclick = () => {
        tool = t.dataset.tool;
        stageEl.querySelectorAll("[data-tool]").forEach((x) => x.classList.toggle("on", x === t));
      };
    });
    stageEl.querySelectorAll("[data-color]").forEach((t) => {
      t.onclick = () => { color = t.dataset.color; toast("标注颜色：" + color); };
    });
    stageEl.querySelectorAll("[data-width]").forEach((t) => {
      t.onclick = () => { width = Number(t.dataset.width); toast("标注粗细：" + width); };
    });
    stageEl.querySelectorAll("[data-fontsize]").forEach((t) => {
      t.onclick = () => { fontSize = Number(t.dataset.fontsize); toast("文字字号：" + fontSize); };
    });
    stageEl.querySelector('[data-opt="textbg"]').onclick = (e) => {
      textBg = !textBg; e.currentTarget.classList.toggle("on", textBg);
      if (selectedText >= 0 && strokes[selectedText]) { strokes[selectedText].bg = textBg; redraw(); }
      toast(textBg ? "文字背景底已开" : "文字背景底已关");
    };
    let start = null, cur = null;
    const pos = (e) => {
      const r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) * canvas.width / r.width / k, y: (e.clientY - r.top) * canvas.height / r.height / k };
    };
    const hitText = (p) => {
      for (let i = strokes.length - 1; i >= 0; i--) {
        const t = strokes[i];
        if (t.tool !== "text") continue;
        const m = measureTextStroke(t);
        if (p.x >= t.x - 7 && p.x <= t.x + m.w + 7 && p.y >= t.y - 5 && p.y <= t.y + m.h + 5) return i;
      }
      return -1;
    };
    const closeEditor = (commit) => {
      if (!textEditor) return;
      const { el, idx, x, y } = textEditor;
      const text = el.querySelector("textarea").value.replace(/\s+$/, "");
      textEditor = null; el.remove();
      if (!commit || !text) { redraw(); return; }
      if (idx >= 0 && strokes[idx]) { Object.assign(strokes[idx], { text, color, fontSize, bg: textBg }); selectedText = idx; }
      else { strokes.push({ tool: "text", x, y, text, color, width, fontSize, bg: textBg }); selectedText = strokes.length - 1; redoStack.length = 0; }
      redraw(); toast("文字已贴好，可拖动移位、双击编辑");
    };
    const openEditor = (e, p, idx) => {
      closeEditor(true);
      const exist = idx >= 0 ? strokes[idx] : null;
      if (exist) { color = exist.color; fontSize = exist.fontSize || 18; textBg = !!exist.bg; }
      const el = document.createElement("div");
      el.className = "shottexteditor";
      const cr = canvas.getBoundingClientRect(), sr = stageEl.getBoundingClientRect();
      el.style.left = Math.max(0, e.clientX - sr.left - 4) + "px";
      el.style.top = Math.max(0, e.clientY - sr.top - 4) + "px";
      el.innerHTML = '<textarea placeholder="输入文字，Shift+Enter 换行"></textarea><br><span class="hint">Enter 贴好 · Esc 取消</span>';
      stageEl.appendChild(el);
      const ta = el.querySelector("textarea");
      ta.value = exist ? exist.text : "";
      ta.style.fontSize = fontSize + "px"; ta.style.color = color; ta.style.fontWeight = "700";
      if (textBg) ta.style.background = "rgba(255,255,255,.75)";
      textEditor = { el, idx, x: exist ? exist.x : p.x, y: exist ? exist.y : p.y };
      ta.focus(); ta.select();
      ta.addEventListener("keydown", (ev) => {
        ev.stopPropagation();
        if (ev.key === "Enter" && !ev.shiftKey) { ev.preventDefault(); closeEditor(true); }
        else if (ev.key === "Escape") { ev.preventDefault(); closeEditor(false); }
      });
      ta.addEventListener("blur", () => setTimeout(() => closeEditor(true), 120));
    };
    let textDrag = null;
    canvas.addEventListener("dblclick", (e) => {
      const p = pos(e), idx = hitText(p);
      if (idx >= 0) { selectedText = idx; openEditor(e, p, idx); }
    });
    canvas.addEventListener("pointerdown", (e) => {
      const p = pos(e);
      const hitIdx = tool === "text" ? hitText(p) : -1;
      if (hitIdx >= 0) {
        selectedText = hitIdx;
        textDrag = { sx: p.x, sy: p.y, orig: { x: strokes[hitIdx].x, y: strokes[hitIdx].y }, idx: hitIdx };
        return;
      }
      if (tool === "text") { selectedText = -1; openEditor(e, p, -1); return; }
      if (tool === "seq") {
        strokes.push({ tool, x: p.x, y: p.y, n: U.nextSeq(strokes), color, width });
        redoStack.length = 0; redraw(); return;
      }
      start = p;
      cur = { tool, x: p.x, y: p.y, w: 0, h: 0, color, width };
      if (tool === "pen" || tool === "highlight" || tool === "mosaic") cur.points = [p];
    });
    canvas.addEventListener("pointermove", (e) => {
      const p0 = pos(e);
      if (textDrag) {
        const t = strokes[textDrag.idx];
        if (t) { t.x = textDrag.orig.x + p0.x - textDrag.sx; t.y = textDrag.orig.y + p0.y - textDrag.sy; redraw(); }
        return;
      }
      if (!start || !cur) return;
      const p = p0;
      if (cur.points) {
        const last = cur.points[cur.points.length - 1];
        if (Math.hypot(p.x - last.x, p.y - last.y) >= 3) cur.points.push(p);
      } else { cur.w = p.x - cur.x; cur.h = p.y - cur.y; }
      redraw(cur);
    });
    canvas.addEventListener("pointerup", () => {
      if (textDrag) { textDrag = null; return; }
      if (!cur) return;
      strokes.push(cur); redoStack.length = 0; start = null; cur = null; redraw();
    });
    stageEl.querySelector('[data-s="pastetext"]').onclick = async () => {
      try {
        const text = (await navigator.clipboard.readText() || "").replace(/\r\n/g, "\n").trim();
        if (!text) { toast("剪贴板里没有文字"); return; }
        strokes.push({ tool: "text", x: 20, y: 20, text, color, width, fontSize, bg: textBg });
        selectedText = strokes.length - 1; redoStack.length = 0; redraw();
        toast("已粘贴文字，可拖动移位、双击编辑");
      } catch (err) { toast("读不到剪贴板，请先复制文字再试"); }
    };
    stageEl.querySelector('[data-s="deltext"]').onclick = () => {
      if (selectedText < 0 || !strokes[selectedText]) { toast("先点选一段贴好的文字"); return; }
      strokes.splice(selectedText, 1); selectedText = -1; redraw(); toast("文字已删除");
    };
    stageEl.querySelector('[data-s="undo"]').onclick = () => {
      if (!strokes.length) { toast("没有可撤销的标注"); return; }
      redoStack.push(strokes.pop()); redraw(); toast("已撤销一笔");
    };
    stageEl.querySelector('[data-s="redo"]').onclick = () => {
      if (!redoStack.length) { toast("没有可重做的标注"); return; }
      strokes.push(redoStack.pop()); redraw(); toast("已重做一笔");
    };
    stageEl.querySelector('[data-s="copy"]').onclick = () => {
      canvas.toBlob(async (blob) => {
        try {
          await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
          toast("截图已复制，可粘贴到缺陷单");
        } catch (e) { toast("复制图片失败，请用下载"); }
      });
    };
    stageEl.querySelector('[data-s="dl"]').onclick = () => {
      const a = document.createElement("a");
      a.href = canvas.toDataURL("image/png");
      a.download = "截图-" + location.hostname + "-" + U.fmtDate(new Date(), "YYYYMMDD-HHmmss") + ".png";
      a.click();
      toast("截图已下载：" + a.download);
    };
    stageEl.querySelector('[data-s="pin"]').onclick = () => pinShot(canvas.toDataURL("image/png"));
    stageEl.querySelector('[data-s="ocr"]').onclick = async () => {
      const out = stageEl.querySelector('[data-s="ocrOut"]');
      out.innerHTML = '<div class="out">识别中…</div>';
      const r = await ocrCanvas(canvas);
      if (!r.ok) {
        out.innerHTML = '<div class="out err">' + esc(r.error) + "</div>";
        toast("提取文字不可用，已给出替代办法");
        return;
      }
      if (!r.text) {
        out.innerHTML = '<div class="out">没识别到文字，换个区域或截清晰一点再试。</div>';
        toast("没识别到文字");
        return;
      }
      out.innerHTML = '<div class="out">' + esc(r.text) + '</div>' +
        '<div class="actions"><button class="btn-primary" data-s="copyText">复制文字</button></div>';
      out.querySelector('[data-s="copyText"]').onclick = () => copyText(r.text, "文字已复制");
      toast("识别完成，共 " + r.count + " 段");
    };
  }

  /* ---------- XPath定位（最简形式） ---------- */
  function startLocator() {
    panelOpen = false; render();
    const hl = document.createElement("div");
    hl.style.cssText = "position:fixed;z-index:2147483645;border:2px solid #007aff;background:rgba(0,122,255,.12);pointer-events:none;border-radius:4px";
    document.documentElement.appendChild(hl);
    toast("点任意元素复制定位，Esc 取消");
    const cleanup = () => {
      hl.remove();
      document.removeEventListener("mousemove", onMove, true);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("keydown", onKey, true);
    };
    const onMove = (e) => {
      const el = e.target;
      if (!el || el === host) return;
      const r = el.getBoundingClientRect();
      hl.style.left = r.left + "px"; hl.style.top = r.top + "px";
      hl.style.width = r.width + "px"; hl.style.height = r.height + "px";
    };
    const onKey = (e) => { if (e.key === "Escape") { cleanup(); toast("已取消"); } };
    const onClick = (e) => {
      e.preventDefault(); e.stopPropagation();
      const el = e.target;
      cleanup();
      const info = {
        tag: el.tagName.toLowerCase(),
        id: el.id || "",
        testid: el.getAttribute && el.getAttribute("data-testid") || "",
        name: el.getAttribute && el.getAttribute("name") || "",
        classes: el.classList ? [...el.classList] : [],
        text: (el.textContent || "").trim().slice(0, 60)
      };
      const countFn = (sel) => {
        try {
          if (sel.startsWith("//")) {
            return document.evaluate("count(" + sel + ")", document, null, XPathResult.NUMBER_TYPE, null).numberValue;
          }
          return document.querySelectorAll(sel).length;
        } catch (err) { return 0; }
      };
      const pathFn = () => {
        const parts = [];
        let cur = el;
        while (cur && cur !== document.body && parts.length < 5) {
          let part = cur.tagName.toLowerCase();
          const parent = cur.parentElement;
          if (parent) {
            const sibs = [...parent.children].filter((c) => c.tagName === cur.tagName);
            if (sibs.length > 1) part += ":nth-of-type(" + (sibs.indexOf(cur) + 1) + ")";
          }
          parts.unshift(part);
          cur = parent;
        }
        return parts.join(" > ");
      };
      const locator = U.buildLocator(info, countFn, pathFn);
      copyText(locator, "定位已复制");
    };
    document.addEventListener("mousemove", onMove, true);
    document.addEventListener("click", onClick, true);
    document.addEventListener("keydown", onKey, true);
  }

  /* ---------- 快速填表单 ---------- */
  function fillTestData() {
    catBubble("正在填表单…");
    const inputs = [...document.querySelectorAll("input,textarea,select")]
      .filter((el) => el.offsetParent !== null && !el.disabled && !el.readOnly);
    const filled = [];
    const setVal = (input, v) => {
      const proto = input.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype
        : input.tagName === "SELECT" ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
      setter.call(input, v);
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
    };
    const labelOf = (el) => {
      let text = (el.placeholder || "") + " " + (el.name || "") + " " + (el.id || "") + " " + (el.getAttribute("aria-label") || "");
      if (el.id) {
        const lab = document.querySelector('label[for="' + (window.CSS && CSS.escape ? CSS.escape(el.id) : el.id.replace(/"/g, '')) + '"]');
        if (lab) text += " " + lab.textContent;
      }
      const wrap = el.closest("label");
      if (wrap) text += " " + wrap.textContent;
      return text;
    };
    const radioGroups = new Set();
    for (const el of inputs) {
      const type = (el.type || "").toLowerCase();
      if (["hidden", "file", "password", "submit", "button", "image", "reset"].includes(type)) continue;
      const label = labelOf(el);
      if (/验证码|captcha|短信码|校验码/i.test(label)) continue;
      if (type === "checkbox") {
        if (Math.random() < 0.5) { el.checked = true; el.dispatchEvent(new Event("change", { bubbles: true })); filled.push(el); }
        continue;
      }
      if (type === "radio") {
        if (radioGroups.has(el.name)) continue;
        radioGroups.add(el.name);
        const group = inputs.filter((i) => i.type === "radio" && i.name === el.name);
        const pick = group[Math.floor(Math.random() * group.length)];
        pick.checked = true; pick.dispatchEvent(new Event("change", { bubbles: true }));
        filled.push(pick);
        continue;
      }
      if (el.tagName === "SELECT") {
        const opts = [...el.options].filter((o) => o.value !== "");
        if (opts.length) { setVal(el, opts[Math.floor(Math.random() * opts.length)].value); filled.push(el); }
        continue;
      }
      let value = null;
      if (/身份证|idcard|id_card/i.test(label)) value = U.randomIdCard();
      else if (/手机|电话|phone|mobile|tel/i.test(label) || type === "tel") value = U.randomPhone();
      else if (/邮箱|email|mail/i.test(label) || type === "email") value = U.randomEmail();
      else if (/姓名|名字|name|联系人/i.test(label)) value = U.randomName();
      else if (/地址|address/i.test(label)) value = U.randomAddress();
      else if (type === "date") value = U.fmtDate(new Date(Date.now() - Math.random() * 365 * 86400000), "YYYY-MM-DD");
      else if (type === "datetime-local") value = U.fmtDate(new Date(), "YYYY-MM-DD") + "T" + U.fmtDate(new Date(), "HH:mm");
      else if (type === "number" || /年龄|数量|金额|age|count|num/i.test(label)) {
        const min = el.min !== "" && el.min != null ? Number(el.min) : 1;
        const max = el.max !== "" && el.max != null ? Number(el.max) : Math.max(min + 99, 100);
        value = String(min + Math.floor(Math.random() * (max - min + 1)));
      }
      else if (el.tagName === "TEXTAREA") value = "测试备注 " + U.fmtDate(new Date(), "MM-DD HH:mm") + "，随机生成，可忽略。";
      else if (type === "text" || type === "search" || type === "url" || type === "") value = "测试" + Math.floor(Math.random() * 10000);
      if (value !== null) { setVal(el, value); filled.push(el); }
    }
    lastFill = filled;
    panelOpen = false; render();
    if (!filled.length) { catBubble("没找到可填的表单，先打开表单页", 2000); return; }
    const hasCaptcha = inputs.some((el) => /验证码|captcha|短信码|校验码/i.test(labelOf(el)));
    catBubble("已填 " + filled.length + " 项" + (hasCaptcha ? "，验证码未填" : "") + "，检查后手动提交", 2000);
  }
  function clearLastFill() {
    if (!lastFill || !lastFill.length) { toast("没有本次填充记录"); return; }
    for (const el of lastFill) {
      if (el.type === "checkbox" || el.type === "radio") el.checked = false;
      else el.value = "";
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    }
    toast("已清空本次填充的 " + lastFill.length + " 个字段");
    lastFill = null;
  }

  /* ---------- 常用网址 ---------- */
  function vLinks(panel) {
    header(panel, "常用网址", "自己存的网址，支持 {host} {env} {origin} {path}", true);
    guideCard(panel, "存常去的网址，一键打开，换环境不用改地址。", "填名称和 URL 添加，之后点列表打开；{host} 是当前域名，{env} 是 test1 这类环境名。", "网址只存本地。");
    const body = document.createElement("div");
    panel.appendChild(body);
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = '<div class="list" data-l="list"></div>' +
      '<label class="f">名称</label><input type="text" data-l="name" placeholder="如 禅道">' +
      '<label class="f">URL 模板</label><input type="text" data-l="url" placeholder="https://{host}/zentao 或 https://example.com">' +
      '<div class="actions"><button class="btn-primary" data-l="add">添加</button></div>' +
      (lastFill && lastFill.length ? '<div class="actions"><button class="btn" data-l="clearfill">清空上次填的测试数据</button></div>' : "");
    body.appendChild(card);
    const listEl = card.querySelector('[data-l="list"]');
    if (!state.links.length) listEl.innerHTML = '<div class="sub">还没有常用站，在下面添加。{host} 会替换为当前域名，{env} 为 test1 这类环境名。</div>';
    for (const l of state.links) {
      const row = document.createElement("div");
      row.className = "row";
      row.innerHTML = '<div style="min-width:0"><div class="n">' + esc(l.name) + '</div><div class="s">' + esc(l.url) + "</div></div>" +
        '<span class="arrow"><button class="btn btn-danger" data-a="del">删</button></span>';
      row.onclick = (e) => {
        if (e.target.dataset.a === "del") return;
        const url = U.renderLinkTemplate(l.url, {
          host: location.host, env: U.envOfHost(location.hostname),
          origin: location.origin, path: location.pathname
        });
        window.open(url, "_blank");
        toast("已在新标签打开：" + l.name);
      };
      row.querySelector('[data-a="del"]').onclick = async () => {
        state.links = state.links.filter((x) => x.id !== l.id);
        await save({ links: state.links }); toast("常用站已删除：" + l.name); render();
      };
      listEl.appendChild(row);
    }
    card.querySelector('[data-l="add"]').onclick = async () => {
      const name = card.querySelector('[data-l="name"]').value.trim();
      const url = card.querySelector('[data-l="url"]').value.trim();
      if (!name || !url) { toast("名称和 URL 都要填"); return; }
      state.links.push({ id: uid(), name, url });
      await save({ links: state.links }); toast("常用站已添加：" + name); render();
    };
    const cf = card.querySelector('[data-l="clearfill"]');
    if (cf) cf.onclick = clearLastFill;
  }

  /* ---------- 复制环境信息 ---------- */
  function copyEnvInfo() {
    const rule = currentRule();
    const acc = currentAccount(rule);
    const text = [
      "【报错环境】",
      "页面：" + document.title,
      "URL：" + location.href,
      "环境：" + location.host + (rule ? "（规则 " + rule.pattern + "）" : ""),
      "账号：" + (acc ? acc.name : "未记录"),
      "浏览器：" + navigator.userAgent,
      "分辨率：" + screen.width + "x" + screen.height + "，窗口 " + innerWidth + "x" + innerHeight,
      "时间：" + U.fmtDate(new Date())
    ].join("\n");
    copyText(text, "报错环境已复制");
  }

  /* ---------- 导出网页表格 ---------- */
  function vTable(panel) {
    header(panel, "导出网页表格", "导出前确认来源网页，避免文件混淆", true);
    guideCard(panel, "把网页表格导出成 CSV，或复制成 Markdown。", "确认来源网页 → 选表格 → 导出/复制。", "文件名带域名日期，不会混。");
    const body = document.createElement("div");
    panel.appendChild(body);
    const tables = [...document.querySelectorAll("table")].filter((t) => t.rows.length);
    const card = document.createElement("div");
    card.className = "card";
    if (!tables.length) {
      card.innerHTML = '<div class="empty"><div class="sub">当前页面没有检测到表格。<br>打开有数据表格的页面再试。</div></div>';
      body.appendChild(card);
      return;
    }
    const source = { title: document.title, url: location.href };
    card.innerHTML =
      '<div style="font-weight:600">来源网页</div>' +
      '<div class="sub" style="margin-top:4px">标题：' + esc(source.title) + "<br>URL：" + esc(source.url) +
      "<br>检测到 " + tables.length + " 张表格</div>" +
      '<label class="f">选择表格</label><select data-t="sel">' +
      tables.map((t, i) => '<option value="' + i + '">表格 ' + (i + 1) + "（" + t.rows.length + " 行 × " +
        (t.rows[0] ? t.rows[0].cells.length : 0) + " 列）</option>").join("") + "</select>" +
      '<div data-t="preview"></div>' +
      '<div class="actions"><button class="btn-primary" data-t="csv">导出 CSV</button>' +
      '<button class="btn" data-t="md">复制 Markdown</button></div>' +
      '<div class="sub" style="margin-top:8px">文件名带域名与日期，文件内注明来源页面。</div>';
    body.appendChild(card);
    const rowsOf = (t) => [...t.rows].map((r) => [...r.cells].map((c) => c.textContent.trim().replace(/\s+/g, " ")));
    const previewEl = card.querySelector('[data-t="preview"]');
    const sel = card.querySelector('[data-t="sel"]');
    const showPreview = () => {
      const rows = rowsOf(tables[Number(sel.value)]);
      previewEl.innerHTML = '<div class="sub" style="margin-top:10px">预览前 ' + Math.min(4, rows.length) + " 行（共 " + rows.length + ' 行）：</div>' +
        '<table class="preview">' + rows.slice(0, 4).map((r) =>
          "<tr>" + r.slice(0, 5).map((c) => "<td>" + esc(c) + "</td>").join("") + "</tr>").join("") + "</table>";
    };
    sel.onchange = showPreview;
    showPreview();
    card.querySelector('[data-t="csv"]').onclick = () => {
      const rows = rowsOf(tables[Number(sel.value)]);
      const blob = new Blob([U.tableToCsv(rows, source)], { type: "text/csv;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "表格-" + location.hostname + "-" + U.fmtDate(new Date(), "YYYYMMDD-HHmm") + ".csv";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      toast("已导出 " + rows.length + " 行，来源：" + source.title);
    };
    card.querySelector('[data-t="md"]').onclick = () => {
      const rows = rowsOf(tables[Number(sel.value)]);
      copyText(U.tableToMarkdown(rows, source), "Markdown 表格已复制");
    };
  }

  /* ---------- Skills模板 ---------- */
  function vSkills(panel) {
    header(panel, "Skills模板", "复制提示词 · 下载 SKILL.md · 看工作流", true);
    guideCard(panel, "11 个 AI 测试模板，离线可用，不用配 API Key。", "点模板 → 填空 → 复制提示词，或下载 SKILL.md。", "别把公司敏感信息粘到公共 AI。");
    const intro = document.createElement("div");
    intro.className = "card";
    intro.innerHTML = '<div class="sub">Skills 是给 AI 的「工作说明书」：把某类活的做法写清楚，AI 照着做，产出更稳。' +
      "这里的模板离线可用，不用配置 API 或 Key。每个模板自带使用说明，支持填自己的规范。</div>";
    panel.appendChild(intro);
    const list = document.createElement("div");
    list.className = "list scrollbox";
    panel.appendChild(list);
    for (const s of SKILLS) {
      const row = document.createElement("button");
      row.className = "row";
      row.innerHTML = '<span class="e">' + icon("spark") + '</span><div style="min-width:0"><div class="n">' + esc(s.name) +
        '</div><div class="s">' + esc(s.subtitle) + '</div></div><span class="arrow">›</span>';
      row.onclick = () => go("skill", s.id);
      list.appendChild(row);
    }
    const foot = document.createElement("div");
    foot.className = "foot";
    foot.textContent = "每个模板自带使用说明 · 支持填自己的规范";
    panel.appendChild(foot);
  }

  function fillPrompt(skill, values) {
    let text = skill.prompt;
    for (const f of skill.fields) {
      const v = (values[f.key] || "").trim();
      const replacement = f.key === "spec" ? (v || skill.defaultSpec || "") : (v || "（待补充：" + f.label + "）");
      text = text.split("{{" + f.key + "}}").join(replacement);
    }
    return text;
  }
  function skillMarkdown(skill, values) {
    const u = skill.usage || {};
    const lines = [
      "---",
      "name: " + skill.id,
      "description: " + skill.name + "。" + skill.subtitle + "。当用户需要" + skill.name + "时使用。",
      "---",
      "",
      "# " + skill.name,
      "",
      skill.subtitle,
      "",
      "## 任务说明",
      "",
      fillPrompt(skill, values),
      "",
      "## 工作流",
      "",
      ...(skill.workflow || []).map((w, i) => (i + 1) + ". " + w),
      "",
      "## 使用说明",
      "",
      "### 适用场景", u.applicable || "", "",
      "### 不适用场景", u.notApplicable || "", "",
      "### 前置准备", u.preparation || "", "",
      "### 用法一：复制提示词", u.promptSteps || "", "",
      "### 用法二：作为 Skill 使用", u.skillSteps || "", "",
      "### 用法三：按工作流人工推进", u.workflowSteps || "", "",
      "### 填空字段说明", u.fieldGuide || "", "",
      "### 输入示例", u.inputExample || "", "",
      "### 输出示例", u.outputExample || "", "",
      "### 人工评审检查点",
      ...((u.reviewPoints || []).map((r) => "- " + r)), "",
      "### 常见坑与处理",
      ...((u.pitfalls || []).map((p) => typeof p === "string" ? "- " + p : "- " + p.problem + " → " + p.solution)), "",
      "### 进阶修改", u.advanced || "", "",
      "> 示例均为虚构数据。不要把公司敏感信息粘贴到公共 AI 服务。"
    ];
    return lines.join("\n");
  }

  function vSkill(panel) {
    const skill = SKILLS.find((s) => s.id === viewArg) || SKILLS[0];
    if (!skill) { header(panel, "Skills模板", "模板加载失败", true); return; }
    header(panel, skill.name, skill.subtitle, true);
    const body = document.createElement("div");
    panel.appendChild(body);
    const u = skill.usage || {};

    const form = document.createElement("div");
    form.className = "card";
    form.innerHTML = '<div style="font-weight:600">填空后使用</div>' +
      skill.fields.map((f) =>
        '<label class="f">' + esc(f.label) + "</label>" +
        (f.multiline
          ? '<textarea data-field="' + f.key + '" placeholder="' + esc(f.placeholder || "") + '"></textarea>'
          : '<input type="text" data-field="' + f.key + '" placeholder="' + esc(f.placeholder || "") + '">')
      ).join("") +
      '<div class="actions"><button class="btn-primary" data-a="copy">一键复制提示词</button>' +
      '<button class="btn" data-a="dl">下载 SKILL.md</button></div>' +
      '<div class="sub" style="margin-top:8px">提示词粘贴到任意 AI 对话工具即可。不要把公司敏感信息粘贴到公共 AI 服务。</div>';
    body.appendChild(form);
    const readValues = () => {
      const values = {};
      form.querySelectorAll("[data-field]").forEach((el) => (values[el.dataset.field] = el.value));
      return values;
    };
    form.querySelector('[data-a="copy"]').onclick = () => copyText(fillPrompt(skill, readValues()), "提示词已复制");
    form.querySelector('[data-a="dl"]').onclick = () => {
      const blob = new Blob([skillMarkdown(skill, readValues())], { type: "text/markdown;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "SKILL-" + skill.id + ".md";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      toast("SKILL.md 已下载，内含使用说明");
    };

    const wf = document.createElement("div");
    wf.className = "card";
    wf.innerHTML = '<div style="font-weight:600">工作流说明</div><div class="md" style="margin-top:6px">' +
      (skill.workflow || []).map((w, i) => (i + 1) + ". " + esc(w)).join("\n") + "</div>";
    body.appendChild(wf);

    const usage = document.createElement("div");
    usage.className = "card";
    const sec = (title, text) => text ? "<b>" + title + "</b>\n" + esc(text) + "\n\n" : "";
    usage.innerHTML = '<div style="font-weight:600">使用说明</div><div class="md" style="margin-top:6px">' +
      sec("适用场景", u.applicable) + sec("不适用场景", u.notApplicable) +
      sec("前置准备", u.preparation) + sec("用法一：复制提示词", u.promptSteps) +
      sec("用法二：作为 Skill 使用", u.skillSteps) + sec("用法三：按工作流人工推进", u.workflowSteps) +
      sec("填空字段说明", u.fieldGuide) + sec("输入示例", u.inputExample) + sec("输出示例", u.outputExample) +
      ((u.reviewPoints || []).length ? "<b>人工评审检查点</b>\n" + u.reviewPoints.map((r) => "- " + esc(r)).join("\n") + "\n\n" : "") +
      ((u.pitfalls || []).length ? "<b>常见坑与处理</b>\n" + u.pitfalls.map((p) =>
        "- " + esc(typeof p === "string" ? p : p.problem + " → " + p.solution)).join("\n") + "\n\n" : "") +
      sec("进阶修改", u.advanced) +
      "</div>";
    body.appendChild(usage);
  }

  /* ---------- 高级功能共用 ---------- */
  const reqLog = [];   // 请求记录（只存内存）
  const errLog = [];   // 错误收集（只存内存）
  let recording = false;
  let recSteps = [];
  let recLastAt = 0; // 上一步时间戳，算步间间隔 gapMs
  let assertPicking = false;

  function elementLocator(el) {
    const info = {
      tag: el.tagName.toLowerCase(),
      id: el.id || "",
      testid: el.getAttribute && el.getAttribute("data-testid") || "",
      name: el.getAttribute && el.getAttribute("name") || "",
      classes: el.classList ? [...el.classList] : [],
      text: (el.textContent || "").trim().slice(0, 60)
    };
    const countFn = (sel) => {
      try {
        if (sel.startsWith("//")) return document.evaluate("count(" + sel + ")", document, null, XPathResult.NUMBER_TYPE, null).numberValue;
        return document.querySelectorAll(sel).length;
      } catch (err) { return 0; }
    };
    const pathFn = () => {
      const parts = [];
      let cur = el;
      while (cur && cur !== document.body && parts.length < 5) {
        let part = cur.tagName.toLowerCase();
        const parent = cur.parentElement;
        if (parent) {
          const sibs = [...parent.children].filter((c) => c.tagName === cur.tagName);
          if (sibs.length > 1) part += ":nth-of-type(" + (sibs.indexOf(cur) + 1) + ")";
        }
        parts.unshift(part);
        cur = parent;
      }
      return parts.join(" > ");
    };
    return U.buildLocator(info, countFn, pathFn);
  }
  function snapshotToken(acc) {
    if (!acc || !acc.snapshot) return "";
    for (const v of Object.values(acc.snapshot.storage || {})) {
      if (U.looksLikeJwt(v)) return String(v).replace(/^Bearer\s+/i, "");
    }
    return "";
  }
  function updateBadges() {
    const b = shadow.querySelector(".ball .badge");
    if (b) {
      b.textContent = errLog.length > 99 ? "99+" : String(errLog.length);
      b.style.display = errLog.length ? "" : "none";
    }
  }
  window.addEventListener("message", (e) => {
    if (e.source !== window || !e.data || e.data.source !== "octh-observe") return;
    if (e.data.kind === "request") {
      reqLog.push(e.data.data);
      if (reqLog.length > 200) reqLog.splice(0, reqLog.length - 200);
      if (e.data.data.status === 0 || e.data.data.status >= 400) {
        errLog.push({
          type: "失败请求",
          message: e.data.data.method + " " + e.data.data.url + " → " +
            (e.data.data.status || e.data.data.error || "失败"),
          source: "", time: e.data.data.time
        });
        if (errLog.length > 200) errLog.splice(0, errLog.length - 200);
        updateBadges();
      }
    } else if (e.data.kind === "error") {
      errLog.push(e.data.data);
      if (errLog.length > 200) errLog.splice(0, errLog.length - 200);
      updateBadges();
    }
  });

  /* ---------- 权限巡检 ---------- */
  function vPatrol(panel) {
    header(panel, "权限巡检", "多账号逐个访问页面清单，生成权限对比表", true);
    guideCard(panel, "多账号逐个访问页面，生成权限对比表。", "勾账号 → 填页面路径 → 开始巡检 → 复制/导出对比表。", "判定供参考，按钮级权限要人工确认；结束自动恢复原账号。");
    const rule = currentRule();
    const body = document.createElement("div");
    panel.appendChild(body);
    if (!rule || !rule.accounts.some((a) => a.snapshot)) {
      body.innerHTML = '<div class="card empty"><div class="sub">当前域名未命中规则，或规则下没有带快照的账号。<br>先到「一键换账号」添加规则并保存至少一个账号快照。</div></div>';
      return;
    }
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = '<div style="font-weight:600">巡检账号（规则 ' + esc(rule.pattern) + '）</div>' +
      rule.accounts.filter((a) => a.snapshot).map((a) =>
        '<label class="check"><input type="checkbox" data-acc="' + a.id + '" checked> ' + esc(a.name) +
        (a.current ? "（当前）" : "") + "</label>").join("") +
      '<label class="f">页面路径（每行一个，相对当前域名）</label>' +
      '<textarea data-p="paths">/\n/api/profile\n/api/admin</textarea>' +
      '<div class="actions"><button class="btn-primary" data-p="start">开始巡检</button></div>' +
      '<div data-p="result"></div>';
    body.appendChild(card);
    const resultEl = card.querySelector('[data-p="result"]');
    card.querySelector('[data-p="start"]').onclick = async () => {
      const picked = rule.accounts.filter((a) => {
        const cb = card.querySelector('[data-acc="' + a.id + '"]');
        return cb && cb.checked;
      });
      const paths = card.querySelector('[data-p="paths"]').value.split("\n").map((s) => s.trim()).filter(Boolean);
      if (!picked.length) { toast("先勾选至少一个账号"); return; }
      if (!paths.length) { toast("先填页面路径"); return; }
      if (!confirm("巡检会逐个切换登录态访问 " + paths.length + " 个页面，结束后恢复原账号。开始？")) return;
      if (!(await ensurePermissionForRule(rule))) { toast("未授权该域名，无法切换登录态"); return; }
      const original = currentAccount(rule);
      const rows = [];
      resultEl.innerHTML = '<div class="sub" style="margin-top:10px">巡检中…</div>';
      try {
        for (const acc of picked) {
          const ap = await send({ type: "octh:apply-snapshot", url: location.href, cookies: acc.snapshot.cookies });
          if (!ap || !ap.ok) toast("巡检切换「" + acc.name + "」失败：" + ((ap && ap.error) || "后台无响应") + "，该账号结果不可靠");
          writeStorage(acc.snapshot.storage);
          const token = snapshotToken(acc);
          for (const p of paths) {
            const url = new URL(p, location.origin).href;
            let status = 0, finalUrl = url;
            try {
              const res = await fetch(url, {
                credentials: "include", redirect: "follow",
                headers: token ? { Authorization: "Bearer " + token } : {}
              });
              status = res.status; finalUrl = res.url || url;
              await res.text().catch(() => "");
            } catch (e) { status = 0; }
            rows.push({ account: acc.name, path: p, status, verdict: U.patrolVerdict(status, finalUrl) });
          }
          resultEl.innerHTML = '<div class="sub" style="margin-top:10px">已完成 ' + esc(acc.name) + "…</div>";
        }
      } finally {
        if (original && original.snapshot) {
          const rp = await send({ type: "octh:apply-snapshot", url: location.href, cookies: original.snapshot.cookies });
          if (!rp || !rp.ok) toast("恢复原账号失败，请手动切换回「" + original.name + "」");
          writeStorage(original.snapshot.storage);
        }
      }
      const head = ["账号", "页面", "状态码", "判定（参考）"];
      const tableRows = [head].concat(rows.map((r) => [r.account, r.path, String(r.status || "失败"), r.verdict]));
      resultEl.innerHTML =
        '<div class="sub" style="margin-top:12px">巡检完成 ' + rows.length + " 项，已恢复原账号" +
        (original ? "「" + esc(original.name) + "」" : "") + "。判定为参考，按钮级权限请人工确认。</div>" +
        '<table class="preview"><tr>' + head.map((h) => "<th>" + h + "</th>").join("") + "</tr>" +
        rows.map((r) => "<tr><td>" + esc(r.account) + "</td><td>" + esc(r.path) + "</td><td>" +
          (r.status || "失败") + "</td><td>" + esc(r.verdict) + "</td></tr>").join("") + "</table>" +
        '<div class="actions"><button class="btn" data-p="copy">复制对比表</button>' +
        '<button class="btn" data-p="csv">导出 CSV</button></div>';
      toast("权限巡检完成，已恢复原账号");
      resultEl.querySelector('[data-p="copy"]').onclick = () =>
        copyText(tableRows.map((r) => r.join("\t")).join("\n"), "权限对比表已复制");
      resultEl.querySelector('[data-p="csv"]').onclick = () => {
        const blob = new Blob([U.tableToCsv(tableRows, { title: "权限巡检 " + document.title, url: location.href })], { type: "text/csv;charset=utf-8" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "权限巡检-" + location.hostname + "-" + U.fmtDate(new Date(), "YYYYMMDD-HHmm") + ".csv";
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
        toast("权限对比表已导出 CSV");
      };
    };
  }

  /* ---------- 请求重放 ---------- */
  function vReplay(panel) {
    header(panel, "请求重放", "页面请求列表，复制 cURL 或改参数重发", true);
    guideCard(panel, "页面发过的请求，复制 cURL 或改参数重发。", "操作页面触发接口 → 点请求 → 复制或重发。", "只记插件启用后的页面 JS 请求，只存内存。");
    const body = document.createElement("div");
    panel.appendChild(body);
    const card = document.createElement("div");
    card.className = "card";
    body.appendChild(card);
    const renderList = () => {
      card.innerHTML = '<div style="font-weight:600">请求记录（' + reqLog.length + ' 条）</div>' +
        '<div class="actions"><button class="btn" data-r="refresh">刷新列表</button>' +
        '<button class="btn btn-danger" data-r="clear">清空记录</button></div>' +
        '<div class="list" data-r="list"></div><div data-r="detail"></div>';
      const listEl = card.querySelector('[data-r="list"]');
      if (!reqLog.length) listEl.innerHTML = '<div class="sub">暂无记录。在页面上点一点触发接口，再回来刷新。</div>';
      [...reqLog].reverse().slice(0, 50).forEach((r) => {
        const row = document.createElement("button");
        row.className = "row";
        row.innerHTML = '<div style="min-width:0"><div class="n">' + esc(r.method) + " " +
          esc(r.url.replace(location.origin, "")) + '</div><div class="s">状态 ' +
          (r.status || "失败") + " · " + r.duration + "ms · " + U.fmtDate(new Date(r.time), "HH:mm:ss") + "</div></div>" +
          '<span class="arrow">›</span>';
        row.onclick = () => showDetail(r);
        listEl.appendChild(row);
      });
      card.querySelector('[data-r="refresh"]').onclick = () => { renderList(); toast("列表已刷新，共 " + reqLog.length + " 条"); };
      card.querySelector('[data-r="clear"]').onclick = () => { reqLog.length = 0; renderList(); toast("请求记录已清空"); };
    };
    const showDetail = (r) => {
      const detail = card.querySelector('[data-r="detail"]');
      detail.innerHTML =
        '<label class="f">方法</label><select data-r="method">' +
        ["GET", "POST", "PUT", "PATCH", "DELETE"].map((m) => '<option' + (m === r.method ? " selected" : "") + ">" + m + "</option>").join("") + "</select>" +
        '<label class="f">URL</label><textarea data-r="url" style="min-height:44px">' + esc(r.url) + "</textarea>" +
        '<label class="f">请求体（可改）</label><textarea data-r="body">' + esc(r.body || "") + "</textarea>" +
        '<div class="actions"><button class="btn-primary" data-r="resend">重发</button>' +
        '<button class="btn" data-r="curl">复制 cURL</button></div>' +
        '<div class="out" data-r="out"></div>';
      const readReq = () => ({
        method: detail.querySelector('[data-r="method"]').value,
        url: detail.querySelector('[data-r="url"]').value.trim(),
        headers: r.headers || {},
        body: detail.querySelector('[data-r="body"]').value
      });
      detail.querySelector('[data-r="curl"]').onclick = () => copyText(U.buildCurl(readReq()), "cURL 已复制");
      detail.querySelector('[data-r="resend"]').onclick = async () => {
        const req = readReq();
        const out = detail.querySelector('[data-r="out"]');
        out.textContent = "重发中…";
        try {
          const init = { method: req.method, credentials: "include", headers: req.headers };
          if (req.method !== "GET" && req.method !== "HEAD" && req.body) init.body = req.body;
          const t0 = performance.now();
          const res = await fetch(req.url, init);
          const text = await res.text();
          let pretty = text;
          try { pretty = JSON.stringify(JSON.parse(text), null, 2); } catch (e) { /* 原样 */ }
          out.textContent = "HTTP " + res.status + " · " + Math.round(performance.now() - t0) + "ms\n" + pretty.slice(0, 4000);
          toast("重发完成：HTTP " + res.status);
        } catch (e) {
          out.textContent = "重发失败：" + e.message;
          toast("重发失败，请看下方错误");
        }
      };
      detail.scrollIntoView({ behavior: "smooth", block: "nearest" });
    };
    renderList();
  }

  /* ---------- 错误收集 ---------- */
  function vErrors(panel) {
    header(panel, "错误收集", "JS 报错、Promise 拒绝、失败请求", true);
    guideCard(panel, "页面报错自动收集，不用一直开 F12。", "正常操作页面 → 点开看列表 → 复制全部。", "只记插件启用后的错误，只存内存。");
    const body = document.createElement("div");
    panel.appendChild(body);
    const card = document.createElement("div");
    card.className = "card";
    body.appendChild(card);
    const renderList = () => {
      card.innerHTML = '<div style="font-weight:600">已收集 ' + errLog.length + ' 条</div>' +
        '<div class="actions"><button class="btn-primary" data-e="copy">复制全部（含环境信息）</button>' +
        '<button class="btn" data-e="refresh">刷新</button>' +
        '<button class="btn btn-danger" data-e="clear">清空</button></div>' +
        '<div class="list" data-e="list"></div>';
      const listEl = card.querySelector('[data-e="list"]');
      if (!errLog.length) listEl.innerHTML = '<div class="sub">暂无错误，页面很干净。</div>';
      [...errLog].reverse().slice(0, 50).forEach((e) => {
        const row = document.createElement("div");
        row.className = "row"; row.style.cursor = "default";
        row.innerHTML = '<div style="min-width:0"><div class="n">' + esc(e.type) + '</div><div class="s">' +
          esc(e.message) + (e.source ? "（" + esc(e.source) + "）" : "") + " · " +
          U.fmtDate(new Date(e.time), "HH:mm:ss") + "</div></div>";
        listEl.appendChild(row);
      });
      card.querySelector('[data-e="copy"]').onclick = () => {
        if (!errLog.length) { toast("暂无错误可复制"); return; }
        const rule = currentRule(); const acc = currentAccount(rule);
        const text = ["【页面错误收集】", "页面：" + document.title, "URL：" + location.href,
          "账号：" + (acc ? acc.name : "未记录"), "时间：" + U.fmtDate(new Date()), ""]
          .concat(errLog.map((e, i) => (i + 1) + ". [" + e.type + "] " + e.message +
            (e.source ? "（" + e.source + "）" : "") + " " + U.fmtDate(new Date(e.time), "HH:mm:ss")))
          .join("\n");
        copyText(text, "错误清单已复制");
      };
      card.querySelector('[data-e="refresh"]').onclick = () => { renderList(); toast("已刷新，共 " + errLog.length + " 条"); };
      card.querySelector('[data-e="clear"]').onclick = () => { errLog.length = 0; updateBadges(); renderList(); toast("错误记录已清空"); };
    };
    renderList();
  }

  /* ---------- 环境切换 ---------- */
  function vEnvSwitch(panel) {
    header(panel, "环境切换", "同路径换域名，test1/test2/预发一键跳", true);
    guideCard(panel, "同路径换域名，test1/test2/预发一键跳。", "维护环境列表 → 点目标环境 → 确认跳转。", "Cookie 跟随，localStorage Token 带不过去；生产域名会警告。");
    const rule = currentRule();
    const body = document.createElement("div");
    panel.appendChild(body);
    if (!state.environments) state.environments = [];
    const card = document.createElement("div");
    card.className = "card";
    body.appendChild(card);
    const renderList = () => {
      const derived = rule ? U.deriveEnvironments(rule.pattern, location.hostname) : [];
      card.innerHTML =
        '<div class="sub">当前环境：<b>' + esc(location.host) + "</b>，路径 " + esc(location.pathname) + " 将保留</div>" +
        '<div class="list" data-v="list"></div>' +
        (derived.length ? '<label class="f">从规则推导的候选（点添加）</label><div class="actions" style="margin-top:4px">' +
          derived.map((h) => '<button class="btn" data-derived="' + esc(h) + '">' + esc(h) + "</button>").join("") + "</div>" : "") +
        '<label class="f">环境名称</label><input type="text" data-v="name" placeholder="如 test2 / 预发">' +
        '<label class="f">域名（可带端口）</label><input type="text" data-v="host" placeholder="test2.example.com">' +
        '<div class="actions"><button class="btn-primary" data-v="add">添加环境</button></div>';
      const listEl = card.querySelector('[data-v="list"]');
      if (!state.environments.length) listEl.innerHTML = '<div class="sub">还没有环境，在下面添加，或点规则推导的候选。</div>';
      for (const env of state.environments) {
        const row = document.createElement("div");
        row.className = "row";
        const isCurrent = env.host === location.host;
        row.innerHTML = '<div style="min-width:0"><div class="n">' + esc(env.name) + (isCurrent ? "（当前）" : "") +
          '</div><div class="s">' + esc(env.host) + "</div></div>" +
          '<span class="arrow" style="display:flex;gap:6px"><button class="btn-primary" data-a="go">切换</button>' +
          '<button class="btn btn-danger" data-a="del">删</button></span>';
        row.querySelector('[data-a="del"]').onclick = async (e) => {
          e.stopPropagation();
          state.environments = state.environments.filter((x) => x.id !== env.id);
          await save({ environments: state.environments }); toast("环境已删除：" + env.name); renderList();
        };
        row.querySelector('[data-a="go"]').onclick = async () => {
          const target = U.swapHost(location.href, env.host);
          if (!target) { toast("目标域名不合法"); return; }
          const prod = U.isProductionLike(env.host.split(":")[0]);
          const warn = prod ? "\n\n⚠️ 目标域名像生产环境，请确认不是误操作！" : "";
          if (!confirm("切换到环境「" + env.name + "」？\n" + target + warn)) return;
          const acc = currentAccount(rule);
          if (acc && acc.snapshot) {
            const origins = [new URL(target).origin + "/*"];
            const granted = await requestPermission(origins);
            if (granted) {
              const ap = await send({ type: "octh:apply-snapshot", url: target, cookies: acc.snapshot.cookies });
              toast(ap && ap.ok ? "账号 Cookie 已跟随，正在跳转…" : "Cookie 跟随失败（" + ((ap && ap.error) || "后台无响应") + "），直接跳转…");
            } else toast("未授权目标域名，Cookie 未跟随，直接跳转…");
          } else toast("正在跳转到 " + env.name + "…");
          setTimeout(() => { location.href = target; }, 350);
        };
        listEl.appendChild(row);
      }
      card.querySelectorAll("[data-derived]").forEach((b) => {
        b.onclick = async () => {
          const host = b.dataset.derived.includes(":") ? b.dataset.derived : b.dataset.derived + (location.port ? ":" + location.port : "");
          if (state.environments.some((x) => x.host === host)) { toast("该环境已在列表里"); return; }
          state.environments.push({ id: uid(), name: U.envOfHost(b.dataset.derived) || b.dataset.derived, host });
          await save({ environments: state.environments }); toast("环境已添加：" + host); renderList();
        };
      });
      card.querySelector('[data-v="add"]').onclick = async () => {
        const name = card.querySelector('[data-v="name"]').value.trim();
        const host = card.querySelector('[data-v="host"]').value.trim().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
        if (!name || !host) { toast("名称和域名都要填"); return; }
        state.environments.push({ id: uid(), name, host });
        await save({ environments: state.environments }); toast("环境已添加：" + name); renderList();
      };
    };
    renderList();
  }

  /* ---------- 接口对比 ---------- */
  function vApiCompare(panel) {
    header(panel, "接口对比", "同一接口两个环境各发一次，标出差异", true);
    guideCard(panel, "同一接口两环境各发一次，标出差异。", "填路径和两个域名 → 开始对比 → 复制差异报告。", "跨域受 CORS 限制，失败会如实提示。");
    if (!state.environments) state.environments = [];
    const hosts = [location.host].concat(state.environments.map((e) => e.host).filter((h) => h !== location.host));
    const body = document.createElement("div");
    panel.appendChild(body);
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML =
      '<label class="f" style="margin-top:0">接口路径</label><input type="text" data-c="path" placeholder="/api/items">' +
      '<label class="f">环境 A 域名</label><input type="text" data-c="a" value="' + esc(hosts[0]) + '">' +
      '<label class="f">环境 B 域名</label><input type="text" data-c="b" value="' + esc(hosts[1] || "") + '" placeholder="test2.example.com">' +
      '<div class="actions"><button class="btn-primary" data-c="run">开始对比</button></div>' +
      '<div data-c="result"></div>';
    body.appendChild(card);
    const resultEl = card.querySelector('[data-c="result"]');
    const fetchEnv = async (host, path) => {
      const url = location.protocol + "//" + host + (path.startsWith("/") ? path : "/" + path);
      try {
        const res = await fetch(url, { credentials: "include" });
        const text = await res.text();
        let json = null;
        try { json = JSON.parse(text); } catch (e) { /* 非 JSON */ }
        return { host, url, status: res.status, json, text: text.slice(0, 2000) };
      } catch (e) {
        return { host, url, status: 0, json: null, text: "请求失败：" + e.message + "（可能是 CORS 未放行或环境未启动）" };
      }
    };
    card.querySelector('[data-c="run"]').onclick = async () => {
      const path = card.querySelector('[data-c="path"]').value.trim();
      const a = card.querySelector('[data-c="a"]').value.trim();
      const b = card.querySelector('[data-c="b"]').value.trim();
      if (!path || !a || !b) { toast("路径和两个环境域名都要填"); return; }
      resultEl.innerHTML = '<div class="sub" style="margin-top:10px">对比中…</div>';
      const [ra, rb] = await Promise.all([fetchEnv(a, path), fetchEnv(b, path)]);
      let diffText;
      if (ra.json && rb.json) diffText = U.diffReport(ra.json, rb.json, a, b);
      else diffText = "至少一侧不是 JSON 或请求失败，无法做字段级对比，请看下方原始响应。";
      resultEl.innerHTML =
        '<div class="out">' + esc(diffText) + "</div>" +
        '<label class="f">环境 A（' + esc(a) + "）HTTP " + (ra.status || "失败") + '</label><div class="out">' +
        esc(ra.json ? JSON.stringify(ra.json, null, 2).slice(0, 2000) : ra.text) + "</div>" +
        '<label class="f">环境 B（' + esc(b) + "）HTTP " + (rb.status || "失败") + '</label><div class="out">' +
        esc(rb.json ? JSON.stringify(rb.json, null, 2).slice(0, 2000) : rb.text) + "</div>" +
        '<div class="actions"><button class="btn" data-c="copy">复制差异报告</button></div>';
      toast(ra.json && rb.json ? "接口对比完成，差异见上方" : "对比完成，但有请求失败或非 JSON，请看结果");
      resultEl.querySelector('[data-c="copy"]').onclick = () =>
        copyText("接口对比 " + path + "\n" + diffText, "差异报告已复制");
    };
  }

  /* ---------- 操作录制 ---------- */
  function recLabel(el) {
    const t = (el.innerText || el.value || el.placeholder || el.getAttribute && el.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ");
    return t.slice(0, 30);
  }
  function recMeta(el) {
    const tag = el.tagName.toLowerCase();
    const type = (el.type || "").toLowerCase();
    let role = el.getAttribute && el.getAttribute("role") || "";
    if (!role) {
      if (tag === "button" || (tag === "input" && ["button", "submit", "reset"].includes(type))) role = "button";
      else if (tag === "a" && el.href) role = "link";
      else if (tag === "select") role = "combobox";
      else if (tag === "textarea") role = "textbox";
      else if (tag === "input" && type === "checkbox") role = "checkbox";
      else if (tag === "input" && type === "radio") role = "radio";
      else if (tag === "input" && !["hidden", "file"].includes(type)) role = "textbox";
      else if (/^h[1-6]$/.test(tag)) role = "heading";
    }
    let labelText = "";
    if (el.id) {
      const escId = window.CSS && CSS.escape ? CSS.escape(el.id) : el.id.replace(/["\\]/g, "\\$&");
      const lab = document.querySelector('label[for="' + escId + '"]');
      if (lab) labelText = lab.textContent.trim().replace(/\s+/g, " ").slice(0, 40);
    }
    if (!labelText && el.closest) {
      const wrap = el.closest("label");
      if (wrap) labelText = wrap.textContent.trim().replace(/\s+/g, " ").slice(0, 40);
    }
    const accName = ((el.getAttribute && el.getAttribute("aria-label")) || labelText ||
      (role === "button" || role === "link" || role === "heading" ? recLabel(el) : "") || "").slice(0, 40);
    return {
      testid: el.getAttribute && el.getAttribute("data-testid") || "",
      role, accName, labelText,
      placeholder: el.placeholder || "",
      inputType: type
    };
  }
  function onRecEvent(e) {
    try { onRecEventInner(e); } catch (err) { console.warn("录制一步失败", err); }
  }
  function onRecEventInner(e) {
    if (assertPicking) return; // 标记断言选元素不记为操作步
    const el = e.target;
    if (!el || el === host || !el.tagName) return;
    const now = Date.now();
    const gapMs = recLastAt ? now - recLastAt : 0;
    if (e.type === "click") {
      recSteps.push({ action: "click", locator: elementLocator(el), label: recLabel(el), value: "", gapMs, ...recMeta(el) });
    } else if (e.type === "change") {
      const type = (el.type || "").toLowerCase();
      let value;
      if (type === "password") value = "（密码占位）";
      else if (type === "checkbox" || type === "radio") value = el.checked ? "勾选" : "取消勾选";
      else if (el.tagName === "SELECT") value = el.options[el.selectedIndex] ? el.options[el.selectedIndex].text : el.value;
      else value = String(el.value || "").slice(0, 100);
      recSteps.push({ action: el.tagName === "SELECT" ? "select" : "input", locator: elementLocator(el), label: recLabel(el), value, gapMs, ...recMeta(el) });
    } else return;
    recLastAt = now;
    catBubble("录制中 · " + recSteps.length + " 步，点橘猫停止");
  }
  function startRecordingDirect() {
    recSteps = [];
    recLastAt = Date.now();
    setRecording(true);
    panelOpen = false; render();
    catBubble("录制中 · 0 步，点橘猫停止");
  }
  function stopRecordingDirect() {
    cancelAssertPick();
    setRecording(false);
    panelOpen = true;
    go("record");
    catBubble("录制结束，共" + recSteps.length + "步", 2000);
  }
  let recAssertBtn = null;
  function placeAssertBtn() {
    if (!recAssertBtn) return;
    const cp = catAbs();
    recAssertBtn.style.left = Math.max(8, Math.min(innerWidth - 120, cp.x + 44 > innerWidth / 2 ? cp.x - 108 : cp.x + 92)) + "px";
    recAssertBtn.style.top = Math.max(8, cp.y + 44) + "px";
  }
  function setRecording(on) {
    recording = on;
    const dot = shadow.querySelector(".ball .recdot");
    if (dot) dot.style.display = on ? "" : "none";
    if (!recAssertBtn) {
      recAssertBtn = document.createElement("button");
      recAssertBtn.className = "recassert";
      recAssertBtn.textContent = "✓ 标记断言";
      recAssertBtn.title = "点后选页面元素，生成一条断言步";
      recAssertBtn.onclick = () => startAssertPick();
      shadow.appendChild(recAssertBtn);
    }
    recAssertBtn.style.display = on ? "block" : "none";
    if (on) placeAssertBtn();
    if (on) {
      document.addEventListener("click", onRecEvent, true);
      document.addEventListener("change", onRecEvent, true);
    } else {
      document.removeEventListener("click", onRecEvent, true);
      document.removeEventListener("change", onRecEvent, true);
    }
  }
  /* 标记断言：点按钮后选元素（不记为点击步），填期望文字生成断言步 */
  let assertHoverEl = null;
  function onAssertHover(e) {
    const el = e.target;
    if (!el || el === host || !el.tagName) return;
    if (assertHoverEl && assertHoverEl !== el) assertHoverEl.style.outline = assertHoverEl.dataset.octhOutline || "";
    if (assertHoverEl !== el) { el.dataset.octhOutline = el.style.outline || ""; el.style.outline = "2px solid #34c759"; assertHoverEl = el; }
  }
  function onAssertPickClick(e) {
    const el = e.target;
    if (!el || el === host || !el.tagName) return;
    e.preventDefault(); e.stopPropagation();
    cancelAssertPick();
    const defText = (el.innerText || el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 60);
    const input = prompt("断言期望包含的文字（清空 = 只断言元素可见）：", defText);
    if (input === null) { catBubble("已取消标记断言，继续录制 · " + recSteps.length + " 步"); return; }
    const now = Date.now();
    recSteps.push({
      action: "assert", locator: elementLocator(el), label: recLabel(el) || defText.slice(0, 30),
      expectText: input.trim().slice(0, 100), value: "", gapMs: recLastAt ? now - recLastAt : 0, ...recMeta(el)
    });
    recLastAt = now;
    catBubble("✓ 已标记断言，共 " + recSteps.length + " 步，点橘猫停止");
    toast("断言已标记：" + (input.trim() ? "期望包含「" + input.trim() + "」" : "期望元素可见"));
  }
  function onAssertPickKey(e) { if (e.key === "Escape") { cancelAssertPick(); catBubble("已取消标记断言，继续录制 · " + recSteps.length + " 步"); } }
  function startAssertPick() {
    if (!recording || assertPicking) return;
    assertPicking = true;
    document.addEventListener("mouseover", onAssertHover, true);
    document.addEventListener("click", onAssertPickClick, true);
    document.addEventListener("keydown", onAssertPickKey, true);
    catBubble("点页面上要断言的元素，Esc 取消");
  }
  function cancelAssertPick() {
    if (!assertPicking) return;
    assertPicking = false;
    document.removeEventListener("mouseover", onAssertHover, true);
    document.removeEventListener("click", onAssertPickClick, true);
    document.removeEventListener("keydown", onAssertPickKey, true);
    if (assertHoverEl) { assertHoverEl.style.outline = assertHoverEl.dataset.octhOutline || ""; assertHoverEl = null; }
  }
  // 步骤清单渲染：时间线（序号圆点+连接线+步骤卡），断言步绿色区分，当前录制可删断言步
  const REC_ACT = { click: ["cursor", "点击"], input: ["edit", "输入"], select: ["list", "选择"], assert: ["check", "断言"] };
  function recDomain(url) {
    try { return new URL(url).host; } catch (e) { return String(url || ""); }
  }
  function stepsHtml(steps, deletable) {
    const items = (steps || []).map((st, i) => {
      st = st || {};
      const act = REC_ACT[st.action] || ["cursor", st.action || "操作"];
      const target = st.labelText || st.accName || st.placeholder || st.label || st.locator || "页面元素";
      let detail = "";
      if (st.action === "assert") {
        detail = '<div class="rec-value">期望' + (st.expectText
          ? '包含文字：<b>' + esc(st.expectText) + "</b>" : "元素可见") + "</div>";
      } else if (st.value != null && st.value !== "") {
        detail = '<div class="rec-value">值：<b>' + esc(st.value) + "</b></div>";
      }
      const gap = Number(st.gapMs) || 0;
      return '<div class="rec-step' + (st.action === "assert" ? " assert" : "") + '">' +
        '<span class="rec-num">' + (i + 1) + "</span>" +
        '<div class="rec-stepcard"><div class="rec-stepline">' +
        '<span class="rec-acticon">' + icon(act[0], 15) + "</span>" +
        '<span class="rec-act">' + esc(act[1]) + "</span>" +
        '<span class="rec-target" title="' + esc(target) + '">' + esc(target) + "</span>" +
        (st.action === "assert" && deletable
          ? '<button class="stepdel" data-del-assert="' + i + '" title="删除这条断言">删除</button>' : "") +
        "</div>" + detail +
        (st.locator ? '<div class="rec-loc" title="' + esc(st.locator) + '">定位：' + esc(st.locator) + "</div>" : "") +
        (gap >= 3000 ? '<div class="rec-gap">⏱ 这一步前等了约 ' + Math.round(gap / 1000) + " 秒</div>" : "") +
        "</div></div>";
    }).join("");
    return '<div class="rec-timeline">' + items + "</div>";
  }
  function vRecord(panel) {
    header(panel, "操作录制", "录一遍操作，生成步骤清单", true);
    guideCard(panel, "把手动操作录成步骤，可导出 Playwright 脚本。", "开始录制 → 操作页面（要校验结果时点「✓ 标记断言」选元素）→ 点橘猫停止 → 保存或导出。", "密码只记占位；带登录态导出的 auth.json 等同凭证，别提交仓库。");
    const body = document.createElement("div");
    panel.appendChild(body);
    const card = document.createElement("div");
    card.className = "card";
    body.appendChild(card);
    let recName = "";
    const renderRec = () => {
      const assertCount = recSteps.filter((st) => st && st.action === "assert").length;
      card.innerHTML =
        '<div class="rec-head"><div style="min-width:0">' +
        '<div class="rec-title" data-rec="title">' + esc(recName || "未命名录制") + "</div>" +
        '<div class="rec-meta" title="' + esc(document.title + " " + location.href) + '">起始页面：' +
        esc(document.title || location.host) + " · " + esc(location.host) + "</div></div>" +
        '<span class="rec-status ' + (recording ? "live" : "done") + '">' +
        (recording ? "● 录制中" : "已录完") + "</span></div>" +
        '<div class="rec-chips">' +
        '<span class="rec-chip">共 <b>' + recSteps.length + "</b> 步</span>" +
        '<span class="rec-chip assert">断言 <b>' + assertCount + "</b> 条</span>" +
        '<span class="rec-chip">' + esc(location.host) + "</span></div>" +
        '<div class="rec-btnrow" style="margin-top:10px">' +
        (recording
          ? '<button class="btn-primary" data-rec="stop">停止录制</button>'
          : '<button class="btn-primary" data-rec="start">' + icon("record", 14) + "开始录制</button>") +
        '<button class="btn btn-danger" data-rec="clear" style="flex:none">' + icon("trash", 14) + "清空</button></div>" +
        '<div class="rec-sec">步骤清单</div>' +
        (recSteps.length ? stepsHtml(recSteps, true)
          : '<div class="empty sub">暂无步骤，点「开始录制」后在页面上操作。</div>') +
        '<div class="rec-sec">保存这次录制（存本机）</div>' +
        '<div style="display:flex;gap:7px"><input type="text" data-rec="name" placeholder="录制名称，如：登录下单流程" style="flex:1" value="' + esc(recName) + '">' +
        '<button class="btn-primary" data-rec="save" style="flex:none">保存</button></div>' +
        '<div class="rec-sec">复制 / 导出</div>' +
        '<div class="rec-btnrow">' +
        '<button class="btn" data-rec="copy">' + icon("copy", 14) + "复制步骤</button>" +
        '<button class="btn" data-rec="dl">' + icon("download", 14) + "Markdown</button>" +
        '<button class="btn-primary" data-rec="pw">' + icon("code", 14) + "Playwright</button></div>" +
        '<div data-rec="pwPreview"></div>' +
        '<div data-rec="saved"></div>';
      const nameInputEl = card.querySelector('[data-rec="name"]');
      nameInputEl.oninput = () => {
        recName = nameInputEl.value;
        card.querySelector('[data-rec="title"]').textContent = recName.trim() || "未命名录制";
      };
      renderSaved(card.querySelector('[data-rec="saved"]'));
      card.querySelectorAll("[data-del-assert]").forEach((btn) => {
        btn.onclick = () => {
          const idx = Number(btn.dataset.delAssert);
          recSteps.splice(idx, 1);
          toast("断言步已删除");
          renderRec();
        };
      });
      const start = card.querySelector('[data-rec="start"]');
      if (start) start.onclick = () => startRecordingDirect();
      const stop = card.querySelector('[data-rec="stop"]');
      if (stop) stop.onclick = () => stopRecordingDirect();
      card.querySelector('[data-rec="copy"]').onclick = () => {
        if (!recSteps.length) { toast("暂无步骤可复制"); return; }
        copyText(U.stepsToText(recSteps), "操作步骤已复制");
      };
      card.querySelector('[data-rec="dl"]').onclick = () => {
        if (!recSteps.length) { toast("暂无步骤可导出"); return; }
        const md = "# 操作录制步骤\n\n页面：" + document.title + " " + location.href + "\n时间：" +
          U.fmtDate(new Date()) + "\n\n" + U.stepsToText(recSteps) + "\n";
        const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "操作步骤-" + location.hostname + "-" + U.fmtDate(new Date(), "YYYYMMDD-HHmm") + ".md";
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
        toast("操作步骤已导出 Markdown");
      };
      card.querySelector('[data-rec="pw"]').onclick = () => {
        if (!recSteps.length) { toast("暂无步骤可导出，先录一遍"); return; }
        const name = card.querySelector('[data-rec="name"]').value.trim() || "操作录制";
        previewPlaywright(card.querySelector('[data-rec="pwPreview"]'), name, location.href, recSteps);
      };
      card.querySelector('[data-rec="clear"]').onclick = () => { recSteps = []; renderRec(); toast("录制步骤已清空"); };
      card.querySelector('[data-rec="save"]').onclick = async () => {
        if (!recSteps.length) { toast("暂无步骤可保存，先录一遍"); return; }
        const nameInput = card.querySelector('[data-rec="name"]');
        const name = nameInput.value.trim() ||
          ("录制 " + U.fmtDate(new Date(), "MM-DD HH:mm") + " · " + recSteps.length + " 步");
        const list = (state.recordings || []).slice();
        if (list.length >= 50) { toast("已保存 50 条，先删掉旧的再保存"); return; }
        list.unshift({
          id: uid(), name, savedAt: Date.now(),
          pageTitle: document.title, pageUrl: location.href,
          steps: recSteps.map((st) => ({ ...st }))
        });
        await save({ recordings: list });
        toast("录制已保存：" + name);
        renderRec();
      };
    };
    const exportMd = (name, pageTitle, pageUrl, savedAt, steps) => {
      const md = "# " + name + "\n\n页面：" + pageTitle + " " + pageUrl + "\n时间：" +
        U.fmtDate(new Date(savedAt)) + "\n\n" + U.stepsToText(steps) + "\n";
      const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = name.replace(/[\\/:*?"<>|]/g, "_") + ".md";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      toast("已导出 Markdown：" + a.download);
    };
    const previewPlaywright = (hostEl, name, url, steps) => {
      const rule = currentRule();
      const acc = currentAccount(rule);
      const hasSnap = !!(acc && acc.snapshot);
      const hasLogin = U.hasLoginSteps(steps);
      hostEl.innerHTML = '<div class="rec-pw"><div class="rec-pw-head">' + icon("code", 15) +
        "Playwright 脚本预览" +
        '<button class="btn" data-pw="close">关闭</button></div>' +
        '<label class="rec-opt">' +
        '<input type="checkbox" data-pw="auth"' + (hasSnap ? "" : " disabled") + '><span>带登录态（导出 auth.json，脚本直接已登录' +
        (hasSnap ? "，账号「" + esc(acc.name) + "」" : "；当前账号还没存快照，先去一键换账号保存") + "）</span></label>" +
        (hasLogin ? '<label class="rec-opt">' +
          '<input type="checkbox" data-pw="skipLogin"><span>跳过录制里的登录步骤（带登录态时建议勾）</span></label>' : "") +
        '<div class="warnline" data-pw="warn" style="display:none">⚠ auth.json 含登录态，等同账号凭证：切勿提交到仓库，请把 auth.json 加进 .gitignore，也别外发。</div>' +
        '<div class="rec-code" data-pw="code"></div>' +
        '<div class="rec-btnrow" style="margin-top:9px"><button class="btn-primary" data-pw="dl">' + icon("download", 14) + ".spec.ts</button>" +
        '<button class="btn" data-pw="dlAuth" style="display:none">auth.json</button>' +
        '<button class="btn" data-pw="copy">' + icon("copy", 14) + "复制代码</button></div></div>";
      const codeEl = hostEl.querySelector('[data-pw="code"]');
      const authBox = hostEl.querySelector('[data-pw="auth"]');
      const skipBox = hostEl.querySelector('[data-pw="skipLogin"]');
      const warnEl = hostEl.querySelector('[data-pw="warn"]');
      const dlAuthBtn = hostEl.querySelector('[data-pw="dlAuth"]');
      let code = "";
      const refresh = () => {
        const useAuth = !!(authBox && authBox.checked);
        code = U.stepsToPlaywright({
          name, url, steps,
          storageState: useAuth ? "auth.json" : "",
          skipLogin: !!(skipBox && skipBox.checked)
        });
        codeEl.textContent = code;
        warnEl.style.display = useAuth ? "block" : "none";
        dlAuthBtn.style.display = useAuth ? "" : "none";
      };
      if (authBox) authBox.onchange = () => {
        if (authBox.checked && skipBox && hasLogin) skipBox.checked = true;
        refresh();
        toast(authBox.checked ? "已带登录态：记得下载 auth.json 并加进 .gitignore" : "已取消带登录态");
      };
      if (skipBox) skipBox.onchange = refresh;
      refresh();
      const download = (content, filename, type) => {
        const blob = new Blob([content], { type });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = filename;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      };
      hostEl.querySelector('[data-pw="dl"]').onclick = () => {
        const fn = name.replace(/[\\/:*?"<>|\s]+/g, "-") + ".spec.ts";
        download(code, fn, "text/typescript;charset=utf-8");
        toast("Playwright 脚本已导出：" + fn);
      };
      dlAuthBtn.onclick = () => {
        if (!hasSnap) { toast("当前账号没有快照，先保存快照再导出登录态"); return; }
        const storage = {};
        for (const [k, v] of Object.entries(acc.snapshot.storage || {})) storage[k.split(":").slice(1).join(":")] = v;
        const formats = U.credentialFormats({ url: url || location.href, cookies: acc.snapshot.cookies, token: snapshotToken(acc), storage });
        download(formats.playwright, "auth.json", "application/json;charset=utf-8");
        toast("auth.json 已导出（含登录态，勿提交仓库）");
      };
      hostEl.querySelector('[data-pw="copy"]').onclick = () => copyText(code, "Playwright 代码已复制");
      hostEl.querySelector('[data-pw="close"]').onclick = () => { hostEl.innerHTML = ""; };
      hostEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    };
    const renderSaved = (el) => {
      const list = state.recordings || [];
      el.innerHTML = '<div class="rec-sec" style="margin-top:14px">已保存录制（' + list.length + "）</div>" +
        (list.length ? "" : '<div class="sub">还没有保存的录制。录完起名点「保存」，之后在这里查看。</div>');
      for (const rec of list) {
        const asserts = (rec.steps || []).filter((st) => st && st.action === "assert").length;
        const item = document.createElement("div");
        item.className = "rec-saved";
        item.innerHTML =
          '<div class="nm" title="' + esc(rec.name) + '">' + esc(rec.name) + "</div>" +
          '<div class="rec-meta" style="max-width:none">' + U.fmtDate(new Date(rec.savedAt), "YYYY-MM-DD HH:mm") +
          " · " + rec.steps.length + " 步" + (asserts ? " · 断言 " + asserts : "") +
          " · " + esc(recDomain(rec.pageUrl) || rec.pageTitle || "") + "</div>" +
          '<div class="rec-ops">' +
          '<button class="btn" data-saved="view">' + icon("eye", 13) + "查看</button>" +
          '<button class="btn" data-saved="copy">' + icon("copy", 13) + "复制</button>" +
          '<button class="btn" data-saved="dl">' + icon("download", 13) + "MD</button>" +
          '<button class="btn" data-saved="pw">' + icon("code", 13) + "PW</button>" +
          '<button class="btn btn-danger" data-saved="del">' + icon("trash", 13) + "删除</button></div>" +
          '<div data-saved="steps" style="display:none;margin-top:8px"></div>' +
          '<div data-saved="pwPreview"></div>';
        const stepsEl = item.querySelector('[data-saved="steps"]');
        const viewBtn = item.querySelector('[data-saved="view"]');
        viewBtn.onclick = () => {
          const show = stepsEl.style.display === "none";
          stepsEl.style.display = show ? "block" : "none";
          viewBtn.innerHTML = icon("eye", 13) + (show ? "收起" : "查看");
          if (show) stepsEl.innerHTML = stepsHtml(rec.steps, false);
        };
        item.querySelector('[data-saved="copy"]').onclick = () =>
          copyText(U.stepsToText(rec.steps), "录制步骤已复制：" + rec.name);
        item.querySelector('[data-saved="dl"]').onclick = () =>
          exportMd(rec.name, rec.pageTitle, rec.pageUrl, rec.savedAt, rec.steps);
        item.querySelector('[data-saved="pw"]').onclick = () =>
          previewPlaywright(item.querySelector('[data-saved="pwPreview"]'), rec.name, rec.pageUrl, rec.steps);
        item.querySelector('[data-saved="del"]').onclick = async () => {
          if (!confirm("删除已保存录制「" + rec.name + "」？")) return;
          await save({ recordings: (state.recordings || []).filter((r) => r.id !== rec.id) });
          toast("录制已删除：" + rec.name);
          renderRec();
        };
        el.appendChild(item);
      }
    };
    renderRec();
  }

  /* ---------- 性能速测 ---------- */
  function vPerf(panel) {
    header(panel, "性能速测", "页面打开快不快 · 哪个接口最慢", true);
    guideCard(panel, "看页面打开快不快、哪个接口最慢。", "等页面打开完 → 开始速测 → 看第 1 名或复制简报。", "第 1 名最慢，先查它；只是速测，正式压测用 JMeter。");
    const body = document.createElement("div");
    panel.appendChild(body);
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = '<div class="actions" style="margin-top:0"><button class="btn-primary" data-perf="run">开始速测</button>' +
      '<button class="btn" data-perf="copy">复制简报</button></div><div class="perf-out" data-perf="out"></div>';
    body.appendChild(card);
    const out = card.querySelector('[data-perf="out"]');
    out.innerHTML = '<div class="empty sub">点「开始速测」，看页面打开快不快、哪个接口最慢。</div>';
    let report = "";
    const fmtKB = (kb) => kb >= 1024 ? (kb / 1024).toFixed(2) + "<small> MB</small>" : kb.toFixed(1) + "<small> KB</small>";
    function render(d) {
      const maxMs = d.slowest.length ? Math.max(1, d.slowest[0].duration) : 1;
      const slow = d.slowest[0];
      // 概览一行大数字 + 一行三格：只留用户能懂的指标，每格一句大白话
      let html = '<div class="perf-hero" style="margin-top:12px"><div>' +
        '<div class="sub">页面加载耗时（越小打开越快）</div>' +
        '<div class="big">' + (d.total > 0 ? d.total + "<small>ms</small>" : "未知") + "</div>" +
        '</div>' +
        '<span class="perf-grade ' + d.grade.level + '">' + d.grade.label + "</span></div>" +
        '<div class="perf-stats">' +
        '<div class="perf-stat"><div class="v">' + (slow ? slow.duration + "<small> ms</small>" : "—") +
        '</div><div class="k">最慢接口</div><div class="n">它最拖慢页面</div></div>' +
        '<div class="perf-stat"><div class="v">' + d.count + '<small> 个</small></div>' +
        '<div class="k">请求总数</div><div class="n">越多越容易卡</div></div>' +
        '<div class="perf-stat"><div class="v">' + fmtKB(d.sizeKB) + '</div>' +
        '<div class="k">页面总大小</div><div class="n">越大越费流量</div></div></div>';
      html += '<div class="perf-rank-title">最慢请求 Top ' + Math.max(d.slowest.length, 5) +
        ' <span class="sub2">第 1 名最慢，条越长越慢</span></div>';
      if (!d.slowest.length) {
        html += '<div class="empty sub">还没有记录到请求，等页面打开完再速测。</div>';
      } else {
        d.slowest.forEach((r) => {
          const pct = Math.max(3, Math.round(r.duration / maxMs * 100));
          const meta = r.sizeKB.toFixed(1) + " KB" + (r.status >= 400 ? " · HTTP " + r.status : "");
          html += '<div class="perf-row"><div class="perf-line">' +
            '<span class="perf-badge' + (r.rank <= 3 ? " r" + r.rank : "") + '" title="第 ' + r.rank + ' 名">' + r.rank + "</span>" +
            '<span class="perf-name" title="' + esc(r.name) + '">' + esc(r.shortName) + "</span>" +
            '<span class="perf-meta">' + esc(meta) + "</span>" +
            '<span class="perf-ms">' + r.duration + "<small> ms</small></span></div>" +
            '<div class="perf-bar"><i class="' + (r.rank <= 3 ? "r" + r.rank : "") + '" style="width:' + pct + '%"></i></div></div>';
        });
      }
      out.innerHTML = html;
    }
    card.querySelector('[data-perf="run"]').onclick = () => {
      const nav = performance.getEntriesByType("navigation")[0] || {};
      const resources = performance.getEntriesByType("resource").map((r) => ({
        name: r.name, duration: r.duration, transferSize: r.transferSize || 0,
        initiatorType: r.initiatorType, responseStatus: r.responseStatus || 0
      }));
      const navIn = {
        url: location.href,
        duration: nav.duration || 0,
        domContentLoaded: nav.domContentLoadedEventEnd || 0,
        loadEventEnd: nav.loadEventEnd || 0,
        responseStart: nav.responseStart || 0
      };
      report = U.perfSummary(navIn, resources);
      render(U.perfData(navIn, resources));
      toast("性能速测完成，第 1 名是最慢请求");
    };
    card.querySelector('[data-perf="copy"]').onclick = () => {
      if (!report) { toast("先点「开始速测」"); return; }
      copyText(report, "性能简报已复制");
    };
  }

  /* ---------- 死链检查：当前页 / 全站扫描 ---------- */
  function vDeadLinks(panel) {
    header(panel, "死链检查", "当前页或全站扫链接与图片", true);
    guideCard(panel, "找坏链接、坏图和空 alt，标清在哪个页面哪处。", "选扫当前页/扫全站 → 等进度（可停止）→ 复制/导出报告。", "全站最多 50 页、深度 3 层，只 GET；跨域标无法判定。");
    const body = document.createElement("div");
    panel.appendChild(body);
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = '<div class="actions" style="margin-top:0">' +
      '<button class="btn-primary" data-dl="page">扫当前页</button>' +
      '<button class="btn-primary" data-dl="site">扫全站</button>' +
      '<button class="btn" data-dl="stop" style="display:none">停止</button>' +
      '<button class="btn" data-dl="copy">复制报告</button>' +
      '<button class="btn" data-dl="export">导出报告</button></div>' +
      '<div data-dl="result"></div>';
    body.appendChild(card);
    const resultEl = card.querySelector('[data-dl="result"]');
    const stopBtn = card.querySelector('[data-dl="stop"]');
    let report = "", stopped = false, running = false;

    const collectFromDoc = (doc, pageUrl) => {
      const items = [];
      doc.querySelectorAll("a[href]").forEach((a) => {
        const href = a.getAttribute("href") || "";
        if (/^(javascript:|mailto:|tel:|#)/i.test(href)) return;
        try {
          const u = new URL(href, pageUrl);
          if (!/^https?:$/.test(u.protocol)) return;
          items.push({ pageUrl, kind: "链接", text: (a.textContent || "").trim().replace(/\s+/g, " ").slice(0, 40), url: u.href });
        } catch (e) { /* 坏 href 跳过 */ }
      });
      doc.querySelectorAll("img").forEach((img) => {
        const src = img.getAttribute("src") || "";
        const alt = img.getAttribute("alt");
        try {
          const u = new URL(src, pageUrl);
          if (!/^https?:$/.test(u.protocol)) return;
          items.push({ pageUrl, kind: "图片", text: alt || "", url: u.href, emptyAlt: !alt });
        } catch (e) { /* 跳过 */ }
      });
      return items;
    };
    const checkOne = async (url) => {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 5000);
      try {
        const res = await fetch(url, { method: "GET", credentials: "include", signal: ctrl.signal });
        if (res.body) res.body.cancel().catch(() => {});
        return { status: res.status, verdict: U.classifyLink(res.status, res.type === "opaque") };
      } catch (e) {
        try {
          await fetch(url, { method: "GET", mode: "no-cors", signal: ctrl.signal });
          return { status: 0, verdict: U.classifyLink(0, true) };
        } catch (e2) {
          return { status: 0, verdict: U.classifyLink(0, false) };
        }
      } finally { clearTimeout(timer); }
    };
    const runCheck = async (items, progressLabel) => {
      // 同一页面同一地址只查一次状态，报告仍按出现位置逐条列
      const statusCache = new Map();
      const urls = [...new Set(items.map((i) => i.url))];
      let idx = 0, done = 0;
      const worker = async () => {
        while (idx < urls.length && !stopped) {
          const url = urls[idx++];
          statusCache.set(url, await checkOne(url));
          done++;
          resultEl.innerHTML = '<div class="sub" style="margin-top:10px">' + progressLabel + "检查地址 " + done + "/" + urls.length + "…</div>";
        }
      };
      await Promise.all([worker(), worker(), worker(), worker(), worker()]);
      for (const item of items) {
        const r = statusCache.get(item.url);
        if (r) { item.status = r.status; item.verdict = r.verdict; }
        if (item.emptyAlt && item.verdict === "正常") item.verdict = "空 alt";
        else if (item.emptyAlt) item.verdict = item.verdict + " + 空 alt";
      }
      return items.filter((i) => i.verdict);
    };
    const finish = (items, scopeLabel) => {
      report = U.deadLinkReport(items, { title: document.title, url: location.href });
      const bad = items.filter((r) => r.verdict !== "正常");
      resultEl.innerHTML =
        '<div class="sub" style="margin-top:12px">' + scopeLabel + (stopped ? "已停止。" : "完成。") +
        "检测 " + items.length + " 个地址，问题 " + bad.length + " 个。</div>" +
        '<div class="out" style="max-height:340px">' + esc(report) + "</div>";
      toast(scopeLabel + (stopped ? "已停止" : "完成") + "：问题 " + bad.length + " 个");
    };
    const setRunning = (on) => {
      running = on;
      stopBtn.style.display = on ? "" : "none";
      card.querySelector('[data-dl="page"]').disabled = on;
      card.querySelector('[data-dl="site"]').disabled = on;
    };
    stopBtn.onclick = () => { stopped = true; toast("正在停止…"); };

    card.querySelector('[data-dl="page"]').onclick = async () => {
      if (running) return;
      stopped = false; setRunning(true);
      try {
        const items = collectFromDoc(document, location.href.split("#")[0]);
        if (!items.length) { toast("当前页没有可检测的链接或图片"); return; }
        const checked = await runCheck(items, "当前页：");
        finish(checked, "当前页扫描");
      } finally { setRunning(false); }
    };
    card.querySelector('[data-dl="site"]').onclick = async () => {
      if (running) return;
      stopped = false; setRunning(true);
      try {
        const MAX_PAGES = 50, MAX_DEPTH = 3;
        const start = U.normalizeCrawlUrl(location.href, location.href);
        const queue = [{ url: start, depth: 0 }];
        const visited = new Set([start]);
        const allItems = [];
        let pages = 0;
        while (queue.length && pages < MAX_PAGES && !stopped) {
          const { url, depth } = queue.shift();
          pages++;
          resultEl.innerHTML = '<div class="sub" style="margin-top:10px">全站扫描：已爬 ' + pages + " 页，队列 " + queue.length + " 页…</div>";
          let doc = null;
          if (url === start) doc = document;
          else {
            try {
              const ctrl = new AbortController();
              const timer = setTimeout(() => ctrl.abort(), 8000);
              const res = await fetch(url, { credentials: "include", signal: ctrl.signal });
              clearTimeout(timer);
              const type = res.headers.get("content-type") || "";
              if (res.ok && type.includes("text/html")) {
                doc = new DOMParser().parseFromString(await res.text(), "text/html");
              }
            } catch (e) { doc = null; }
          }
          if (!doc) continue;
          const items = collectFromDoc(doc, url);
          allItems.push(...items);
          if (depth < MAX_DEPTH) {
            for (const item of items) {
              if (item.kind !== "链接") continue;
              const next = U.normalizeCrawlUrl(item.url, url);
              if (next && !visited.has(next) && visited.size < MAX_PAGES) {
                visited.add(next);
                queue.push({ url: next, depth: depth + 1 });
              }
            }
          }
        }
        if (!allItems.length) { toast("没扫到可检测的链接或图片"); return; }
        const checked = await runCheck(allItems, "全站（" + pages + " 页）：");
        finish(checked, "全站扫描（" + pages + " 页）");
      } finally { setRunning(false); }
    };
    card.querySelector('[data-dl="copy"]').onclick = () => {
      if (!report) { toast("先扫一次再复制"); return; }
      copyText(report, "死链报告已复制");
    };
    card.querySelector('[data-dl="export"]').onclick = () => {
      if (!report) { toast("先扫一次再导出"); return; }
      const blob = new Blob([report], { type: "text/plain;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "死链报告-" + location.hostname + "-" + U.fmtDate(new Date(), "YYYYMMDD-HHmm") + ".txt";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      toast("死链报告已导出");
    };
  }

  /* ---------- 账号有效期 ---------- */
  function accountExpiry(acc) {
    if (!acc || !acc.snapshot) return null;
    let exp = null;
    for (const v of Object.values(acc.snapshot.storage || {})) {
      if (U.looksLikeJwt(v)) { const e = U.jwtExpiry(v); if (e) exp = Math.max(exp || 0, e.getTime()); }
    }
    for (const c of acc.snapshot.cookies || []) {
      if (c.expirationDate) exp = Math.max(exp || 0, c.expirationDate * 1000);
    }
    return exp;
  }
  function expiringAccounts() {
    const remindDays = state.settings.remindDays == null ? 1 : state.settings.remindDays;
    const out = [];
    for (const rule of state.rules || []) {
      for (const acc of rule.accounts || []) {
        const exp = accountExpiry(acc);
        const st = U.expiryStatus(exp, Date.now(), remindDays);
        if (st.state === "soon" || st.state === "expired") out.push({ rule, acc, exp, st });
      }
    }
    return out;
  }
  async function checkAccountReminder() {
    const remindDays = state.settings.remindDays == null ? 1 : state.settings.remindDays;
    if (!state.settings.reminded) state.settings.reminded = {};
    const due = expiringAccounts().filter(({ acc, exp }) =>
      U.shouldRemind(exp, Date.now(), remindDays, state.settings.reminded[acc.id]));
    if (!due.length) return;
    const today = U.fmtDate(new Date(), "YYYY-MM-DD");
    for (const d of due) state.settings.reminded[d.acc.id] = today;
    await save({ settings: state.settings });
    const bubble = document.createElement("div");
    bubble.className = "bubble";
    const first = due[0];
    bubble.textContent = "账号「" + first.acc.name + "」" +
      (first.st.state === "expired" ? "登录态已过期" : "登录态快过期") +
      (due.length > 1 ? "，共 " + due.length + " 个" : "") + "，点我刷新快照";
    bubble.onclick = () => { bubble.remove(); panelOpen = true; go("accounts"); };
    shadow.appendChild(bubble);
    const place = () => {
      const cp = catAbs();
      bubble.style.left = Math.max(8, Math.min(innerWidth - 248, cp.x - 156)) + "px";
      bubble.style.top = (cp.y + 84) + "px";
    };
    place();
    setTimeout(() => bubble.remove(), 15000);
  }
  function vReminder(panel) {
    header(panel, "账号有效期", "快照过期监测，提前冒泡提醒", true);
    guideCard(panel, "快照快过期时冒泡提醒。", "看各账号到期状态 → 去刷新快照。提前天数在设置改。", "同账号同日只提醒一次；无过期时间的标未知。");
    const body = document.createElement("div");
    panel.appendChild(body);
    const card = document.createElement("div");
    card.className = "card";
    const remindDays = state.settings.remindDays == null ? 1 : state.settings.remindDays;
    let html = '<div class="sub">当前提前 ' + remindDays + ' 天提醒（设置里可改）。</div><div class="list">';
    let any = false;
    for (const rule of state.rules || []) {
      for (const acc of rule.accounts || []) {
        if (!acc.snapshot) continue;
        any = true;
        const exp = accountExpiry(acc);
        const st = U.expiryStatus(exp, Date.now(), remindDays);
        const label = st.state === "expired" ? "已过期" : st.state === "soon" ? "快过期（剩 " + st.daysLeft + " 天）"
          : st.state === "ok" ? "正常（剩 " + st.daysLeft + " 天）" : "未知（无过期时间）";
        html += '<div class="row" style="cursor:default"><div style="min-width:0"><div class="n">' + esc(acc.name) +
          '</div><div class="s">' + esc(rule.pattern) + " · " + label +
          (exp ? " · 到期 " + U.fmtDate(new Date(exp)) : "") + "</div></div></div>";
      }
    }
    if (!any) html += '<div class="sub">还没有带快照的账号，先到「一键换账号」保存快照。</div>';
    html += '</div><div class="actions"><button class="btn-primary" data-rem="go">去刷新快照</button></div>';
    card.innerHTML = html;
    body.appendChild(card);
    card.querySelector('[data-rem="go"]').onclick = () => go("accounts");
  }


  /* ---------- 帮助（纯文字介绍，无跳转按钮，内部滚动） ---------- */
  // 每功能一句话干什么 + 一句话怎么用；图标与分组跟随主页宫格 GROUPS，不另维护名单
  const HELP_INFO = {
    credential: ["把当前登录的 Cookie、Token 复制出来，粘到 Postman 等工具里直接用，不用 F12 翻。",
      "主页点「复制登录凭证」→ 选格式复制，默认打码；凭证等于登录态，别外发。"],
    accounts: ["多个测试账号存好，点一下就换人，不用反复输账密登录；test1、test2 等环境共用一组账号。",
      "先添加域名规则（如 test*.example.com），登录后保存快照，之后点「切换」即可。"],
    intercept: ["改请求头、把接口换成假数据（Mock）、屏蔽或跳转请求，造异常场景不用改后端。",
      "添加规则并开启后刷新页面生效；Mock 只拦页面自己发的请求。"],
    skills: ["11 个现成 AI 测试模板：出测试点、写用例、整理缺陷、批量提 Bug 等，插件不运行 AI、不用 Key。",
      "选模板复制提示词，或下载 SKILL.md 按说明用；别把敏感信息粘到公共 AI。"],
    json: ["JSON 格式化、搜索、两份比对、JWT 解码、编解码，还有 JSONPath、正则、Cron 小工具，全在本地算。",
      "粘贴内容点对应页签；超长 JSON 用搜索框找关键词，上下跳转。"],
    date: ["生成今天/近 7 天等日期范围，日期与时间戳（秒/毫秒）互转，点一下复制。",
      "选快捷范围或粘贴时间戳，结果直接复制去填查询条件。"],
    screenshot: ["像 QQ 截图一样框选、标注、贴文字、提取文字、截长图，提 Bug 配图一步到位。",
      "点宫格直接框选（单击可选元素块），工具栏里标注后复制或保存；截不到地址栏。"],
    locator: ["点页面元素，自动复制它的定位表达式，写 UI 自动化不用自己拼 XPath。",
      "点宫格后点目标元素即复制，Esc 取消。"],
    fill: ["一键把表单填满格式合法的随机测试数据（姓名、手机号、身份证等），不用手敲。",
      "点宫格直接填，橘猫气泡提示结果；不填验证码、不会自动提交。"],
    links: ["把常去的测试站存起来一键打开，地址里的环境名会自动替换。",
      "添加名称和网址，点一下在新标签打开。"],
    envcopy: ["复制当前网址、环境、账号、浏览器等信息，贴到缺陷单里省得逐项写。",
      "点宫格直接复制，粘贴到缺陷描述即可。"],
    table: ["把网页里的表格导出成 CSV 或 Markdown，不用手动抄数据。",
      "点开先确认是哪个网页、哪张表，再导出，文件带来源说明。"],
    patrol: ["多个账号逐个访问同一批页面，自动生成谁能看、谁没权限的对比表。",
      "勾选账号和页面开始巡检，结束自动恢复原账号；判定供参考，重要权限人工再确认。"],
    replay: ["页面发过的接口都记下来，可复制 cURL，或改参数直接重发看返回。",
      "在列表点一条复制或改完重发；只记插件启用后页面发的请求。"],
    errors: ["页面 JS 报错和失败请求自动收集，橘猫角标显示数量，不用一直开着 F12。",
      "点开看列表，一键复制含环境信息；记录只存内存。"],
    envswitch: ["当前页面路径不变，只换 test1/test2/预发域名跳转，省得改地址栏。",
      "选目标环境确认跳转；Cookie 跟随，localStorage 里的 Token 带不过去。"],
    apicompare: ["同一接口在两个环境各请求一次，返回不一样的地方标出来，查数据差异快。",
      "填接口路径选两环境对比；跨域受 CORS 限制，失败会明说。"],
    record: ["把点击、输入录成步骤清单，可起名保存，还能导出 Playwright 脚本和标记断言。",
      "点宫格直接开始录，点橘猫结束；密码只记占位，不存明文。"],
    perf: ["测当前页打开快不快，排出最慢的接口（第 1 名最慢），结果说人话。",
      "点开始速测看简报，可复制；是速测参考，精确性能测试用专业工具。"],
    deadlinks: ["扫链接和图片找 404 死链，可扫当前页或全站，报告标注死链在哪个页面。",
      "选范围开始扫描，可中途停；跨域链接标无法判定，不误报。"],
    reminder: ["看各账号快照什么时候过期，快过期时橘猫冒泡提醒，免得切过去才发现登录态死了。",
      "点开看每个账号到期时间；提前几天提醒可在设置里改。"]
  };
  const HELP_FAQ = [
    ["切换后还是旧账号 / 快照失效怎么办？",
      "多半是登录态过期或被踢下线。重新登录该账号，再保存一次快照；保存时确认勾了 token 等 storage 键，切换后刷新页面。"],
    ["面板没出现，橘猫不见了？",
      "点浏览器工具栏的橘猫图标可开关悬浮球；设置里也能恢复显示和回到右上角。未授权的域名插件不会注入，先在一键换账号里添加规则并授权。"],
    ["权限被拒绝了怎么办？",
      "添加域名规则时浏览器会请求该域名权限，拒绝后插件不会读 Cookie、不会注入。重新添加规则并在弹窗里允许即可。"],
    ["验证码、滑块过不去？",
      "插件不会绕过验证码。账密填充只填到验证前，验证码手动完成；或登录成功后保存快照，之后靠快照切换。"]
  ];
  function vHelp(panel) {
    header(panel, "使用说明", "每个功能干什么、怎么用，往下滑动看", true);
    const body = document.createElement("div");
    body.className = "help-scroll";
    panel.appendChild(body);
    const intro = document.createElement("div");
    intro.className = "help-intro";
    intro.innerHTML = '<img src="' + chrome.runtime.getURL("icons/cat.webp") + '" alt="橘猫">' +
      '<div><div style="font-weight:700">橘猫测试助手 v' + VERSION + '</div>' +
      '<div class="sub" style="margin-top:2px">点睡觉橘猫开面板，它会伸懒腰在面板顶边踱步；关面板或录制时走回趴下睡。拖动可挪位置，设置里可关动态。账号、快照、配置只存本机，不收集、不上报。</div></div>';
    body.appendChild(intro);
    const addCard = (ic, name, act) => {
      const info = HELP_INFO[act];
      if (!info) return;
      const card = document.createElement("div");
      card.className = "help-item";
      card.innerHTML = '<span class="e">' + icon(ic, 16) + '</span><div>' +
        '<div class="n">' + esc(name) + '</div>' +
        '<div class="w">' + esc(info[0]) + '</div>' +
        '<div class="u">用法：' + esc(info[1]) + "</div></div>";
      body.appendChild(card);
    };
    const addTitle = (t) => {
      const gt = document.createElement("div");
      gt.className = "help-gtitle";
      gt.textContent = t;
      body.appendChild(gt);
    };
    for (const [gname, buttons] of GROUPS) {
      addTitle(gname);
      if (gname === "常用") addCard("key", "复制登录凭证", "credential");
      for (const [ic, name, act] of buttons) addCard(ic, name, act);
    }
    addTitle("常见问题");
    for (const [q, a] of HELP_FAQ) {
      const d = document.createElement("div");
      d.className = "help-faq";
      d.innerHTML = '<div class="q">' + esc(q) + '</div><div class="a">' + esc(a) + "</div>";
      body.appendChild(d);
    }
    addTitle("关于");
    const about = document.createElement("div");
    about.className = "help-about";
    about.textContent = "橘猫测试助手 v" + VERSION + "\n" +
      "数据只存本地，不收集、不上报任何使用数据。导出配置默认脱敏，不含密码与快照。\n" +
      "生产域名默认禁止自动填密码与快照切换，需单独开启。\n" +
      "更新日志见仓库 CHANGELOG.md，问题反馈走仓库 Issue。\n" +
      "图标为 Iconsax Linear 风格，遵循 Iconsax Free License（见仓库 docs/）。";
    body.appendChild(about);
  }

  /* ---------- 设置 ---------- */
  function vSettings(panel) {
    header(panel, "设置", "悬浮球 · 账号有效期 · 配置导入导出", true);
    const body = document.createElement("div");
    panel.appendChild(body);
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML =
      '<label class="check"><input type="checkbox" data-set="ball"> 显示悬浮橘猫</label>' +
      '<label class="check"><input type="checkbox" data-set="catanim"> 动态橘猫（开面板伸懒腰踱步，关掉为静态睡猫）</label>' +
      '<label class="f">账号有效期：提前几天提醒快照过期</label>' +
      '<input type="number" data-set="remind" min="0" max="30" value="' + (state.settings.remindDays == null ? 1 : state.settings.remindDays) + '">' +
      '<div class="actions"><button class="btn" data-set="resetpos">悬浮球回到右上角</button></div>' +
      (lastFill && lastFill.length ? '<div class="actions"><button class="btn" data-set="clearfill">清空上次填的测试数据</button></div>' : "");
    body.appendChild(card);
    const ballCb = card.querySelector('[data-set="ball"]');
    ballCb.checked = state.settings.ballEnabled;
    ballCb.onchange = async () => {
      state.settings.ballEnabled = ballCb.checked;
      await save({ settings: state.settings }); placeBall();
      toast(ballCb.checked ? "悬浮橘猫已显示" : "悬浮橘猫已隐藏，点工具栏图标可恢复");
    };
    const catCb = card.querySelector('[data-set="catanim"]');
    catCb.checked = state.settings.catAnim !== false;
    catCb.onchange = async () => {
      state.settings.catAnim = catCb.checked;
      await save({ settings: state.settings });
      if (catCb.checked && panelOpen) { catState = "sleep"; catWake(rootEl.querySelector(".panel")); }
      else catSleep();
      toast(catCb.checked ? "动态橘猫已开启" : "动态橘猫已关闭，静态睡猫");
    };
    card.querySelector('[data-set="resetpos"]').onclick = async () => {
      state.settings.ballPos = null;
      await save({ settings: state.settings }); placeBall();
      if (panelOpen) { const p = rootEl.querySelector(".panel"); if (p) { positionPanel(p); catSyncRunway(p); } }
      toast("悬浮球已回到右上角");
    };
    const cf = card.querySelector('[data-set="clearfill"]');
    if (cf) cf.onclick = clearLastFill;
    card.querySelector('[data-set="remind"]').onchange = async (e) => {
      const v = Math.max(0, Math.min(30, Number(e.target.value) || 0));
      state.settings.remindDays = v;
      await save({ settings: state.settings });
      toast("账号有效期已设置：提前 " + v + " 天提醒");
    };

    const io = document.createElement("div");
    io.className = "card";
    io.innerHTML = '<div style="font-weight:600">配置导入 / 导出</div>' +
      '<div class="sub" style="margin-top:3px">导出默认脱敏：不含密码与账号快照，可放心分享给团队。</div>' +
      '<div class="actions"><button class="btn-primary" data-io="export">导出配置（脱敏）</button></div>' +
      '<label class="f">导入配置（粘贴 JSON，将覆盖现有配置）</label><textarea data-io="in"></textarea>' +
      '<div class="actions"><button class="btn" data-io="import">导入</button></div>';
    body.appendChild(io);
    io.querySelector('[data-io="export"]').onclick = async () => {
      const cfg = U.redactConfig({ settings: state.settings, rules: state.rules, intercept: state.intercept, mocks: state.mocks, links: state.links, environments: state.environments || [] });
      const blob = new Blob([JSON.stringify(cfg, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "橘猫测试助手配置-" + U.fmtDate(new Date(), "YYYYMMDD") + ".json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      toast("配置已导出（已脱敏，不含密码与快照）");
    };
    io.querySelector('[data-io="import"]').onclick = async () => {
      try {
        const cfg = JSON.parse(io.querySelector('[data-io="in"]').value);
        if (!confirm("导入将覆盖现有规则、拦截、Mock 与常用站，确定？")) return;
        await save({
          settings: cfg.settings || state.settings,
          rules: cfg.rules || [], intercept: cfg.intercept || [],
          mocks: cfg.mocks || [], links: cfg.links || [], environments: cfg.environments || []
        });
        toast("配置已导入"); render();
      } catch (e) { toast("导入失败：JSON 不合法"); }
    };
  }

  /* ---------- 新手引导 ---------- */
  function vOnboarding(panel) {
    header(panel, "新手引导", "三步走完核心配置，可跳过", true);
    const body = document.createElement("div");
    body.innerHTML =
      '<div class="card"><div style="font-weight:600">第 1 步：添加域名规则</div>' +
      '<div class="sub" style="margin-top:4px">如 test*.example.com，所有 test 环境共用一组账号。添加时浏览器会请求该域名权限，未授权的域名插件不会注入、不会读 Cookie。</div>' +
      '<div class="actions"><button class="btn-primary" data-o="accounts">去添加规则</button></div></div>' +
      '<div class="card"><div style="font-weight:600">第 2 步：保存第一个账号快照</div>' +
      '<div class="sub" style="margin-top:4px">在测试环境登录后，打开「一键换账号」，给账号起名字、勾选 token 等 storage 键，保存快照（含 HttpOnly Cookie）。</div></div>' +
      '<div class="card"><div style="font-weight:600">第 3 步：试一次账号切换</div>' +
      '<div class="sub" style="margin-top:4px">换一个账号登录再保存一份快照，然后点「切换」来回切，确认页面账号随之变化。跨 test1/test2 环境也能复用，Cookie 域名会自动改写。</div>' +
      '<div class="actions"><button class="btn-primary" data-o="done">完成引导</button>' +
      '<button class="btn" data-o="help">看使用说明</button></div></div>';
    panel.appendChild(body);
    body.querySelector('[data-o="accounts"]').onclick = () => go("accounts");
    body.querySelector('[data-o="help"]').onclick = () => go("help");
    body.querySelector('[data-o="done"]').onclick = async () => {
      state.settings.onboarded = true;
      await save({ settings: state.settings });
      toast("引导完成，点宫格开始用吧");
      go("home");
    };
  }

  /* ---------- 初始化 ---------- */
  (async () => {
    await loadState();
    if (!state.environments) state.environments = [];
    placeBall();
    send({ type: "octh:inject-observe" });
    if (state.mocks && state.mocks.some((m) => m.enabled)) applyMocks();
    render();
    checkAccountReminder();
  })();
})();

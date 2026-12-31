export const css=`
:host{display:block;--ink:#191620;--yellow:#ffda39;--purple:#6947eb;color:var(--ink);font:900 17px/1.24 Nunito,system-ui,sans-serif;text-align:center;letter-spacing:normal}
*{box-sizing:border-box}button,input,select{font:400 20px 'Lilita One',system-ui;color:inherit;background:#fff;border:3px solid var(--ink);border-radius:24px;padding:9px 18px;min-height:45px;max-width:100%;box-shadow:0 3px var(--ink);cursor:pointer}button:active{transform:translateY(2px);box-shadow:none}button:disabled{opacity:.6;cursor:auto}button:focus-visible{outline:4px solid #14b9ed}button:hover:enabled{filter:brightness(.96)}
h1,h2,h3,p{margin:0}h1,h2,h3,.num{font:400 40px/1.06 'Lilita One',system-ui}h2{font-size:32px}h3{font-size:24px}.go{background:var(--purple);color:white}.gold{background:var(--yellow)}.mint{background:#67e6af}.panel{margin:auto;display:grid;gap:18px;width:min(96%,720px);padding:14px 4px 92px}
.tile{display:flex;width:100%;align-items:stretch;padding:0;text-align:left;overflow:hidden;border-radius:23px;box-shadow:0 5px var(--ink)}
.illustration{width:34%;flex:none;position:relative;min-height:124px;overflow:hidden;container-type:inline-size}
.illustration svg,.illustration img{position:absolute;left:0;top:0}
.art{width:450px;height:290px;position:absolute;top:50%;left:50%;transform:translate(-50%,-50%) scale(var(--zoom,.5));transform-origin:center}
.art text{font:400 26px 'Lilita One',sans-serif;stroke:none;fill:var(--ink);text-anchor:middle}.art .big{font-size:38px}.art .line{fill:none;stroke-linecap:round;stroke-linejoin:round}.art .chalk{fill:white}
.panes{display:flex;justify-content:space-evenly;padding:0 5%;align-items:center;background:#ff80a5;height:100%}.panes img{position:static;display:block;width:30%;border:3px solid;border-radius:10px;background:#ffdc50}
.desc{display:flex;align-items:center;gap:10px;justify-content:space-between;flex:1;padding:14px 20px;border-left:3px solid}.desc small{display:block;font:900 13px Nunito,sans-serif;letter-spacing:1.3px}.desc p{font:900 15px Nunito,sans-serif;margin-top:5px}.play:before{content:"";display:block;border-left:15px solid white;border-top:10px solid transparent;border-bottom:10px solid transparent;margin-left:3px}.play{background:var(--purple);border-radius:50%;color:white;border:3px solid var(--ink);padding:10px 13px;box-shadow:0 2px var(--ink)}
@media(max-width:560px) and (orientation:portrait){.tile{flex-direction:column}.illustration{width:100%;height:clamp(135px,22dvh,228px)}.desc{border-left:0;border-top:3px solid;width:100%;padding:10px 14px}.desc h1{font-size:31px}.desc p{font-size:13px}.panes img{width:27%}}
.screen{background:var(--yellow);position:fixed;inset:0;overflow:auto;display:flex;flex-direction:column;align-items:center;padding:max(10px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(14px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));gap:14px}
.center{display:grid;justify-items:center;gap:17px;max-width:960px;width:100%;margin:auto}.box{background:#fff9eb;border:4px solid;box-shadow:0 5px;border-radius:24px;padding:clamp(14px,2.3vw,35px);display:grid;gap:14px;justify-items:center;max-width:100%}
.row{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:10px}.bar{display:flex;align-items:center;justify-content:space-between;width:100%;gap:8px;flex-wrap:wrap}.mini{font-size:16px;min-height:35px;padding:5px 12px;border-width:2px}.logo{font:900 18px Unbounded,sans-serif}.entry{display:flex;gap:3vw;align-items:center;justify-content:center;margin:auto;flex-wrap:wrap;width:100%}.entry .illustration{width:min(45vw,530px);height:min(33vw,346px)}.entry .box{width:min(440px,45vw)}input{width:190px;text-transform:uppercase;text-align:center;letter-spacing:6px;font-size:27px}
@media(orientation:portrait){.entry .illustration{width:92vw;height:59vw}.entry .box{width:94vw}}
.tv{position:fixed;inset:0;background:#18151e;display:grid;place-items:center;overflow:hidden}.stage{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) scale(var(--fit));width:1440px;height:810px;background:var(--yellow);display:flex;flex-direction:column;overflow:hidden}.top{height:76px;padding:0 38px;font:400 34px 'Lilita One',system-ui}.top span{display:flex;align-items:center;gap:14px}.tag{background:var(--ink);color:white;font:900 19px Nunito,system-ui;padding:7px 15px;border-radius:18px}.top .num{font-size:31px}
.content{position:relative;height:682px;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:20px}.board{position:absolute;top:8px;right:35px;width:1070px;height:414px;border:9px solid #eaae67;border-radius:18px;outline:4px solid var(--ink);background:#145a4c;color:white;box-shadow:0 7px var(--ink);padding:12px 23px;display:flex;flex-direction:column;justify-content:space-evenly;gap:8px}
.board h2{font-size:39px;text-align:start}.board h2.long{font-size:31px}.board p{font-size:24px;color:#fff6bf}.board .explain{font-size:23px;line-height:1.24}.board .opts{gap:12px}.board .choice{font-size:30px;min-height:58px;padding:6px 12px}.board .choice.long{font-size:24px}
[dir=rtl]{font-family:Tahoma,Arial,sans-serif!important;font-weight:700!important;line-height:1.35!important}.opts{display:grid;width:100%;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}
.choice{display:flex;align-items:center;gap:10px;border-radius:17px;background:white;color:var(--ink);border:3px solid;text-align:start;padding:10px;font:400 23px/1.1 'Lilita One',system-ui;overflow-wrap:anywhere}
.choice b{font:400 24px 'Lilita One',system-ui;display:grid;place-items:center;min-width:37px;height:37px;background:var(--swatch);border:3px solid;border-radius:10px}.choice.right{background:#7befb5}.choice.picked{outline:4px solid #7550ed}
.prof{position:absolute;width:312px;top:6px;left:8px}.name{position:absolute;left:20px;top:364px;width:286px;padding:10px;border:4px solid;border-radius:14px;background:#ffe9b4;font:400 28px 'Lilita One',system-ui}
.seats{position:absolute;bottom:0;display:flex;justify-content:center;gap:9px;width:98%;align-items:flex-end}.seat{width:165px;min-width:0;position:relative}.seat img{height:140px;max-width:100%;object-fit:contain;object-position:bottom;display:block;margin:auto}.seat:before{content:'';position:absolute;bottom:60px;left:10%;width:80%;height:106px;background:#b97d42;border:4px solid;border-radius:18px;z-index:-1}.seat{isolation:isolate}.seat strong{display:block;background:#fff4cb;border:6px solid #af673b;border-top:11px solid #eea55b;border-radius:9px;outline:3px solid;line-height:1.15;padding:3px;font-size:23px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.seat .num{font-size:30px;display:block}.seat i{position:absolute;top:0;right:0;background:#60ecad;border:3px solid;border-radius:24px;padding:4px 8px;font-style:normal;font-size:22px}
.status{display:flex;justify-content:space-between;align-items:center;padding:0 38px;background:white;border-top:4px solid;height:52px;font-size:22px}.status em{font-style:normal;color:#6241bb}
.controls{position:fixed;bottom:4px;left:50%;transform:translateX(-50%);background:#201d2e;border-radius:24px;display:flex;gap:5px;align-items:center;padding:6px;z-index:8;max-width:98vw;overflow:auto;white-space:nowrap}.controls>*{font-size:15px;padding:5px 10px;min-height:34px;box-shadow:none}
.screen h1{font-size:clamp(28px,5vw,54px)}.screen .opts{max-width:710px}.screen .choice{min-height:65px}.phone{max-width:720px;width:100%;margin:auto;display:grid;gap:16px}.phone .opts{grid-template-columns:1fr}.phone .choice{font-size:20px}.phone h2{font-size:clamp(21px,4.4vw,30px)}.qr svg{width:180px;background:white;display:block;padding:9px}.code{font:400 61px 'Lilita One',system-ui;letter-spacing:6px}.camera{position:absolute;inset:0;display:grid;place-items:center;background:#ffe7ae}.camera canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.content h1{font-size:65px}.content .box{font-size:32px}.content .box h2{font-size:48px}.content .box h3{font-size:37px}.content .box p{max-width:1050px}.report{border-collapse:collapse;font-size:25px;width:1240px;background:#fff6da;border-radius:20px}.report td,.report th{padding:8px 5px}.report tr:nth-child(even){background:#ffe7a3}.report tr.winner.winner{background:#77e9ac}.report th{font-size:20px}.report td:first-child{max-width:210px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@media(max-width:540px){.screen .opts{grid-template-columns:1fr}.screen .opts.memory{grid-template-columns:1fr 1fr}.phone{font-size:15px}.phone .choice{padding:7px;min-height:48px}.bar .logo{font-size:14px}.box{gap:11px}}
.tv.testing{bottom:58px}.controls.test{width:max-content;max-width:99vw;justify-content:center;bottom:max(3px,env(safe-area-inset-bottom))}.controls.test select{max-width:139px}
@media(max-width:720px){.controls.test{flex-wrap:wrap;width:98vw;border-radius:16px}.controls.test>*{padding:4px 9px;font-size:14px}.controls.test select{max-width:106px}.tv.testing{bottom:90px}}
.tv,.tv.testing{inset:0;background:#17102b;touch-action:manipulation}
.stage{background:#ffe398;isolation:isolate}
.stage .top,.stage .status{position:absolute;left:0;width:100%;flex-wrap:nowrap;background:#201935;color:#fff;border:none;z-index:2}
.stage .top{top:0;height:62px;font-size:27px}
.stage .logo{font-size:25px;color:#ffde50}
.stage .status{bottom:0;height:56px;font-size:20px;gap:15px}
.stage .status em{color:#fff6d5;text-align:start;font-style:normal;line-height:1.18;max-width:1120px}
.stage .status>span{white-space:nowrap;color:#9ef7da}
.chalk,.ribbon{position:absolute;z-index:1;left:50%;transform:translateX(-50%);top:72px;width:1310px;background:#0a4942;color:#fff;border:7px solid #995336;outline:3px solid #301d25;box-shadow:0 7px #26172575,inset 0 3px #0c2b2b77;border-radius:18px;padding:10px 20px}
.quizline{display:grid;grid-template-columns:135px 1fr 135px;gap:10px;align-items:center;margin:1px 0 12px;color:#ffdf67;font:400 27px 'Lilita One',sans-serif}
.quizline h2{color:white;font-size:31px;line-height:1.12}
.quizline h2[dir=rtl]{font:700 29px/1.32 Tahoma,sans-serif}
.chalk .opts{gap:8px 15px}.chalk .choice{font-size:25px;min-height:51px;padding:5px 11px;border:0;border-radius:11px}
.chalk .choice.long{font-size:21px}.chalk .choice[dir=rtl]{font:700 22px/1.2 Tahoma,sans-serif}
.chalk .choice b{font-size:21px;min-width:34px;height:34px;border-width:2px}
.chalk .choice.right{outline:4px solid #ffeb62;animation:popin .4s backwards}
.ribbon{width:max-content;max-width:92%;padding:12px 30px;background:#ffdc46;color:#201935;border:0;top:88px}
.ribbon h2{font-size:38px;overflow-wrap:anywhere}
.votebar{display:flex;gap:14px;margin:10px auto;justify-content:center;flex-wrap:wrap}
.votebar b{background:#241532;color:white;padding:3px 10px;border-radius:12px}
.camera{overflow:hidden}.camera canvas{object-fit:contain}
.plate{position:absolute;transform:translate(-50%,-50%);white-space:nowrap;background:#fff9dd;color:#27192e;box-shadow:0 3px #21142e;border:3px solid #21142e;border-radius:11px;font:400 21px/1.1 'Lilita One',sans-serif;padding:4px 10px;max-width:183px;overflow:hidden;text-overflow:ellipsis}
.plate.ready{background:#9feeff}.plate.win{background:#7af7a9}
.caption{position:absolute;bottom:65px;left:50%;transform:translateX(-50%);font-size:23px;border-radius:12px;padding:6px 16px;background:#1c1834ec;color:white;animation:subtitle 4s forwards;pointer-events:none}
@keyframes subtitle{0%,85%{opacity:1}100%{opacity:0}}
@keyframes popin{from{opacity:0;scale:.82}70%{scale:1.03}}
.wheel{display:block;margin:0 auto 9px;width:112px;height:112px;background:repeating-conic-gradient(#6947eb 0deg 30deg,#ff616e 30deg 60deg,#4de8ac 60deg 90deg);border:6px solid;border-radius:50%;animation:spin 5s cubic-bezier(.17,.71,.11,1) forwards}
@keyframes spin{to{transform:rotate(1550deg)}}
.finals{position:absolute;inset:70px 0 60px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:15px}
.finals .report{width:1330px;font-size:22px}.report td,.report th{max-width:160px;overflow-wrap:anywhere;padding:6px}
.fallback{width:100%;display:grid;grid-template-columns:repeat(5,1fr);align-items:end;padding:300px 50px 75px;background:linear-gradient(#79d9cd 65%,#e5ac74 65%);height:100%;gap:10px}
.fallback>div{display:grid;justify-items:center;animation:nod 2.2s ease-in-out infinite alternate}
.fallback b{background:#fff6da;padding:9px 18px;border-radius:14px;font-size:20px}
.fallback img{height:125px}.fallback .raised{filter:drop-shadow(0 0 14px #ffeb39)}
@keyframes nod{from{transform:rotate(-3deg)}to{transform:translateY(-10px) rotate(3deg)}}
.controls,.controls.test{z-index:20;flex-wrap:nowrap;justify-content:flex-start;bottom:max(5px,env(safe-area-inset-bottom));width:max-content;overflow:auto;max-width:99vw;padding:5px;border-radius:16px;box-shadow:0 2px 10px #14072655}
.controls>*{flex:none;font-size:16px;min-height:33px;padding:5px 11px}
.tv.testing .status{bottom:54px;height:45px;font-size:18px}.tv.testing .caption{bottom:108px}
.tools{position:fixed;inset:0;z-index:40;background:#1d143481;display:grid;place-items:center}
.tools .box{max-height:92dvh;overflow:auto;width:min(580px,96vw);gap:10px}.tools label{display:flex;gap:10px;justify-content:space-between;align-items:center;width:100%}
.intro{position:fixed;inset:0;background:#241333;display:grid;place-items:center;overflow:hidden;z-index:9}
.intro canvas{width:min(100vw,177.778dvh);height:auto}.intro button{position:absolute;right:4vw;bottom:6vh}
.stage .lobbycard{position:absolute;left:50%;transform:translateX(-50%);top:76px;display:flex;align-items:center;justify-content:center;gap:27px;background:#fff9ec;border:4px solid;border-radius:20px;padding:10px 24px;max-width:94%;width:max-content}
.lobbycard .qr svg{width:182px}.me{width:46px;height:46px;border-radius:50%;vertical-align:middle;object-fit:cover;background:#fff}.me:not([src]){display:none}
.phone .box{width:100%}.screen .phone{padding-bottom:max(30px,env(safe-area-inset-bottom))}
@media(max-width:720px){.controls.test>*{font-size:14px;padding:5px 9px}.phone .choice{font-size:18px}.screen .box{max-width:100%}}
.keypad{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;width:min(100%,340px)}
.stage .plate{max-width:154px;font-size:19px;padding:4px 7px}
.stage .chalk{top:69px;padding:7px 17px;border-width:5px}
.chalk .quizline h2{font-size:28px}.chalk .quizline h2[dir=rtl]{font-size:26px}
.chalk .quizline{margin-bottom:8px}.chalk .choice.long{font-size:20px}
.tv.testing .caption{top:69px;bottom:auto;z-index:5}
.tv.testing .answer .caption{top:277px;font-size:19px}
.stage .caption{pointer-events:none;max-width:78%}
.stage .status em{max-width:1100px}
.tv.testing .answer .caption{top:268px}
.stage .plate{box-shadow:0 2px #27192e}
.stage .plate.win{font-size:18px}
.stage .plate[hidden]{display:none}
.tools .row{flex-wrap:wrap}
.phone .memory button{overflow-wrap:anywhere;padding:10px;font-size:20px}
@media(max-width:740px){.controls.test{justify-content:flex-start;overflow-x:auto}.controls.test>*{flex-shrink:0}}
`

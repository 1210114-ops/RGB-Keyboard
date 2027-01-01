// RGB Keyboard 1.0.0 - Jinsb tweak. Level B: non-interactive RGB overlay at keyboard area.
// Official KeyboardStyle is a built-in native tweak; no script API for key containers was
// documented in source_template, so per-key styling (level A) is NOT claimed.
(function(){ "use strict";
  const TAG="[RGBKeyboard]"; const dbg=(...a)=>{try{if(pref("debug"))log(TAG,...a)}catch(e){}};
  try{ if(globalThis.__rgbKeyboard){log(TAG,"already running");return;} globalThis.__rgbKeyboard=true; }catch(e){}
  const UIView=cls("UIView"),UIWindow=cls("UIWindow"),UIColor=cls("UIColor"),UIScreen=cls("UIScreen"),
        UIApplication=cls("UIApplication"),UIViewController=cls("UIViewController");
  if(!UIView||!UIWindow||!UIColor||!UIScreen||!UIApplication||!UIViewController){log(TAG,"class missing, exit");return;}
  const num=(k,d)=>{const n=Number(pref(k));return Number.isFinite(n)?n:d;};
  const bool=(k,d)=>{const v=pref(k);return v==null?d:!!v;};
  const parseHex=(s,f)=>{const m=/^#?([0-9a-fA-F]{6})$/.exec(String(s||"").trim());if(!m)return f;const n=parseInt(m[1],16);return[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255];};
  const hsl=(h,s,l)=>{h=((h%1)+1)%1;const f=n=>{const k=(n+h*12)%12;return l-s*Math.min(l,1-l)*Math.max(-1,Math.min(k-3,9-k,1));};return[f(0),f(8),f(4)];};
  const ui=(rgb,a)=>UIColor.colorWithRed_green_blue_alpha_(rgb[0],rgb[1],rgb[2],a);
  function scene(){let best=null,most=-1;try{for(const s of UIApplication.sharedApplication().connectedScenes().allObjects()){
    if(!s.isKindOfClass_(cls("UIWindowScene")))continue;
    const n=(s.activationState()===0?1:0)+(s.session().role()==="UIWindowSceneSessionRoleApplication"?2:0);
    if(n>most){most=n;best=s;}}}catch(e){}return best;}
  const screen=UIScreen.mainScreen().bounds(), SW=(device&&device.width)||screen[2], SH=(device&&device.height)||screen[3];
  const clear=UIColor.clearColor(), first=scene(), empty=UIWindow.alloc();
  const window=first?empty.initWithWindowScene_(first):empty.initWithFrame_(screen);
  const page=UIViewController.alloc().init();
  window.setFrame_(screen); window.setWindowLevel_(100000000); window.setBackgroundColor_(clear);
  window.setUserInteractionEnabled_(false); // never block typing / hit-testing
  page.view().setBackgroundColor_(clear); page.view().setUserInteractionEnabled_(false);
  window.setRootViewController_(page);
  const panel=UIView.alloc().init(); panel.setUserInteractionEnabled_(false); page.view().addSubview_(panel);
  const layer=panel.layer(); let stop=null,t0=Date.now(),running=false;
  function layout(){ const h=num("height",300), inset=num("inset",6);
    panel.setFrame_([inset,SH-h,inset>=0?SW-inset*2:SW,h]);
    try{ layer.setCornerRadius_(num("corner",24)); layer.setBorderWidth_(num("thickness",3));
      layer.setShadowRadius_(num("glow",16)); layer.setShadowOpacity_(0.9); layer.setShadowOffset_([0,0]);
      layer.setMasksToBounds_(false);}catch(e){dbg(String(e));} }
  function colorsAt(t){ const mode=String(pref("mode")||"Rainbow"), speed=num("speed",50)/50,
      dir=bool("reverse",false)?-1:1, P=parseHex(pref("primary"),[1,.18,.47]), S=parseHex(pref("secondary"),[0,.83,1]),
      phase=t*0.08*speed*dir; let rgb=P,a=1;
    if(mode==="Static")rgb=P;
    else if(mode==="Rainbow"||mode==="RainbowCycle")rgb=hsl(phase,1,.55);
    else if(mode==="RGBFlow"||mode==="CustomGradient"){const k=.5+.5*Math.sin(t*1.6*speed*dir);rgb=P.map((v,i)=>v+(S[i]-v)*k);}
    else if(mode==="Breathing"){rgb=P;a=.35+.65*(.5+.5*Math.sin(t*2.2*speed*dir));}
    else if(mode==="RainbowBreathing"){rgb=hsl(phase,1,.55);a=.35+.65*(.5+.5*Math.sin(t*2.2*speed*dir));}
    else if(mode==="Neon"){rgb=hsl(phase,1,.65);a=.85+.15*Math.sin(t*8*speed);}
    else if(mode==="DualColor"){rgb=(Math.floor(t*speed)%2===0)?P:S;}
    const b=num("brightness",100)/100; rgb=rgb.map(v=>Math.min(1,v*b));
    return{rgb,alpha:(num("opacity",85)/100)*a}; }
  function tick(){ if(!running)return; const{rgb,alpha}=colorsAt((Date.now()-t0)/1000);
    try{ layer.setBorderColor_(ui(rgb,alpha).CGColor()); layer.setShadowColor_(ui(rgb,1).CGColor());
      panel.setBackgroundColor_(ui(rgb,alpha*num("bgOpacity",18)/100)); }catch(e){dbg(String(e));} }
  function start(){ if(stop){stop();stop=null;} const on=bool("enabled",false);
    window.setHidden_(!on); if(!on){running=false;return;}
    layout(); running=true; t0=Date.now(); tick();
    if(bool("reduceMotion",false))return;
    stop=every(bool("lowPower",false)?0.25:0.05,tick); dbg("started",pref("mode")); }
  function cleanup(){ running=false; if(stop){stop();stop=null;}
    try{window.setHidden_(true);panel.removeFromSuperview();}catch(e){}
    try{globalThis.__rgbKeyboard=false;}catch(e){} }
  every(2,()=>{ if(!bool("enabled",false))return; try{
    const s=window.windowScene(),lost=!s||s.activationState()===-1;
    if(lost||window.isHidden()){const o=lost?scene():null;if(o)window.setWindowScene_(o);window.setHidden_(false);layout();}
  }catch(e){} });
  onPrefs(start); onSwitch(on=>{if(on)start();else cleanup();}); start();
  log(TAG,"loaded (level B overlay) on",device&&device.model);
})();

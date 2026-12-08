"use strict";
window.GardenAudio = (() => {
  let ctx, effects;
  let enabled = true;
  try { enabled = localStorage.getItem("garden-sound") !== "off"; } catch {}
  function tone(bus, at, hz, end, duration, gain, type="sine") {
    const osc=ctx.createOscillator(), env=ctx.createGain();
    osc.type=type; osc.frequency.setValueAtTime(hz,at); osc.frequency.exponentialRampToValueAtTime(end,at+duration);
    env.gain.setValueAtTime(.0001,at);env.gain.exponentialRampToValueAtTime(gain,at+Math.min(.045,duration/3));env.gain.exponentialRampToValueAtTime(.0001,at+duration);
    osc.connect(env).connect(bus);osc.start(at);osc.stop(at+duration+.01);
  }
  function open() {
    if(!ctx) {
      const Engine=window.AudioContext||window.webkitAudioContext;if(!Engine)return;
      ctx=new Engine();effects=ctx.createGain();effects.connect(ctx.destination);
      effects.gain.value=enabled?1:0;
    }
    if(ctx.state==="suspended")ctx.resume().catch(()=>{});
  }
  function toggle(){
    enabled=!enabled;
    open();
    if(ctx)effects.gain.setTargetAtTime(enabled?1:0,ctx.currentTime,.03);
    try{localStorage.setItem("garden-sound",enabled?"on":"off")}catch{}
  }
  function chirp() {
    if(!ctx||!enabled||document.hidden)return;
    const t=ctx.currentTime, base=2380+Math.random()*750;
    [0,.12,.32].forEach((d,i)=>tone(effects,t+d,base*(i===1?1.4:1),base*(i===1?.93:1.55),.085,.034));
  }
  function noise(kind){
    if(!ctx||!enabled)return;
    const rustle=kind==="bag", len=rustle?.28:.18, buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*len),ctx.sampleRate),data=buffer.getChannelData(0);
    for(let i=0;i<data.length;i++){const t=i/ctx.sampleRate;data[i]=(Math.random()*2-1)*Math.exp(-t*(rustle?9:18))*Math.pow(Math.sin(t*(rustle?42:118)),4)*.32}
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter();src.buffer=buffer;filter.type="bandpass";filter.frequency.value=rustle?1600:3400;src.connect(filter).connect(effects);src.start();
  }
  return {open,get enabled(){return enabled},toggle,noise,chirp};
})();

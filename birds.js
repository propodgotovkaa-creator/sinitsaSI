/* Animated cut-paper birds. Coordinates are local to the feet, facing right. */
(() => {
  'use strict';
  const navy = '#26314e', cream = '#fff6e4', coal = '#292d3e';
  const species = [
    {name:'Большая синица', back:'#a4944b', breast:'#f5b72d', cap:navy, wing:'#425172', tips:'#32405e', accent:'#d4dcea', face:cream, bib:navy, tail:'#394561', size:1, beat:8.2},
    {name:'Снегирь', back:'#a7a8b6', breast:'#ec6857', cap:'#252c43', wing:'#46506d', tips:'#323950', accent:'#e3dee4', face:'#ee715c', tail:'#393d56', size:1.08, beat:7},
    {name:'Домовый воробей', back:'#956448', breast:'#cebda8', cap:'#928b87', wing:'#995e40', tips:'#664a41', accent:'#e1c6a3', face:'#eee0c9', bib:'#413e42', tail:'#786254', size:.92, beat:8.6},
    {name:'Лазоревка', back:'#97a355', breast:'#f4ce52', cap:'#527aa2', wing:'#668ca9', tips:'#476687', accent:'#e5eaf1', face:cream, bib:'#345166', tail:'#5980a0', size:.83, beat:9.5},
    {name:'Свиристель', back:'#a98f85', breast:'#c5a79a', cap:'#ac9487', wing:'#665e70', tips:'#4f4c60', accent:'#ede0d9', face:'#c5ab9f', bib:'#333342', tail:'#5e5869', size:1.1, beat:6.9},
    {name:'Щегол', back:'#aa8469', breast:'#d8b695', cap:'#222e41', wing:'#3f4152', tips:'#34394a', accent:'#f8d044', face:'#fcf0d9', tail:'#3d4051', size:.88, beat:9.1}
  ];
  const rand = (a,b) => a + Math.random()*(b-a);
  const clamp = n => Math.min(1, Math.max(0,n));
  const mix = (a,b,t) => a+(b-a)*t;
  const between = (a,b,t) => ({x:mix(a.x,b.x,t),y:mix(a.y,b.y,t)});
  const paths = new Map();
  function shape(c, d, fill, stroke, width=1) {
    if (!paths.has(d)) paths.set(d,new Path2D(d));
    const p=paths.get(d);
    if (fill) {c.fillStyle=fill;c.fill(p);}
    if (stroke) {c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p);}
    return p;
  }
  function oval(c,x,y,rx,ry,clr,angle=0) {
    c.fillStyle=clr;c.beginPath();c.ellipse(x,y,rx,ry,angle,0,Math.PI*2);c.fill();
  }
  // Two rings of tiny scallops and rows of individual tapered feather marks.
  function plumes(c, clip, x,y, width, rows, color) {
    c.save();c.clip(clip);c.strokeStyle=color;c.fillStyle=color;c.lineWidth=.65;
    for(let row=0;row<rows;row++){
      const baseline=y+row*5;
      for(let col=0;col<width/4+1;col++){
        const px=x+col*4+(row%2)*2, py=baseline+1.7*Math.cos(col*.36);
        if(row%3===1){c.beginPath();c.moveTo(px-2,py-1);c.quadraticCurveTo(px,py+3.5,px+2,py-1.3);c.stroke();}
        else if(row%3===2) oval(c,px,py,.61,.65,color);
        else oval(c,px,py,.48,1.4,color,-.38);
      }
    }
    c.restore();
  }
  function tail(c,s,id,flight,phase){
    c.save();c.translate(-13,-13);
    c.rotate(flight?.39+phase*.09:-.12+phase*.035);
    for(let j=0;j<3;j++){
      c.save();c.rotate((j-1)*(flight?.12:.062));
      shape(c,'M 2 -2 Q -10 -1 -36 11 Q -39 14 -35 15 Q -21 12 3 1 Z',s.tail);
      shape(c,'M -32 12 Q -17 7 -4 2',null,s.accent,.52);
      for(let k=0;k<6;k++) oval(c,-31+3.9*k,12.8-1.35*k,.48,.55,cream);
      if(id===4)shape(c,'M -35.7 10.8 L -31.8 9.5 L -31.5 13.8 Q -39.6 16.5 -35.7 10.8Z','#edbe45');
      c.restore();
    }
    c.restore();
  }
  function foldedWing(c,s,id){
    c.save();c.translate(-2,-23);
    shape(c,'M 9 2 Q 7 -2 2 -2 Q -9 -3 -14 2 Q -21 8 -32 11 Q -34 15 -28 15 Q -9 13 4 9 Q 10 7 9 2Z',s.tips);
    for(let i=0;i<4;i++){
      const x=-30+i*3.8,y=13-i*.4;
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(-12,11-i,1,5-i*.6);c.strokeStyle=s.accent;c.lineWidth=.52;c.stroke();
      for(let j=0;j<4;j++)oval(c,x+j*2.6,y-j*.49,.38,.45,cream);
    }
    const cover=shape(c,'M 8 0 Q 2 -6 -9 -2 Q -13 0 -17 4 Q -14 9 -3 10 Q 4 11 8 4Z',s.wing);
    plumes(c,cover,-19,-4,30,3,s.accent);
    shape(c,'M -17 4 Q -9 10 1 8 L -1 10 Q -12 12 -18 6Z',s.accent);
    if(id===4){oval(c,-10,8,2.5,.95,'#d65043',-.3);oval(c,-14,8.7,1.8,.8,'#d65043',-.3);}
    c.restore();
  }
  // Wing surface is foreshortened through midstroke. Each primary feather
  // has its own trailing edge; tips fan apart as the downstroke opens.
  function openWing(c,s,phase,far){
    const lift=Math.sin(phase);
    c.save();c.translate(far?1.5:-2,-23);
    const span=(far?-.81:-1);
    c.transform(span*(.8+Math.abs(lift)*.2),-.22,far?.38:-.25,-lift*(far? .84:1),0,0);
    for(let i=0;i<8;i++){
      const a=(i/7)*1.05+.10, reach=38-i*.76;
      c.save();c.rotate(-a);
      c.beginPath();c.moveTo(-1,0);c.quadraticCurveTo(-3,reach*.65,-1,reach-1);
      c.bezierCurveTo(0,reach+2.8,2.5,reach+2,3.2,reach-1);
      c.quadraticCurveTo(6,reach*.52,4,4);c.closePath();
      c.fillStyle=s.tips;c.fill();
      c.strokeStyle=s.accent;c.lineWidth=.44;c.beginPath();c.moveTo(1.2,reach-3);c.lineTo(2.5,9);c.stroke();
      for(let j=0;j<4;j++)oval(c,.4,reach-3.4-j*2.8,.48,.68,cream);
      c.restore();
    }
    const covert=shape(c,'M -2 -1 Q -3 8 -1 21 Q 4 24 8 21 Q 13 21 16 16 Q 22 15 22 10 Q 20 3 3 -2Z',s.wing);
    plumes(c,covert,-4,1,30,5,s.accent);
    shape(c,'M 0 18 Q 4 21 8 17 Q 13 19 15 14 Q 20 15 21 10',null,s.accent,1.3);
    c.restore();
  }
  function head(c,s,id,turn,blink,peck){
    c.save();c.translate(8,-28);c.rotate(turn*.14+peck*.50);c.scale(1-Math.abs(turn)*.14,1);
    shape(c,'M -8 7 Q -12 2 -10 -5 Q -8 -14 1 -14 Q 10 -14 13 -6 Q 16 1 8 7 Q 3 11 -2 12Z',s.cap);
    if(id===4)shape(c,'M -7 -4 Q -13 -10 -17 -20 Q -5 -16 2 -11 Z',s.cap);
    if(id===2)shape(c,'M -11 1 Q -8 -7 -4 -8 L 0 -4 -4 4Z','#884f35');
    if(id===3)shape(c,'M -10 -2 Q -4 -11 9 -8 L 12 -5 Q 0 -8 -9 2Z',cream);
    const cheek=shape(c,'M -6 0 Q 0 -5 8 -4 Q 14 -3 11 2 Q 9 7 2 8 Q -3 7 -6 0Z',s.face);
    plumes(c,cheek,-6,0,20,2,id===1?'#f99179':'#fff5df');
    if(s.bib)shape(c,'M 11 2 Q 9 8 3 8 L -1 11 1 17 Q 7 12 11 8Z',s.bib);
    if(id===3||id===4)shape(c,'M -10 -2 Q -1 -5 12 -6 L 13 -3 Q -1 -1 -8 0Z',id===4?coal:'#384e68');
    if(id===5)shape(c,'M 6 -10 Q 13 -9 14 -4 Q 16 1 10 5 L 6 3 Q 10 -3 6 -10Z','#dd5643');
    shape(c,'M 12 -5 L 20 -3.5 12 0Z',id===5?'#dbb6a3':'#3a4150');
    shape(c,'M 13 -3 L 19 -3.5 13 -4.7Z','#85828a');
    if(blink){shape(c,'M 5 -5 Q 7 -3.8 9 -5.3',null,coal,.94);}
    else {oval(c,7,-5.7,1.83,1.9,'#ccbcb0');oval(c,7.2,-5.8,1.48,1.58,'#171d2c');oval(c,7.65,-6.35,.43,.48,'#fff9ee');}
    c.restore();
  }
  function paintBird(c,b,time,motion){
    const s=species[b.id], {flight,tilt,wing,hop,peck,turn,blink}=motion;
    const breath=Math.sin(time*2.2+b.phase);
    c.save();c.scale(b.dir,1);
    // Perching toes grip a narrow branch; legs fold against the belly in flight.
    if(!flight){
      c.save();c.translate(0,-hop);
      shape(c,'M -6 -10 L -7 -3 -10 -.5 M -7 -3 Q -4 -2 -4 0 M 5 -9 L 3 -3 0 0 M 3 -3 Q 7 -3 7 -.4',null,coal,1.25);c.restore();
    }
    c.translate(0,-hop+breath*.15);
    c.translate(0,-6);c.rotate(tilt+peck*.79);c.translate(0,6);c.scale(1,1+.009*breath);
    tail(c,s,b.id,flight,breath);
    if(flight)openWing(c,s,wing-.31,true);
    const body=shape(c,'M -23 -15 Q -24 -21 -14 -26 Q -4 -31 7 -28 Q 18 -26 18 -15 Q 20 -5 9 -3 Q -4 0 -17 -8Z',s.breast);
    plumes(c,body,-25,-24,51,5,cream);
    const back=shape(c,'M -23 -13 Q -25 -24 -11 -29 Q 0 -33 8 -28 Q 7 -20 -3 -18 Q -14 -15 -23 -13Z',s.back);
    plumes(c,back,-23,-29,37,3,'#e9dbc0');
    head(c,s,b.id,turn,blink,peck);
    if(flight)openWing(c,s,wing,false);else foldedWing(c,s,b.id);
    c.restore();
  }
  let host,canvas,ctx,observer,frame,active=false,birds=[],seedCount=0,last=0;
  const slots=[{x:82,y:43},{x:17,y:40},{x:84,y:65},{x:10,y:66},{x:67,y:12},{x:8,y:37}];
  let feeder={x:55,y:60.9}, meal=null, seedImage;
  const kernelOffsets=[[-1.7,-.15,-.32],[.1,-.27,.17],[-.65,.28,.31],[1.5,.2,-.19]];
  function birdScale(){return Math.max(.64,Math.min(1.8,Math.min(width/640,height/400)*1.12));}
  let width=0,height=0;
  function resize(){
    if(!host)return;
    width=host.clientWidth;height=host.clientHeight;
    const dpr=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  function mount(){
    host=document.getElementById('flock');
    seedImage=document.querySelector('#kernelArt img');
    if(!host)return false;
    if(!canvas || canvas.parentNode!==host){
      canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');
      canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
      host.style.pointerEvents='none';host.appendChild(canvas);
      ctx=canvas.getContext('2d');
      if(window.ResizeObserver){observer?.disconnect();observer=new ResizeObserver(resize);observer.observe(host);}
      else window.addEventListener('resize',resize);
    }
    return true;
  }
  function destination(idx){
    if(idx>=slots.length&&meal){
      const [dx,dy]=kernelOffsets[Math.max(0,meal.left-1)];
      const unit=birdScale()*meal.bird.size;
      return {x:meal.x+dx-100*30*unit/Math.max(width,1),y:feeder.y+dy-100*2.5*unit/Math.max(height,1)};
    }
    return slots[idx];
  }
  function makeBird(id){
    return {id,slot:id,pt:{...slots[id]},phase:rand(0,6.29),dir:id%2?1:-1,
      size:species[id].size*rand(.96,1.03),flight:null,due:performance.now()+rand(1800,3800),
      action:0,actionAt:0};
  }
  function launch(b,to,now,from=b.pt){
    const end=destination(to), dist=Math.hypot(end.x-from.x,(end.y-from.y)*.73);
    const duration=Math.min(1720,Math.max(540,dist*18+rand(170,330)));
    b.flight={from:{...from},to:{...end},at:now,duration,arc:Math.min(22,4+dist*.22),swoop:rand(-2,2)};
    b.dir=end.x>=from.x?1:-1;b.slot=to;
  }
  function vacant(start,end){
    const holes=[];
    for(let i=start;i<end;i++)if(meal?.home!==i&&!birds.some(b=>b.slot===i))holes.push(i);
    return holes.length?holes[Math.floor(Math.random()*holes.length)]:null;
  }
  function act(b,now){
    const branch=vacant(0,slots.length);
    if(!meal && seedCount>0 && branch!==null && Math.random()<.22){launch(b,branch,now);return;}
    b.action=Math.floor(rand(1,4));b.actionAt=now;b.due=now+rand(1800,5200);
    if(b.action===3)b.dir*=-1;
  }
  function draw(now){
    if(!active)return;
    frame=requestAnimationFrame(draw);
    if(now-last<21)return;last=now;
    ctx.clearRect(0,0,width,height);
    if(!width||!height)return;
    const scale=birdScale();
    if(meal && meal.left){
      const elapsed=now-meal.dropAt;
      for(let i=0;i<meal.left;i++){
        const [dx,dy,angle]=kernelOffsets[i], progress=clamp((elapsed-i*42)/430);
        const x=mix(meal.from.x+dx*1.4,meal.x+dx,progress);
        const y=mix(meal.from.y,feeder.y+dy,progress*progress)-1.7*Math.sin(Math.PI*progress);
        const len=Math.max(8,Math.min(22,width*.014))*(1.5-.5*progress);
        ctx.save();ctx.translate(width*x/100,height*y/100);
        ctx.rotate(angle+(1-progress)*(i%2?-.95:.8));
        if(seedImage?.naturalWidth)ctx.drawImage(seedImage,-len/2,-len*.18,len,len*.36);
        ctx.restore();
      }
      if(elapsed>=560&&!meal.settled){meal.settled=true;meal.onImpact();}
    }
    for(const b of birds){
      if(!b.flight && b!==meal?.bird && now>b.due)act(b,now);
      const t=now/1000, m={flight:false,wing:0,tilt:0,hop:0,peck:0,turn:0,blink:false};
      if(b.flight){
        const f=b.flight,progress=clamp((now-f.at)/f.duration);
        const u=progress*progress*(3-2*progress);
        b.pt=between(f.from,f.to,u);b.pt.y-=4*f.arc*u*(1-u)+f.swoop*Math.sin(2*Math.PI*u);
        m.flight=progress<.96;
        m.wing=(now-f.at)*Math.PI*2*species[b.id].beat/1000+b.phase;
        m.tilt=-.31+.37*progress+.06*Math.cos(m.wing);
        if(progress>=1){
          b.flight=null;b.action=2;b.actionAt=now;b.due=now+rand(2200,5200);
          if (meal?.bird===b) {
            if(meal.phase==='approach'){
              meal.phase='eat';meal.at=now;b.dir=1;
            }else if(meal.phase==='return'){
              const landed=meal.landed;meal=null;landed();
            }
          }
        }
      }else{
        const a=t+b.phase, elapsed=now-b.actionAt;
        m.turn=.55*Math.sin(a*1.45)+.33*Math.sin(a*2.1);
        m.blink=(now+b.phase*940)%(3180+b.id*271)<95;
        if(meal?.bird===b && meal.phase==='eat'){
          const beats=(now-meal.at)/510;
          b.pt=destination(slots.length);
          m.turn=0;m.peck=Math.pow(Math.sin(Math.PI*Math.min(4,beats)),4);
          meal.left=Math.max(0,4-Math.floor(beats+.5));
          if(beats>=4){meal.phase='return';launch(b,meal.home,now);}
        }else if(b.action===2 && elapsed<540){
          m.hop=4*Math.abs(Math.sin(elapsed*Math.PI*2/540))*(1-elapsed/610);
        }else if(b.action===1 && elapsed<750){
          m.turn+=.85*Math.sin(elapsed*Math.PI/750);
        }
      }
      ctx.save();ctx.translate(width*b.pt.x/100,height*b.pt.y/100);
      ctx.scale(scale*b.size,scale*b.size);paintBird(ctx,b,t,m);ctx.restore();
    }
  }
  function clear(){
    cancelAnimationFrame(frame);active=false;birds=[];meal=null;seedCount=0;last=0;
    if(ctx)ctx.clearRect(0,0,width,height);
  }
  function start(){
    clear();if(!mount())return;host.hidden=false;resize();active=true;
    birds=[makeBird(0)];frame=requestAnimationFrame(draw);
  }
  function feed(n,landed,point,onImpact=()=>{}){
    if(!active || meal)return;
    seedCount=n;
    const now=performance.now();
    let bird;
    if(birds.length<species.length && n>1){
      const home=vacant(0,slots.length);
      bird=makeBird(birds.length);bird.slot=home;bird.pt={x:bird.id%2?-8:108,y:rand(15,35)};
      birds.push(bird);
    }else{
      const perched=birds.filter(b=>!b.flight);
      const pool=perched.length?perched:birds;
      bird=pool[(n-1)%pool.length];
    }
    const from=point||{x:feeder.x,y:feeder.y-12};
    meal={bird,home:bird.slot,left:4,phase:'approach',landed,onImpact,from,dropAt:now,
      settled:false,x:Math.max(49,Math.min(59.3,from.x))};
    launch(bird,slots.length,now);
    return species[bird.id].name;
  }
  window.Flock={
    start,feed,reset:start,menu(){clear();if(host)host.hidden=true;},
    setPerches(points,bowl){
      if(Array.isArray(points)&&points.length>=6&&points.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)))
        slots.splice(0,slots.length,...points.map(p=>({...p})));
      if(bowl&&Number.isFinite(bowl.x)&&Number.isFinite(bowl.y))feeder={...bowl};
      for(const b of birds){b.flight=null;b.slot=Math.min(b.slot,slots.length+1);b.pt={...destination(b.slot)};}
    },
    get names(){return birds.map(b=>species[b.id].name);}
  };
})();

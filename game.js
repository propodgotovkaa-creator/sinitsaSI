"use strict";
(() => {
const $=id=>document.getElementById(id);
const messages={bag:"Нажми на мешочек",card:"Назови картинку три раза",seeds:"Перенеси семечки в кормушку",feeding:"Посмотри, как птица клюёт",done:"Все птицы в сборе"};
const audio=window.GardenAudio, flock=window.Flock;
let phase="menu", deck=[], done=0, pointer=null, picked=false, noteTimer, lastDeck="";
function shuffle(list){const a=list.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function makeDeck(mode){
  const groups=window.WORDS.map(shuffle);
  const deck=mode===4?shuffle(groups.flatMap(group=>group.slice(0,3))):groups[mode];
  if(deck.map(w=>w.word).join()===lastDeck)deck.push(deck.shift());
  lastDeck=deck.map(w=>w.word).join();return deck;
}
function say(text){$("live").textContent=text}
function notice(text){clearTimeout(noteTimer);$("notice").textContent=text;if(text)noteTimer=setTimeout(()=>{$("notice").textContent=""},2700)}
function render(){
  $("count").textContent=done+" из "+deck.length;const progress=document.querySelector("progress");progress.max=deck.length;progress.value=done;
  $("stage").textContent="Этап "+Math.min(4,Math.floor(done/3)+1)+" из 4";
  $("task").textContent=messages[phase]||"";$("bag").disabled=phase!=="bag";$("bag").hidden=phase==="done";
  $("card").hidden=phase!=="card";$("seeds").hidden=phase!=="seeds";
  $("target").disabled=phase!=="seeds";$("target").classList.toggle("ready",phase==="seeds");
  $("skySun").classList.toggle("on",done>=9);
  $("world").classList.toggle("final",phase==="done");say(messages[phase]||"");
}
function resetPointer(){pointer=null;picked=false;$("seeds").style.transform="";$("seeds").classList.remove("dragging")}
function start(){
  resetPointer();notice("");done=0;deck=makeDeck(Number($("position").value));phase="bag";
  $("finish").hidden=true;$("showFinish").hidden=true;
  $("menu").hidden=true;$("game").hidden=false;$("leave").hidden=false;$("settings").open=false;
  audio.open();flock.start();render();$("bag").focus({preventScroll:true});
}
function feed(point){
  if(phase!=="seeds")return;
  resetPointer();phase="feeding";render();
  const name=flock.feed(done+1,()=>{
    done++;phase=done===deck.length?"done":"bag";render();audio.chirp();
    if(phase==="done"){$("finish").hidden=false;$("observe").focus({preventScroll:true})}
    else $("bag").focus({preventScroll:true});
  },point,()=>audio.noise("feed"));
  notice(name);
}
$("again").onclick=start;
function showMenu(){
  resetPointer();notice("");flock.menu();phase="menu";done=0;
  $("game").hidden=true;$("menu").hidden=false;$("settings").open=false;$("leave").hidden=true;
  $("play").focus({preventScroll:true});
}
$("play").onclick=start;$("leave").onclick=showMenu;$("endMenu").onclick=showMenu;
const full=$("full");
if(!document.fullscreenEnabled)full.hidden=true;
full.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();$("settings").open=false}catch{notice("Игра занимает всё окно")}};
document.addEventListener("fullscreenchange",()=>{full.textContent=document.fullscreenElement?"Выйти из полного экрана":"На весь экран"});
document.addEventListener("pointerdown",e=>{if(!$("settings").contains(e.target))$("settings").open=false});
$("observe").onclick=()=>{$("finish").hidden=true;$("showFinish").hidden=false;$("showFinish").focus()};$("showFinish").onclick=start;
$("bag").onclick=()=>{if(phase!=="bag")return;audio.open();audio.noise("bag");const item=deck[done];$("object").src=item.img;$("word").textContent=item.word;phase="card";render();$("card").focus({preventScroll:true});say(item.word+". Назови три раза и нажми на карточку.")};
$("card").onclick=()=>{if(phase!=="card")return;phase="seeds";render();$("seeds").focus({preventScroll:true})};
const seeds=$("seeds");
seeds.onpointerdown=e=>{if(phase!=="seeds"||pointer||!e.isPrimary||e.button!==0)return;pointer={id:e.pointerId,x:e.clientX,y:e.clientY};seeds.setPointerCapture(e.pointerId);seeds.classList.add("dragging");};
seeds.onpointermove=e=>{if(pointer?.id===e.pointerId)seeds.style.transform="translate("+(e.clientX-pointer.x)+"px,"+(e.clientY-pointer.y)+"px)"};
seeds.onpointerup=e=>{
  if(pointer?.id!==e.pointerId)return;
  const r=$("target").getBoundingClientRect(),moved=Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>7;
  const art=$("kernelArt").getBoundingClientRect();
  const contains=(x,y)=>x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom;
  const center={x:art.left+art.width/2,y:art.top+art.height/2};
  const inside=contains(e.clientX,e.clientY)||contains(center.x,center.y);
  const world=$("world").getBoundingClientRect();
  const point={x:(center.x-world.left)*100/world.width,y:(center.y-world.top)*100/world.height};
  resetPointer();if(inside)feed(point);else if(!moved){picked=true;say("Теперь выбери кормушку")}else notice("Попробуй положить семечки в кормушку");
};
seeds.onpointercancel=resetPointer;seeds.onlostpointercapture=()=>{if(pointer)resetPointer()};
seeds.onclick=e=>{if(!e.detail&&phase==="seeds"){picked=true;$("target").focus();say("Нажми Enter, чтобы покормить птиц")}};
$("target").onclick=()=>{if(picked)feed()};
function updateSoundButton(){
  $("sound").setAttribute("aria-pressed",audio.enabled);
  $("sound").title=audio.enabled?"Выключить звуки":"Включить звуки";
}
$("sound").onclick=()=>{audio.toggle();updateSoundButton()};
updateSoundButton();
let lastChirp=0,lastDraw=0;
const gameSnow=document.querySelector("canvas.snow"),menuSnow=$("menuSnow");
const particles=Array.from({length:90},()=>[Math.random(),Math.random(),Math.random()]);
function swayTwig(ctx,w,h,time,flip){
  ctx.save();ctx.translate(flip?w:0,0);const size=Math.min(w/950,h/500);ctx.scale((flip?-1:1)*size,size);ctx.rotate(.025*Math.sin(time*.68+(flip?2:0)));
  ctx.strokeStyle="#645346";ctx.lineWidth=3;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(-10,0);ctx.quadraticCurveTo(30,22,90,46);ctx.stroke();
  for(let i=0;i<23;i++){const x=i*3.7,y=x*.52;ctx.strokeStyle=i%2?"#617763":"#809580";ctx.lineWidth=1.7;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+7,y+14-i*.23);ctx.moveTo(x,y);ctx.lineTo(x+14-i*.22,y-4);ctx.stroke()}
  ctx.restore();
}
function frame(t){
  if(!document.hidden&&t-lastDraw>=32){
    lastDraw=t;
    const canvas=phase==="menu"?menuSnow:gameSnow,ctx=canvas.getContext("2d");
    const w=canvas.clientWidth,h=canvas.clientHeight;if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    ctx.clearRect(0,0,w,h);
    const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches, time=reduced?0:t/1000;
    if(phase!=="menu"){swayTwig(ctx,w,h,time,false);swayTwig(ctx,w,h,time,true)}
    const n=done>=6?85:35;
    for(let i=0;i<n;i++){const [x,y,z]=particles[i];ctx.fillStyle=done>=9&&i%4===0?"rgba(255,246,198,.9)":"rgba(255,255,255,.8)";ctx.beginPath();ctx.arc(((x*w+Math.sin(time*.42+i)*9+w)%w),((y*h+time*(9+z*20))%Math.max(1,h)),1+z*1.8,0,Math.PI*2);ctx.fill()}
    if(phase!=="menu"&&t-lastChirp>9000){lastChirp=t+Math.random()*4300;audio.chirp()}
  }
  requestAnimationFrame(frame)
}
function updateMenuCount(){
  const mode=Number($("position").value);
  const total=mode===4?12:window.WORDS[mode].length;
  $("roundInfo").textContent=total+" слов · 4 этапа";
}
$("position").onchange=updateMenuCount;
updateMenuCount();
requestAnimationFrame(frame);
})();

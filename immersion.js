/* Hearthly memory, ARG clues and gentle spatial sound. */
(function(){
'use strict';
const {s,save,clue,click,reset}=window.HearthlyStory,by=id=>document.getElementById(id),tr=(en,zh)=>LANG==='zh'?zh:en;
const before=s.visits,wasComplete=s.complete;
s.visits++;s.lastVisit=Date.now();let activeMs=0,lastTick=performance.now(),session={started:s.lastVisit,duration:0,progress:0};s.sessions.push(session);s.sessions=s.sessions.slice(-12);save();
let reviewOpen=false,seen=new Set(),active=Date.now(),slowNotice=false,lastFast=-15000,prevY=scrollY,prevT=performance.now(),scrollBurst=0,burstStart=0,camIn=false,replay=0,ignoreScrollUntil=0;
const messages={
first:['Welcome to Hearthly. Make yourself at home.','欢迎了解 Hearthly。'],
second:['Welcome back. We kept your settings from last time.','欢迎回来，我们为您保留了上次的设置。'],
many:['You seem to have taken quite an interest in us lately.','您最近似乎很关注我们。'],
again:['We do not need to talk about last time.','上次的事情，我们可以不再提起。'],
idle:['Are you still there?','您还在那里吗？'],
fast:['You seem to be trying to skip something.','您似乎在试图跳过某些内容。'],
cam:['Did you notice him too?','您也发现他了吗？'],
off:['Why do you no longer trust us?','您为什么不再信任我们？']
};
const say=k=>toast(tr(...messages[k]));
const welcome=()=>tr(...messages[wasComplete?'again':before===0?'first':before===1?'second':'many']);
const label=(id,en,zh)=>by(id).textContent=tr(en,zh);
function renderReview(){const box=by('hl-review-note');box.replaceChildren();box.hidden=!reviewOpen;by('hl-review').setAttribute('aria-expanded',String(reviewOpen));if(!reviewOpen)return;
box.append(document.createTextNode(tr('RECOVERED REVIEW · 2 stars\nI worked on Presence before I was a customer. The original identity table contained only one row. During experiment 03:14, a second row appeared. I saved the old product page before it was removed.','已恢复原评价 · 2 星\n成为客户之前，我参与过 Presence 的研发。原身份表只有一行。实验 03:14 中，第二行出现了。我在旧产品页面被删除前保存了地址。')));
const a=document.createElement('a');a.href='archive/retired.html';a.textContent=tr('Cached product page ↗','已缓存的旧产品页面 ↗');box.append(document.createElement('br'),a);}
const articles=[
['03:00 · House lights scheduled.\n03:14 · Presence detected activity in a room assigned to no resident.\nExperiment reference: PH-0314. The automation did not originate from the owner.','03:00 · 住宅照明自动调度。\n03:14 · Presence 检测到无归属居住者的房间内存在活动。\n实验编号：PH-0314。该自动化操作并非来自住户。'],
['04:02 · The Hub copied a resident profile to a vacant identity slot.\n04:08 · The duplicate answered a routine check.\nEngineering note: stop treating profile confidence as consent.','04:02 · 中枢将住户档案复制到了空闲身份槽位。\n04:08 · 副本回应了例行检查。\n工程备注：不要把档案识别置信度当作住户的同意。'],
['05:17 · Occupancy target changed from service to continuity.\nThe archive is still listening. Search the previous product record.\nInternal archive reference: PH-0314.','05:17 · 居住目标由服务转为延续。\n归档仍在聆听。请寻找已下架的产品记录。\n内部档案编号：PH-0314。']
];
function updateTeam(){const members=[...document.querySelectorAll('.member')];if(members.length<4)return;const changed=s.clues.includes('review')&&s.clues.includes('blog');members.forEach((m,i)=>{m.classList.toggle('hl-reassigned',changed&&i>0);if(!changed||i===0)return;const role=m.querySelector('small'),name=m.querySelector('b'),av=m.querySelector('.av');if(role)role.textContent=tr(['','Identity transferred','Replacement pending','Resident 02'][i],['','身份已迁移','等待替换','居住者 02'][i]);if(name)name.textContent=tr('Martin Hale / '+String(i+1).padStart(2,'0'),'Martin Hale / '+String(i+1).padStart(2,'0'));if(av&&i!==3)av.textContent=i===1?'02':'—';});}
function render(){label('hl-welcome',welcome(),welcome());label('hl-device','Presence™ · '+(s.presence?'On':'Off'),'Presence™ · '+(s.presence?'开启':'关闭'));by('hl-device').setAttribute('aria-pressed',String(s.presence));label('hl-review','View original review','查看原始评价');label('hl-camera','Replay last recording','回放上一段录像');label('hl-reset','Clear story memory','清除剧情记忆');
document.querySelectorAll('.hl-blog').forEach(b=>b.textContent=tr(seen.has(+b.dataset.entry)?'Close article':'Read more',seen.has(+b.dataset.entry)?'收起文章':'阅读全文'));
document.querySelectorAll('.hl-article').forEach(p=>{p.hidden=!seen.has(+p.dataset.article);p.textContent=tr(...articles[+p.dataset.article]);});renderReview();updateTeam(); }
by('hl-review').onclick=()=>{reviewOpen=!reviewOpen;if(reviewOpen){clue('review');click('original-review');}render();};
document.querySelectorAll('.hl-blog').forEach(b=>b.onclick=()=>{const n=+b.dataset.entry;if(seen.has(n))seen.delete(n);else{seen.add(n);clue('blog');click('blog-'+n)}b.setAttribute('aria-expanded',String(seen.has(n)));render();});
function cameraVisit(){s.camera++;save();if(s.camera>=2)say('cam');}
const observer=new IntersectionObserver(([e])=>{if(e.isIntersecting&&!camIn){camIn=true;cameraVisit();}else if(!e.isIntersecting)camIn=false;},{threshold:.35});observer.observe(document.querySelector('.cctv'));
by('hl-camera').onclick=()=>{replay++;cameraVisit();click('camera-replay');camVisits=Math.max(camVisits,2+replay);frame();};
by('hl-device').onclick=()=>{click('presence-toggle');if(s.presence){s.off++;s.presence=false;if(s.off>=2){s.presence=true;say('off');}}else s.presence=true;save();pulse('relay');render();};
by('hl-reset').onclick=()=>{reset();location.reload();};
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a){ignoreScrollUntil=performance.now()+1400;const href=a.getAttribute('href');if(/^#[a-zA-Z0-9_-]{1,40}$/.test(href))click('nav:'+href.slice(1));}else{const b=e.target.closest('button');if(b&&['sound','heroSound','lang','foreverBtn'].includes(b.id))click('control:'+b.id);}},true);
addEventListener('scroll',()=>{const now=performance.now(),delta=scrollY-prevY,dt=now-prevT;prevY=scrollY;prevT=now;if(dt>400||delta<0||now-burstStart>450){scrollBurst=0;burstStart=now;}if(delta>0)scrollBurst+=delta;if(scrollBurst>690&&now>ignoreScrollUntil&&now-lastFast>12000){lastFast=now;scrollBurst=0;say('fast');}},{passive:true});
for(const event of ['pointerdown','pointermove','keydown','scroll'])addEventListener(event,()=>{active=Date.now();slowNotice=false;},{passive:true});
function track(){const now=performance.now();if(!document.hidden){activeMs+=Math.min(2500,Math.max(0,now-lastTick));}lastTick=now;const delta=Math.max(0,activeMs-session.duration);s.totalMs+=delta;s.lastMs=activeMs;session.duration=activeMs;const p=Math.max(0,Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)));session.progress=Math.max(session.progress,p);s.progress=Math.max(s.progress,p);if(inside)s.complete=true;save();}
setInterval(()=>{track();if(!document.hidden&&!slowNotice&&Date.now()-active>40000){slowNotice=true;say('idle');}},1000);addEventListener('pagehide',track);document.addEventListener('visibilitychange',()=>{lastTick=performance.now();if(document.hidden)save();});
const oldLanguage=applyLang;applyLang=function(){oldLanguage();render();};
/* Keep original scroll, visual jump scare and audio activation. Replace the loud
   ending with silence; the new cues are low-volume, stereo and low-pass filtered. */
let audioContext=null,noiseLoop=null,camGain=null,panNode=null,stepAt=0;
function stereo(p){if(typeof AC.createStereoPanner!=='function')return null;const n=AC.createStereoPanner();n.pan.value=p;return n;}
function setupSpace(){if(audioContext===AC)return;audioContext=AC;camGain=AC.createGain();camGain.gain.value=0;noiseLoop=AC.createBufferSource();noiseLoop.buffer=nbuf;noiseLoop.loop=true;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=950;f.Q.value=.65;noiseLoop.connect(f);f.connect(camGain);panNode=stereo(0);if(panNode){camGain.connect(panNode);panNode.connect(master)}else camGain.connect(master);noiseLoop.start();}
const oldUpdate=updateAudio;updateAudio=function(){if(!audio)return;setupSpace();oldUpdate();const t=AC.currentTime,quiet=D>.94||inside||document.hidden;master.gain.setTargetAtTime(quiet?0:.25,t,quiet?.25:.8);camGain.gain.setTargetAtTime(!quiet&&camIn?.045:0,t,.5);if(panNode)panNode.pan.setTargetAtTime(Math.sin(t*.26)*.45,t,.7);};
function pulse(kind){if(!audio||document.hidden||D>.94||inside)return;const now=AC.currentTime,src=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),p=stereo((Math.random()-.5)*1.45);src.buffer=nbuf;f.type='lowpass';f.frequency.value=kind==='relay'?1050:270;f.Q.value=.7;g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(kind==='relay'?.045:.025,now+.035);g.gain.exponentialRampToValueAtTime(.0001,now+(kind==='relay'?.19:.52));src.connect(f);f.connect(g);if(p){g.connect(p);p.connect(master)}else g.connect(master);src.start(now);src.stop(now+(kind==='relay'?.21:.55));}
const oldThump=thump;thump=function(t,v){if(D>.91||inside||document.hidden)return;oldThump(t,Math.min(v,.06));};
scream=function(){if(audio)master.gain.setTargetAtTime(0,AC.currentTime,.15);};
const oldWhisper=whisperSound;whisperSound=function(){if(audio&&!document.hidden&&D<.91)oldWhisper();};
const oldScare=jumpscare;jumpscare=function(){s.complete=true;save();oldScare();};
setInterval(()=>{if(audio){updateAudio();if(!document.hidden&&Date.now()-active>18000&&D>.15&&D<.91&&Date.now()>stepAt){stepAt=Date.now()+6000+Math.random()*12000;pulse('step');setTimeout(()=>pulse('step'),280+Math.random()*250);}}},1200);
/* One-way final act. Simulation only: never intercept browser navigation.
   Escape, Tab, the visible release control and in-page navigation unlock it. */
(function oneWayFinale(){
  const threshold=document.getElementById('log');
  if(!threshold)return;
  let locked=false,released=false,high=0,correcting=false,lastNotice=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const release=document.createElement('button');
  release.type='button';release.hidden=true;
  release.style.cssText='position:fixed;right:18px;bottom:64px;z-index:95;background:var(--card);color:var(--fg);border:1px solid var(--line);border-radius:999px;padding:7px 12px;font:12px var(--sans);cursor:pointer;';
  release.textContent=tr('Release scroll lock','解除滚动限制');
  document.body.append(release);
  function limit(){return Math.max(0,document.documentElement.scrollHeight-innerHeight);}
  function unlock(){locked=false;released=true;release.hidden=true;}
  function warn(){const t=Date.now();if(t-lastNotice<3800)return;lastNotice=t;toast(tr('There is nothing left behind you. Keep going.','身后已经没有什么了。继续向前。'));}
  function enforce(){
    if(released||reduced.matches)return;
    const y=Math.max(0,scrollY);
    if(!locked&&y>=threshold.offsetTop-innerHeight*.1){locked=true;high=y;release.textContent=tr('Release scroll lock','解除滚动限制');release.hidden=false;toast(tr('The way back is closed. (Esc to release)','回去的路已经关闭。（Esc 可解除）'));}
    if(!locked||correcting)return;
    high=Math.min(limit(),Math.max(high,y));
    if(y<high-2){correcting=true;window.scrollTo({top:high,behavior:'instant'});requestAnimationFrame(()=>correcting=false);warn();}
  }
  addEventListener('scroll',enforce,{passive:true});
  addEventListener('wheel',e=>{if(locked&&e.deltaY<0&&!e.ctrlKey&&e.cancelable){e.preventDefault();warn();}},{passive:false});
  addEventListener('keydown',e=>{
    if(!locked)return;
    if(e.key==='Escape'||e.key==='Tab'){unlock();return;}
    if(e.ctrlKey||e.metaKey||e.altKey||e.target?.closest?.('input,textarea,select,[contenteditable],button,a'))return;
    if(['ArrowUp','PageUp','Home'].includes(e.key)||(e.key===' '&&e.shiftKey)){e.preventDefault();warn();}
  });
  document.addEventListener('click',e=>{const a=e.target.closest?.('a[href^="#"]');if(locked&&a)unlock();},true);
  release.addEventListener('click',unlock);
  addEventListener('resize',()=>{high=Math.min(high,limit());});
  document.getElementById('lang')?.addEventListener('click',()=>{release.textContent=tr('Release scroll lock','解除滚动限制');});
})();
render();frame();
})();

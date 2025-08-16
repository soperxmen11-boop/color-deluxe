(() => {
  // Animated BG
  const canvas=document.getElementById('bgCanvas'),ctx=canvas.getContext('2d');let W=canvas.width=innerWidth,H=canvas.height=innerHeight;
  const stars=Array.from({length:80},()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.8+0.3,s:Math.random()*0.6+0.1}));
  const circles=Array.from({length:12},()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*120+40,dx:(Math.random()-0.5)*0.3,dy:(Math.random()-0.5)*0.3,c:`hsla(${Math.floor(Math.random()*360)},80%,60%,.06)`}));
  addEventListener('resize',()=>{W=canvas.width=innerWidth;H=canvas.height=innerHeight;});
  (function draw(){ctx.clearRect(0,0,W,H);for(const c of circles){ctx.beginPath();ctx.fillStyle=c.c;ctx.arc(c.x,c.y,c.r,0,Math.PI*2);ctx.fill();c.x+=c.dx;c.y+=c.dy;if(c.x<-200)c.x=W+200;if(c.x>W+200)c.x=-200;if(c.y<-200)c.y=H+200;if(c.y>H+200)c.y=-200;}for(const s of stars){ctx.beginPath();ctx.fillStyle='rgba(255,255,255,.8)';ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill();s.x+=s.s;if(s.x>W)s.x=0;}requestAnimationFrame(draw);})();

  // Audio
  let audioCtx=null, muted=false;
  const ensureAudio=()=>{ if(!audioCtx) audioCtx=new (window.AudioContext||window.webkitAudioContext)(); };
  const buffers = {};
  async function loadBuffer(url){ const res=await fetch(url); const arr=await res.arrayBuffer(); ensureAudio(); return await audioCtx.decodeAudioData(arr); }
  async function initAudio(){
    buffers.click = await loadBuffer('audio/click.wav');
    buffers.start = await loadBuffer('audio/start.wav');
    buffers.pause = await loadBuffer('audio/pause.wav');
    buffers.restart = await loadBuffer('audio/restart.wav');
    buffers.menu = await loadBuffer('audio/menu.wav');
    buffers.cheer = await loadBuffer('audio/cheer.wav');
    buffers.badge = await loadBuffer('audio/badge.wav');
    buffers.bg = await loadBuffer('audio/bg_loop.wav');      // menu
    buffers.bgGame = await loadBuffer('audio/bg_game.wav');  // in-game
  }
  function playBuf(name, vol=0.7, loop=false){
    if(muted || !buffers[name]) return;
    ensureAudio();
    const src = audioCtx.createBufferSource(); src.buffer=buffers[name]; src.loop=!!loop;
    const g = audioCtx.createGain(); g.gain.value=vol;
    src.connect(g).connect(audioCtx.destination); src.start();
    return {src, g};
  }
  function fadeGain(node, to=0, ms=400){
    if(!node || !node.g) return;
    const now = audioCtx.currentTime;
    node.g.gain.cancelScheduledValues(now);
    node.g.gain.setValueAtTime(node.g.gain.value, now);
    node.g.gain.linearRampToValueAtTime(Math.max(0,to), now+ms/1000);
  }
  function stopNode(node){ if(node && node.src){ try{ node.src.stop(); }catch(_){ } } }

  // Speech (EN/AR)
  const synth = 'speechSynthesis' in window ? window.speechSynthesis : null;
  let voiceEN=null, voiceAR=null, voicesReady=false;
  function pickVoices(){ if(!synth) return; const vs=synth.getVoices(); voiceEN=vs.find(v=>/^en(-|_)/i.test(v.lang))||vs.find(v=>/English/i.test(v.name))||null; voiceAR=vs.find(v=>/^ar(-|_)/i.test(v.lang))||vs.find(v=>/Arabic/i.test(v.name))||null; voicesReady=true; }
  if (synth) { synth.onvoiceschanged = pickVoices; pickVoices(); }
  function speak(text, lang){ if(!synth) return; try{synth.cancel();}catch(_){}
    const u=new SpeechSynthesisUtterance(text); u.lang=lang==='ar'?'ar-SA':'en-US'; if(lang==='ar'&&voiceAR)u.voice=voiceAR; if(lang!=='ar'&&voiceEN)u.voice=voiceEN; u.rate=lang==='ar'?0.9:1; if(!voicesReady){setTimeout(()=>synth.speak(u),120);} else {synth.speak(u);} }

  // DOM
  const $=(id)=>document.getElementById(id);
  const menu=$('menu'), game=$('game'); const modal=$('modal'), modalTitle=$('modalTitle'), modalBody=$('modalBody'), btnCloseModal=$('btnCloseModal');
  const btnStart=$('btnStart'), btnMenu=$('btnMenu'), btnPause=$('btnPause'), btnRestart=$('btnRestart'), btnYes=$('btnYes'), btnNo=$('btnNo'), btnMute=$('btnMute'), btnMusic=$('btnMusic');
  const btnAchievements=$('btnAchievements'), btnShop=$('btnShop');
  const timeEl=$('time'), levelEl=$('level'), scoreEl=$('score'), bestEl=$('best'), streakEl=$('streak'), wordEl=$('promptWord'), boxEl=$('colorBox'), mascotImg=$('mascotImg'), coinsEl=$('coins');
  const selDuration=$('duration'), selDiff=$('difficulty'), selTheme=$('theme'), selVoice=$('voice'), selMascot=$('mascot');

  // Theme & saved prefs
  function applyTheme(v){ document.body.classList.remove('theme-blue','theme-purple','theme-teal'); document.body.classList.add('theme-'+v); localStorage.setItem('cm_theme', v); }
  const savedTheme=localStorage.getItem('cm_theme'); if(savedTheme){ selTheme.value=savedTheme; applyTheme(savedTheme); }
  selTheme.addEventListener('change', e => applyTheme(e.target.value));
  function getVoicePref(){ return localStorage.getItem('cm_voice') || selVoice.value || 'en'; }
  selVoice.value = getVoicePref();
  selVoice.addEventListener('change', e=>localStorage.setItem('cm_voice', e.target.value));
  function setMascot(v){ mascotImg.src = `mascots/${v}.png`; localStorage.setItem('cm_mascot', v); }
  const savedMascot=localStorage.getItem('cm_mascot'); if(savedMascot){ selMascot.value=savedMascot; setMascot(savedMascot); }
  selMascot.addEventListener('change', e=>setMascot(e.target.value));

  // Colors
  const COLORS=[
    {en:'Red',ar:'أحمر',hex:'#ef4444'},{en:'Green',ar:'أخضر',hex:'#22c55e'},{en:'Blue',ar:'أزرق',hex:'#3b82f6'},
    {en:'Yellow',ar:'أصفر',hex:'#facc15'},{en:'Purple',ar:'بنفسجي',hex:'#a855f7'},{en:'Orange',ar:'برتقالي',hex:'#f97316'},
    {en:'Pink',ar:'وردي',hex:'#fb7185'},{en:'Cyan',ar:'سماوي',hex:'#06b6d4'},{en:'Lime',ar:'ليموني',hex:'#84cc16'},
    {en:'Teal',ar:'أخضر مزرق',hex:'#14b8a6'},{en:'Brown',ar:'بني',hex:'#92400e'},{en:'Gray',ar:'رمادي',hex:'#9ca3af'},
    {en:'White',ar:'أبيض',hex:'#ffffff'},{en:'Black',ar:'أسود',hex:'#111827'}
  ];

  // State
  let baseDuration=60,difficulty='normal',time=0,level=1,score=0,best=Number(localStorage.getItem('cm_best_deluxe')||0),combo=0,streak=0,paused=true,timerId,currentPair=null;
  let coins=Number(localStorage.getItem('cm_coins')||0); coinsEl.textContent=coins;
  bestEl.textContent=best; streakEl.textContent=streak;

  // Achievements simple set
  const ACH = JSON.parse(localStorage.getItem('cm_ach')||'{}');
  function unlock(id, title, body){ if(ACH[id]) return; ACH[id]=true; localStorage.setItem('cm_ach', JSON.stringify(ACH)); showModal('🏆 ' + title, body); play('badge',0.6); coins+=5; saveCoins(); }
  function showModal(title, body){ modalTitle.textContent=title; modalBody.textContent=body; modal.classList.remove('hidden'); }
  btnCloseModal.addEventListener('click', ()=>modal.classList.add('hidden'));

  // Music
  let musicMenu=null, musicGame=null, musicOn=false;
  async function ensureBuffers(){ if(!buffers.click) await initAudio(); }
  function play(name, vol=0.7, loop=false){ return playBuf(name, vol, loop); }
  async function toggleMenuMusic(){ await ensureBuffers(); if(musicMenu){ fadeGain(musicMenu,0,400); setTimeout(()=>{ stopNode(musicMenu); musicMenu=null; },450); musicOn=false; btnMusic.textContent='▶️ تشغيل'; } else { musicMenu = play('bg',0.18,true); musicOn=true; btnMusic.textContent='⏸️ إيقاف'; } }
  btnMusic.addEventListener('click', toggleMenuMusic);
  function stopGameMusic(){ if(musicGame){ fadeGain(musicGame,0,400); setTimeout(()=>{ stopNode(musicGame); musicGame=null; },450); } }
  async function startGameMusic(){ await ensureBuffers(); stopGameMusic(); musicGame = play('bgGame',0.12,true); }

  // Helpers
  const rand=n=>Math.floor(Math.random()*n);
  const rcolor=()=>COLORS[rand(COLORS.length)];
  function setMuted(m){ muted=m; btnMute.textContent=muted?'🔇':'🔊'; }
  btnMute.addEventListener('click', ()=>setMuted(!muted)); setMuted(false);
  function saveCoins(){ localStorage.setItem('cm_coins', coins); coinsEl.textContent=coins; }

  function nextRound(){
    const w=rcolor();
    const matchChance={easy:0.65,normal:0.55,hard:0.45}[difficulty];
    const c=(Math.random()<matchChance)?w:rcolor();
    currentPair={word:w,color:c};
    const useAr = (getVoicePref()==='ar');
    wordEl.textContent = (useAr ? w.ar : w.en).toUpperCase();
    wordEl.style.color=rcolor().hex;
    boxEl.style.background=c.hex;
    boxEl.style.outline=(c.en==='White'||c.en==='Yellow'||c.en==='Cyan')?'2px solid rgba(0,0,0,.25)':'2px solid rgba(255,255,255,.15)';
    setTimeout(()=>speak(useAr ? c.ar : c.en, useAr ? 'ar' : 'en'), 60);
  }
  const levelSpeed=()=>1+(level-1)*({easy:0.04,normal:0.07,hard:0.1}[difficulty]);
  function addScore(p){ score+=p; scoreEl.textContent=score; if(score>best){best=score;bestEl.textContent=best;localStorage.setItem('cm_best_deluxe',best);} }
  function tick(){
    if(paused)return;
    time-=levelSpeed(); if(time<0)time=0; timeEl.textContent=Math.ceil(time);
    if(time<=0){ clearInterval(timerId); paused=true; stopGameMusic(); showModal('⏱️ انتهى الوقت','مجموع نقاطك: '+score+' — المرحلة: '+level); }
  }

  // Mascot reactions
  function reactHappy(){ mascotImg.animate([{transform:'translateY(0)'},{transform:'translateY(-8px)'},{transform:'translateY(0)'}],{duration:280}); play('cheer',0.5,false); }
  function reactOops(){ mascotImg.animate([{filter:'grayscale(0)'},{filter:'grayscale(1)'},{filter:'grayscale(0)'}],{duration:260}); }

  // Levels
  function levelUp(){ level+=1; levelEl.textContent=level; play('cheer',0.6,false); showModal('🎉 مستوى جديد','وصلت إلى المستوى '+level); unlock('reach_lvl_'+level, 'Level '+level, 'أحسنت! وصلت للمستوى '+level); }

  // Start/Pause/Menu/Restart
  async function startGame(){
    ensureAudio(); await ensureBuffers();
    play('start',0.6,false);
    if (musicMenu){ fadeGain(musicMenu,0,500); setTimeout(()=>{ stopNode(musicMenu); musicMenu=null; },520); }
    await startGameMusic();
    baseDuration=Number(selDuration.value||60);
    difficulty=selDiff.value;
    level=1; score=0; combo=0; streak=0; time=baseDuration; paused=false;
    levelEl.textContent=level; scoreEl.textContent=score; timeEl.textContent=time; streakEl.textContent=streak;
    nextRound();
    if(timerId)clearInterval(timerId); timerId=setInterval(tick,1000);
    document.body.classList.add('playing'); setTimeout(()=>{ menu.classList.add('hidden'); game.classList.remove('hidden'); },200);
  }
  function pauseToggle(){ ensureAudio(); play('pause',0.5,false); paused=!paused; btnPause.textContent=paused?'▶️ متابعة':'⏸️ إيقاف مؤقت'; if (musicGame){ fadeGain(musicGame, paused ? 0.06 : 0.12, 250); } }
  btnStart.addEventListener('click', startGame);
  btnRestart.addEventListener('click', async ()=>{ ensureAudio(); play('restart',0.6,false); startGame(); });
  btnMenu.addEventListener('click', async ()=>{ ensureAudio(); play('menu',0.6,false); showMenu(); });
  function showMenu(){ game.classList.add('hidden'); menu.classList.remove('hidden'); clearInterval(timerId); paused=true; stopGameMusic(); if (typeof musicOn!=='undefined' && musicOn===true) { musicMenu = play('bg',0.18,true); } }

  // Answers + coins + achievements
  function answer(isMatch){
    if(paused||time<=0) return;
    const correct=(currentPair.word.en===currentPair.color.en);
    if(isMatch===correct){
      combo+=1; streak+=1; streakEl.textContent=streak;
      const bonus = 1+Math.floor(combo/3); addScore(bonus); time+=0.6; coins+=1; saveCoins();
      reactHappy();
      if (streak===10) unlock('streak10','سلسلة 10','حصلت على 10 إجابات صحيحة متتالية!');
      const lvlTarget = level*12; if(score>=lvlTarget){ levelUp(); }
    } else {
      combo=0; streak=0; streakEl.textContent=streak; time=Math.max(0,time-1.2); addScore(-1); reactOops();
    }
    // click sfx
    ensureAudio(); if (buffers.click) play('click',0.35,false);
    nextRound();
  }
  document.getElementById('btnYes').addEventListener('click', ()=>answer(true));
  document.getElementById('btnNo').addEventListener('click', ()=>answer(false));
  window.addEventListener('keydown', e=>{
    if(e.code==='ArrowRight'||e.code==='Enter'){ answer(true); }
    if(e.code==='ArrowLeft'){ answer(false); }
    if(e.code==='Space') pauseToggle();
  });

  // Achievements modal listing
  document.getElementById('btnAchievements').addEventListener('click', ()=>{
    const items = Object.keys(ACH).length ? Object.keys(ACH).map(k=>`• ${k}`).join('\\n') : 'لا توجد إنجازات بعد — العب لتحصل عليها!';
    showModal('🏆 إنجازاتك', items);
  });
  // Simple shop: convert coins -> themes/more (placeholder)
  document.getElementById('btnShop').addEventListener('click', ()=>{
    showModal('🛍️ المتجر','حاليًا: يمكنك استعمال الكوينز لفتح ثيمات جديدة في التحديث القادم. رصيدك: '+coins+' 🪙');
  });

  // Install PWA
  let deferred; window.addEventListener('beforeinstallprompt',(e)=>{ e.preventDefault(); deferred=e; document.getElementById('btnInstall').hidden=false; });
  document.getElementById('btnInstall').addEventListener('click', async ()=>{ document.getElementById('btnInstall').hidden=true; if(deferred){ deferred.prompt(); await deferred.userChoice; deferred=null; } });
})();
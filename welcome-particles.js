/* R28 welcome: self-contained canvas particle typography and original Web Audio phrases.
   No fonts, CDN, network or audio file required. */
(() => {
  'use strict';
  const screen=document.getElementById('brandStory'), title=document.getElementById('brandStoryTitle');
  const canvas=document.getElementById('welcomeParticleTitle'), field=document.getElementById('welcomeStarfield');
  const soundButton=document.getElementById('welcomeSoundToggle'), soundLabel=document.getElementById('welcomeSoundLabel');
  if(!screen||!title||!canvas||!field||!soundButton) return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const ctx=canvas.getContext('2d'), sky=field.getContext('2d');
  let points=[], stars=[], tw=0,th=0,sw=0,sh=0, frame=0, active=false, last=0;
  let pointer={x:-9999,y:-9999,active:false,move:0};
  let audioContext, ambientGain, soundEnabled=false, lastPhrase=-Infinity, phraseIndex=0;
  const rand=(min,max)=>min+Math.random()*(max-min);
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));

  function fit(c,context){
    const rect=c.getBoundingClientRect(), dpr=Math.min(window.devicePixelRatio||1,2);
    if(rect.width<1 || rect.height<1) return [0,0];
    c.width=Math.round(rect.width*dpr); c.height=Math.round(rect.height*dpr);
    context.setTransform(dpr,0,0,dpr,0,0);
    return [rect.width,rect.height];
  }
  function configureTitle(){
    if(!ctx||reduced.matches||screen.hidden){title.classList.remove('particles-ready');return;}
    title.classList.add('particles-ready');
    [tw,th]=fit(canvas,ctx);
    if(!tw||!th){title.classList.remove('particles-ready');return;}
    const mask=document.createElement('canvas'); mask.width=Math.ceil(tw); mask.height=Math.ceil(th);
    const m=mask.getContext('2d',{willReadFrequently:true});
    const font=getComputedStyle(title);
    let size=Math.min(parseFloat(font.fontSize)||50,th-9);
    // Measure and fit the complete English brand name; preserve a single line on phones.
    const words='Healing City Lab';
    m.font=`700 ${size}px ${font.fontFamily}`;
    const available=tw-20;
    if(m.measureText(words).width>available){size*=available/m.measureText(words).width;m.font=`700 ${size}px ${font.fontFamily}`;}
    m.textBaseline='middle'; m.fillStyle='#fff'; m.fillText(words,9,th/2+1);
    const pixels=m.getImageData(0,0,mask.width,mask.height).data, fresh=[];
    const spacing=size<37?1.7:2.1;
    for(let y=2;y<mask.height-1;y+=spacing){
      for(let x=2;x<mask.width-1;x+=spacing){
        const px=Math.floor(x),py=Math.floor(y),i=(py*mask.width+px)*4;
        if(pixels[i+3]>100){
          fresh.push({ax:x,ay:y,x,y,vx:0,vy:0,r:rand(.63,1.13),o:rand(.64,1),tone:Math.random()});
        }
      }
    }
    if(fresh.length<50){title.classList.remove('particles-ready');return;}
    points=fresh;
  }
  function configureSky(){
    if(!sky||screen.hidden)return;
    [sw,sh]=fit(field,sky);
    const count=clamp(Math.round(sw*sh/11500),36,125);
    stars=Array.from({length:count},()=>({x:rand(0,sw),y:rand(0,sh),r:rand(.35,1.45),speed:rand(.2,1.25),phase:rand(0,7),depth:rand(.1,.8)}));
  }
  function drawSky(t,dt){
    if(!sky)return;
    sky.clearRect(0,0,sw,sh);
    for(const s of stars){
      if(!reduced.matches){s.y-=s.speed*dt*.08;s.x+=Math.sin(t*.00015+s.phase)*dt*.025;}
      if(s.y<-4)s.y=sh+4;if(s.x<-4)s.x=sw+4; if(s.x>sw+4)s.x=-4;
      const a=.09+s.depth*.24+(.045*Math.sin(t*.0004+s.phase));
      sky.fillStyle=`rgba(183,221,165,${a})`;
      sky.beginPath();sky.arc(s.x,s.y,s.r,0,Math.PI*2);sky.fill();
    }
    // Faint sparse links create depth without a dense network or distracting movement.
    for(let i=0;i<stars.length;i+=3){
      const a=stars[i],b=stars[(i+7)%stars.length];if(!a||!b)continue;
      const d=Math.hypot(a.x-b.x,a.y-b.y);
      if(d>150)continue;
      sky.strokeStyle=`rgba(142,197,160,${.075*(1-d/150)})`;
      sky.lineWidth=.5;sky.beginPath();sky.moveTo(a.x,a.y);sky.lineTo(b.x,b.y);sky.stroke();
    }
  }
  function drawLetters(dt,t){
    if(!ctx||!title.classList.contains('particles-ready'))return;
    ctx.clearRect(0,0,tw,th);
    const awake=pointer.active && t-pointer.move<1800;
    const radius=clamp(tw*.18,53,92);
    for(const p of points){
      const dx=p.x-pointer.x,dy=p.y-pointer.y,d=Math.hypot(dx,dy);
      if(awake&&d<radius){
        const f=Math.pow(1-d/radius,1.5)*.65;
        const angle=d>.01?Math.atan2(dy,dx):p.tone*6.283;
        p.vx+=Math.cos(angle)*f*dt;p.vy+=Math.sin(angle)*f*dt;
      }
      // Damped spring: the letters return gradually to their defined shape.
      p.vx+=(p.ax-p.x)*.021*dt;p.vy+=(p.ay-p.y)*.021*dt;
      const damping=Math.pow(.86,dt);p.vx*=damping;p.vy*=damping;
      p.x+=p.vx*dt;p.y+=p.vy*dt;
      if(!awake&&Math.abs(p.ax-p.x)+Math.abs(p.ay-p.y)<.08){p.x=p.ax;p.y=p.ay;p.vx=p.vy=0;}
      ctx.fillStyle=p.tone>.62?`rgba(199,228,158,${p.o})`:`rgba(234,244,218,${p.o})`;
      ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();
    }
  }
  function tick(t){
    if(!active||screen.hidden||document.hidden){frame=0;return;}
    const dt=last?Math.min(2,(t-last)/16.67):1;last=t;
    drawSky(t,dt);drawLetters(dt,t);
    if(!reduced.matches)frame=requestAnimationFrame(tick);else frame=0;
  }
  function start(){
    if(screen.hidden||document.hidden)return;
    active=true;last=0;configureTitle();configureSky();
    if(!frame)frame=requestAnimationFrame(tick);
  }
  function stop(){
    active=false;pointer.active=false;
    if(frame)cancelAnimationFrame(frame);frame=0;
    if(audioContext&&ambientGain){const now=audioContext.currentTime;ambientGain.gain.cancelScheduledValues(now);ambientGain.gain.setTargetAtTime(0,now,.2);}
  }
  function resize(){if(active&&!screen.hidden){configureTitle();configureSky();if(!frame)frame=requestAnimationFrame(tick);}}
  const resizeObserver=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;
  resizeObserver?.observe(title);resizeObserver?.observe(screen);
  window.addEventListener('resize',resize,{passive:true});
  new MutationObserver(()=>screen.hidden?stop():start()).observe(screen,{attributes:true,attributeFilter:['hidden']});
  document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
  reduced.addEventListener?.('change',()=>{stop();start();});
  if(document.fonts?.ready)document.fonts.ready.then(()=>{if(active)resize();});
  if(!screen.hidden)start();

  // Original impressionistic fragments, softly struck in a music-box / celesta register.
  // No external recording. Browsers require the explicit sound button (or a title tap)
  // to unlock an AudioContext before pointer motion can trigger playback.
  const phrases=[
    [72,76,79,81,79,74],[67,71,74,76,74,69],[74,78,81,83,81,76],
    [69,72,76,79,76,74],[71,74,77,81,77,72]
  ];
  function soundText(){
    const cn=document.documentElement.lang.startsWith('zh');
    soundLabel.textContent=cn?(soundEnabled?'互动音效已开启':'开启互动音效'):(soundEnabled?'Ambient sound on':'Enable ambient sound');
    soundButton.setAttribute('aria-pressed',String(soundEnabled));
  }
  async function unlock(){
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return false;
    try{
      if(!audioContext){audioContext=new Audio();ambientGain=audioContext.createGain();ambientGain.gain.value=0;ambientGain.connect(audioContext.destination);}
      await audioContext.resume();
      if(audioContext.state!=='running')return false;
      const now=audioContext.currentTime;ambientGain.gain.cancelScheduledValues(now);ambientGain.gain.setTargetAtTime(.13,now,.15);
      return true;
    }catch(e){return false;}
  }
  function note(midi,at,volume,duration){
    const hz=440*2**((midi-69)/12);
    // Very gentle fundamental and inharmonic overtones; no hard transient.
    [[1,1],[2.01,.13],[3.98,.032]].forEach(([ratio,weight])=>{
      const osc=audioContext.createOscillator(),gain=audioContext.createGain();
      osc.type='sine';osc.frequency.value=hz*ratio;
      gain.gain.setValueAtTime(.00001,at);gain.gain.exponentialRampToValueAtTime(Math.max(.0001,volume*weight),at+.055);
      gain.gain.exponentialRampToValueAtTime(.00001,at+duration);
      osc.connect(gain);gain.connect(ambientGain);osc.start(at);osc.stop(at+duration+.05);
    });
  }
  function playPhrase(force=false){
    if(!soundEnabled||!audioContext||audioContext.state!=='running'||screen.hidden)return;
    const now=audioContext.currentTime;
    if(!force&&now-lastPhrase<4.3)return;
    lastPhrase=now;ambientGain.gain.cancelScheduledValues(now);ambientGain.gain.setTargetAtTime(.13,now,.16);
    const notes=phrases[phraseIndex++%phrases.length];
    const offsets=[0,.40,.87,1.40,2.04,2.78];
    note(notes[0]-12,now,.045,3.35);
    notes.forEach((n,i)=>note(n,now+offsets[i],i===0?.085:.055,1.65+i*.08));
  }
  soundButton.addEventListener('click',async()=>{
    if(soundEnabled){soundEnabled=false;if(audioContext&&ambientGain){const now=audioContext.currentTime;ambientGain.gain.cancelScheduledValues(now);ambientGain.gain.setTargetAtTime(0,now,.12);}soundText();return;}
    soundEnabled=await unlock();soundText();if(soundEnabled)playPhrase(true);
  });
  title.addEventListener('pointermove',e=>{
    const rect=canvas.getBoundingClientRect();
    pointer={x:e.clientX-rect.left,y:e.clientY-rect.top,active:true,move:performance.now()};
    if(soundEnabled)playPhrase();
  },{passive:true});
  title.addEventListener('pointerleave',()=>{pointer.active=false;});
  title.addEventListener('pointerdown',async e=>{
    if(e.pointerType==='touch'){const r=canvas.getBoundingClientRect();pointer={x:e.clientX-r.left,y:e.clientY-r.top,active:true,move:performance.now()};setTimeout(()=>pointer.active=false,700);}
    if(!soundEnabled){soundEnabled=await unlock();soundText();if(soundEnabled)playPhrase(true);}else playPhrase();
  },{passive:true});
  new MutationObserver(soundText).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  soundText();
})();

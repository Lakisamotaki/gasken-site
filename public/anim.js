/* ===== GASKEN animations ===== */
(()=>{
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sleep = ms => new Promise(r=>setTimeout(r,ms));

/* --- typewriter helper --- */
async function type(el, speed=28){
  const txt = el.dataset.text ?? el.textContent; el.dataset.text = txt; el.textContent = '';
  el.classList.add('typing');
  for (let i=0;i<txt.length;i++){ el.textContent += txt[i]; await sleep(speed + (txt[i]===' '?0:Math.random()*20)); }
  el.classList.remove('typing');
}

/* --- HUD spec panel: lines draw, labels type, numbers count --- */
async function runHud(hud){
  if (hud.dataset.done) return; hud.dataset.done = 1;
  const texts = [...hud.querySelectorAll('[data-type]')];
  texts.forEach(t=>{ t.dataset.text = t.textContent; t.textContent=''; });
  hud.classList.add('go');
  if (reduce){ texts.forEach(t=>t.textContent=t.dataset.text); hud.classList.add('done'); return; }
  const groups = [...hud.querySelectorAll('[data-step]')].sort((a,b)=>a.dataset.step-b.dataset.step);
  await type(hud.querySelector('.hud-title'), 22);
  for (const g of groups){
    g.classList.add('on');               // leader line + dot draw (CSS)
    await sleep(550);
    for (const t of g.querySelectorAll('[data-type]')) await type(t, 24);
  }
  for (const s of hud.querySelectorAll('.hud-stat')){
    s.classList.add('on'); const v=s.querySelector('[data-type]'); await type(v, 40);
  }
  hud.classList.add('done');
}
const io = new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ runHud(e.target); io.unobserve(e.target);} }),{threshold:.35});
document.querySelectorAll('.hud').forEach(h=>io.observe(h));

/* --- Logo intro: sketch circles, then letters assemble like gasket parts --- */
const intro = document.querySelector('.intro');
if (!intro) return;
const finish = () => { intro.classList.add('out'); document.documentElement.classList.remove('intro-on'); setTimeout(()=>intro.remove(), 900); };
if (reduce || sessionStorage.getItem('gskIntro')) { intro.remove(); document.documentElement.classList.remove('intro-on'); return; }
sessionStorage.setItem('gskIntro','1');
intro.addEventListener('click', finish);
const img = new Image(); img.src = intro.dataset.logo;
img.onerror = finish;
img.onload = async () => {
  const K = img.width/2172, S = 0.5/K, W = Math.round(img.width*S), H = Math.round(img.height*S);
  const c = document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d',{willReadFrequently:true});
  x.drawImage(img,0,0,W,H); const d = x.getImageData(0,0,W,H).data;
  const blue = new Uint8Array(W*H), dark = new Uint8Array(W*H);
  for (let i=0;i<W*H;i++){ const r=d[i*4],g=d[i*4+1],b=d[i*4+2]; blue[i] = (b>170 && b-r>35)?1:0; dark[i] = Math.min(r,g,b)<200?1:0; }
  const dilate=(m,rad)=>{ const t=new Uint8Array(W*H), o=new Uint8Array(W*H);
    for(let y=0;y<H;y++){let run=-1e9;for(let xx=0;xx<W;xx++){ if(m[y*W+xx]) run=xx; t[y*W+xx]= xx-run<=rad?1:0;} run=1e9; for(let xx=W-1;xx>=0;xx--){ if(m[y*W+xx]) run=xx; if(run-xx<=rad) t[y*W+xx]=1; }}
    for(let xx=0;xx<W;xx++){let run=-1e9;for(let y=0;y<H;y++){ if(t[y*W+xx]) run=y; o[y*W+xx]= y-run<=rad?1:0;} run=1e9; for(let y=H-1;y>=0;y--){ if(t[y*W+xx]) run=y; if(run-y<=rad) o[y*W+xx]=1; }}
    return o; };
  const near = dilate(blue, 8), faceM = dilate(blue, 2);
  // letter columns
  const cols = new Array(W).fill(0); for(let y=0;y<H;y++) for(let xx=0;xx<W;xx++) cols[xx]+=blue[y*W+xx];
  const segs=[]; let s=-1, last=-99; for(let xx=0;xx<W;xx++){ if(cols[xx]>0){ if(xx-last>4){ if(s>=0) segs.push([s,last]); s=xx;} last=xx; } } if(s>=0) segs.push([s,last]);
  let y0=H,y1=0; for(let y=0;y<H;y++) for(let xx=0;xx<W;xx++) if(near[y*W+xx]&&dark[y*W+xx]){ if(y<y0)y0=y; if(y>y1)y1=y; }
  { const lim=Math.min(H,Math.round(555*K*S)); for(let y=0;y<lim;y++) for(let xx=0;xx<W;xx++) if(dark[y*W+xx]){ if(y<y0)y0=y; if(y>y1)y1=y; } }
  const xMin = segs[0][0]-14, xMax = segs.at(-1)[1]+14;
  const stage = intro.querySelector('.intro-stage');
  stage.style.aspectRatio = `${xMax-xMin} / ${y1-y0+1}`;
  const layer = (mask, sx0, sx1) => { const w=sx1-sx0, h=y1-y0+1, cc=document.createElement('canvas'); cc.width=w; cc.height=h;
    const cx=cc.getContext('2d'), id=cx.createImageData(w,h);
    for(let y=0;y<h;y++) for(let xx=0;xx<w;xx++){ const si=(y+y0)*W+(xx+sx0), di=(y*w+xx)*4; if(mask(si)){ id.data[di]=d[si*4]; id.data[di+1]=d[si*4+1]; id.data[di+2]=d[si*4+2]; id.data[di+3]=255; } }
    cx.putImageData(id,0,0); cc.style.left = ((sx0-xMin)/(xMax-xMin)*100)+'%'; cc.style.width=(w/(xMax-xMin)*100)+'%'; return cc; };
  // sketch circles first
  const svg = intro.querySelector('svg.sketch'); svg.setAttribute('viewBox',`0 0 ${xMax-xMin} ${y1-y0+1}`);
  const ns='http://www.w3.org/2000/svg', hh=y1-y0+1;
  const add=(tag,attrs,delay)=>{ const e=document.createElementNS(ns,tag); for(const k in attrs) e.setAttribute(k,attrs[k]); e.style.animationDelay=delay+'ms'; svg.appendChild(e); };
  add('line',{x1:0,y1:hh/2,x2:xMax-xMin,y2:hh/2,pathLength:1},0);
  segs.forEach(([a,b],i)=>{ const cx=(a+b)/2-xMin, r=(b-a)/2+12;
    [1,.82,.45].forEach((k,j)=>add('ellipse',{cx,cy:hh/2,rx:r*k,ry:r*k*.92,pathLength:1},150+i*120+j*90));
    add('line',{x1:cx+hh*.12,y1:-4,x2:cx-hh*.12,y2:hh+4,pathLength:1},300+i*120); });
  intro.classList.add('sketching');
  await sleep(1500);
  // letters: dark EPDM body slides in, then blue PTFE face presses on
  segs.forEach(([a,b],i)=>{
    const sx0=a-12, sx1=b+12;
    const body = layer(si=>near[si] && dark[si] && !faceM[si], sx0, sx1); body.className='part body';
    const face = layer(si=>faceM[si], sx0, sx1); face.className='part face';
    const dir = i%2? 1 : -1;
    body.style.setProperty('--fx', `${dir*30}px`); body.style.setProperty('--fy', `${60+i*6}px`);
    face.style.setProperty('--fx', `${-dir*18}px`); face.style.setProperty('--fy', `${-70-i*4}px`); face.style.setProperty('--rot', `${dir*14}deg`);
    body.style.animationDelay = (i*140)+'ms'; face.style.animationDelay = (420+i*140)+'ms';
    stage.append(body, face);
  });
  // final crisp logo crop (same frame as the parts)
  const fin=document.createElement('canvas'); fin.width=Math.round((xMax-xMin)/S); fin.height=Math.round((y1-y0+1)/S);
  fin.getContext('2d').drawImage(img, xMin/S, y0/S, fin.width, fin.height, 0, 0, fin.width, fin.height);
  fin.className='intro-final'; stage.querySelector('img.intro-final')?.remove(); stage.appendChild(fin);
  // tagline (FOOD-GRADE GASKETS) drawn in left-to-right after assembly
  { const tx0=Math.round(100*K),tx1=Math.round(2075*K),ty0=Math.round(562*K),ty1=Math.round(616*K), fx0=xMin/S, fy0=y0/S, fw=(xMax-xMin)/S, fh=(y1-y0+1)/S;
    if (img.height>ty1){ const tg=document.createElement('canvas'); tg.width=tx1-tx0; tg.height=ty1-ty0;
      tg.getContext('2d').drawImage(img,tx0,ty0,tg.width,tg.height,0,0,tg.width,tg.height);
      tg.className='intro-tag'; tg.style.left=((tx0-fx0)/fw*100)+'%'; tg.style.width=(tg.width/fw*100)+'%';
      tg.style.top=((ty0-fy0)/fh*100)+'%'; tg.style.height=(tg.height/fh*100)+'%'; stage.appendChild(tg); } }
  intro.classList.add('assembling');
  await sleep(420+6*140+900);
  intro.classList.add('complete');
  await sleep(1900);
  finish();
};
})();
/* grid scrolls at ~25% of page speed, with spring inertia (lags, then settles) */
(()=>{ if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const K=0.25, root=document.documentElement;
  const size=()=>root.style.setProperty('--gmax', (K*Math.max(0, root.scrollHeight-innerHeight)+200).toFixed(0)+'px');
  size(); addEventListener('resize',size); addEventListener('load',size); new ResizeObserver(size).observe(document.body);
  let cur=-scrollY*K, vel=0, raf=0, last=0;
  const STIFF=0.025, DAMP=0.17;
  const step=t=>{ const dt=last?Math.min(3,(t-last)/16.67):1; last=t;
    const target=-scrollY*K; vel+=((target-cur)*STIFF - vel*DAMP)*dt; cur+=vel*dt;
    root.style.setProperty('--gy', cur.toFixed(2)+'px');
    if (Math.abs(target-cur)<0.05 && Math.abs(vel)<0.05){ cur=target; root.style.setProperty('--gy', cur.toFixed(2)+'px'); raf=0; last=0; return; }
    raf=requestAnimationFrame(step); };
  root.style.setProperty('--gy', cur.toFixed(2)+'px');
  addEventListener('scroll',()=>{ if(!raf) raf=requestAnimationFrame(step); },{passive:true}); })();

/* hero depth: gentle layer shift on mouse move, desktop only (no phone tilt) */
(()=>{ const hero=document.querySelector('.hero.photo'); if(!hero) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const layers=[...hero.querySelectorAll('.layer')]; let tx=0,ty=0,raf=0;
  const apply=()=>{ raf=0; layers.forEach(l=>{ const d=+l.dataset.depth||4; l.style.transform=`translate3d(${(-tx*d).toFixed(1)}px,${(-ty*d).toFixed(1)}px,0)`; }); };
  addEventListener('mousemove',e=>{ tx=e.clientX/innerWidth*2-1; ty=e.clientY/innerHeight*2-1; if(!raf) raf=requestAnimationFrame(apply); },{passive:true});
})();

/* theme switch: auto / light / dark (saved in this browser) */
(()=>{ const root=document.documentElement, mq=matchMedia('(prefers-color-scheme: dark)');
  const get=()=>{ try{return localStorage.getItem('gskTheme')||'auto'}catch(e){return 'auto'} };
  const apply=()=>{ const t=get(); root.setAttribute('data-theme', t==='dark'||(t==='auto'&&mq.matches)?'dark':'light');
    document.querySelectorAll('[data-theme-set]').forEach(b=>b.setAttribute('aria-pressed', b.dataset.themeSet===t)); };
  document.addEventListener('click',e=>{ const b=e.target.closest('[data-theme-set]'); if(!b) return;
    try{ b.dataset.themeSet==='auto'?localStorage.removeItem('gskTheme'):localStorage.setItem('gskTheme',b.dataset.themeSet) }catch(e){}
    apply(); });
  mq.addEventListener?mq.addEventListener('change',apply):mq.addListener(apply);
  apply(); })();

/* secret font switch (footer "Aa") */
(function(){
  const N={a:'A · IBM Plex Sans + Plex Mono',b:'B · Osifont (ISO drawing) + Barlow (DIN)',c:'C · Osifont everywhere',d:'D · B612 + B612 Mono (Airbus)',e:'E · Share Tech + Share Tech Mono'};
  const K=Object.keys(N),root=document.documentElement,btn=document.querySelector('.font-sw'),lab=document.querySelector('.font-name');
  if(!btn)return;
  let t;
  btn.addEventListener('click',()=>{
    const cur=root.getAttribute('data-font')||'a',nx=K[(K.indexOf(cur)+1)%K.length];
    try{nx==='a'?localStorage.removeItem('gskFont'):localStorage.setItem('gskFont',nx)}catch(e){}
    if(nx==='a')root.removeAttribute('data-font');else{
      const F=window.GSKF||{};
      if(F[nx]&&!document.querySelector('link[data-f="'+nx+'"]')){const l=document.createElement('link');l.rel='stylesheet';l.dataset.f=nx;l.href='https://fonts.googleapis.com/css2?family='+F[nx]+'&display=swap';document.head.appendChild(l)}
      root.setAttribute('data-font',nx)}
    lab.textContent=N[nx];lab.classList.add('on');clearTimeout(t);t=setTimeout(()=>lab.classList.remove('on'),4000);
  });
})();

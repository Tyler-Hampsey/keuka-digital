// Studio name "digitizes" in: letters flicker as code characters, then lock into place.
(()=>{
 const h=document.getElementById('dz');
 if(!h||matchMedia('(prefers-reduced-motion: reduce)').matches) return;
 h.parentElement.setAttribute('aria-label',h.textContent);
 const G='01<>/#{}$%&*+=ABEFKXZ479', chars=[];
 for(const line of [h]){
  const words=line.textContent.split(' '); line.textContent=''; line.setAttribute('aria-hidden','true');
  words.forEach((w,i)=>{
   const ws=document.createElement('span'); ws.className='w';
   for(const ch of w){const s=document.createElement('span'); s.className='c off'; s.textContent=ch; ws.append(s); chars.push(s);}
   line.append(ws); if(i<words.length-1) line.append(' ');
  });
 }
 const n=chars.length, start=chars.map((_,i)=>250+i*80+Math.random()*120), end=start.map(s=>s+260+Math.random()*380);
 let t0=null, last=0;
 function tick(t){
  if(t0===null) t0=t; const e=t-t0, swap=e-last>55; if(swap) last=e; let left=0;
  chars.forEach((c,i)=>{
   if(e>=end[i]){c.classList.remove('off'); return;}
   left++; if(e>=start[i]){c.style.setProperty('--o',1); if(swap||!c.dataset.g) c.dataset.g=G[Math.random()*G.length|0];}
  });
  if(left) requestAnimationFrame(tick);
 }
 requestAnimationFrame(tick);
})();

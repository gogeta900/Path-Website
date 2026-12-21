const screens = [
  ['Today', 'faithful-today', 'See your week at a glance. If today gets busy, move your workout to another day.', 'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16m-12 5h2m4 0h2'],
  ['Workout', 'faithful-workout', 'Pick up where you left off. Check last time’s reps and weights before your first set.', 'M2 10v4m3-7v10m3-12v14m0-7h8m0-7v14m3-12v10m3-7v4'],
  ['Body Map', 'body', 'See which muscles you’ve worked recently and which might need a break.', 'M2 12h5l3-9 4 18 3-9h5'],
  ['Food', 'food', 'Log lunch and see how much protein, fiber and water you’ve had so far.', 'M4 3v6q3 4 6 0V3M7 3v18m12 0V3q-5 3-4 11h4'],
  ['Sleep', 'sleep', 'Compare last night with your usual sleep and see how often you hit your goal.', 'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z']
];
const get = id => document.getElementById(id);
const modal = document.querySelector('dialog');
const shot = get('shot');
const choices = get('choices');
function show(index) {
  const [name, file] = screens[index];
  for (const [i, item] of [...choices.children].entries()) {
    item.setAttribute('aria-pressed', String(i === index));
  }
  document.querySelector('.preview').style.setProperty('--tint',['#64cfff','#d492ff','#52f1de','#edaa71','#879bff'][index]);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)shot.animate([{opacity:.4,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:300});
  shot.src = file + '.webp';
  shot.alt = name + ' in Path for Android';
  get('zoom').setAttribute('aria-label','Enlarge ' + name + ' screenshot');
}
screens.forEach(([name, file, description, icon], index) => {
  const button = document.createElement('button');
  button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icon+'"/></svg><span>'+name+'</span><b aria-hidden="true">0'+(index+1)+'</b><span class="description">'+description+'</span>';
  button.onclick = () => show(index);
  choices.append(button);
});
show(2);
get('zoom').onclick = () => {
  const image = modal.querySelector('img');
  image.src = shot.src;
  image.alt = shot.alt;
  modal.showModal();
};
modal.onclick = e => { if(e.target.tagName !== 'IMG') modal.close(); };

const menu=document.querySelector('.menu');
const nav=document.querySelector('nav');
function toggle(open){
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
}
menu.onclick=()=>toggle(!nav.classList.contains('open'));
document.addEventListener('click',event=>{
  if(!menu.contains(event.target))toggle(false);
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && nav.classList.contains('open')){
    toggle(false);
    menu.focus();
  }
});
document.addEventListener('focusin',event=>{
  if(!event.target.closest('header'))toggle(false);
});

const device=get('phone'), surface=get('zoom'), stage=document.querySelector('.preview');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let yaw=-21,pitch=7,start=null,dragged=false,angle=0,velocity=0,frame,last,hold=0,focusTimer;
const rig=device.parentElement;
function render(){
  device.style.transform='rotateX('+pitch+'deg) rotateY('+yaw+'deg) rotateZ('+(-pitch*.55)+'deg)';
  device.style.setProperty('--shine',(50+42*Math.sin(yaw*Math.PI/180))+'%');
}
function stop(){cancelAnimationFrame(frame);velocity=0}
function resetMotion(){stop();yaw=reduce.matches?0:-21;pitch=reduce.matches?0:7;render()}
function step(now){
  const dt=Math.min(50,now-last);last=now;
  yaw+=velocity*dt;
  velocity*=Math.exp(-dt/570);
  const diff=((yaw+21+180)%360+360)%360-180;
  if(now>hold && Math.abs(velocity)<.11){
    const ease=1-Math.exp(-dt/560);
    yaw-=diff*ease;pitch+=(7-pitch)*ease;
    if(Math.abs(diff)<.16&&Math.abs(pitch-7)<.1&&Math.abs(velocity)<.0001){resetMotion();return}
  }
  render();frame=requestAnimationFrame(step);
}
function coast(ms=0){
  cancelAnimationFrame(frame);
  if(reduce.matches)return;
  last=performance.now();hold=last+ms;frame=requestAnimationFrame(step);
}
function focusPhone(){
  if(reduce.matches)return;
  clearTimeout(focusTimer);stop();yaw=0;pitch=0;render();
  rig.classList.add('closer');
  focusTimer=setTimeout(()=>rig.classList.remove('closer'),2600);
  coast(2500);
}
resetMotion();reduce.addEventListener('change',resetMotion);
choices.addEventListener('click',focusPhone);
choices.addEventListener('focusin',focusPhone);
surface.addEventListener('focus',()=>{if(surface.matches(':focus-visible'))focusPhone()});
get('angle').onclick=()=>{
  if(reduce.matches){yaw=yaw===0?-25:0;render();return}
  velocity=Math.min(2.7,Math.abs(velocity)+.73);coast()
};
get('expand').onclick=()=>surface.click();
rig.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  cancelAnimationFrame(frame);
  dragged=false;start={x:e.clientX,y:e.clientY,prev:e.clientX,t:e.timeStamp,yaw,pitch,id:e.pointerId};
  surface.setPointerCapture(e.pointerId);
};
rig.onpointermove=e=>{
  if(!start||start.id!==e.pointerId)return;
  const dx=e.clientX-start.x,dy=e.clientY-start.y;
  if(!dragged && Math.hypot(dx,dy)<6)return;
  dragged=true;
  const speed=(e.clientX-start.prev)*1.05/Math.max(9,e.timeStamp-start.t);
  velocity=Math.max(-3.5,Math.min(3.5,velocity*.55+speed*.55));
  start.prev=e.clientX;start.t=e.timeStamp;
  yaw=start.yaw+dx*1.05;pitch=Math.max(-22,Math.min(22,start.pitch-dy*.24));render();
};
surface.onlostpointercapture=e=>{
  if(start&&dragged)velocity*=Math.exp(-Math.max(0,e.timeStamp-start.t-55)/65);
  start=null;if(reduce.matches&&dragged)resetMotion();else coast();
};
surface.addEventListener('click',e=>{
  if(dragged&&e.detail){e.stopImmediatePropagation();dragged=false;}
},true);
surface.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;
  e.preventDefault();stop();
  if(e.key==='Home'){yaw=0;pitch=0}
  else {yaw+=e.key==='ArrowLeft'?-20:e.key==='ArrowRight'?20:0;
    pitch=Math.max(-22,Math.min(22,pitch+(e.key==='ArrowUp'?6:e.key==='ArrowDown'?-6:0)))}
  render();coast(1500);
};
let noticeTimer;
const toast=get('notice');
document.querySelectorAll('.platforms a.cta').forEach(link=>link.addEventListener('click',()=>{
  const text=link.href.endsWith('.apk')?'Downloading Path for Android':link.href.endsWith('.zip')?'Downloading Path for Windows':'Opening Path Web';
  get('bubble').textContent=text;toast.querySelector('strong').textContent=text;
  toast.hidden=false;surface.classList.add('notify');focusPhone();
  const b=stage.getBoundingClientRect();
  toast.classList.toggle('inline-only',b.top+120>0&&b.top+120<innerHeight);
  clearTimeout(noticeTimer);noticeTimer=setTimeout(dismiss,5400);
}));
function dismiss(){toast.hidden=true;surface.classList.remove('notify')}
toast.querySelector('button').onclick=dismiss;
const entries=[...document.querySelectorAll('#updates details')];
entries.forEach(entry=>{
  const summary=entry.querySelector('summary');
  const meta=summary.querySelector('small,span');
  const [headline,tag]=summary.textContent.replace(meta.textContent,'').trim().split(' · ');
  const [platform,version]= (tag?headline:meta.textContent.trim()).split(' ');
  const label=tag?meta.textContent:meta.textContent.split('·').pop().trim();
  entry.dataset.os=platform.toLowerCase();
  const line=document.createElement('span');
  line.className='release';
  for(const [cls,text] of [['os',platform.toUpperCase()],['version',meta.textContent.includes('QA1')?version+' QA1':version],['title',tag||headline],['tag',label.toLowerCase()]]){
    const node=document.createElement('span');node.className=cls;node.textContent=text;line.append(node);
  }
  summary.replaceChildren(line);
});
for(const btn of document.querySelectorAll('.filters button')){
  btn.onclick=()=>{
    for(const b of btn.parentNode.children)b.setAttribute('aria-pressed',String(b===btn));
    let first;
    for(const item of entries){
      item.hidden=btn.dataset.os!=='all'&&btn.dataset.os!==item.dataset.os;
      if(!item.hidden&&!first)first=item;
      item.open=item===first;
    }
  };
}
// Local starlight, paused off screen and when the page is hidden.
for(const host of [document.querySelector('.hero'),stage]){
  const canvas=document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');host.prepend(canvas);
  const ctx=canvas.getContext('2d');
  const stars=Array.from({length:host===stage?76:140},()=>[Math.random(),Math.random(),Math.random(),Math.random()*6.28]);
  let w,h,visible=false,last=0,frame=0,px=-500,py=-500;
  function draw(t){
    frame=requestAnimationFrame(draw);
    if(t-last<33)return;
    last=t;ctx.clearRect(0,0,w,h);
    for(const [u,v,r,phase] of stars){
      const x=u*w,y=((v+1-t*.000009*(.3+r))%1+1)%1*h;
      const light=Math.max(0,1-Math.hypot(px-x,py-y)/145);
      ctx.globalAlpha=Math.min(1,.3+.22*Math.sin(t*.0017+phase)+light);
      ctx.fillStyle='#a3f7ff';ctx.beginPath();ctx.arc(x,y,.4+r+light*1.4,0,7);ctx.fill();
    }
  }
  function sync(){
    cancelAnimationFrame(frame);
    canvas.hidden=reduce.matches;
    if(visible&&!document.hidden&&!reduce.matches)frame=requestAnimationFrame(draw);
  }
  new ResizeObserver(()=>{
    const scale=Math.min(1.5,devicePixelRatio);w=host.clientWidth;h=host.clientHeight;
    canvas.width=w*scale;canvas.height=h*scale;ctx.setTransform(scale,0,0,scale,0,0);
  }).observe(host);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(host);
  host.addEventListener('pointermove',e=>{const box=host.getBoundingClientRect();px=e.clientX-box.left;py=e.clientY-box.top});
  host.addEventListener('pointerleave',()=>{px=py=-500});
  reduce.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
}
for(let i=1;i<14;i++){
  const slice=document.createElement('div');
  slice.className='slice';
  slice.style.transform='translateZ(-'+i+'px)';
  device.prepend(slice);
}

// Keep the displayed update version in sync with the publisher's compatibility marker.
const latestWindows=document.querySelector('[data-path-windows-update]')?.dataset.pathWindowsUpdate;
if(/^\d+\.\d+\.\d+$/.test(latestWindows||'')){
 document.querySelector('[data-windows-latest]').textContent='Windows '+latestWindows;
 document.querySelector('[data-windows-update-heading]').textContent='Updating Windows to '+latestWindows;
}

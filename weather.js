const $=q=>document.querySelector(q);
const canvas=$('canvas'),ctx=canvas.getContext('2d'),pause=$('.pause'),audio=$('audio'),listen=$('#listen'),choices=[...document.querySelectorAll('.choices button')];
let level=1,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,w,h,last=0,frame;
const drops=Array.from({length:950},()=>({x:Math.random(),y:Math.random(),z:.25+.75*Math.random()}));
function paint(t){
 const dt=paused?0:Math.min((t-last)/1000,.045); last=t;
 ctx.clearRect(0,0,w,h);
 const count=Math.min(950,Math.round(w*h/[9200,2550,970][level]));
 const wind=[.09,.17,.32][level];
 for(let i=0;i<count;i++){
  const d=drops[i],speed=(.5+d.z)*[470,800,1170][level],length=speed*.022;
  d.y=(d.y+dt*speed/(h+60))%1;d.x=(d.x+1-dt*speed*wind/(w+60))%1;
  const x=d.x*(w+60)-30,y=d.y*(h+60)-30;
  ctx.strokeStyle='rgba(196,232,255,'+(.04+d.z*.24*(x/w+.25))+')';
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-wind*length,y+length);ctx.stroke();
 }
 if(!paused)frame=requestAnimationFrame(paint);
}
function reset(){
 cancelAnimationFrame(frame);last=performance.now();paint(last);
}
new ResizeObserver(()=>{
 w=canvas.clientWidth;h=canvas.clientHeight;
 const scale=Math.min(2,devicePixelRatio);canvas.width=w*scale;canvas.height=h*scale;
 ctx.scale(scale,scale);reset();
}).observe(canvas);
function select(n){
 level=n;choices.forEach((b,i)=>b.setAttribute('aria-pressed',i===n));audio.volume=[.17,.43,.8][n];reset();
}
choices.forEach((b,i)=>b.onclick=()=>select(i));
function toggleLabel(){
 pause.setAttribute('aria-label',paused?'Play rain animation':'Pause rain animation');
 pause.querySelector('path').setAttribute('d',paused?'M4 2L16 9 4 16Z':'M4 2h3v14H4zm7 0h3v14h-3z');
}
pause.onclick=()=>{paused=!paused;toggleLabel();reset()};
listen.onclick=async()=>{
 if(!audio.paused){audio.pause();return}
 try{await audio.play()}catch{$('#listen span').textContent='Retry audio'}
};
function label(){listen.setAttribute('aria-pressed',!audio.paused);$('#listen span').textContent=audio.paused?'Listen to rain':'Mute rain'}
audio.onplaying=audio.onpause=label;
select(1);toggleLabel();

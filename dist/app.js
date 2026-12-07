const useFrames=false
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const canvas=$('canvas'),ctx=canvas.getContext('2d'),cache=new Map()
const clamp=x=>Math.min(1,Math.max(0,x))
let p=0,w,h,raf=0
function queue(){if(!raf)raf=requestAnimationFrame(draw)}
function load(i){
 if(!cache.has(i)){
  const im=new Image()
  im.onload=queue
  im.src=useFrames?'frames/'+String(i+1).padStart(4,'0')+'.webp':i+'.webp'
  cache.set(i,im)
 }
 return cache.get(i)
}
if(!useFrames)for(let i=0;i<4;i++)load(i)
function paint(im,z,focus,alpha=1){
 if(!im?.naturalWidth)return
 const scale=Math.max(w/im.naturalWidth,h/im.naturalHeight)*z
 const W=im.naturalWidth*scale,H=im.naturalHeight*scale
 const x=(w-W)*focus,y=(h-H)*.5
 ctx.globalAlpha=alpha;ctx.drawImage(im,x,y,W,H)
 return {x,y,W,H}
}
const anchors=[[.53,.81],[.35,.33],[.82,.55]]
function draw(){
 raf=0
 let room
 if(useFrames){
  const n=Math.round(299*p)
  load(n)
  for(let j=1;j<7;j++)for(const k of [n+j,n-j])if(k>=0&&k<300)load(k)
  for(const k of cache.keys())if(Math.abs(k-n)>9)cache.delete(k)
  const near=[...cache.keys()].filter(k=>cache.get(k).naturalWidth).sort((a,b)=>Math.abs(a-n)-Math.abs(b-n))[0]
  room=paint(cache.get(near),1,.5)
 }else{
  const starts=[0,.18,.39,.725],ends=[.26,.47,.795,1]
  starts.forEach((start,i)=>{
   if(p<start||p>ends[i])return
   const t=clamp((p-start)/(ends[i]-start))
   let a=i?clamp((p-start)/(ends[i-1]-start)):1
   const box=paint(load(i),1+t*[.34,.24,.09,.23][i]+(i===2?.53*clamp((p-.71)/.085):0),[.56,.52,.51,.5][i],a*a*(3-2*a))
   if(i===2)room=box
  })
 }
 if(room&&p>.58&&p<.74)all('.spot').forEach((el,i)=>{
  el.style.left=Math.max(16,Math.min(w-el.offsetWidth-16,room.x+room.W*anchors[i][0]-20))+'px'
  el.style.top=room.y+room.H*anchors[i][1]+'px'
 })
}
function resize(){
 w=innerWidth;h=innerHeight
 const d=Math.min(devicePixelRatio,2,3840/w)
 canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0);queue()
}
resize();addEventListener('resize',resize)
const lenis=new Lenis({lerp:.095})
gsap.registerPlugin(ScrollTrigger)
lenis.on('scroll',ScrollTrigger.update)
gsap.ticker.add(t=>lenis.raf(t*1000))
function update(v){
 p=v;queue()
 for(const [id,start,end] of [['intro',0,.15],['living',.45,.6],['details',.6,.72],['suite',.8,.9],['mirage',.92,1.01],['sheet',.958,1.01]]){
  const el=$('#'+id),show=p>=start&&p<end
  el.classList.toggle('show',show);el.inert=!show
 }
 $('#intro').style.setProperty('--drift',-p*250+'px')
 const index=p<.43?0:p<.765?1:2
 all('nav button').forEach((b,i)=>b.classList.toggle('active',i===index))
 $('.progress').firstChild.nodeValue='0'+(index+1)
 $('b').style.width=5+95*p+'%'
 $('.scroll').hidden=p>.08
 $('footer').classList.toggle('hide',p>.92);$('footer').inert=p>.92
}
ScrollTrigger.create({start:0,end:'max',onUpdate:s=>update(s.progress)})
update(scrollY/(document.body.scrollHeight-innerHeight))
function menu(open){$('aside').hidden=!open;$('.menu').setAttribute('aria-expanded',open)}
$('.menu').onclick=()=>menu($('aside').hidden)
document.addEventListener('click',e=>{if(!e.target.closest('.menu,aside'))menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
all('[data-to]').forEach(b=>b.onclick=()=>{menu(false);lenis.scrollTo(+b.dataset.to*lenis.limit,{duration:1.8})})
all('.spot').forEach(b=>b.onclick=()=>b.classList.toggle('open'))
const dialog=$('dialog')
$('#enquire').onclick=()=>{lenis.stop();dialog.showModal()}
$('.close').onclick=()=>dialog.close()
dialog.onclose=()=>lenis.start()
$('form').onsubmit=e=>{
 e.preventDefault()
 const [name,email,dates]=e.target.elements
 location.href='mailto:viewings@sarab.example?subject=SARAB%20Private%20Viewing&body='+encodeURIComponent('I would like to view Residence 01.\n'+dates.value+'\n'+name.value+'\n'+email.value)
}
let audio,gain,on=false
$('#sound').onclick=()=>{
 if(!audio){
  audio=new AudioContext();gain=audio.createGain();gain.gain.value=0;gain.connect(audio.destination)
  for(const f of [110,164.81,220.3,277.18,329.63]){
   const osc=audio.createOscillator(),amp=audio.createGain(),wave=audio.createOscillator(),depth=audio.createGain()
   osc.frequency.value=f;wave.frequency.value=f/2500;depth.gain.value=.08;amp.gain.value=.1
   wave.connect(depth).connect(amp.gain);osc.connect(amp).connect(gain);wave.start();osc.start()
  }
 }
 audio.resume();on=!on;gain.gain.setTargetAtTime(on?.15:0,audio.currentTime,.25)
 $('#sound').setAttribute('aria-pressed',on);$('#sound span').textContent=on?'Sound on':'Sound off'
}

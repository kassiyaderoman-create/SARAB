const useFrames=false
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const canvas=$('canvas'),ctx=canvas.getContext('2d'),cache=new Map()
const clamp=x=>Math.min(1,Math.max(0,x))
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
const chapters=all('nav button')
const spots=all('.spot')
const previous=$('#previous-chapter'),next=$('#next-chapter')
let chapter=0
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
 ctx.clearRect(0,0,w,h)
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
   const zoom=reducedMotion.matches ? 1 : 1+t*[.34,.24,.09,.23][i]+(i===2?.53*clamp((p-.71)/.085):0)
   const box=paint(load(i),zoom,[.56,.52,.51,.5][i],a*a*(3-2*a))
   if(i===2)room=box
  })
 }
 if(room&&w>820&&p>=.6&&p<.72)spots.forEach((el,i)=>{
  el.style.left=Math.max(16,Math.min(w-el.offsetWidth-16,room.x+room.W*anchors[i][0]-20))+'px'
  el.style.top=Math.max(130,Math.min(h-115,room.y+room.H*anchors[i][1]))+'px'
 })
}
function resize(){
 w=canvas.clientWidth;h=canvas.clientHeight
 const d=Math.min(devicePixelRatio,2,3840/w)
 canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0);queue()
}
resize();addEventListener('resize',resize)
const lenis=new Lenis({lerp:.095,smoothWheel:!reducedMotion.matches})
gsap.registerPlugin(ScrollTrigger)
lenis.on('scroll',ScrollTrigger.update)
gsap.ticker.add(t=>lenis.raf(t*1000))
function update(v){
 p=clamp(v);queue()
 for(const [id,start,end] of [['intro',0,.15],['living',.45,.6],['details',.6,.72],['suite',.8,.9],['mirage',.92,1.01],['sheet',.958,1.01]]){
  const el=$('#'+id),show=p>=start&&p<end
  el.classList.toggle('show',show);el.inert=!show
 }
 chapter=p<.43?0:p<.765?1:2
 chapters.forEach((button,index)=>{
  button.classList.toggle('active',index===chapter)
  if(index===chapter)button.setAttribute('aria-current','step')
  else button.removeAttribute('aria-current')
 })
 $('#chapter-number').textContent='0'+(chapter+1)
 $('.track b').style.width=5+95*p+'%'
 previous.setAttribute('aria-disabled',chapter===0)
 next.setAttribute('aria-disabled',chapter===chapters.length-1)
 $('footer').classList.toggle('hide',p>.92);$('footer').inert=p>.92
}
ScrollTrigger.create({start:0,end:'max',onUpdate:s=>update(s.progress)})
update(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))

const menuToggle=$('.menu'),menuPanel=$('#tour-menu')
function menu(open){
 menuPanel.hidden=!open
 menuToggle.setAttribute('aria-expanded',open)
}
menuToggle.onclick=()=>menu(menuPanel.hidden)
document.addEventListener('click',event=>{
 if(!event.target.closest('.menu,#tour-menu'))menu(false)
})
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&!menuPanel.hidden){
  menu(false)
  menuToggle.focus()
 }
})
function goTo(button){
 if(menuPanel.contains(button))menuToggle.focus()
 menu(false)
 lenis.scrollTo(+button.dataset.to*lenis.limit,{
  duration:1.8,
  immediate:reducedMotion.matches,
  onComplete:()=>{
   if(button.dataset.focus)document.getElementById(button.dataset.focus).focus({preventScroll:true})
  }
 })
}
all('[data-to]').forEach(button=>button.onclick=()=>goTo(button))
previous.onclick=()=>{if(chapter>0)goTo(chapters[chapter-1])}
next.onclick=()=>{if(chapter<chapters.length-1)goTo(chapters[chapter+1])}

const spotButtons=all('.spot button')
spotButtons.forEach(button=>button.onclick=()=>{
 const wasOpen=button.getAttribute('aria-expanded')==='true'
 spotButtons.forEach(spot=>{
  const open=spot===button&&!wasOpen
  spot.setAttribute('aria-expanded',open)
  document.getElementById(spot.getAttribute('aria-controls')).hidden=!open
 })
 queue()
})

const dialog=$('dialog'),form=$('form'),enquire=$('#enquire')
const viewingEmail=dialog.dataset.viewingEmail.trim()
const canRequestViewing=/^[^\s@?#&]+@[^\s@?#&]+\.[^\s@?#&]+$/.test(viewingEmail)
form.hidden=!canRequestViewing
$('#viewing-unavailable').hidden=canRequestViewing
enquire.onclick=()=>{
 lenis.stop()
 dialog.showModal()
}
$('.close').onclick=()=>dialog.close()
dialog.onclose=()=>{
 lenis.start()
 enquire.focus({preventScroll:true})
}
form.onsubmit=event=>{
 event.preventDefault()
 if(!canRequestViewing)return
 const contact=new FormData(form)
 const body=[
  'I would like to view Residence 01.',
  contact.get('dates'),contact.get('name'),contact.get('email')
 ].filter(Boolean).join('\n')
 location.href='mailto:'+encodeURIComponent(viewingEmail).replace('%40','@')+
  '?subject=SARAB%20Private%20Viewing&body='+encodeURIComponent(body)
}
let audio,gain,on=false
const sound=$('#sound'),soundLabel=$('#sound span')
sound.onclick=async()=>{
 sound.disabled=true
 try{
  if(!audio){
   const AudioContextClass=window.AudioContext||window.webkitAudioContext
   if(!AudioContextClass)throw new Error('AudioContext unavailable')
   audio=new AudioContextClass()
   gain=audio.createGain()
   gain.gain.value=0
   gain.connect(audio.destination)
   for(const frequency of [110,164.81,220.3,277.18,329.63]){
    const oscillator=audio.createOscillator(),amp=audio.createGain()
    const wave=audio.createOscillator(),depth=audio.createGain()
    oscillator.frequency.value=frequency
    wave.frequency.value=frequency/2500
    depth.gain.value=.08
    amp.gain.value=.1
    wave.connect(depth).connect(amp.gain)
    oscillator.connect(amp).connect(gain)
    wave.start()
    oscillator.start()
   }
  }
  await audio.resume()
  on=!on
  gain.gain.setTargetAtTime(on ? .15 : 0,audio.currentTime,.25)
  sound.setAttribute('aria-pressed',on)
  soundLabel.textContent=on?'Sound on':'Sound off'
 }catch{
  sound.setAttribute('aria-label','Ambient sound unavailable')
  soundLabel.textContent='Sound unavailable'
 }finally{
  sound.disabled=false
 }
}

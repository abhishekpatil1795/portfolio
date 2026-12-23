'use strict'
function booking(root) {
  const selected = new Set()
  const unavailable = new Set(['A2','A3','B5','C1','D4','D5'])
  const box = document.createElement('div')
  box.className='sample booking'
  root.append(box)
  function add(tag,text,cls='',parent=box) {
    const node=document.createElement(tag)
    node.className=cls
    node.textContent=text
    parent.append(node)
    return node
  }
  function action(label,fn,cls,parent){
    const btn=add('button',label,cls,parent)
    btn.type='button'
    btn.onclick=fn
    return btn
  }
  const shows=['4:30 PM','7:00 PM','9:30 PM']
  let show=shows[1]
  const price=()=> '₹'+selected.size*240
  const places=()=>Array.from(selected).sort().join(', ')
  const heading=()=>{
    box.replaceChildren()
    add('div','Pune   /   Cinema 01   /   Booking demo','venue')
    add('h3','After the Rain')
    root.scrollTop=0
  }
  function choose(){
    heading()
    const times=add('div','','showtimes')
    times.setAttribute('role','group')
    times.setAttribute('aria-label','Showtime')
    for(const time of shows){
      const btn=action(time,()=>{
        if(show===time)return
        show=time
        selected.clear()
        choose()
        timesFocus(time)
      },'',times)
      btn.setAttribute('aria-pressed',String(show===time))
    }
    add('div','Screen','screenline')
    const grid=add('div','','s-seats')
    const info=add('div','','s-feedback')
    info.setAttribute('role','status')
    const hold=action('Hold seats',review,'reserve')
    function update(){
      info.textContent=selected.size ? places()+'   ·   '+price() : '₹240 per seat. Grey seats are taken.'
      hold.disabled=!selected.size
      hold.textContent=selected.size?'Hold '+selected.size+(selected.size===1?' seat':' seats'):'Hold seats'
    }
    for (const row of 'ABCD') for(let i=1;i<=5;i++){
      const key=row+i
      const btn=action(key,()=>{
        if(selected.has(key))selected.delete(key)
        else selected.add(key)
        btn.setAttribute('aria-pressed',String(selected.has(key)))
        update()
      },'',grid)
      btn.disabled=unavailable.has(key)
      btn.setAttribute('aria-pressed',String(selected.has(key)))
    }
    update()
  }
  function timesFocus(time){
    box.querySelectorAll('.showtimes button')[shows.indexOf(time)].focus()
  }
  function review(){
    heading()
    add('p','Booking held for '+places()+' at '+show+'.','s-feedback')
    const ticket=add('div','','ticket')
    add('strong',selected.size+(selected.size===1?' ticket':' tickets')+' × ₹240','',ticket)
    add('strong',price(),'',ticket)
    add('p','This booking stays in your browser. No payment will be taken.')
    action('Confirm demo booking',confirmBooking,'reserve').focus()
    action('Change seats',()=>{choose();box.querySelector('.s-seats [aria-pressed=true]').focus()},'change')
  }
  function confirmBooking(){
    heading()
    const ticket=add('div','','ticket receipt')
    ticket.setAttribute('role','status')
    add('strong','Booking confirmed','',ticket)
    add('span',show+'   ·   '+price(),'',ticket)
    add('span','Seats   '+places(),'',ticket)
    add('div','','barcode',ticket).setAttribute('aria-hidden','true')
    add('small','Demo ticket only. No charge or real reservation.','',ticket)
    action('Start again',()=>{selected.clear();choose();timesFocus(show)},'reserve').focus()
  }
  choose()
}

const $=s=>document.querySelector(s)
const modal=$('dialog'),content=$('#content'),original=$('#original')
const previews=new Map([
 ['event794.jpg','event794.jpg'], ['event795.jpg','event795.jpg'], ['event796.jpg','event796.jpg'], ['event797.jpg','event797.jpg'], ['event798.jpg','event798.jpg'], ['event799.jpg','event799.jpg'],
 ['vision.jpeg','vision.jpeg'],['merit.jpg','merit.jpg'],['internship.png','internship.png'],['codex.png','codex.png'],['adobe.jpg','adobe.pdf'],
 ['ai.jpg','ai.pdf'],['speaking.jpg','speaking.pdf'],['research.jpg','research.pdf'],['resume.png','Abhishekpatil_swe.pdf']
])
function prepareDemos(){
  if(document.querySelector('link[rel="preconnect"]'))return
  const connection=document.createElement('link')
  connection.rel='preconnect'
  connection.href='https://abhishekpatil1795.github.io'
  document.head.append(connection)
}
for(const btn of document.querySelectorAll('[data-demo]:not([data-demo="frontrow"])')){
  btn.addEventListener('pointerenter',prepareDemos,{once:true})
  btn.addEventListener('focus',prepareDemos,{once:true})
}
const demos=new Map(['AgentKernel','switchyard-llm-gateway','nexuskv','relaybench'].map(name=>[name,'https://abhishekpatil1795.github.io/'+name+'/']))
demos.set('frontrow','https://frontrow-booking.onrender.com/')
$('#close').onclick=()=>modal.close()
let reading=-1;modal.onclose=()=>{if(!modal.open){content.replaceChildren();if(reading>=0){const rect=high.getBoundingClientRect();if(!reduce.matches&&innerHeight>520)scrollTo({top:scrollY+rect.top+reading*(rect.height-spot.offsetHeight)/(panels.length-1),behavior:'instant'});reading=-1;schedule()}}}
document.querySelectorAll('[data-img],[data-demo]').forEach(link=>link.onclick=e=>{
  e.preventDefault()
  if(link.classList.contains('certPanel'))reading=panels.indexOf(link)
  const {img,demo}=link.dataset
  const url=img?previews.get(img):demos.get(demo)
  if(!url)return
  const title=img?(link.querySelector('strong')?.textContent||'Résumé'):link.closest('article').querySelector('h3').textContent
  $('#title').textContent=title
  content.replaceChildren()
  original.href=url
  original.textContent=img?(url.endsWith('.pdf')?'Open PDF':'View image'):demo==='frontrow'?'Hosted app':'Open demo'
  if(img){
    const pic=document.createElement('img')
    pic.src=img
    pic.alt=title
    if(url.endsWith('.pdf')||img.startsWith('event')){
      pic.className='zoom'
      pic.tabIndex=0
      pic.setAttribute('role','button')
      pic.setAttribute('aria-label','Toggle zoom for '+title)
      pic.onclick=()=>pic.classList.toggle('large')
      pic.onkeydown=event=>{if(['Enter',' '].includes(event.key)){event.preventDefault();pic.click()}}
    }
    content.append(pic)
  }else if(demo==='frontrow')booking(content)
  else{
    const frame=document.createElement('iframe')
    frame.title=title+' interactive demo'
    frame.referrerPolicy='no-referrer'
    frame.sandbox='allow-scripts allow-forms' + (new URL(url).origin===location.origin?'':' allow-same-origin')
    frame.allow="camera 'none'; microphone 'none'; geolocation 'none'; payment 'none'"
    const loading=document.createElement('div')
    loading.className='loading-demo'
    loading.setAttribute('role','status')
    loading.textContent='Opening '+title+'…'
    const delay=setTimeout(()=>{
      if(!loading.isConnected)return
      loading.textContent='Still loading '+title+'. You can wait or retry.'
      const retry=document.createElement('button')
      retry.textContent='Retry'
      retry.onclick=()=>{link.click()}
      loading.append(retry)
    },10000)
    frame.onload=()=>{clearTimeout(delay);loading.remove()}
    frame.src=url
    content.append(loading,frame)
  }
  modal.showModal()
  content.scrollTop=content.scrollLeft=0
  $('#close').focus()
})
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const list=q=>Array.from(document.querySelectorAll(q))
const clamp=x=>Math.max(0,Math.min(1,x))
const ease=x=>clamp(x)**2*(3-2*clamp(x))
const menu=$('#menu'),header=$('header')
function expand(open){
 header.classList.toggle('open',open)
 menu.setAttribute('aria-expanded',String(open))
}
menu.onclick=()=>expand(!header.classList.contains('open'))
header.addEventListener('click',e=>{if(e.target.closest('a'))expand(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('open')){expand(false);menu.focus()}})
const panels=list('.certPanel'),works=list('article')
const rail=$('.rail'),run=$('.run'),stage=$('.stage'),high=$('#highlights')
const palette=['#17171f','#141b36','#193129','#32213b','#332322']
const features=['#17151c','#eee8dc','#22202a']
let at=-1,page=-1,raf=0
function go(section,n,count){
 const box=section.getBoundingClientRect()
 const top=scrollY+box.top+clamp(n/(count-1))*(box.height-section.firstElementChild.offsetHeight)
 scrollTo({top,behavior:reduce.matches?'instant':'smooth'})
}
list('.arrows button').forEach((b,i)=>b.onclick=()=>go(high,(at+(i?1:panels.length-1))%panels.length,panels.length))
list('.gauge button').forEach((b,i)=>b.onclick=()=>go(run,(page+(i?1:4))%5,5))
works.forEach((work,i)=>{
 const show=()=>{
   $('#title').textContent=work.querySelector('h3').textContent
   original.href=work.querySelector('a').href
   original.textContent='Source'
   const copy=document.createElement('div')
   copy.className='description'
   copy.append(work.querySelector('template').content.cloneNode(true))
   const demo=work.querySelector('[data-demo]')
   const action=document.createElement('button')
   action.textContent='Live demo ↗'
   action.className='cta'
   action.onclick=()=>demo.click()
   copy.append(action)
   content.replaceChildren(copy)
   modal.showModal()
   $('#close').focus()
 }
 work.querySelector('.cover').onclick=work.querySelector('.details').onclick=show
 work.onfocusin=e=>{
   if(!reduce.matches&&i!==page&&e.target.matches(':focus-visible')){
    const box=run.getBoundingClientRect()
    scrollTo({top:scrollY+box.top+i*(box.height-rail.offsetHeight)/4,behavior:'instant'})
   }
 }
})
function swipe(el,target,which,count){
 let start
 el.addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true})
 el.addEventListener('touchend',e=>{
   if(!start||reduce.matches)return
   const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY
   if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.4)go(target,which()-Math.sign(dx),count)
 },{passive:true})
}
swipe(rail,run,()=>page,5)
swipe($('.spot'),high,()=>at,panels.length)
list('.wheel').forEach(r=>Array.from(r.children).forEach((el,i)=>el.style.transform='rotateY('+360*i/r.children.length+'deg) translateZ(39vw)'))
$('.pause').onclick=e=>{
 const paused=document.body.classList.toggle('paused')
 e.target.setAttribute('aria-pressed',paused)
 e.target.textContent=paused?'Resume motion':'Pause motion'
}
const flights=list('.flight img'),spot=$('.spot')
const mailHelp=$('#mailHelp')
$('.round').addEventListener('click',()=>{mailHelp.hidden=false})
$('#mailHelp button').onclick=async e=>{
 const address=$('.round').href.slice(7)
 try{await navigator.clipboard.writeText(address);e.target.textContent='Copied ✓'}
 catch{const r=document.createRange();r.selectNodeContents($('footer .actions a'));getSelection().removeAllRanges();getSelection().addRange(r);$('#mailHelp span').textContent='Address selected. Use your device’s Copy command.'}
}

const visibility=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('moving',e.isIntersecting)),{rootMargin:'120px'})
visibility.observe($('.social'))
visibility.observe($('footer'))
const warm=new IntersectionObserver(entries=>{
 if(!entries.some(e=>e.isIntersecting))return
 if(!navigator.connection?.saveData)prepareDemos()
 warm.disconnect()
},{rootMargin:'500px'})
warm.observe(run)
let lastP,lastJ,lastF,lastFan,lastW,lastH,wasFlat
function draw(){
 raf=0
 const W=innerWidth,H=stage.offsetHeight,sm=W<761
 const progress=el=>{const rect=el.getBoundingClientRect();return clamp(-rect.top/Math.max(1,rect.height-el.firstElementChild.offsetHeight))}
 const p=progress($('.intro')),j=reading>=0?reading:progress(high)*(panels.length-1),f=progress(run)*4
 const flat=reduce.matches||innerHeight<=520
 const changed=W!==lastW||H!==lastH||flat!==wasFlat
 lastW=W;lastH=H;wasFlat=flat
 const rect=$('#resume').getBoundingClientRect()
 const fan=flat?0:ease((innerHeight-rect.top)/(innerHeight+rect.height))
 const w=works[0].offsetWidth
 header.classList.toggle('at-end',document.querySelector('footer').getBoundingClientRect().top<40)
 const day=document.elementFromPoint(W*.27,Math.min(98,H*.2))?.closest('.light')
 if(!modal.open&&!header.classList.contains('open'))header.classList.toggle('day',high.getBoundingClientRect().top<=75&&high.getBoundingClientRect().bottom>75?!reduce.matches&&innerHeight>520&&Math.round(j)>=4&&Math.round(j)<9:!!day)
 if(changed||lastP!==p){
 lastP=p
 const zoom=(reduce.matches||innerHeight<=520)?0:ease((p-.06)/.69)
 const final=Math.min(H*.255,W*.31)
 const reveal=reduce.matches||innerHeight<=520?0:ease((p-.035)/.22)
 const dim=(reduce.matches||innerHeight<=520)?1:1-ease(p/.28)
 const size=(sm?Math.max(W*1.24,H*.73):Math.max(W*.59,H*1.04))*(1-zoom)+final*2.16*zoom
 const startX=(sm?.5:.72)*W*(1-zoom)+W*.5*zoom-size*.50
 const startY=(sm?H*.255-size*.38:Math.min(0,H*.4-size*.38))*(1-zoom)+(H*.5-size*.5)*zoom
 $('.campus').style.setProperty('--fade',(1-zoom)*(sm?0:32)+'%')
 if($('.campus').style.width!==W+'px')$('.campus').style.width=W+'px'
 $('.campus').style.transform='translate3d('+startX+'px,'+startY+'px,0) scale('+size/W+')'
 const R=size/2.16, cx=startX+size/2,cy=startY+size/2
 $('.aperture').style.opacity=1-reveal
 $('.iris').style.opacity=reveal
 const placement='translate3d('+(cx-150)+'px,'+(cy-150)+'px,0) scale('
 $('.iris').style.transform=placement+(R/150)+')'
 $('.orbit').style.transform=placement+((R*2+W*.025)/300)+')'
 $('.orbit').style.opacity=reveal
 for(const sel of ['.headline','.badges','.shade']){
   $(sel).style.opacity=dim
   $(sel).style.visibility=dim?'visible':'hidden'
 }
 $('.ticker em').style.transform='translateX('+(p-.4)*W*.55+'px)'
 $('.ticker b').style.transform='translateX('+(.6-p)*W*.65+'px)'
 $('.stamp').style.opacity=ease((p-.78)/.2)
 }
 if(changed||lastJ!==j){
 lastJ=j
 const idx=Math.round(j)
 if(at!==idx){
  at=idx
  $('#number').textContent=String(idx+1).padStart(2,'0')
 }
 const light=!flat&&idx>=4&&idx<9
 spot.classList.toggle('light',light)
 panels.forEach((el,i)=>{
   const d=i-j,show=flat||i===idx
   if(el.inert===show)el.inert=!show
   if(el.hidden===show)el.hidden=!show
   if(!show)return
   el.style.opacity=flat?1:1-.42*ease((Math.abs(d)-.22)/.28)
   el.style.transform=flat?'none':'translateY('+d*7+'%) scale('+(1-d*.1)+')'
 })
 if(!flat)flights.forEach((img,i)=>{
   const n=flights.length
   const d=((i-j+2+n)%n)-2
   const visible=d>=-1&&d<3.5
   if(img.hidden===visible)img.hidden=!visible
   if(!visible)return
   const slot=i%4, left=slot<2, top=slot%2===0
   const z=1/(1+d*.38), travel=z-1
   const x=(left?-1:1)*((sm?24:32)+(sm?9:13)*travel)
   const y=(top?-1:1)*((sm?28:15)+(sm?(travel>0?18:3):10)*travel)
   img.style.opacity=(1-ease((-d-.45)/.55))*(1-ease((d-2.5)/1))
   img.style.transform='translate(-50%,-50%) translate('+x+'vw,'+y+'svh) rotate('+((left?1:-1)*(top?5:-7)+d*3)+'deg) scale('+z+')'
 })
 $('.spot .meter i').style.transform='scaleX('+((j+1)/panels.length)+')'
 }
 if(lastFan!==fan){$('.sheet').style.setProperty('--fan',fan);lastFan=fan}
 if(!flat&&(changed||lastF!==f)){
  lastF=f
  const index=Math.round(f)
  if(page!==index){
   page=index
   rail.style.backgroundColor=palette[index]
   $('.gauge b').textContent='0'+(index+1)
   works.forEach((el,i)=>el.classList.toggle('current',i===page))
  }
  $('.track').style.transform='translate3d('+(-w*.5-f*(w+W*.07))+'px,-46%,0)'
  works.forEach((el,i)=>{
   const delta=Math.max(-1,Math.min(1,i-f))
   el.firstElementChild.style.transform='rotateY('+(-delta*14)+'deg) translateY('+delta*-7+'%)'
   el.firstElementChild.style.opacity=1-Math.abs(delta)*.48
  })
  $('.gauge i').style.transform='scaleX('+((1+f)/5)+')'

 }
}
function schedule(){if(!raf)raf=requestAnimationFrame(draw)}
addEventListener('scroll',schedule,{passive:true})
addEventListener('resize',schedule)
reduce.addEventListener('change',schedule)
document.fonts.ready.then(schedule)
draw()
if(!reduce.matches){
 const wave=new IntersectionObserver(entries=>entries.forEach(({isIntersecting,target})=>{
   if(isIntersecting){
    wave.unobserve(target)
    if(!reduce.matches)target.animate([{opacity:.12,transform:'translateY(22px)'},{opacity:1,transform:'none'}],{duration:600,easing:'cubic-bezier(.23,1,.32,1)'})
   }
 }),{rootMargin:'0px 0px -4% 0px'})
 list('.statement h2,.bio h2,.awards h2,.title h2,.duo h2,.stats,.thumb').forEach(n=>wave.observe(n))
}

const studio=$('.studio'),clip=studio.querySelector('video')
if(!clip.canPlayType('video/webm; codecs="vp9"'))clip.src='studio.mp4'
const videoWarm=new IntersectionObserver(([e])=>{
 if(e.isIntersecting){clip.preload='auto';videoWarm.disconnect()}
},{rootMargin:'350px'})
videoWarm.observe(studio)
let stopped=reduce.matches,onScreen=false
function updateClip(){
 const play=onScreen&&!stopped&&!document.body.classList.contains('paused')&&!document.hidden
 if(play)clip.play().catch(()=>{})
 else clip.pause()
}
function clipLabel(){
 studio.setAttribute('aria-label',clip.paused?'Play coding animation':'Pause coding animation')
 studio.querySelector('span').textContent=clip.paused?'▶':'Ⅱ'
}
clip.onplay=clip.onpause=clipLabel
clipLabel()
studio.onclick=()=>{
 stopped=!clip.paused
 if(!stopped&&document.body.classList.contains('paused'))$('.pause').click()
 updateClip()
}
$('.pause').addEventListener('click',updateClip)
reduce.addEventListener('change',()=>{stopped=reduce.matches;updateClip()})
document.addEventListener('visibilitychange',updateClip)
new IntersectionObserver(([e])=>{onScreen=e.isIntersecting;updateClip()}).observe(studio)

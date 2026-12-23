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
 ['vision.jpeg','vision.jpeg'],['merit.jpg','merit.jpg'],['internship.png','internship.png'],['codex.png','codex.png'],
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
modal.onclose=()=>{if(!modal.open)content.replaceChildren()}
document.querySelectorAll('[data-img],[data-demo]').forEach(link=>link.onclick=e=>{
  e.preventDefault()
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
    if(url.endsWith('.pdf')){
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
const awards=[...document.querySelectorAll('.award')]
const mount=$('.mount')
let selected
function preview(link){
 if(link===selected||!previews.has(link.dataset.img))return
 selected?.classList.remove('selected')
 selected=link
 selected.classList.add('selected')
 const pic=link.querySelector('img').cloneNode()
 pic.loading='eager'
 mount.replaceChildren(pic)
 if(motion.matches && mount.offsetWidth)mount.animate([{transform:'perspective(800px) translateY(28px) rotateY(-18deg) rotate(5deg) scale(.91)',opacity:.3},{transform:'rotate(-3deg)',opacity:1}],{duration:530,easing:'cubic-bezier(.18,.74,.2,1)'})
}
function followReading(){
 if(!mount.offsetWidth)return
 const line=innerHeight*.46
 const current=awards.find(a=>a.getBoundingClientRect().bottom>=line)
 preview(current||awards.at(-1))
}
awards.forEach(a=>{
 a.addEventListener('mouseenter',()=>preview(a))
 a.addEventListener('focus',()=>preview(a))
})
$('.records').addEventListener('mouseleave',followReading)

const motion = matchMedia('(prefers-reduced-motion: no-preference)')
const opening = $('.opening'), paper = $('.paper'), stage = $('.scene')
const print = $('.print'), arrow = $('.pointer'), photo = $('.photo')
const tracks = [...document.querySelectorAll('.kinetic div')]
const cases = [...document.querySelectorAll('article')]
const clamp = x => Math.min(1, Math.max(0, x))
function ease(x) { x=clamp(x); return x*x*(3-2*x) }
function prop(el, name, value) { el.style.setProperty('--'+name, value) }
let ticking=false, layout, active=false, pointerX=0, pointerY=0, dx=0, dy=0
function measure() {
  if (!active) return
  const previous=paper.style.transform
  paper.style.transform='none'
  const panel=paper.getBoundingClientRect(), art=$('.art').getBoundingClientRect()
  const overflow=Math.max(0, panel.height-innerHeight)
  layout={overflow, distance:Math.max(1,opening.offsetHeight-stage.offsetHeight),
    x:panel.width/2-art.left-art.width/2,y:panel.height/2+overflow/2-(art.top-panel.top+art.height/2),
    size:art.width, ratio:Math.min(innerWidth*.57,innerHeight*.46,475)/art.width}
  paper.style.transform=previous
  stage.style.top=-overflow+'px'
  schedule()
}
function paint(){
  ticking=false
  if(!active || !layout) return
  const {overflow,distance,x,y,size,ratio}=layout
  const t=clamp((scrollY-overflow)/distance), center=ease((t-.09)/.72)
  const focus=paper.contains(document.activeElement) && document.activeElement.matches(':focus-visible')
  const pull=focus?0:ease(t/.82), zoom=1-.27*pull
  const m=focus?0:center
  dx+=(pointerX-dx)*.13;dy+=(pointerY-dy)*.13
  paper.style.transform='scale('+zoom+')'
  prop(paper,'ink-alpha',focus?1:1-ease((t-.035)/.2))
  prop(paper,'paper-alpha',focus?1:1-ease((t-.14)/.24))
  prop(stage,'type-alpha',focus?0:ease((t-.375)/.16))
  paper.style.pointerEvents=!focus&&t>.23?'none':''
  prop(print,'tape-alpha',1-ease(m*3))
  prop(print,'crop',(m*50)+'%')
  prop(print,'turn',(m*240+t*95)+'deg')
  prop(print,'arc',.68*ease((m-.48)*2))
  prop($('.reading'),'progress',clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)))
  prop(print,'ring',ease((m-.45)*2))
  print.style.transform='translate3d('+x*m+'px,'+y*m+'px,0) scale('+((1+(ratio-1)*m+.12*Math.sin(m*Math.PI))/zoom)+')'
  photo.style.transform='rotate('+(4*(1-m))+'deg) rotateX('+(-dy*4*(1-m))+'deg) rotateY('+(dx*6*(1-m))+'deg)'
  const exit=focus?0:ease((t-.02)/.96)
  const px=(x*exit*zoom-size*(.17*Math.sin(exit*Math.PI)+.02*exit)+dx*22)/zoom
  const py=(y*exit*zoom+size*(.48*exit-.2*Math.sin(exit*Math.PI))+dy*18)/zoom
  arrow.style.transform='translate3d('+px+'px,'+py+'px,0) rotate('+(-10-exit*27)+'deg) scale('+(1+Math.sin(exit*Math.PI)*.38)+')'
  arrow.style.opacity=1-ease((exit-.81)/.19)
  tracks.forEach((el,i)=>el.style.transform='translate3d('+((i?1:-1)*(t-.7)*innerWidth*.63)+'px,0,0)')
  for (const card of cases){
    const bounds=card.getBoundingClientRect()
    const enter=ease((innerHeight-bounds.top)/(innerHeight*.6))
    const leave=ease((-bounds.top+innerHeight*.04)/bounds.height)
    prop(card,'angle',((1-enter)*-10+leave*6)+'deg')
    prop(card,'rise',((1-enter)*64-leave*46)+'px')
    prop(card,'lift',.88+enter*.12-leave*.06)
    prop(card,'count',((1-enter)*60-leave*75)+'px')
  }
  followReading()
  const sheet=$('.sheet'), footer=$('footer')
  if(sheet && footer){
    const r=ease((innerHeight-sheet.getBoundingClientRect().top)/Math.min(innerHeight*.8,540))
    prop(sheet,'tilt',(-13+r*17)+'deg')
    prop(sheet,'spread',r)
    const end=ease((innerHeight-footer.getBoundingClientRect().top)/footer.offsetHeight)
    prop(footer,'slide',end)
  }
  if(Math.abs(pointerX-dx)+Math.abs(pointerY-dy)>.01)schedule()
}
function schedule(){if(active&&!ticking){ticking=true;requestAnimationFrame(paint)}}
function configure(){
  active=motion.matches
  document.documentElement.classList.toggle('motion',active)
  if(active){measure();return}
  for(const el of [stage,paper,print,arrow,photo,...tracks,...cases,$('.sheet'),$('footer')])el?.removeAttribute('style')
}
addEventListener('scroll',schedule,{passive:true})
addEventListener('resize',measure)
document.addEventListener('focusin',schedule)
document.addEventListener('focusout',schedule)
stage.addEventListener('pointermove',e=>{
  if(!active||e.pointerType!=='mouse')return
  pointerX=e.clientX/innerWidth*2-1;pointerY=e.clientY/innerHeight*2-1;schedule()
})
stage.addEventListener('pointerleave',()=>{pointerX=pointerY=0;schedule()})
motion.addEventListener('change',configure)
configure()
document.fonts.ready.then(measure)
addEventListener('scroll',()=>{if(!active)followReading()},{passive:true})

followReading()

// Decorative movement follows the section's visibility. Keep original headings
// available to assistive technology and restore the text after the animation.
const effects=new Set()
function animateOnce(node,frames,options){
  const effect=node.animate(frames,options)
  effects.add(effect)
  effect.finished.then(()=>effects.delete(effect),()=>effects.delete(effect))
  return effect
}
function lettering(node){
  const title=node.textContent
  const run=document.createElement('span')
  run.setAttribute('aria-hidden','true')
  node.setAttribute('aria-label',title)
  const animations=[]
  for(const ch of title){
    if(ch===' '){run.append(' ');continue}
    const letter=document.createElement('span')
    letter.className='letter'
    letter.textContent=ch
    run.append(letter)
    animations.push(animateOnce(letter,[
      {transform:'translateY(.36em) rotateX(-68deg)',opacity:.18},
      {transform:'translateY(0) rotateX(0deg)',opacity:1}
    ],{duration:550,delay:animations.length*24,fill:'backwards',easing:'cubic-bezier(.2,.8,.22,1)'}))
  }
  node.replaceChildren(run)
  Promise.allSettled(animations.map(a=>a.finished)).then(()=>{
    node.textContent=title
    node.removeAttribute('aria-label')
  })
}
if('IntersectionObserver' in window){
  const trigger=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue
      const node=entry.target
      trigger.unobserve(node)
      if(!motion.matches)continue
      if(node.matches('.projectTitle,.closing h2'))lettering(node)
      else if(node.matches('#about figure')){
        animateOnce(node,[{transform:'rotate(6deg) translateY(36px) scale(.91)'},{transform:'rotate(-4deg) translateY(-3px)'},{transform:'rotate(-3deg)'}],{duration:880,easing:'cubic-bezier(.2,.7,.25,1)'})
      }else if(node.matches('#resume ul')){
        Array.from(node.children).forEach((row,i)=>animateOnce(row,[{opacity:.15,transform:'translateX(-20px)'},{opacity:1,transform:'none'}],{delay:i*90,duration:540,easing:'ease-out',fill:'backwards'}))
      }else{
        animateOnce(node,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)'}],{duration:660,easing:'cubic-bezier(.2,.8,.25,1)'})
      }
    }
  },{rootMargin:'0px 0px -6% 0px'})
  document.querySelectorAll('.projectTitle,.closing h2,#about figure,#resume ul,.award .thumb').forEach(n=>trigger.observe(n))
}
for(const screen of document.querySelectorAll('.screen')){
  screen.addEventListener('pointermove',e=>{
    if(!active||e.pointerType!=='mouse')return
    const rect=screen.getBoundingClientRect()
    const x=clamp((e.clientX-rect.left)/rect.width),y=clamp((e.clientY-rect.top)/rect.height)
    prop(screen,'pitch',(0.5-y)*6+'deg')
    prop(screen,'yaw',(x-0.5)*7+'deg')
    prop(screen,'depth',1.055)
    prop(screen,'px',x*100+'%')
    prop(screen,'py',y*100+'%')
    prop(screen,'glint',1)
  })
  screen.addEventListener('pointerleave',()=>screen.removeAttribute('style'))
}
motion.addEventListener('change',()=>{
  if(!motion.matches)for(const effect of effects)effect.cancel()
})

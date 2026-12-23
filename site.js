'use strict'
function sample(slug, root) {
  root.replaceChildren()
  function el(parent, tag, text = '', cls = '') {
    const e = document.createElement(tag)
    e.className = cls
    e.textContent = text
    parent.append(e)
    return e
  }
  const box = el(root,'div','','sample')
  const heading = el(box,'h3')
  const help = el(box,'p')
  const body = el(box,'div')
  const status = el(box,'p','','s-feedback')
  status.setAttribute('role','status')
  function intro(title, note) {heading.textContent = title; help.textContent = note}
  function tell(message) {status.textContent = message}
  function button(parent, name, action) {
    const b = el(parent,'button',name)
    b.type = 'button'
    b.onclick = () => action(b)
    return b
  }
  if (slug === 'frontrow') {
    intro('Choose your seats','Select seats together, then hold them in one booking. Faded seats are taken.')
    const seats = el(body,'div','','s-seats')
    const selected = new Set()
    const hold = button(body,'Hold seats',() => {
      tell('Booking held for ' + Array.from(selected,b=>b.textContent).join(', ') + '.')
      for (const b of selected) {b.disabled = true; b.setAttribute('aria-pressed','false')}
      selected.clear()
      hold.disabled = true
      hold.textContent = 'Hold seats'
    })
    hold.disabled = true
    for (const r of 'ABCD') for (let i=1; i<=5; i++) {
      const b = button(seats,r+i, key => {
        if (selected.has(key)) selected.delete(key)
        else selected.add(key)
        key.setAttribute('aria-pressed',String(selected.has(key)))
        hold.disabled = !selected.size
        hold.textContent = selected.size ? 'Hold ' + selected.size + (selected.size===1?' seat':' seats') : 'Hold seats'
      })
      b.disabled = ['A2','B4','B5','C1','D3'].includes(b.textContent)
      b.setAttribute('aria-pressed','false')
    }
  }
}
const $=s=>document.querySelector(s)
const modal=$('dialog'),content=$('#content'),original=$('#original')
const previews=new Map([
 ['vision.jpeg','vision.jpeg'],['merit.jpg','merit.jpg'],['internship.png','internship.png'],['codex.png','codex.png'],
 ['ai.jpg','ai.pdf'],['speaking.jpg','speaking.pdf'],['research.jpg','research.pdf'],['dista.png','dista.png'],['resume.png','Abhishekpatil_swe.pdf']
])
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
    if(img==='dista.png')pic.className='turned'
    else if(url.endsWith('.pdf')){
      pic.className='zoom'
      pic.tabIndex=0
      pic.setAttribute('role','button')
      pic.setAttribute('aria-label','Toggle zoom for '+title)
      pic.onclick=()=>pic.classList.toggle('large')
      pic.onkeydown=event=>{if(['Enter',' '].includes(event.key)){event.preventDefault();pic.click()}}
    }
    content.append(pic)
  }else if(demo==='frontrow')sample(demo,content)
  else{
    const frame=document.createElement('iframe')
    frame.title=title+' interactive demo'
    frame.referrerPolicy='no-referrer'
    frame.sandbox='allow-scripts allow-forms' + (new URL(url).origin===location.origin?'':' allow-same-origin')
    frame.allow="camera 'none'; microphone 'none'; geolocation 'none'; payment 'none'"
    frame.src=url
    content.append(frame)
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
 if(motion.matches && mount.offsetWidth)mount.animate([{transform:'translateY(18px) rotate(3deg)',opacity:.3},{transform:'rotate(-3deg)',opacity:1}],{duration:380,easing:'ease-out'})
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
  prop(print,'turn',(t*140)+'deg')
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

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
  function row(parent = body) {return el(parent,'div','','s-row')}
  function button(parent, name, action) {
    const b = el(parent,'button',name)
    b.type = 'button'
    b.onclick = () => action(b)
    return b
  }
  function field(parent,name,value = '') {
    const x = el(parent,'input')
    x.setAttribute('aria-label',name)
    x.placeholder = name
    x.maxLength = 120
    x.value = value
    return x
  }
  function submit(name, initial, verb, run) {
    const form = el(body,'form','','s-row')
    const x = field(form,name,initial)
    x.required = true
    el(form,'button',verb).type = 'submit'
    form.onsubmit = event => {
      event.preventDefault()
      if (!x.value.trim()) {tell('Enter a value first.'); x.focus(); return}
      run(x.value.trim(),x)
    }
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
const $=s=>document.querySelector(s), modal=$('dialog'),content=$('#content'),original=$('#original')
$('#close').onclick=()=>modal.close()
modal.onclose=()=>content.replaceChildren()
document.querySelectorAll('[data-img],[data-demo]').forEach(link=>link.onclick=e=>{
  e.preventDefault()
  const {img,demo}=link.dataset
  const title=img?(link.querySelector('strong')?.textContent||'Résumé'):link.querySelector('.projectTitle').firstChild.textContent
  $('#title').textContent=title
  content.replaceChildren()
  original.href=img?link.href:demo==='frontrow'?'https://frontrow-booking.onrender.com/':'https://abhishekpatil1795.github.io/'+demo+'/'
  original.textContent=img?(link.href.endsWith('.pdf')?'Open PDF':'Original photo'):demo==='frontrow'?'Hosted app':'Open demo'
  if(img){
    let pic=document.createElement('img')
    pic.src=img;pic.alt=link.innerText||title
    if(img==='dista.png')pic.className='turned'
    else if(img==='resume.png'||link.href.endsWith('.pdf')){
      pic.className='zoom';pic.onclick=()=>pic.classList.toggle('large')
    }
    content.append(pic)
  }else if(demo==='frontrow'){sample(demo,content)}
  else{
    const frame=document.createElement('iframe')
    frame.title=title+' interactive demo'
    frame.src=original.href;frame.referrerPolicy='no-referrer'
    content.append(frame)
  }
  modal.showModal();content.scrollTop=0;$('#close').focus()
})
const motion=matchMedia('(prefers-reduced-motion:no-preference)'),wheel=$('.burst')
function roll(){
  const y=Math.min(scrollY,innerHeight)
  wheel.style.setProperty('--spin',12+y*.65+'deg')
  wheel.style.setProperty('--travel',Math.min(135,y*.28)+'%')
}
addEventListener('scroll',roll,{passive:true});roll()
const appear=new IntersectionObserver(items=>items.forEach(item=>{
 if(!item.isIntersecting)return
 if(motion.matches)item.target.animate([{opacity:.25,transform:'translateY(28px)'},{opacity:1,transform:'none'}],{duration:520,easing:'ease-out'})
 appear.unobserve(item.target)
}))
document.querySelectorAll('article,.award').forEach(el=>appear.observe(el))

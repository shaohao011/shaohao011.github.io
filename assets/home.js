const all = selector => [...document.querySelectorAll(selector)]
const filters = all('.filters button')
function filter(index) {
  filters.forEach((b,i)=>b.setAttribute('aria-pressed', i===index))
  all('.group').forEach((g,i)=>g.hidden=!!index && i+1!==index)
}
filters.forEach((b,i)=>b.onclick=()=>filter(i))
all('.news a').forEach(a=>a.onclick=()=>filter(0))
const videos=all('video')
const motion=document.querySelector('#motion')
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches
function sync(v){
  const btn=v.nextElementSibling
  btn.textContent=v.paused?'▶':'Ⅱ'
  btn.setAttribute('aria-label',v.paused?'Play preview':'Pause preview')
}
function update(v){
  if(v.dataset.visible && !v.manualPause) v.play().catch(()=>sync(v))
  else v.pause()
  sync(v)
}
const observer=new IntersectionObserver(entries=>entries.forEach(({target:v,isIntersecting})=>{
  v.dataset.visible=isIntersecting?'yes':''
  update(v)
}))
function toggle(state){
  paused=state
  motion.textContent=paused?'Play previews':'Pause previews'
  videos.forEach(v=>{v.manualPause=paused;update(v)})
}
motion.onclick=()=>toggle(!paused)
videos.forEach(v=>{
  v.autoplay=false
  v.onplay=v.onpause=()=>sync(v)
  v.nextElementSibling.onclick=()=>{v.manualPause=!v.paused;update(v)}
  observer.observe(v)
})
toggle(paused)
const dialog=document.querySelector('dialog')
const pre=dialog.querySelector('pre'),copy=dialog.querySelector('#copy')
all('.cite').forEach(b=>b.onclick=()=>{
  pre.textContent=b.nextElementSibling.content.textContent
  copy.textContent='Copy'
  dialog.showModal()
})
copy.onclick=async()=>{
  try{await navigator.clipboard.writeText(pre.textContent); copy.textContent='Copied'}
  catch{getSelection().selectAllChildren(pre);copy.textContent='Select and copy'}
}
dialog.querySelector('#close').onclick=()=>dialog.close()

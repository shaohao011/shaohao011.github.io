const all = selector => [...document.querySelectorAll(selector)]
const filters = all('.filters button')
function filter(index) {
  filters.forEach((b,i)=>b.setAttribute('aria-pressed', i===index))
  all('.group').forEach((g,i)=>g.hidden=!!index && i+1!==index)
}
filters.forEach((b,i)=>b.onclick=()=>filter(i))
all('.news a').forEach(a=>a.onclick=()=>filter(0))
const morePapers = document.querySelector('#other-papers')
if (morePapers) {
  const summary = morePapers.querySelector('summary')
  const count = morePapers.querySelectorAll('article').length
  morePapers.addEventListener('toggle', () => {
    summary.textContent = morePapers.open ? 'Hide ' + count + ' papers' : 'Show ' + count + ' more papers'
  })

  function revealLinkedPaper() {
    const paper = document.getElementById(location.hash.slice(1))
    if (!paper || !morePapers.contains(paper)) return

    const wasHidden = morePapers.closest('.group').hidden || !morePapers.open
    if (morePapers.closest('.group').hidden) filter(0)
    morePapers.open = true
    if (wasHidden) requestAnimationFrame(() => paper.scrollIntoView())
  }

  addEventListener('hashchange', revealLinkedPaper)
  revealLinkedPaper()
}
const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)')

function syncPreview(video) {
  const toggle = video.nextElementSibling
  toggle.textContent = video.paused ? '▶' : 'Ⅱ'
  toggle.setAttribute('aria-label', video.paused ? 'Play preview' : 'Pause preview')
}

function updatePreview(video) {
  if (video.dataset.visible && !video.manualPause) {
    video.play().catch(() => syncPreview(video))
  } else {
    video.pause()
  }
  syncPreview(video)
}

const previewObserver = new IntersectionObserver(entries => {
  for (const {target: video, isIntersecting} of entries) {
    video.dataset.visible = isIntersecting ? 'yes' : ''
    updatePreview(video)
  }
})

all('.preview-media video').forEach(video => {
  const choices = [...video.closest('figure').querySelectorAll('[data-preview-src]')]
  let selected = 0

  function selectScene(index) {
    if (selected !== index) {
      selected = index
      const choice = choices[index]
      choices.forEach((button, i) => button.setAttribute('aria-pressed', i === index))
      video.setAttribute('aria-label', choice.dataset.previewLabel)
      video.src = choice.dataset.previewSrc
      video.load()
    } else if (video.ended) {
      video.currentTime = 0
    }
    updatePreview(video)
  }

  video.autoplay = false
  video.manualPause = prefersReducedMotion.matches
  video.onplay = video.onpause = () => syncPreview(video)
  video.nextElementSibling.onclick = () => {
    video.manualPause = !video.paused
    updatePreview(video)
  }

  if (choices.length > 1) {
    video.loop = false
    video.addEventListener('ended', () => selectScene((selected + 1) % choices.length))
    choices.forEach((choice, index) => {
      choice.onclick = () => {
        video.loop = true
        selectScene(index)
      }
    })
  }

  previewObserver.observe(video)
})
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
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return
  const { left, right, top, bottom } = dialog.getBoundingClientRect()
  if (event.clientX < left || event.clientX >= right || event.clientY < top || event.clientY >= bottom) {
    dialog.close()
  }
})

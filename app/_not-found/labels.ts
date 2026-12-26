import { Box3 } from 'three'
import { titles } from './arrangement'
import type { Piece } from './physics'

export function objectLabels(
  canvas: HTMLCanvasElement,
  tooltip: HTMLElement,
  pieces: Piece[],
  signal: AbortSignal,
) {
  let selected: Piece | undefined
  const description = tooltip.querySelector('span')!
  const link = tooltip.querySelector('a')!
  let ready = false
  let previewTimer: number
  let leaveTimer: number
  const bounds = new Box3()
  const touch = window.matchMedia('(pointer: coarse)')

  function reposition() {
    if (!selected) return
    bounds.setFromObject(selected.model)
    const rect = canvas.getBoundingClientRect()
    const scale = rect.width / 1000
    const centre =
      rect.left + rect.width / 2 + (scale * (bounds.min.x + bounds.max.x)) / 2
    const top = rect.top + rect.height / 2 - scale * bounds.max.y
    const bottom = rect.top + rect.height / 2 - scale * bounds.min.y
    const { offsetWidth: width, offsetHeight: height } = tooltip
    const left = Math.max(
      10,
      Math.min(centre - width / 2, innerWidth - width - 10),
    )
    tooltip.style.left = left + 'px'
    // On a phone the label can cover an entire digit. Use the space above it.
    const above = touch.matches && rect.top > height + 18 ? rect.top : top
    tooltip.style.top =
      (above > height + 18 ? above - height - 10 : bottom + 10) + 'px'
  }

  function enableLink() {
    ready = true
    tooltip.style.pointerEvents = 'auto'
  }

  function show(piece?: Piece) {
    clearTimeout(leaveTimer)
    if (piece === selected) return
    clearTimeout(previewTimer)
    selected = piece
    ready = false
    tooltip.hidden = !piece
    if (!piece) return
    description.textContent = piece.reference
    link.href = '/' + piece.destination
    link.textContent = titles[piece.destination] + ' →'
    // Let the pointer pass over neighbouring pieces while browsing.
    tooltip.style.pointerEvents = 'none'
    previewTimer = window.setTimeout(enableLink, 350)
    reposition()
  }

  function canOpen(piece: Piece) {
    return selected === piece && ready
  }

  function preview(piece: Piece) {
    show(piece)
    enableLink()
  }

  const hide = () => show()
  // Keep the link reachable across the gap between the model and its label.
  const leave = () => {
    clearTimeout(leaveTimer)
    leaveTimer = window.setTimeout(hide, 180)
  }
  tooltip.addEventListener('pointerenter', () => clearTimeout(leaveTimer), {
    signal,
  })
  tooltip.addEventListener(
    'pointerleave',
    (event) => {
      if (event.pointerType !== 'touch') leave()
    },
    { signal },
  )
  window.addEventListener(
    'pointerdown',
    (event) => {
      if (event.target !== canvas && !tooltip.contains(event.target as Node))
        hide()
    },
    { signal },
  )
  window.addEventListener('resize', hide, { signal })
  window.addEventListener('blur', hide, { signal })
  canvas.addEventListener(
    'blur',
    (event) => {
      if (event.relatedTarget !== link) hide()
    },
    { signal },
  )
  link.addEventListener(
    'blur',
    (event) => {
      if (event.relatedTarget !== canvas) hide()
    },
    { signal },
  )
  canvas.addEventListener('focus', () => show(selected ?? pieces[0]), {
    signal,
  })
  canvas.addEventListener(
    'keydown',
    (event) => {
      const { key } = event
      if (key === 'Enter' && selected) {
        link.click()
        return
      }
      if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(key))
        return
      event.preventDefault()
      const direction = key === 'ArrowRight' || key === 'ArrowDown' ? 1 : -1
      const index = selected ? pieces.indexOf(selected) + direction : 0
      show(pieces[(index + pieces.length) % pieces.length])
    },
    { signal },
  )
  window.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Escape') {
        if (document.activeElement === link) canvas.focus()
        hide()
      }
    },
    { signal },
  )

  return { show, reposition, leave, canOpen, preview, link }
}

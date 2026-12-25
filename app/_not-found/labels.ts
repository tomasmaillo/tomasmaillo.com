import { Box3 } from 'three'
import type { Piece } from './physics'

export function objectLabels(
  canvas: HTMLCanvasElement,
  tooltip: HTMLElement,
  pieces: Piece[],
  signal: AbortSignal,
) {
  let selected: Piece | undefined
  const bounds = new Box3()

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
    tooltip.style.top =
      (top > height + 18 ? top - height - 10 : bottom + 10) + 'px'
  }

  function show(piece?: Piece) {
    if (piece === selected) return
    selected = piece
    tooltip.hidden = !piece
    tooltip.textContent = piece?.reference ?? ''
    reposition()
  }

  const hide = () => show()
  window.addEventListener('pointerdown', hide, { capture: true, signal })
  window.addEventListener('resize', hide, { signal })
  window.addEventListener('blur', hide, { signal })
  canvas.addEventListener('blur', hide, { signal })
  canvas.addEventListener('focus', () => show(pieces[0]), { signal })
  canvas.addEventListener(
    'keydown',
    (event) => {
      const { key } = event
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
      if (event.key === 'Escape') hide()
    },
    { signal },
  )

  return { show, reposition }
}

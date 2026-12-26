import { Vector3 } from 'three'
import { objectLabels } from './labels'
import type { Piece, Table } from './physics'

const STEP = 1000 / 60

export function moveObjects(
  canvas: HTMLCanvasElement,
  tooltip: HTMLElement,
  table: Table,
  draw: () => void,
  signal: AbortSignal,
) {
  const { world, pieces, pick, sync } = table
  const { show, reposition, leave, canOpen, preview, link } = objectLabels(
    canvas,
    tooltip,
    pieces,
    signal,
  )
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const pointer = new Vector3()
  const offset = new Vector3()
  const velocity = new Vector3()
  const start = new Vector3()
  let held: Piece | undefined
  let hovered: Piece | undefined
  let dragging = false
  let openOnRelease = false
  let frame = 0
  let last = 0

  // Pull through the centre of mass. Contact with the surface drives the
  // roll, so a card slides while the globe spins.
  const pull = ({ body }: Piece) => {
    velocity.copy(pointer).add(offset).sub(body.worldCom())
    velocity.z = 0
    velocity.multiplyScalar(20).clampLength(0, 9)
    velocity.z = body.linvel().z
    body.setLinvel(velocity, true)
  }

  const animate = (now: number) => {
    last = Math.max(last, now - 4 * STEP)
    let updated = false
    while (now - last >= STEP) {
      if (held && dragging) pull(held)
      world.step()
      last += STEP
      updated = true
    }
    if (updated) {
      sync()
      draw()
      reposition()
    }
    frame =
      dragging || pieces.some(({ body }) => !body.isSleeping())
        ? requestAnimationFrame(animate)
        : 0
  }

  const wake = () => {
    if (frame) return
    last = performance.now() - STEP
    frame = requestAnimationFrame(animate)
  }

  const point = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect()
    pointer.set(
      ((event.clientX - rect.left) / rect.width - 0.5) * 10,
      (0.5 - (event.clientY - rect.top) / rect.height) * 5,
      6,
    )
  }

  const press = (event: PointerEvent) => {
    if (!event.isPrimary || event.button !== 0) return
    event.preventDefault()
    point(event)
    held = pick(pointer)
    if (!held) return show()
    openOnRelease = canOpen(held)
    start.copy(pointer)
    offset.copy(held.body.worldCom()).sub(pointer)
    canvas.setPointerCapture(event.pointerId)
    canvas.style.cursor = 'grabbing'
  }

  const move = (event: PointerEvent) => {
    if (!event.isPrimary) return
    point(event)
    if (held) {
      const pixels = (pointer.distanceTo(start) * canvas.clientWidth) / 10
      if (!dragging && pixels > 3.5) {
        dragging = true
        show()
        wake()
      }
      return
    }
    if (event.pointerType === 'touch') return

    const hit = pick(pointer)
    canvas.style.cursor = hit ? 'grab' : ''
    if (hit) show(hit)
    else if (hovered) leave()

    // Only a brisk sweep off a piece nudges it. Hovering to read leaves it still.
    const { movementX: dx, movementY: dy } = event
    const speed = Math.hypot(dx, dy)
    if (
      hovered &&
      hovered !== hit &&
      !reduced.matches &&
      speed > 12 &&
      speed < 100
    ) {
      const { body } = hovered
      velocity.set(dx, -dy, 0).multiplyScalar(0.055).clampLength(0, 2.8)
      body.applyImpulse(velocity.multiplyScalar(body.mass()), true)
      wake()
    }
    hovered = hit
  }

  const release = (event: Event) => {
    if (!held) return
    if (!dragging && event.type === 'pointerup') {
      if (openOnRelease && canOpen(held)) link.click()
      else preview(held)
    } else if (dragging && reduced.matches) {
      held.body.setLinvel({ x: 0, y: 0, z: 0 }, true)
      held.body.setAngvel({ x: 0, y: 0, z: 0 }, true)
    } else if (dragging && event.type === 'pointerup') {
      // Include the last movement even if the flick ended between frames.
      pull(held)
    }
    hovered = !dragging && event.type === 'pointerup' ? held : undefined
    held = undefined
    dragging = false
    canvas.style.cursor = ''
  }

  canvas.addEventListener('pointermove', move, { signal })
  canvas.addEventListener('pointerdown', press, { signal })
  canvas.addEventListener(
    'pointerleave',
    (event) => {
      hovered = undefined
      if (
        event.pointerType !== 'touch' &&
        event.relatedTarget !== tooltip &&
        !tooltip.contains(event.relatedTarget as Node | null)
      )
        leave()
    },
    { signal },
  )
  canvas.addEventListener('lostpointercapture', release, { signal })
  canvas.addEventListener('pointerup', release, { signal })
  canvas.addEventListener('pointercancel', release, { signal })
  window.addEventListener('blur', release, { signal })
  signal.addEventListener('abort', () => {
    cancelAnimationFrame(frame)
    world.free()
    show()
  })
}

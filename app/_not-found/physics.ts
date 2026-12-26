import {
  ColliderDesc,
  init,
  QueryFilterFlags,
  Ray,
  RigidBodyDesc,
  World,
} from '@dimforge/rapier3d-compat'
import { Object3D, Vector3 } from 'three'
import type { Destination } from './arrangement'

export const physicsReady = init()

// The 1000 × 500 drawing spans ten by five metres in the simulation.
const SCALE = 100

export function createTable(
  items: { model: Object3D; reference: string; destination: Destination }[],
) {
  const world = new World({ x: 0, y: 0, z: -18 })
  world.createCollider(
    ColliderDesc.cuboid(5, 2.5, 0.1).setTranslation(0, 0, -0.1),
  )
  for (const sign of [-1, 1]) {
    // The outermost 25 units can be off screen on narrow phones.
    world.createCollider(
      ColliderDesc.cuboid(0.1, 2.5, 4).setTranslation(sign * 4.85, 0, 0),
    )
    world.createCollider(
      ColliderDesc.cuboid(5, 0.1, 4).setTranslation(0, sign * 2.6, 0),
    )
  }

  const pieces = items.map(({ model, reference, destination }) => {
    const { x, y, z } = model.position
    const body = world.createRigidBody(
      RigidBodyDesc.dynamic()
        .setTranslation(x / SCALE, y / SCALE, z / SCALE)
        .setRotation(model.quaternion)
        .setLinearDamping(1.35)
        .setAngularDamping(1.8)
        .setCcdEnabled(true),
    )
    // Each mesh has a low-resolution 3D hull in its GLB extras. Perfect
    // spheres use an analytic collider to keep the roll smooth.
    const size = model.scale.x / SCALE
    const hull: number[] | undefined = model.userData.hull
    const shape = hull
      ? ColliderDesc.convexHull(Float32Array.from(hull, (v) => v * size))!
      : ColliderDesc.ball(size / 2).setTranslation(0, 0, size / 2)
    world.createCollider(shape.setFriction(0.65).setRestitution(0.28), body)
    body.sleep()
    return { body, model, reference, destination }
  })
  world.updateSceneQueries()

  const pick = (point: Vector3) => {
    const ray = new Ray(point, { x: 0, y: 0, z: -1 })
    const hit = world.castRay(ray, point.z, true, QueryFilterFlags.ONLY_DYNAMIC)
    if (hit) return pieces.find(({ body }) => body === hit.collider.parent())
  }

  const sync = () => {
    for (const { body, model } of pieces) {
      model.position.copy(body.translation()).multiplyScalar(SCALE)
      model.quaternion.copy(body.rotation())
    }
  }

  return { world, pieces, pick, sync }
}

export type Table = ReturnType<typeof createTable>
export type Piece = Table['pieces'][number]

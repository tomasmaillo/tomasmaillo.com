import {
  DirectionalLight,
  HemisphereLight,
  Mesh,
  OrthographicCamera,
  PCFShadowMap,
  PlaneGeometry,
  Scene,
  ShadowMaterial,
  WebGLRenderer,
} from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { arrangement } from './arrangement'
import { moveObjects } from './motion'
import { createTable, physicsReady } from './physics'

function tabletop() {
  const material = new ShadowMaterial()
  // Quantise only the received shadow, leaving the enamel and its highlights smooth.
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <colorspace_fragment>',
      `#include <colorspace_fragment>
       const int bayer[16] = int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);
       ivec2 pixel = ivec2(gl_FragCoord.xy / 3.0) % 4;
       float threshold = (float(bayer[pixel.x + pixel.y * 4]) + 0.5) / 16.0;
       float shade = gl_FragColor.a;
       gl_FragColor.a = shade * 0.08 + step(threshold, shade * 0.38) * 0.5;`,
    )
  }
  const floor = new Mesh(new PlaneGeometry(1000, 500), material)
  floor.receiveShadow = true
  return floor
}

export async function render(
  canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
  tooltip: HTMLElement,
  signal: AbortSignal,
) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const [models] = await Promise.all([
    loader.loadAsync('/404.glb'),
    physicsReady,
  ])
  if (signal.aborted) return

  const renderer = new WebGLRenderer({ canvas, context })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap

  const scene = new Scene()
  const camera = new OrthographicCamera(-500, 500, 250, -250, 1, 1500)
  camera.position.z = 900
  const sun = new DirectionalLight(0xfff7f2, 2.45)
  sun.position.set(-550, 660, 840)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, {
    left: -560,
    right: 560,
    top: 560,
    bottom: -560,
    near: 250,
    far: 1800,
  })
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.normalBias = 0.6
  sun.shadow.radius = 5
  const fill = new HemisphereLight(0xfff8ee, 0xffb081, 1.38)
  fill.position.set(0, 0, 1)
  const floor = tabletop()
  scene.add(sun, fill, floor)

  const items = arrangement.map(
    ([name, x, y, height, angle, reference, destination]) => {
      const item = models.scene.getObjectByName(name)!
      item.traverse((part) => {
        part.castShadow = part.receiveShadow = true
      })
      item.scale.setScalar(height)
      item.position.set(x - 500, 250 - y, 0.35)
      item.rotation.z = -(angle * Math.PI) / 180
      scene.add(item)
      return { model: item, reference, destination }
    },
  )
  const draw = () => renderer.render(scene, camera)
  const resize = () => {
    const width = Math.max(1200, canvas.clientWidth * 2)
    if (canvas.width === width) return
    renderer.setSize(width, width / 2, false)
    draw()
  }
  resize()
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  moveObjects(canvas, tooltip, createTable(items), draw, signal)

  signal.addEventListener('abort', () => {
    observer.disconnect()
    scene.traverse((model) => {
      if (!(model instanceof Mesh)) return
      model.geometry.dispose()
      model.material.dispose()
    })
    sun.shadow.dispose()
    renderer.dispose()
  })
}

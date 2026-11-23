<template>
	<div
		class="absolute inset-0 z-10 pointer-events-none w-full h-full"
		ref="canvasContainer"
	/>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import * as THREE from 'three'
import logoSvg from '../assets/ren_logo.svg?raw'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'

const props = defineProps<{
	color: number
}>();


const canvasContainer = ref<HTMLDivElement | null>(null)

let renderer: THREE.WebGLRenderer | null = null
let animationId = 0
let resizeObserver: ResizeObserver | null = null

onMounted(() => {
  if (!canvasContainer.value) return

  // Scene
  const scene = new THREE.Scene()

  // Camera
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100)
  camera.position.set(0, 0, 8)
  camera.lookAt(0, 0, 0)

  // Renderer
  renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true
  })

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setClearColor(0x000000, 0)
  renderer.outputColorSpace = THREE.SRGBColorSpace

  canvasContainer.value.appendChild(renderer.domElement)

  // Lighting
  scene.add(new THREE.AmbientLight(0xFFFFFF, 3))

  const frontMaterial = new THREE.MeshStandardMaterial({
    color: props.color,
    metalness: 0,
    roughness: 0
  })

  const sideMaterial = new THREE.MeshStandardMaterial({
    color: 0x101010,
    metalness: 0,
    roughness: 0
  })

  // Extrusion settings
  const extrudeSettings: THREE.ExtrudeGeometryOptions = {
    depth: 28,
    bevelEnabled: true,
    bevelSegments: 3,
    bevelThickness: 3,
    bevelSize: 2,
    curveSegments: 12
  }

  // Outer group: rotation pivot
  const logoGroup = new THREE.Group()

  // Inner group: actual SVG artwork
  const logoArtwork = new THREE.Group()

  // Parse SVG
  const loader = new SVGLoader()
  const svgData = loader.parse(logoSvg)

  for (const path of svgData.paths) {
    const shapes = path.toShapes()

    for (const shape of shapes) {
      const geometry = new THREE.ExtrudeGeometry(
        shape,
        extrudeSettings
      )

      const mesh = new THREE.Mesh(
        geometry,
        [frontMaterial, sideMaterial]
      )

      logoArtwork.add(mesh)
    }
  }

  // Calculate artwork bounds BEFORE scaling
  const bounds = new THREE.Box3().setFromObject(logoArtwork)
  const center = bounds.getCenter(new THREE.Vector3())
  const size = bounds.getSize(new THREE.Vector3())

  // Center the artwork around the rotation pivot
  logoArtwork.position.set(
    -center.x,
    -center.y,
    -center.z
  )

  // Put artwork inside the pivot group
  logoGroup.add(logoArtwork)

  // Scale the logo to a consistent size
  const maxDimension = Math.max(size.x, size.y)
  const scale = 4 / maxDimension

  // Flip Y because SVG coordinates are inverted
  logoGroup.scale.set(scale, -scale, scale)

  // Add logo to scene
  scene.add(logoGroup)

  // Responsive camera and renderer sizing
  const resize = () => {
    if (!canvasContainer.value || !renderer) return

    const width = canvasContainer.value.clientWidth
    const height = canvasContainer.value.clientHeight

    if (!width || !height) return

    renderer.setSize(width, height)

    camera.aspect = width / height
    camera.updateProjectionMatrix()

    // Keep the entire logo visible, even on narrow screens
    const verticalFov = THREE.MathUtils.degToRad(camera.fov)
    const horizontalFov = 2 * Math.atan(
      Math.tan(verticalFov / 2) * camera.aspect
    )

    const scaledWidth = size.x * scale
    const scaledHeight = size.y * scale

    const distance = Math.max(
      scaledHeight / (2 * Math.tan(verticalFov / 2)),
      scaledWidth / (2 * Math.tan(horizontalFov / 2))
    ) * 1.5

    camera.position.set(0, 0, distance)
    camera.lookAt(0, 0, 0)
  }

  resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(canvasContainer.value)
  resize()

  // Animation
  const timer = new THREE.Timer()

  const animate = () => {
    animationId = requestAnimationFrame(animate)

    timer.update()
    const delta = timer.getDelta()

    // Rotate around the actual center of the logo
    logoGroup.rotation.y += delta * 1

    renderer?.render(scene, camera)
  }

  animate()
})

onBeforeUnmount(() => {
  cancelAnimationFrame(animationId)
  resizeObserver?.disconnect()

  if (renderer) {
    renderer.dispose()
    renderer.domElement.remove()
    renderer = null
  }
})
</script>

<style scoped lang="postcss">
canvas {
  display: block;
  width: 100%;
  height: 100%;
}
</style>
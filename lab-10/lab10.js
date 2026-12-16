import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import GUI from 'three/examples/jsm/libs/lil-gui.module.min.js'

// --- Setup Scene ---
const scene = new THREE.Scene()

// --- Setup Camera ---
const width =window.innerWidth/2
const camera = new THREE.PerspectiveCamera(55, width / window.innerHeight, 0.1, 1000)
camera.position.set(7, 6, 10)

document.body.style.display="flex"

// --- Setup Renderer ---
const SRGBrenderer = new THREE.WebGLRenderer({ antialias: true })
SRGBrenderer.setSize(width, window.innerHeight)
SRGBrenderer.shadowMap.enabled = true
SRGBrenderer.outputColorSpace=THREE.SRGBColorSpace
document.body.appendChild(SRGBrenderer.domElement)

const LinearRenderer = new THREE.WebGLRenderer({ antialias: true })
LinearRenderer.setSize(width, window.innerHeight)
LinearRenderer.shadowMap.enabled = true
LinearRenderer.outputColorSpace=THREE.LinearSRGBColorSpace
document.body.appendChild(LinearRenderer.domElement)

SRGBrenderer.toneMapping = THREE.ReinhardToneMapping
SRGBrenderer.toneMappingExposure = 0.2

LinearRenderer.toneMapping = THREE.ACESFilmicToneMapping
LinearRenderer.toneMappingExposure = 0.4

// --- Add Lighting ---
const point1 = new THREE.PointLight(0xffffff, 100)
point1.castShadow = true
point1.position.set(-2, 4, 2)
const point2 = new THREE.PointLight(0xffffff, 50)
point2.castShadow = true
point2.position.set(2,4,4)
scene.add(point1,point2)

// --- Add Ground Plane ---
const groundGeometry = new THREE.PlaneGeometry(20, 20)
const groundMaterial = new THREE.MeshStandardMaterial({
  color: 0x113322,
  roughness: 0.8,
  side: THREE.DoubleSide
})
const ground = new THREE.Mesh(groundGeometry, groundMaterial)
ground.rotation.x = -Math.PI / 2
ground.receiveShadow = true
scene.add(ground)

// --- Add Simple Meshes ---
const sphere = new THREE.Mesh(
  new THREE.SphereGeometry(1.3, 48, 32),
  new THREE.MeshStandardMaterial({
    color: 0xff0000, // Red
    roughness: 0.3
  })
)
sphere.position.set(-3, 1.5, 0)
sphere.castShadow = true

const cube = new THREE.Mesh(
  new THREE.BoxGeometry(2, 2, 2),
  new THREE.MeshStandardMaterial({
    color: 0x00ff00, // Green
    roughness: 0.6
  })
)
cube.position.set(0, 1.3, 1)
cube.castShadow = true

const torus = new THREE.Mesh(
  new THREE.TorusKnotGeometry(1, 0.4, 90, 16),
  new THREE.MeshStandardMaterial({
    color: 0x0000ff, // Blue
    roughness: 0.1
  })
)
torus.position.set(3, 1.9, 0)
torus.castShadow = true
scene.add(sphere, cube, torus)

// --- Add Orbit Controls ---
const controls = new OrbitControls(camera, SRGBrenderer.domElement)
controls.enableDamping = true
controls.dampingFactor = 0.05

function hsvToRGB(h, s, v) {
  const c = v * s
  const hp = h / 60 // 360/6
  const x = c * (1 - Math.abs((hp % 2) - 1))// smooth the transition between colors
  let r = 0, g = 0, b = 0
  if (hp < 1) { r = c; g = x } // red to yellow
  else if (hp < 2) { r = x; g = c } // yellow to green
  else if (hp < 3) { g = c; b = x } // green to cyan
  else if (hp < 4) { g = x; b = c } // cyan to blue
  else if (hp < 5) { r = x; b = c } // blue to magenta
  else { r = c; b = x }
  const m = v - c // brightness
  return {r: r+m, g: g + m, b: b + m}
}

const gui = new GUI({ width: 300 })

function addLightControls(gui, name, light) {
  const folder = gui.addFolder(name)
  folder.add(light.position, 'x', -5, 5).name('X Position')
  folder.add(light.position, 'y', -5, 10).name('Y Position')
  folder.add(light.position, 'z', -5, 10).name('Z Position')
  folder.add(light, 'intensity', 0, 200).name('Intensity')

  const hsv = { h: 0, s: 0, v: 1 }
  const applyColor = () => {
    const rgb = hsvToRGB(hsv.h, hsv.s, hsv.v)
    light.color.setRGB(rgb.r, rgb.g, rgb.b, THREE.SRGBColorSpace)
  }
  folder.add(hsv, 'h', 0, 360, 1).name('Hue').onChange(applyColor)
  folder.add(hsv, 's', 0, 1, 0.01).name('Saturation').onChange(applyColor)
  folder.add(hsv, 'v', 0, 1, 0.01).name('Value').onChange(applyColor)
  folder.open(false)
}

addLightControls(gui, 'Light 1', point1)
addLightControls(gui, 'Light 2', point2)

const sphereHSV = { h: 0, s: 1, v: 1 }
const sphereFolder = gui.addFolder('Sphere HSV')
const applySphereColor = () => {
  const rgb = hsvToRGB(sphereHSV.h, sphereHSV.s, sphereHSV.v)
  sphere.material.color.setRGB(rgb.r,rgb.g,rgb.b, THREE.SRGBColorSpace)
}
sphereFolder.add(sphereHSV,'h', 0, 360, 1).name('Hue').onChange(applySphereColor)
sphereFolder.add(sphereHSV,'s', 0, 1, 0.01).name('Saturation').onChange(applySphereColor)
sphereFolder.add(sphereHSV, 'v', 0, 1, 0.01).name('Value').onChange(applySphereColor)
sphereFolder.open()

// --- Animation Loop ---
function animate() {
  requestAnimationFrame(animate)

  controls.update()
  SRGBrenderer.render(scene, camera)
  LinearRenderer.render(scene, camera)
}

// --- Handle Window Resize ---
window.addEventListener('resize', () => {
  // Recalculate width dynamically
  const width = window.innerWidth / 2;

  camera.aspect = width / window.innerHeight
  camera.updateProjectionMatrix()
  SRGBrenderer.setSize(width, window.innerHeight);
  LinearRenderer.setSize(width, window.innerHeight);
})

// Start the animation
animate()

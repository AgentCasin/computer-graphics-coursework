import * as THREE from 'three'
import { ThreeMFLoader } from 'three/examples/jsm/Addons.js'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

// --- Setup Scene ---
const scene = new THREE.Scene()

// --- Setup Camera ---
const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 1000)
camera.position.set(7, 6, 10)

// --- Setup Renderer ---
const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.shadowMap.enabled = true
document.body.appendChild(renderer.domElement)

// --- Add Lighting ---
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5)
scene.add(ambientLight)

const directionalLight = new THREE.DirectionalLight(0xffffff, 2)
directionalLight.position.set(6, 9, 3)
directionalLight.castShadow = true
scene.add(directionalLight)

const pointLight = new THREE.PointLight(0xff0000, 100)
pointLight.position.set(-4, 4, 4)
scene.add(pointLight)

const pointHelper = new THREE.Mesh(
  new THREE.SphereGeometry(0.15, 16, 8),
  new THREE.MeshStandardMaterial({color:0xff8618})
)
scene.add(pointHelper)
pointHelper.position.copy(pointLight.position)

const geo = new THREE.SphereGeometry(1, 24, 16)
const flatSphere = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x184644, flatShading:true }))
flatSphere.castShadow = true
flatSphere.position.set(-3, 1, 4)

const lambertSphere = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: 0x234252 }))
lambertSphere.castShadow = true
lambertSphere.position.set(0,1,4)

const phongSphere = new THREE.Mesh(geo, new THREE.MeshPhongMaterial({ color: 0x234252, shininess:60, specular:0xffffff }))
phongSphere.castShadow = true
phongSphere.position.set(3,1,4)
scene.add(flatSphere, lambertSphere, phongSphere)


const spot = new THREE.SpotLight(0x0000ff, 1000)
spot.position.set(-6, 8, -4)
spot.castShadow = true
scene.add(spot)

const spotHelper = new THREE.CameraHelper(spot.shadow.camera)
scene.add(spotHelper)

// --- Add Ground Plane ---
const groundGeometry = new THREE.PlaneGeometry(20, 20)
const groundMaterial = new THREE.MeshStandardMaterial({
  color: 0x3a5f0b,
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
const controls = new OrbitControls(camera, renderer.domElement)
controls.enableDamping = true
controls.dampingFactor = 0.05

// --- Animation Loop ---
function animate() {
  requestAnimationFrame(animate)

  controls.update()
  renderer.render(scene, camera)
}

// --- Handle Window Resize ---
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})

// Start the animation
animate()

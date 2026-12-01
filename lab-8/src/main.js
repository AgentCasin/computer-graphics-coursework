import * as THREE from 'three'
import { OrbitControls, ThreeMFLoader } from 'three/examples/jsm/Addons.js'
import GUI from 'three/examples/jsm/libs/lil-gui.module.min.js'

const scene = new THREE.Scene(75, window.innerWidth/window.innerHeight, 0.1, 100)
scene.background = new THREE.Color(0xcccccc)

const camera = new THREE.PerspectiveCamera()
camera.position.set(0, 4, 10)
// logarithmicDepthBuffer:true
const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
document.body.appendChild(renderer.domElement)

const control = new OrbitControls(camera, renderer.domElement)

scene.add(new THREE.AmbientLight(0xffffff, 0.4))
const directionalLight = new THREE.DirectionalLight(0xffffff, 2)
directionalLight.position.set(5, 8, 4)
scene.add(directionalLight)

scene.add(new THREE.GridHelper(40,40))

const colors = [
  0x448aff, // Blue
  0xff5555, // Red
  0x55ff55, // Green
  0xffff55  // Yellow
];
for (let i = 0; i < 4; i++){
  const cube = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 1.5, 1.5),
    new THREE.MeshStandardMaterial({ color: colors[i] })
  )
  cube.position.set(-3 + i * 2, 0.75, -i * 3)
  scene.add(cube)
}

const planeA = new THREE.Mesh(
  new THREE.PlaneGeometry(6, 6),
  new THREE.MeshStandardMaterial({color:0xFF0000, side:THREE.DoubleSide})
)
const planeB = new THREE.Mesh(
  new THREE.PlaneGeometry(6, 6),
  new THREE.MeshStandardMaterial({color:0x0000FF,side:THREE.DoubleSide})
)
planeA.position.set(0, 3, -50)
planeB.position.set(0, 3, -50.001)
scene.add(planeA,planeB)

const depthMaterial = new THREE.MeshDepthMaterial();
scene.overrideMaterial = depthMaterial;

const settings = {near:camera.near, far: camera.far, depth: true}
function apply() {
  camera.near = settings.near;
  camera.far = settings.far;
  camera.updateProjectionMatrix();
}
const gui = new GUI();
gui.add(settings, 'depth').name('Depth Modal').onChange(v => {
  scene.overrideMaterial= v ?depthMaterial:null
})
gui.add(settings, 'near', 0.001, 5, 0.001).onChange(apply)
gui.add(settings, 'far', 20, 10000, 10).onChange(apply)

function animate(){
  requestAnimationFrame(animate)
  renderer.render(scene, camera)
  control.update()
}
animate()

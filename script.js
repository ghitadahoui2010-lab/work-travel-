// Scene setup
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({
    canvas: document.getElementById('canvas3d'),
    antialias: true,
    alpha: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);

// Create Mars
const marsGeometry = new THREE.SphereGeometry(2, 64, 64);

// Create procedural Mars texture
const canvas = document.createElement('canvas');
canvas.width = 1024;
canvas.height = 512;
const ctx = canvas.getContext('2d');

// Base red color
const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
gradient.addColorStop(0, '#cd5c5c');
gradient.addColorStop(0.3, '#a0522d');
gradient.addColorStop(0.6, '#8b4513');
gradient.addColorStop(1, '#cd5c5c');
ctx.fillStyle = gradient;
ctx.fillRect(0, 0, canvas.width, canvas.height);

// Add random spots for surface details
for (let i = 0; i < 3000; i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    const radius = Math.random() * 15 + 2;
    const opacity = Math.random() * 0.3 + 0.1;
    
    ctx.fillStyle = `rgba(${Math.random() * 50 + 100}, ${Math.random() * 30 + 20}, ${Math.random() * 20}, ${opacity})`;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
}

// Add polar ice caps
ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
ctx.fillRect(0, 0, canvas.width, 50);
ctx.fillRect(0, canvas.height - 50, canvas.width, 50);

// Create texture from canvas
const marsTexture = new THREE.CanvasTexture(canvas);
marsTexture.needsUpdate = true;

const marsMaterial = new THREE.MeshPhongMaterial({
    map: marsTexture,
    bumpScale: 0.05,
    shininess: 5
});

const mars = new THREE.Mesh(marsGeometry, marsMaterial);
scene.add(mars);

// Add atmosphere glow
const atmosphereGeometry = new THREE.SphereGeometry(2.1, 64, 64);
const atmosphereMaterial = new THREE.MeshBasicMaterial({
    color: 0xff6b35,
    transparent: true,
    opacity: 0.15,
    side: THREE.BackSide
});
const atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
scene.add(atmosphere);

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
scene.add(ambientLight);

const sunLight = new THREE.DirectionalLight(0xffffff, 1);
sunLight.position.set(5, 3, 5);
scene.add(sunLight);

const fillLight = new THREE.DirectionalLight(0xff6b35, 0.3);
fillLight.position.set(-5, 0, -5);
scene.add(fillLight);

// Stars background
const starsGeometry = new THREE.BufferGeometry();
const starsMaterial = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.7,
    transparent: true
});

const starsVertices = [];
for (let i = 0; i < 10000; i++) {
    const x = (Math.random() - 0.5) * 2000;
    const y = (Math.random() - 0.5) * 2000;
    const z = (Math.random() - 0.5) * 2000;
    starsVertices.push(x, y, z);
}

starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsVertices, 3));
const stars = new THREE.Points(starsGeometry, starsMaterial);
scene.add(stars);

// Camera position
camera.position.z = 5;

// Mouse interaction
let isDragging = false;
let previousMousePosition = { x: 0, y: 0 };
let rotationVelocity = { x: 0, y: 0 };
const dampingFactor = 0.95;

const canvas3d = document.getElementById('canvas3d');

canvas3d.addEventListener('mousedown', (e) => {
    isDragging = true;
    previousMousePosition = { x: e.clientX, y: e.clientY };
});

canvas3d.addEventListener('mousemove', (e) => {
    if (isDragging) {
        const deltaX = e.clientX - previousMousePosition.x;
        const deltaY = e.clientY - previousMousePosition.y;
        
        rotationVelocity.x = deltaY * 0.005;
        rotationVelocity.y = deltaX * 0.005;
        
        previousMousePosition = { x: e.clientX, y: e.clientY };
    }
});

canvas3d.addEventListener('mouseup', () => {
    isDragging = false;
});

canvas3d.addEventListener('mouseleave', () => {
    isDragging = false;
});

// Touch support
canvas3d.addEventListener('touchstart', (e) => {
    isDragging = true;
    previousMousePosition = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY
    };
});

canvas3d.addEventListener('touchmove', (e) => {
    if (isDragging) {
        const deltaX = e.touches[0].clientX - previousMousePosition.x;
        const deltaY = e.touches[0].clientY - previousMousePosition.y;
        
        rotationVelocity.x = deltaY * 0.005;
        rotationVelocity.y = deltaX * 0.005;
        
        previousMousePosition = {
            x: e.touches[0].clientX,
            y: e.touches[0].clientY
        };
    }
});

canvas3d.addEventListener('touchend', () => {
    isDragging = false;
});

// Zoom with mouse wheel
canvas3d.addEventListener('wheel', (e) => {
    e.preventDefault();
    camera.position.z += e.deltaY * 0.01;
    camera.position.z = Math.max(3, Math.min(10, camera.position.z));
});

// Navigation
let currentSection = 0;
const sections = document.querySelectorAll('.section');
const dots = document.querySelectorAll('.dot');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');

function updateSection(index) {
    sections.forEach(section => section.classList.remove('active'));
    dots.forEach(dot => dot.classList.remove('active'));
    
    sections[index].classList.add('active');
    dots[index].classList.add('active');
    
    currentSection = index;
    
    prevBtn.disabled = currentSection === 0;
    nextBtn.disabled = currentSection === sections.length - 1;
    
    // Change Mars rotation speed based on section
    const speeds = [0.001, 0.002, 0.0015, 0.0025];
    baseRotationSpeed = speeds[index];
}

prevBtn.addEventListener('click', () => {
    if (currentSection > 0) {
        updateSection(currentSection - 1);
    }
});

nextBtn.addEventListener('click', () => {
    if (currentSection < sections.length - 1) {
        updateSection(currentSection + 1);
    }
});

dots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
        updateSection(index);
    });
});

// Keyboard navigation
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' && currentSection > 0) {
        updateSection(currentSection - 1);
    } else if (e.key === 'ArrowRight' && currentSection < sections.length - 1) {
        updateSection(currentSection + 1);
    }
});

// Animation
let baseRotationSpeed = 0.001;

function animate() {
    requestAnimationFrame(animate);
    
    // Apply rotation velocity
    mars.rotation.y += rotationVelocity.y;
    mars.rotation.x += rotationVelocity.x;
    atmosphere.rotation.y += rotationVelocity.y;
    atmosphere.rotation.x += rotationVelocity.x;
    
    // Apply damping
    rotationVelocity.x *= dampingFactor;
    rotationVelocity.y *= dampingFactor;
    
    // Auto-rotation when not dragging
    if (!isDragging && Math.abs(rotationVelocity.y) < 0.001) {
        mars.rotation.y += baseRotationSpeed;
        atmosphere.rotation.y += baseRotationSpeed;
    }
    
    // Slow rotation of stars
    stars.rotation.y += 0.0001;
    
    renderer.render(scene, camera);
}

// Handle window resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// Initialize
updateSection(0);
animate();

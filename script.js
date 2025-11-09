// Scene setup
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x000000, 0.0003);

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

// Add enhanced atmosphere glow with multiple layers
const atmosphereLayers = [];

// Inner glow
const innerAtmosphereGeometry = new THREE.SphereGeometry(2.08, 64, 64);
const innerAtmosphereMaterial = new THREE.MeshBasicMaterial({
    color: 0xff6b35,
    transparent: true,
    opacity: 0.3,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending
});
const innerAtmosphere = new THREE.Mesh(innerAtmosphereGeometry, innerAtmosphereMaterial);
scene.add(innerAtmosphere);
atmosphereLayers.push({ mesh: innerAtmosphere, baseOpacity: 0.3, pulseSpeed: 0.02 });

// Middle glow
const midAtmosphereGeometry = new THREE.SphereGeometry(2.15, 64, 64);
const midAtmosphereMaterial = new THREE.MeshBasicMaterial({
    color: 0xff8c5c,
    transparent: true,
    opacity: 0.2,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending
});
const midAtmosphere = new THREE.Mesh(midAtmosphereGeometry, midAtmosphereMaterial);
scene.add(midAtmosphere);
atmosphereLayers.push({ mesh: midAtmosphere, baseOpacity: 0.2, pulseSpeed: 0.015 });

// Outer glow
const outerAtmosphereGeometry = new THREE.SphereGeometry(2.25, 64, 64);
const outerAtmosphereMaterial = new THREE.MeshBasicMaterial({
    color: 0xffaa7c,
    transparent: true,
    opacity: 0.1,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending
});
const outerAtmosphere = new THREE.Mesh(outerAtmosphereGeometry, outerAtmosphereMaterial);
scene.add(outerAtmosphere);
atmosphereLayers.push({ mesh: outerAtmosphere, baseOpacity: 0.1, pulseSpeed: 0.01 });

// Dust particles orbiting Mars
const dustParticles = [];
const dustGeometry = new THREE.BufferGeometry();
const dustVertices = [];
const dustSizes = [];
const dustColors = [];

for (let i = 0; i < 1000; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 2.3 + Math.random() * 0.5;
    const height = (Math.random() - 0.5) * 0.3;
    
    const x = Math.cos(angle) * radius;
    const y = height;
    const z = Math.sin(angle) * radius;
    
    dustVertices.push(x, y, z);
    dustSizes.push(Math.random() * 2 + 0.5);
    
    const colorIntensity = Math.random() * 0.3 + 0.7;
    dustColors.push(colorIntensity, colorIntensity * 0.5, colorIntensity * 0.3);
}

dustGeometry.setAttribute('position', new THREE.Float32BufferAttribute(dustVertices, 3));
dustGeometry.setAttribute('size', new THREE.Float32BufferAttribute(dustSizes, 1));
dustGeometry.setAttribute('color', new THREE.Float32BufferAttribute(dustColors, 3));

const dustMaterial = new THREE.PointsMaterial({
    size: 0.05,
    transparent: true,
    opacity: 0.6,
    vertexColors: true,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true
});

const dust = new THREE.Points(dustGeometry, dustMaterial);
scene.add(dust);

// Keep reference for backward compatibility
const atmosphere = innerAtmosphere;

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
scene.add(ambientLight);

const sunLight = new THREE.DirectionalLight(0xffffff, 1);
sunLight.position.set(5, 3, 5);
scene.add(sunLight);

const fillLight = new THREE.DirectionalLight(0xff6b35, 0.3);
fillLight.position.set(-5, 0, -5);
scene.add(fillLight);

// Enhanced Stars background with multiple layers and twinkling
const starLayers = [];
const starColors = [0xffffff, 0xffffaa, 0xaaaaff, 0xffaaaa];

for (let layer = 0; layer < 3; layer++) {
    const starsGeometry = new THREE.BufferGeometry();
    const starsVertices = [];
    const starSizes = [];
    const starOpacities = [];
    
    const starCount = 5000 + layer * 2000;
    const distance = 500 + layer * 300;
    
    for (let i = 0; i < starCount; i++) {
        const x = (Math.random() - 0.5) * distance * 2;
        const y = (Math.random() - 0.5) * distance * 2;
        const z = (Math.random() - 0.5) * distance * 2;
        starsVertices.push(x, y, z);
        starSizes.push(Math.random() * 2 + 0.5);
        starOpacities.push(Math.random());
    }
    
    starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsVertices, 3));
    starsGeometry.setAttribute('size', new THREE.Float32BufferAttribute(starSizes, 1));
    starsGeometry.setAttribute('opacity', new THREE.Float32BufferAttribute(starOpacities, 1));
    
    const starsMaterial = new THREE.PointsMaterial({
        color: starColors[layer % starColors.length],
        size: 1.5,
        transparent: true,
        opacity: 0.8,
        sizeAttenuation: true,
        blending: THREE.AdditiveBlending
    });
    
    const stars = new THREE.Points(starsGeometry, starsMaterial);
    scene.add(stars);
    starLayers.push({ mesh: stars, speed: 0.0001 * (layer + 1), twinkleSpeed: 0.02 + layer * 0.01 });
}

// Nebula background
const nebulaGeometry = new THREE.BufferGeometry();
const nebulaVertices = [];
const nebulaColors = [];
const nebulaSizes = [];

for (let i = 0; i < 2000; i++) {
    const x = (Math.random() - 0.5) * 1500;
    const y = (Math.random() - 0.5) * 1500;
    const z = (Math.random() - 0.5) * 1500;
    nebulaVertices.push(x, y, z);
    
    const colorChoice = Math.random();
    if (colorChoice < 0.33) {
        nebulaColors.push(1, 0.3, 0.5); // Pink
    } else if (colorChoice < 0.66) {
        nebulaColors.push(0.3, 0.5, 1); // Blue
    } else {
        nebulaColors.push(0.8, 0.4, 1); // Purple
    }
    
    nebulaSizes.push(Math.random() * 30 + 10);
}

nebulaGeometry.setAttribute('position', new THREE.Float32BufferAttribute(nebulaVertices, 3));
nebulaGeometry.setAttribute('color', new THREE.Float32BufferAttribute(nebulaColors, 3));
nebulaGeometry.setAttribute('size', new THREE.Float32BufferAttribute(nebulaSizes, 1));

const nebulaMaterial = new THREE.PointsMaterial({
    size: 20,
    transparent: true,
    opacity: 0.15,
    vertexColors: true,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true
});

const nebula = new THREE.Points(nebulaGeometry, nebulaMaterial);
scene.add(nebula);

// Shooting stars / Meteors
const meteors = [];
function createMeteor() {
    const meteorGeometry = new THREE.BufferGeometry();
    const meteorVertices = [];
    const meteorColors = [];
    
    for (let i = 0; i < 20; i++) {
        meteorVertices.push(i * 0.5, 0, 0);
        const intensity = 1 - (i / 20);
        meteorColors.push(1, 0.8 * intensity, 0.3 * intensity);
    }
    
    meteorGeometry.setAttribute('position', new THREE.Float32BufferAttribute(meteorVertices, 3));
    meteorGeometry.setAttribute('color', new THREE.Float32BufferAttribute(meteorColors, 3));
    
    const meteorMaterial = new THREE.PointsMaterial({
        size: 3,
        transparent: true,
        opacity: 0.8,
        vertexColors: true,
        blending: THREE.AdditiveBlending
    });
    
    const meteor = new THREE.Points(meteorGeometry, meteorMaterial);
    
    meteor.position.set(
        (Math.random() - 0.5) * 100,
        Math.random() * 50 + 20,
        (Math.random() - 0.5) * 100
    );
    
    meteor.velocity = new THREE.Vector3(
        (Math.random() - 0.5) * 0.5,
        -Math.random() * 0.3 - 0.2,
        (Math.random() - 0.5) * 0.5
    );
    
    meteor.rotation.z = Math.atan2(meteor.velocity.y, meteor.velocity.x);
    meteor.life = 1.0;
    
    scene.add(meteor);
    meteors.push(meteor);
}

// Create initial meteors
setInterval(() => {
    if (Math.random() < 0.3) {
        createMeteor();
    }
}, 2000);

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
let time = 0;

function animate() {
    requestAnimationFrame(animate);
    time += 0.01;
    
    // Apply parallax effect to camera
    camera.position.x += (parallaxX * 0.5 - camera.position.x) * 0.05;
    camera.position.y += (-parallaxY * 0.5 - camera.position.y) * 0.05;
    camera.lookAt(scene.position);
    
    // Apply rotation velocity
    mars.rotation.y += rotationVelocity.y;
    mars.rotation.x += rotationVelocity.x;
    
    // Rotate all atmosphere layers
    atmosphereLayers.forEach(layer => {
        layer.mesh.rotation.y += rotationVelocity.y;
        layer.mesh.rotation.x += rotationVelocity.x;
    });
    
    // Apply damping
    rotationVelocity.x *= dampingFactor;
    rotationVelocity.y *= dampingFactor;
    
    // Auto-rotation when not dragging
    if (!isDragging && Math.abs(rotationVelocity.y) < 0.001) {
        mars.rotation.y += baseRotationSpeed;
        atmosphereLayers.forEach(layer => {
            layer.mesh.rotation.y += baseRotationSpeed;
        });
    }
    
    // Pulsating atmosphere effect
    atmosphereLayers.forEach((layer, index) => {
        const pulse = Math.sin(time * layer.pulseSpeed + index) * 0.5 + 0.5;
        layer.mesh.material.opacity = layer.baseOpacity + pulse * 0.15;
        layer.mesh.scale.setScalar(1 + pulse * 0.02);
    });
    
    // Rotate dust particles around Mars
    dust.rotation.y += 0.0005;
    
    // Animate star layers with twinkling
    starLayers.forEach((layer, index) => {
        layer.mesh.rotation.y += layer.speed;
        layer.mesh.rotation.x += layer.speed * 0.5;
        
        // Twinkling effect
        const positions = layer.mesh.geometry.attributes.position.array;
        const opacities = layer.mesh.geometry.attributes.opacity.array;
        for (let i = 0; i < opacities.length; i++) {
            opacities[i] = Math.abs(Math.sin(time * layer.twinkleSpeed + i * 0.1));
        }
        layer.mesh.geometry.attributes.opacity.needsUpdate = true;
    });
    
    // Animate nebula
    nebula.rotation.y += 0.00005;
    nebula.rotation.x += 0.00003;
    
    // Update meteors
    for (let i = meteors.length - 1; i >= 0; i--) {
        const meteor = meteors[i];
        meteor.position.add(meteor.velocity);
        meteor.life -= 0.01;
        meteor.material.opacity = meteor.life * 0.8;
        
        if (meteor.life <= 0) {
            scene.remove(meteor);
            meteors.splice(i, 1);
        }
    }
    
    renderer.render(scene, camera);
}

// Handle window resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// Custom cursor and particle trail
const customCursor = document.getElementById('custom-cursor');
const trailCanvas = document.getElementById('cursor-trail');
const trailCtx = trailCanvas.getContext('2d');

trailCanvas.width = window.innerWidth;
trailCanvas.height = window.innerHeight;

const particles = [];
let mouseX = 0;
let mouseY = 0;

class Particle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.size = Math.random() * 3 + 1;
        this.speedX = (Math.random() - 0.5) * 2;
        this.speedY = (Math.random() - 0.5) * 2;
        this.life = 1;
        this.decay = Math.random() * 0.02 + 0.01;
        this.color = `rgba(255, ${Math.floor(Math.random() * 50 + 107)}, ${Math.floor(Math.random() * 50 + 53)}, ${this.life})`;
    }
    
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.life -= this.decay;
        this.size *= 0.98;
    }
    
    draw() {
        trailCtx.fillStyle = `rgba(255, 107, 53, ${this.life})`;
        trailCtx.shadowBlur = 10;
        trailCtx.shadowColor = '#ff6b35';
        trailCtx.beginPath();
        trailCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        trailCtx.fill();
    }
}

document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    customCursor.style.left = mouseX + 'px';
    customCursor.style.top = mouseY + 'px';
    
    // Create particles
    for (let i = 0; i < 2; i++) {
        particles.push(new Particle(mouseX, mouseY));
    }
});

function animateParticles() {
    trailCtx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
    
    for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update();
        particles[i].draw();
        
        if (particles[i].life <= 0) {
            particles.splice(i, 1);
        }
    }
    
    requestAnimationFrame(animateParticles);
}

animateParticles();

// Parallax effect
let parallaxX = 0;
let parallaxY = 0;

document.addEventListener('mousemove', (e) => {
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;
    
    parallaxX = (e.clientX - centerX) / centerX;
    parallaxY = (e.clientY - centerY) / centerY;
});

// Enhanced section transitions
function updateSection(index) {
    const currentActive = document.querySelector('.section.active');
    
    if (currentActive) {
        currentActive.classList.add('exiting');
        setTimeout(() => {
            currentActive.classList.remove('active', 'exiting');
        }, 600);
    }
    
    setTimeout(() => {
        sections[index].classList.add('active');
    }, 300);
    
    dots.forEach(dot => dot.classList.remove('active'));
    dots[index].classList.add('active');
    
    currentSection = index;
    
    prevBtn.disabled = currentSection === 0;
    nextBtn.disabled = currentSection === sections.length - 1;
    
    // Change Mars rotation speed based on section
    const speeds = [0.001, 0.002, 0.0015, 0.0025];
    baseRotationSpeed = speeds[index];
    
    // Zoom effect
    const targetZoom = 5 - index * 0.3;
    animateCamera(targetZoom);
}

// Smooth camera zoom
function animateCamera(targetZ) {
    const startZ = camera.position.z;
    const duration = 1000;
    const startTime = Date.now();
    
    function updateCamera() {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // Ease out cubic
        
        camera.position.z = startZ + (targetZ - startZ) * eased;
        
        if (progress < 1) {
            requestAnimationFrame(updateCamera);
        }
    }
    
    updateCamera();
}

// Ripple effect on buttons
document.querySelectorAll('.nav-btn').forEach(button => {
    button.addEventListener('click', function(e) {
        const ripple = document.createElement('span');
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;
        
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';
        ripple.classList.add('ripple');
        
        this.appendChild(ripple);
        
        setTimeout(() => ripple.remove(), 600);
    });
});

// Resize handler for trail canvas
window.addEventListener('resize', () => {
    trailCanvas.width = window.innerWidth;
    trailCanvas.height = window.innerHeight;
});

// Initialize
updateSection(0);
animate();

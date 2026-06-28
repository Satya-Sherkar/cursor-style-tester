/* ==========================================
   GLOBAL APP STATE & CONFIG
   ========================================== */
const state = {
  theme: 'dark',
  customCursor: {
    preset: 'default',
    color: '#6366f1',
    size: 20,
    emoji: '✨',
    active: true
  },
  trail: {
    type: 'none',
    density: 20
  },
  urlCursor: {
    url: '',
    x: 0,
    y: 0
  }
};

// Mouse positions for LERP tracking
let mouseX = 0;
let mouseY = 0;
let ringX = 0;
let ringY = 0;
const LERP_FACTOR = 0.15; // Smoothness speed

// Standard Cursors Database
const standardCursors = [
  { name: 'default', desc: 'Standard arrow pointer', icon: 'fa-mouse-pointer' },
  { name: 'pointer', desc: 'Link indicator (hand)', icon: 'fa-hand-pointer' },
  { name: 'crosshair', desc: 'Precise selection cross', icon: 'fa-plus' },
  { name: 'move', desc: 'Move/drag indicator', icon: 'fa-arrows-alt' },
  { name: 'text', desc: 'Text selection I-beam', icon: 'fa-i-cursor' },
  { name: 'wait', desc: 'Program busy spinner', icon: 'fa-spinner fa-spin' },
  { name: 'progress', desc: 'Background task active', icon: 'fa-hourglass-half' },
  { name: 'help', desc: 'Help question cursor', icon: 'fa-question-circle' },
  { name: 'not-allowed', desc: 'Forbidden operation', icon: 'fa-ban' },
  { name: 'no-drop', desc: 'Cannot drop items here', icon: 'fa-hand-paper' },
  { name: 'grab', desc: 'Can be grabbed/dragged', icon: 'fa-hand-rock' },
  { name: 'grabbing', desc: 'Currently dragging', icon: 'fa-hand-fist' },
  { name: 'zoom-in', desc: 'Zoom in magnification', icon: 'fa-search-plus' },
  { name: 'zoom-out', desc: 'Zoom out reduction', icon: 'fa-search-minus' },
  { name: 'col-resize', desc: 'Horizontal column resize', icon: 'fa-arrows-alt-h' },
  { name: 'row-resize', desc: 'Vertical row resize', icon: 'fa-arrows-alt-v' },
  { name: 'all-scroll', desc: 'Scroll in any direction', icon: 'fa-expand-arrows-alt' },
  { name: 'none', desc: 'No cursor visible', icon: 'fa-eye-slash' }
];

/* ==========================================
   DOM ELEMENTS
   ========================================== */
const body = document.body;
const themeToggle = document.getElementById('theme-toggle');
const customCursorContainer = document.getElementById('custom-cursor-container');
const cursorDot = document.getElementById('custom-cursor-dot');
const cursorRing = document.getElementById('custom-cursor-ring');

const testPad = document.getElementById('test-pad');
const coordX = document.getElementById('coord-x');
const coordY = document.getElementById('coord-y');
const coordTarget = document.getElementById('coord-target');
const trailCanvas = document.getElementById('trail-canvas');
const ctx = trailCanvas.getContext('2d');

const cursorPreset = document.getElementById('cursor-preset');
const emojiControl = document.getElementById('emoji-control');
const cursorEmoji = document.getElementById('cursor-emoji');
const cursorColor = document.getElementById('cursor-color');
const colorHex = document.getElementById('color-hex');
const cursorSize = document.getElementById('cursor-size');
const sizeVal = document.getElementById('size-val');

const trailType = document.getElementById('trail-type');
const trailDensity = document.getElementById('trail-density');
const densityVal = document.getElementById('density-val');

const cssCodeDisplay = document.getElementById('css-code-display');
const copyCssBtn = document.getElementById('copy-css-btn');

const galleryGrid = document.getElementById('gallery-grid');
const cursorSearch = document.getElementById('cursor-search');

const customUrlInput = document.getElementById('custom-url-input');
const hotspotX = document.getElementById('hotspot-x');
const hotspotY = document.getElementById('hotspot-y');
const urlTestZone = document.getElementById('url-test-zone');
const urlCssCode = document.getElementById('url-css-code');
const copyUrlCssBtn = document.getElementById('copy-url-css-btn');

/* ==========================================
   INIT & SETUP
   ========================================== */
window.addEventListener('DOMContentLoaded', () => {
  setupGallery();
  setupCanvas();
  setupEventListeners();
  updateCustomCursorSettings();
  generateCSSOutput();
  requestAnimationFrame(animLoop);
  
  // Activate custom cursor styling
  body.classList.add('custom-cursor-active');
});

// Canvas size matching pad dimensions
function setupCanvas() {
  const rect = testPad.getBoundingClientRect();
  trailCanvas.width = rect.width;
  trailCanvas.height = rect.height;
}

window.addEventListener('resize', setupCanvas);

/* ==========================================
   THEME TOGGLER
   ========================================== */
themeToggle.addEventListener('click', () => {
  if (body.classList.contains('light-theme')) {
    body.classList.remove('light-theme');
    body.classList.add('dark-theme');
    themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
    state.theme = 'dark';
  } else {
    body.classList.remove('dark-theme');
    body.classList.add('light-theme');
    themeToggle.innerHTML = '<i class="fa-solid fa-moon"></i>';
    state.theme = 'light';
  }
});

/* ==========================================
   CUSTOM CURSOR TRACKING (LERP)
   ========================================== */
document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  
  // Track target element tag
  let targetTag = e.target.tagName.toLowerCase();
  if (e.target.id) targetTag += `#${e.target.id}`;
  else if (e.target.className && typeof e.target.className === 'string') {
    targetTag += `.${e.target.className.split(' ')[0]}`;
  }
  coordTarget.textContent = targetTag.substring(0, 20);

  // Update coordinate displays (relative to test-pad if hovered)
  const rect = testPad.getBoundingClientRect();
  if (
    mouseX >= rect.left && mouseX <= rect.right &&
    mouseY >= rect.top && mouseY <= rect.bottom
  ) {
    coordX.textContent = Math.round(mouseX - rect.left);
    coordY.textContent = Math.round(mouseY - rect.top);
  } else {
    coordX.textContent = mouseX;
    coordY.textContent = mouseY;
  }
});

// Animation Loop for Cursor ring and Canvas particles
function animLoop() {
  // LERP logic for smooth trailing cursor ring
  if (state.customCursor.active) {
    ringX += (mouseX - ringX) * LERP_FACTOR;
    ringY += (mouseY - ringY) * LERP_FACTOR;
    
    cursorDot.style.left = `${mouseX}px`;
    cursorDot.style.top = `${mouseY}px`;
    
    cursorRing.style.left = `${ringX}px`;
    cursorRing.style.top = `${ringY}px`;
  }
  
  // Update canvas particles
  updateParticles();
  drawParticles();
  
  requestAnimationFrame(animLoop);
}

// Click and Hover feedback states for Custom Cursor
document.addEventListener('mousedown', () => {
  customCursorContainer.classList.add('clicking');
});

document.addEventListener('mouseup', () => {
  customCursorContainer.classList.remove('clicking');
});

// Adding hover listeners to buttons/links for scaling effects
function addCursorInteractiveHover(element) {
  element.addEventListener('mouseenter', () => {
    customCursorContainer.classList.add('hovering');
  });
  element.addEventListener('mouseleave', () => {
    customCursorContainer.classList.remove('hovering');
  });
}

// Attach hover scale triggers to dynamic elements
function refreshHoverListeners() {
  document.querySelectorAll('button, a, select, input, .gallery-card, .sample-url-btn').forEach(el => {
    addCursorInteractiveHover(el);
  });
}

/* ==========================================
   GALLERY GENERATOR
   ========================================== */
function setupGallery() {
  galleryGrid.innerHTML = '';
  standardCursors.forEach(cur => {
    const card = document.createElement('div');
    card.className = 'gallery-card';
    card.style.cursor = cur.name; // Crucial: sets hover behavior
    card.setAttribute('data-name', cur.name);
    
    card.innerHTML = `
      <div class="cursor-demo-icon"><i class="fa-solid ${cur.icon}"></i></div>
      <h4>${cur.name}</h4>
      <span class="copy-hint">Click to copy CSS</span>
    `;
    
    // Add click to copy CSS
    card.addEventListener('click', () => {
      copyToClipboard(`cursor: ${cur.name};`, `Copied "cursor: ${cur.name};"`);
    });
    
    galleryGrid.appendChild(card);
  });
  
  refreshHoverListeners();
}

// Live Search Filter for Gallery
cursorSearch.addEventListener('input', (e) => {
  const query = e.target.value.toLowerCase();
  document.querySelectorAll('.gallery-card').forEach(card => {
    const name = card.getAttribute('data-name');
    if (name.includes(query)) {
      card.style.display = 'flex';
    } else {
      card.style.display = 'none';
    }
  });
});

/* ==========================================
   CUSTOM CURSOR CONFIG LOGIC
   ========================================== */
function setupEventListeners() {
  cursorPreset.addEventListener('change', (e) => {
    state.customCursor.preset = e.target.value;
    updateCustomCursorSettings();
    generateCSSOutput();
  });
  
  cursorEmoji.addEventListener('input', (e) => {
    state.customCursor.emoji = e.target.value || '✨';
    updateCustomCursorSettings();
    generateCSSOutput();
  });
  
  // Emoji quick-select triggers
  document.querySelectorAll('.quick-emoji').forEach(el => {
    el.addEventListener('click', () => {
      cursorEmoji.value = el.textContent;
      state.customCursor.emoji = el.textContent;
      updateCustomCursorSettings();
      generateCSSOutput();
    });
  });

  cursorColor.addEventListener('input', (e) => {
    state.customCursor.color = e.target.value;
    colorHex.textContent = e.target.value;
    updateCustomCursorSettings();
    generateCSSOutput();
  });

  cursorSize.addEventListener('input', (e) => {
    state.customCursor.size = parseInt(e.target.value);
    sizeVal.textContent = `${e.target.value}px`;
    updateCustomCursorSettings();
    generateCSSOutput();
  });

  trailType.addEventListener('change', (e) => {
    state.trail.type = e.target.value;
    generateCSSOutput();
  });

  trailDensity.addEventListener('input', (e) => {
    state.trail.density = parseInt(e.target.value);
    densityVal.textContent = e.target.value;
  });

  copyCssBtn.addEventListener('click', () => {
    const code = cssCodeDisplay.textContent;
    copyToClipboard(code, 'Custom CSS copied to clipboard!');
  });
}

function updateCustomCursorSettings() {
  const preset = state.customCursor.preset;
  const color = state.customCursor.color;
  const size = state.customCursor.size;
  
  // Reset classes
  customCursorContainer.className = '';
  customCursorContainer.style.display = 'block';
  state.customCursor.active = true;
  body.classList.add('custom-cursor-active');
  
  // Reset custom design properties
  cursorDot.style.width = '6px';
  cursorDot.style.height = '6px';
  cursorDot.style.backgroundColor = color;
  cursorDot.textContent = '';
  cursorRing.style.display = 'block';
  cursorRing.style.borderColor = color;
  
  if (preset === 'dot-only') {
    cursorDot.style.width = `${size}px`;
    cursorDot.style.height = `${size}px`;
    cursorRing.style.display = 'none';
  } 
  else if (preset === 'ring-only') {
    cursorDot.style.backgroundColor = 'transparent';
    cursorRing.style.width = `${size * 2.5}px`;
    cursorRing.style.height = `${size * 2.5}px`;
  }
  else if (preset === 'emoji') {
    customCursorContainer.classList.add('emoji-mode');
    cursorDot.textContent = state.customCursor.emoji;
    cursorDot.style.fontSize = `${size * 1.5}px`;
  }
  else if (preset === 'crosshair') {
    customCursorContainer.classList.add('crosshair-mode');
  }
  else if (preset === 'disabled') {
    customCursorContainer.style.display = 'none';
    state.customCursor.active = false;
    body.classList.remove('custom-cursor-active');
  }
}

// Generate real-time copyable CSS configurations
function generateCSSOutput() {
  const preset = state.customCursor.preset;
  const color = state.customCursor.color;
  const size = state.customCursor.size;
  const emoji = state.customCursor.emoji;
  
  let cssText = `/* 1. Hide default cursor */\nbody {\n  cursor: none;\n}\n\n`;
  
  if (preset === 'disabled') {
    cssCodeDisplay.textContent = `/* Standard System Cursor Enabled */\nbody {\n  cursor: auto;\n}`;
    return;
  }
  
  cssText += `/* 2. Custom Cursor Base Elements */\n.custom-cursor {\n  position: fixed;\n  pointer-events: none;\n  z-index: 9999;\n`;
  
  if (preset === 'default') {
    cssText += `  /* Dot element styling */\n  width: 6px;\n  height: 6px;\n  background: ${color};\n  border-radius: 50%;\n}\n\n.custom-cursor-ring {\n  position: fixed;\n  width: ${size * 1.6}px;\n  height: ${size * 1.6}px;\n  border: 1.5px solid ${color};\n  border-radius: 50%;\n  transition: transform 0.08s ease-out;\n}`;
  } 
  else if (preset === 'dot-only') {
    cssText += `  width: ${size}px;\n  height: ${size}px;\n  background: ${color};\n  border-radius: 50%;\n  transform: translate(-50%, -50%);\n}`;
  }
  else if (preset === 'ring-only') {
    cssText += `  width: ${size * 2}px;\n  height: ${size * 2}px;\n  border: 2px solid ${color};\n  border-radius: 50%;\n  transform: translate(-50%, -50%);\n}`;
  }
  else if (preset === 'emoji') {
    cssText += `  /* Custom Emoji cursor */\n  font-size: ${size * 1.5}px;\n  transform: translate(-50%, -50%);\n}\n.custom-cursor::after {\n  content: '${emoji}';\n}`;
  }
  else if (preset === 'crosshair') {
    cssText += `  /* Neon crosshair styling */\n  width: 20px;\n  height: 20px;\n}\n.custom-cursor::before, .custom-cursor::after {\n  content: ''; position: absolute; background: ${color};\n}\n.custom-cursor::before { top:50%; left:0; width:100%; height:2px; }\n.custom-cursor::after { left:50%; top:0; width:2px; height:100%; }`;
  }
  
  cssCodeDisplay.textContent = cssText;
}

/* ==========================================
   CANVAS PARTICLE ENGINE (TRAILS)
   ========================================== */
const particles = [];
let lastMousePadX = 0;
let lastMousePadY = 0;
let mouseHistoricalPoints = [];

// Ripple effect on click inside test-pad
testPad.addEventListener('click', (e) => {
  const rect = testPad.getBoundingClientRect();
  const clickX = e.clientX - rect.left;
  const clickY = e.clientY - rect.top;
  
  const ripple = document.createElement('div');
  ripple.className = 'click-ripple';
  ripple.style.left = `${clickX}px`;
  ripple.style.top = `${clickY}px`;
  ripple.style.borderColor = state.customCursor.color;
  testPad.appendChild(ripple);
  
  // Remove after animation completes
  setTimeout(() => {
    ripple.remove();
  }, 800);
  
  // Add burst of click particles
  if (state.trail.type !== 'none') {
    for (let i = 0; i < 15; i++) {
      createParticle(clickX, clickY, true);
    }
  }
});

// Monitor mouse movement specifically inside test-pad canvas
testPad.addEventListener('mousemove', (e) => {
  const rect = testPad.getBoundingClientRect();
  const padX = e.clientX - rect.left;
  const padY = e.clientY - rect.top;
  
  // History list for ribbon trail rendering
  mouseHistoricalPoints.push({ x: padX, y: padY, age: 0 });
  if (mouseHistoricalPoints.length > state.trail.density) {
    mouseHistoricalPoints.shift();
  }

  // Draw continuous particles based on velocity/movement
  const velocity = Math.hypot(padX - lastMousePadX, padY - lastMousePadY);
  if (velocity > 2 && state.trail.type !== 'none') {
    const count = Math.min(Math.floor(velocity / 3), 4);
    for (let i = 0; i < count; i++) {
      createParticle(padX, padY);
    }
  }
  
  lastMousePadX = padX;
  lastMousePadY = padY;
});

// Particles Factory
function createParticle(x, y, isClickBurst = false) {
  const type = state.trail.type;
  const color = state.customCursor.color;
  
  const particle = {
    x: x,
    y: y,
    vx: (Math.random() - 0.5) * 2,
    vy: (Math.random() - 0.5) * 2,
    size: Math.random() * 6 + 2,
    alpha: 1,
    color: color,
    rotation: Math.random() * Math.PI * 2,
    rotationSpeed: (Math.random() - 0.5) * 0.1,
    maxLife: 30 + Math.random() * 20,
    life: 0
  };
  
  if (isClickBurst) {
    // Blast outwards
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 4 + 2;
    particle.vx = Math.cos(angle) * speed;
    particle.vy = Math.sin(angle) * speed;
    particle.size = Math.random() * 5 + 3;
  }
  
  if (type === 'bubble') {
    particle.vx = (Math.random() - 0.5) * 1.5;
    particle.vy = -Math.random() * 1.5 - 0.5; // Rise up
    particle.size = Math.random() * 8 + 4;
  } else if (type === 'sparkle') {
    particle.vx = (Math.random() - 0.5) * 3;
    particle.vy = (Math.random() - 0.5) * 3;
  }
  
  particles.push(particle);
  if (particles.length > 200) particles.shift();
}

// Particle Updates
function updateParticles() {
  // Update historical mouse points for ribbon/rings
  mouseHistoricalPoints.forEach(p => p.age++);
  
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life++;
    
    // Physics rules
    p.x += p.vx;
    p.y += p.vy;
    p.rotation += p.rotationSpeed;
    
    if (state.trail.type === 'sparkle') {
      p.vy += 0.05; // Gravity pull for sparkles
    }
    
    // Fade out coefficient
    p.alpha = 1 - (p.life / p.maxLife);
    
    // Remove dead nodes
    if (p.life >= p.maxLife || p.alpha <= 0) {
      particles.splice(i, 1);
    }
  }
}

// Particle Canvas Drawer
function drawParticles() {
  ctx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
  
  const type = state.trail.type;
  if (type === 'none') return;
  
  // Ribbon draw mechanism (renders connecting line trail)
  if (type === 'ribbon' && mouseHistoricalPoints.length > 1) {
    ctx.beginPath();
    ctx.moveTo(mouseHistoricalPoints[0].x, mouseHistoricalPoints[0].y);
    
    for (let i = 1; i < mouseHistoricalPoints.length; i++) {
      const p1 = mouseHistoricalPoints[i - 1];
      const p2 = mouseHistoricalPoints[i];
      const xc = (p1.x + p2.x) / 2;
      const yc = (p1.y + p2.y) / 2;
      ctx.quadraticCurveTo(p1.x, p1.y, xc, yc);
    }
    
    ctx.strokeStyle = state.customCursor.color;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowBlur = 10;
    ctx.shadowColor = state.customCursor.color;
    ctx.stroke();
    
    // Draw elastic circles along points
    mouseHistoricalPoints.forEach((pt, index) => {
      const ratio = index / mouseHistoricalPoints.length;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, ratio * 6, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${hexToRgb(state.customCursor.color)}, ${ratio * 0.4})`;
      ctx.fill();
    });
    
    // Reset shadow properties for next elements
    ctx.shadowBlur = 0;
    return;
  }
  
  // Draw standard particles
  particles.forEach(p => {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    ctx.shadowBlur = 8;
    ctx.shadowColor = p.color;
    
    if (type === 'particles') {
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
    } 
    else if (type === 'sparkle') {
      // Draw 4-point star
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        ctx.lineTo(0, -p.size);
        ctx.lineTo(p.size * 0.3, -p.size * 0.3);
        ctx.rotate(Math.PI / 2);
      }
      ctx.closePath();
      ctx.fill();
    }
    else if (type === 'bubble') {
      // Bubbles are hollow rings
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      
      // Little highlight dot inside bubble
      ctx.beginPath();
      ctx.arc(-p.size*0.3, -p.size*0.3, 1, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    }
    
    ctx.restore();
  });
}

// Helpers
function hexToRgb(hex) {
  let shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
  hex = hex.replace(shorthandRegex, function(m, r, g, b) {
    return r + r + g + g + b + b;
  });
  let result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` : '99, 102, 241';
}

/* ==========================================
   CUSTOM URL CURSOR TESTER ZONE
   ========================================== */
customUrlInput.addEventListener('input', updateUrlCursor);
hotspotX.addEventListener('input', updateUrlCursor);
hotspotY.addEventListener('input', updateUrlCursor);

// Preset sample URL loaders
document.querySelectorAll('.sample-url-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const url = btn.getAttribute('data-url');
    const x = btn.getAttribute('data-x');
    const y = btn.getAttribute('data-y');
    
    customUrlInput.value = url;
    hotspotX.value = x;
    hotspotY.value = y;
    
    updateUrlCursor();
  });
});

function updateUrlCursor() {
  const urlVal = customUrlInput.value.trim();
  const xVal = parseInt(hotspotX.value) || 0;
  const yVal = parseInt(hotspotY.value) || 0;
  
  if (!urlVal) {
    urlTestZone.style.cursor = 'auto';
    urlCssCode.textContent = `cursor: auto;`;
    return;
  }
  
  // Set cursor style on testing zone
  urlTestZone.style.cursor = `url("${urlVal}") ${xVal} ${yVal}, auto`;
  
  // Render clean readable CSS block
  let displayUrl = urlVal;
  if (urlVal.startsWith('data:image')) {
    displayUrl = urlVal.substring(0, 35) + '...[Data SVG]';
  }
  urlCssCode.textContent = `cursor: url('${displayUrl}') ${xVal} ${yVal}, auto;`;
}

copyUrlCssBtn.addEventListener('click', () => {
  const urlVal = customUrlInput.value.trim();
  const xVal = parseInt(hotspotX.value) || 0;
  const yVal = parseInt(hotspotY.value) || 0;
  
  if (!urlVal) {
    copyToClipboard(`cursor: auto;`, 'Copied default system cursor CSS!');
    return;
  }
  
  const css = `cursor: url('${urlVal}') ${xVal} ${yVal}, auto;`;
  copyToClipboard(css, 'URL Custom cursor CSS copied!');
});

/* ==========================================
   CLIPBOARD COPY / TOAST SYSTEM
   ========================================== */
function copyToClipboard(text, successMsg) {
  navigator.clipboard.writeText(text).then(() => {
    showToast(successMsg);
  }).catch(err => {
    console.error('Failed to copy code: ', err);
  });
}

function showToast(message) {
  // Remove existing toast if any
  const oldToast = document.querySelector('.toast-msg');
  if (oldToast) oldToast.remove();
  
  const toast = document.createElement('div');
  toast.className = 'toast-msg';
  toast.innerHTML = `<i class="fa-solid fa-circle-check"></i> <span>${message}</span>`;
  body.appendChild(toast);
  
  // Trigger animation reflow
  setTimeout(() => {
    toast.classList.add('show');
  }, 10);
  
  // Hide toast
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 2500);
}

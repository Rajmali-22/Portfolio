/* ======================================================
   RAJ MALI — PORTFOLIO JAVASCRIPT
   Typing animation, circuit canvas, scroll reveals
   ====================================================== */

// ==================== TYPING ANIMATION ====================
const typedElement = document.getElementById('typed-text');
const phrases = [
  'RISC-V processors.',
  'spiking neural networks.',
  'SRAM at 0.3V.',
  'neuromorphic hardware.',
  'brain-inspired circuits.',
  'FPGA-based systems.',
  'analog synapses in CMOS.',
];

let phraseIndex = 0;
let charIndex = 0;
let isDeleting = false;
let typeSpeed = 80;

function typeWriter() {
  const current = phrases[phraseIndex];

  if (isDeleting) {
    typedElement.textContent = current.substring(0, charIndex - 1);
    charIndex--;
    typeSpeed = 40;
  } else {
    typedElement.textContent = current.substring(0, charIndex + 1);
    charIndex++;
    typeSpeed = 80 + Math.random() * 40;
  }

  if (!isDeleting && charIndex === current.length) {
    typeSpeed = 2200;
    isDeleting = true;
  } else if (isDeleting && charIndex === 0) {
    isDeleting = false;
    phraseIndex = (phraseIndex + 1) % phrases.length;
    typeSpeed = 500;
  }

  setTimeout(typeWriter, typeSpeed);
}

// Start after a small delay
setTimeout(typeWriter, 1000);


// ==================== CIRCUIT CANVAS BACKGROUND ====================
const canvas = document.getElementById('circuit-canvas');
const ctx = canvas.getContext('2d');
let nodes = [];
let connections = [];
let animFrame;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight * 3; // Cover scrollable area
  initCircuit();
}

function initCircuit() {
  nodes = [];
  connections = [];

  const spacing = 120;
  const cols = Math.ceil(canvas.width / spacing) + 1;
  const rows = Math.ceil(canvas.height / spacing) + 1;

  // Create grid nodes with slight randomization
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (Math.random() > 0.4) {
        nodes.push({
          x: c * spacing + (Math.random() - 0.5) * 30,
          y: r * spacing + (Math.random() - 0.5) * 30,
          radius: Math.random() > 0.7 ? 3 : 2,
          pulse: Math.random() * Math.PI * 2,
          speed: 0.01 + Math.random() * 0.02,
        });
      }
    }
  }

  // Create connections between nearby nodes (circuit traces)
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const dx = nodes[i].x - nodes[j].x;
      const dy = nodes[i].y - nodes[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < spacing * 1.5 && Math.random() > 0.6) {
        connections.push({
          from: i,
          to: j,
          progress: 0,
          speed: 0.001 + Math.random() * 0.003,
          active: Math.random() > 0.85,
          direction: Math.random() > 0.5 ? 1 : -1,
        });
      }
    }
  }
}

function drawCircuit() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const scrollY = window.scrollY;

  // Draw connections (circuit traces)
  connections.forEach(conn => {
    const a = nodes[conn.from];
    const b = nodes[conn.to];

    // Only draw if in viewport (with buffer)
    const minY = Math.min(a.y, b.y);
    const maxY = Math.max(a.y, b.y);
    if (maxY < scrollY - 200 || minY > scrollY + window.innerHeight + 200) return;

    // Draw L-shaped traces (like PCB traces)
    ctx.beginPath();
    ctx.strokeStyle = 'rgba(200, 200, 215, 0.25)';
    ctx.lineWidth = 1;

    const midX = (a.x + b.x) / 2;
    const useHorizontalFirst = Math.abs(a.x - b.x) > Math.abs(a.y - b.y);

    ctx.moveTo(a.x, a.y);
    if (useHorizontalFirst) {
      ctx.lineTo(b.x, a.y);
      ctx.lineTo(b.x, b.y);
    } else {
      ctx.lineTo(a.x, b.y);
      ctx.lineTo(b.x, b.y);
    }
    ctx.stroke();

    // Animated signal pulse on some connections
    if (conn.active) {
      conn.progress += conn.speed * conn.direction;
      if (conn.progress > 1 || conn.progress < 0) {
        conn.direction *= -1;
      }
      const t = Math.max(0, Math.min(1, conn.progress));

      let px, py;
      if (useHorizontalFirst) {
        if (t < 0.5) {
          px = a.x + (b.x - a.x) * (t * 2);
          py = a.y;
        } else {
          px = b.x;
          py = a.y + (b.y - a.y) * ((t - 0.5) * 2);
        }
      } else {
        if (t < 0.5) {
          px = a.x;
          py = a.y + (b.y - a.y) * (t * 2);
        } else {
          px = a.x + (b.x - a.x) * ((t - 0.5) * 2);
          py = b.y;
        }
      }

      ctx.beginPath();
      ctx.arc(px, py, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(26, 26, 46, 0.18)';
      ctx.fill();
    }
  });

  // Draw nodes
  nodes.forEach(node => {
    if (node.y < scrollY - 100 || node.y > scrollY + window.innerHeight + 100) return;

    node.pulse += node.speed;
    const pulseScale = 1 + Math.sin(node.pulse) * 0.3;

    ctx.beginPath();
    ctx.arc(node.x, node.y, node.radius * pulseScale, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(180, 180, 200, 0.3)';
    ctx.fill();
  });

  animFrame = requestAnimationFrame(drawCircuit);
}

window.addEventListener('resize', () => {
  resizeCanvas();
});

resizeCanvas();
drawCircuit();


// ==================== SCROLL REVEAL ====================
const revealElements = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, index) => {
    if (entry.isIntersecting) {
      // Stagger the animation for siblings
      const siblings = entry.target.parentElement.querySelectorAll('.reveal');
      let delay = 0;
      siblings.forEach(sib => {
        if (sib === entry.target) return;
      });

      setTimeout(() => {
        entry.target.classList.add('visible');
      }, 80);

      revealObserver.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px',
});

revealElements.forEach(el => revealObserver.observe(el));


// ==================== NAV SCROLL EFFECT ====================
const nav = document.getElementById('nav');
let lastScroll = 0;

window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;

  if (scrollY > 50) {
    nav.classList.add('scrolled');
  } else {
    nav.classList.remove('scrolled');
  }

  lastScroll = scrollY;
});


// ==================== MOBILE MENU ====================
const navToggle = document.getElementById('nav-toggle');
const mobileMenu = document.getElementById('mobile-menu');

navToggle.addEventListener('click', () => {
  navToggle.classList.toggle('active');
  mobileMenu.classList.toggle('active');
});

// Close mobile menu on link click
mobileMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navToggle.classList.remove('active');
    mobileMenu.classList.remove('active');
  });
});


// ==================== PROJECT FILTER ====================
const filterBtns = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    // Update active button
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const filter = btn.dataset.filter;

    projectCards.forEach(card => {
      if (filter === 'all' || card.dataset.category === filter) {
        card.classList.remove('hidden');
        card.style.animation = 'none';
        card.offsetHeight; // trigger reflow
        card.style.animation = 'fadeInUp 0.4s ease forwards';
      } else {
        card.classList.add('hidden');
      }
    });
  });
});

// Fade in animation for filter
const style = document.createElement('style');
style.textContent = `
  @keyframes fadeInUp {
    from { opacity: 0; transform: translateY(16px); }
    to { opacity: 1; transform: translateY(0); }
  }
`;
document.head.appendChild(style);


// ==================== STAT COUNTER ANIMATION ====================
const statNumbers = document.querySelectorAll('.stat-number');

const statObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const target = parseFloat(el.dataset.target);
      const suffix = el.dataset.suffix || '';
      const isFloat = target % 1 !== 0;
      const duration = 1500;
      const startTime = performance.now();

      function animate(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Ease out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = target * eased;

        if (isFloat) {
          el.textContent = current.toFixed(2) + suffix;
        } else {
          el.textContent = Math.round(current) + suffix;
        }

        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      }

      requestAnimationFrame(animate);
      statObserver.unobserve(el);
    }
  });
}, { threshold: 0.5 });

statNumbers.forEach(el => statObserver.observe(el));


// ==================== SMOOTH SCROLL FOR NAV LINKS ====================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      const offset = 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

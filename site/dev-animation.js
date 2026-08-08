// Connecting-points animation adapted from the referenced CodePen:
// https://codepen.io/LeonGr/pen/eYoZJB

const canvas = document.querySelector('.dev-network');
const context = canvas?.getContext('2d');

if (canvas && context && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const fpsReadout = document.createElement('div');
  fpsReadout.className = 'dev-fps-meter';
  fpsReadout.setAttribute('aria-hidden', 'true');
  fpsReadout.hidden = true;
  document.body.appendChild(fpsReadout);

  const pointer = { x: -1000, y: -1000 };
  const dots = [];
  const connectionDistance = 150;
  const connectionDistanceSquared = connectionDistance * connectionDistance;
  let animationFrame;
  let width = 0;
  let height = 0;
  let pixelRatio = 1;
  let lastTime = 0;
  let lastRenderTime = 0;
  let animationRunning = false;
  let fpsMeterEnabled = false;
  let fpsFrameCount = 0;
  let fpsStartTime = 0;
  
  const distanceSquared = (first, second) => {
    const x = second.x - first.x;
    const y = second.y - first.y;
    return x * x + y * y;
  };

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    const maxPixelRatio = width < 600 ? 1.25 : 1.5;
    pixelRatio = Math.min(window.devicePixelRatio || 1, maxPixelRatio);
    canvas.width = width * pixelRatio;
    canvas.height = height * pixelRatio;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const targetCount = width < 600 ? 36 : width < 1000 ? 56 : 88;
    dots.length = 0;
    for (let index = 0; index < targetCount; index += 1) {
      dots.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.2 + 0.7,
        vx: Math.random() * 50 - 25,
        vy: Math.random() * 50 - 25
      });
    }
  }

  function draw() {
    context.clearRect(0, 0, width, height);
    const styles = getComputedStyle(document.documentElement);
    context.fillStyle = styles.getPropertyValue('--dev-dot').trim();
    context.strokeStyle = styles.getPropertyValue('--dev-connection').trim();
    context.lineWidth = 0.5;

    for (const dot of dots) {
      context.beginPath();
      context.arc(dot.x, dot.y, dot.radius, 0, Math.PI * 2);
      context.fill();
    }

    context.beginPath();
    for (let index = 0; index < dots.length; index += 1) {
      const dot = dots[index];
      if (distanceSquared(pointer, dot) < connectionDistanceSquared) {
        context.moveTo(dot.x, dot.y);
        context.lineTo(pointer.x, pointer.y);
      }
      for (let otherIndex = index + 1; otherIndex < dots.length; otherIndex += 1) {
        const other = dots[otherIndex];
        if (distanceSquared(dot, other) < connectionDistanceSquared) {
          context.moveTo(dot.x, dot.y);
          context.lineTo(other.x, other.y);
        }
      }
    }
    context.stroke();
  }

  function update(seconds) {
    for (const dot of dots) {
      dot.x += dot.vx * seconds;
      dot.y += dot.vy * seconds;
      if (dot.x < 0 || dot.x > width) dot.vx *= -1;
      if (dot.y < 0 || dot.y > height) dot.vy *= -1;
    }
  }

  function tick(timestamp) {
    if (!animationRunning) return;
    const frameInterval = 1000 / 30;
    if (lastRenderTime && timestamp - lastRenderTime < frameInterval) {
      animationFrame = window.requestAnimationFrame(tick);
      return;
    }
    const seconds = lastTime ? Math.min((timestamp - lastTime) / 1000, 0.05) : 0;
    lastTime = timestamp;
    lastRenderTime = timestamp;
    if (fpsMeterEnabled) {
      fpsFrameCount += 1;
      if (!fpsStartTime) fpsStartTime = timestamp;
      if (timestamp - fpsStartTime >= 500) {
        const elapsed = (timestamp - fpsStartTime) / 1000;
        fpsReadout.textContent = `FPS ${Math.round(fpsFrameCount / elapsed)}`;
        fpsStartTime = timestamp;
        fpsFrameCount = 0;
      }
    }
    draw();
    update(seconds);
    animationFrame = window.requestAnimationFrame(tick);
  }

  function startAnimation() {
    if (animationRunning) return;
    animationRunning = true;
    lastTime = 0;
    lastRenderTime = 0;
    animationFrame = window.requestAnimationFrame(tick);
  }

  function stopAnimation() {
    animationRunning = false;
    window.cancelAnimationFrame(animationFrame);
    lastTime = 0;
    lastRenderTime = 0;
  }

  function setFpsMeter(enabled) {
    fpsMeterEnabled = Boolean(enabled);
    fpsReadout.hidden = !fpsMeterEnabled;
    fpsFrameCount = 0;
    fpsStartTime = 0;
  }

  window.setDevFpsMeter = setFpsMeter;
  window.toggleDevFps = () => setFpsMeter(!fpsMeterEnabled);
  Object.defineProperty(window, '__DEV_FPS_METER__', {
    configurable: true,
    get: () => fpsMeterEnabled,
    set: setFpsMeter
  });

  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', (event) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  }, { passive: true });
  window.addEventListener('blur', stopAnimation);
  window.addEventListener('focus', startAnimation);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopAnimation();
    else startAnimation();
  });
  resize();
  startAnimation();
}

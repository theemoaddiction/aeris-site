/* Adaptive resolution for the Interloper Mall films. */
window.createFilmRenderBudget = function ({ gl, resize }) {
  const extension = gl.getExtension('WEBGL_debug_renderer_info');
  const renderer = extension && gl.getParameter(extension.UNMASKED_RENDERER_WEBGL);
  const software = /swiftshader|llvmpipe|softpipe|lavapipe|software/i.test(renderer || '');
  const low = new URLSearchParams(location.search).get('graphics') === 'low';
  const phone = matchMedia('(pointer: coarse)').matches && Math.min(innerWidth, innerHeight) <= 640;
  // Start with room for 1440p. Keep the smaller budgets for weaker GPUs and software WebGL.
  const limits = [3686400, 2073600, 1440000, 960000, 680000, 460000, 300000, 185000];
  // Reserve the lowest tiers for software WebGL and the explicit low graphics mode.
  let lastLevel = limits.length - 1;
  if (!low && !software) lastLevel = limits.indexOf(phone ? 680000 : 960000);
  if (!low && software && phone) lastLevel = limits.indexOf(300000);
  const bestLevel = low ? lastLevel : limits.indexOf(software ? 460000 : phone ? 2073600 : limits[0]);
  // A steady 30 Hz callback cadence is normal on phones and desktops.
  const slowFrame = 42;
  let level = bestLevel;
  let previous = 0;
  let cleanTime = 0;
  let reportedSize = '';
  const readout = document.getElementById('film-resolution');
  let debt = 0;
  let lastChange = -Infinity;

  function pixelRatio() {
    return Math.min(devicePixelRatio || 1, 2, Math.sqrt(limits[level] / (innerWidth * innerHeight)));
  }

  function samples() {
    return limits[level] >= 1440000 ? 2 : 0;
  }

  function lower() {
    const ratio = pixelRatio(), currentSamples = samples();
    while (level < lastLevel) {
      level++;
      if (pixelRatio() < ratio || samples() < currentSamples) {
        resize();
        return true;
      }
    }
    return false;
  }

  function recover() {
    const ratio = pixelRatio(), currentSamples = samples();
    while (level > bestLevel) {
      level--;
      if (pixelRatio() > ratio || samples() > currentSamples) {
        resize();
        return true;
      }
    }
    return false;
  }

  return {
    reportSize(width, height) {
      if (!readout) return;
      const label = width + ' × ' + height;
      if (label !== reportedSize) {
        reportedSize = label;
        readout.textContent = label;
      }
    },
    pixelRatio,
    samples,
    lower,
    observe(now, waitingForGpu) {
      const elapsed = previous ? now - previous : 0;
      previous = now;
      if (elapsed <= 0 || elapsed > 250) {
        debt = 0;
        cleanTime = 0;
        return;
      }
      const late = waitingForGpu || elapsed > slowFrame;
      debt = Math.max(0, debt + (late ? elapsed : -elapsed * 0.8));
      cleanTime = late ? Math.max(0, cleanTime - elapsed * 6) : cleanTime + elapsed;
      if (debt > 360 && now - lastChange >= 1200 && level < lastLevel) {
        lower();
        lastChange = now;
        debt = 0;
        cleanTime = 0;
      } else if (cleanTime > 10000 && level > bestLevel && now - lastChange > 10000) {
        recover();
        lastChange = now;
        cleanTime = 0;
      }
    },
    resetTiming() {
      previous = 0;
      debt = 0;
      cleanTime = 0;
    }
  };
};

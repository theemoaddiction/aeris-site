/* Adaptive resolution for the Interloper Mall films. */
window.createFilmRenderBudget = function ({ gl, resize }) {
  const extension = gl.getExtension('WEBGL_debug_renderer_info');
  const renderer = extension && gl.getParameter(extension.UNMASKED_RENDERER_WEBGL);
  const software = /swiftshader|llvmpipe|softpipe|lavapipe|software/i.test(renderer || '');
  const low = new URLSearchParams(location.search).get('graphics') === 'low';
  // Start with room for 1440p. Keep the smaller budgets for weaker GPUs and software WebGL.
  const limits = [3686400, 2073600, 1440000, 960000, 680000, 460000, 300000, 185000];
  let level = low ? limits.length - 1 : software ? limits.indexOf(460000) : 0;
  let previous = 0;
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
    while (level + 1 < limits.length) {
      level++;
      if (pixelRatio() < ratio || samples() < currentSamples) {
        resize();
        return true;
      }
    }
    return false;
  }

  return {
    pixelRatio,
    samples,
    lower,
    observe(now, waitingForGpu) {
      const elapsed = previous ? now - previous : 0;
      previous = now;
      if (elapsed <= 0 || elapsed > 250) {
        debt = 0;
        return;
      }
      debt = Math.max(0, debt + (waitingForGpu || elapsed > 24 ? elapsed : -elapsed * 0.8));
      if (debt > 190 && now - lastChange >= 700 && level + 1 < limits.length) {
        lower();
        lastChange = now;
        debt = 0;
      }
    },
    resetTiming() {
      previous = 0;
      debt = 0;
    }
  };
};

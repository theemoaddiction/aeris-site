/* Adaptive render resolution for the WebGL films. */
window.createFilmRenderBudget = function ({ gl, resize }) {
  const extension = gl.getExtension('WEBGL_debug_renderer_info');
  const renderer = extension && gl.getParameter(extension.UNMASKED_RENDERER_WEBGL);
  const software = /swiftshader|llvmpipe|softpipe|lavapipe|software/i.test(renderer || '');
  const limits = [960000, 680000, 460000, 300000, 185000];
  const low = new URLSearchParams(location.search).get('graphics') === 'low';
  let level = low ? limits.length - 1 : software ? 2 : 0;
  let previous = 0;
  let debt = 0;
  let lastChange = -Infinity;

  return {
    pixelRatio() {
      return Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(limits[level] / (innerWidth * innerHeight)));
    },
    observe(now, waitingForGpu) {
      const elapsed = previous ? now - previous : 0;
      previous = now;
      if (elapsed <= 0 || elapsed > 250) {
        debt = 0;
        return;
      }
      debt = Math.max(0, debt + (waitingForGpu || elapsed > 24 ? elapsed : -elapsed * 0.8));
      if (debt > 190 && now - lastChange >= 700 && level + 1 < limits.length) {
        level++;
        lastChange = now;
        debt = 0;
        resize();
      }
    },
    resetTiming() {
      previous = 0;
      debt = 0;
    }
  };
};

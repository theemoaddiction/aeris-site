/* Shared startup for the two Interloper Mall films. */
(() => {
  const audio = document.querySelector('audio[data-film-audio]');
  const panel = document.querySelector('.film-loading');
  const status = panel.querySelector('[role="status"]');
  const progress = panel.querySelector('progress');
  const percent = panel.querySelector('.film-percent');
  const retry = panel.querySelector('button');
  const params = new URLSearchParams(location.search);
  const exportMode = params.get('render') === '1' || params.has('reel');
  if (exportMode) panel.hidden = true;

  let soundtrackProgress = 0, artworkProgress = 0;
  retry.addEventListener('click', () => location.reload());

  function setProgress(value) {
    const whole = Math.round(value);
    if (whole === progress.value) return;
    progress.value = whole;
    percent.textContent = whole + '%';
  }

  function show(message) {
    if (!exportMode) status.textContent = message;
  }

  function updateDownloads() {
    setProgress(45 * soundtrackProgress + 35 * artworkProgress);
  }

  function fail(error) {
    console.error(error);
    show('The film could not load.');
    progress.hidden = true;
    percent.hidden = true;
    retry.hidden = false;
  }

  function waitForMetadata(url) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(failed, 45000);
      function cleanup() {
        clearTimeout(timer);
        audio.removeEventListener('loadedmetadata', loaded);
        audio.removeEventListener('error', failed);
      }
      function loaded() {
        cleanup();
        resolve();
      }
      function failed() {
        cleanup();
        reject(new Error('Could not load the soundtrack.'));
      }
      audio.addEventListener('loadedmetadata', loaded);
      audio.addEventListener('error', failed);
      audio.src = url;
    });
  }

  async function soundtrackBlob(response) {
    const length = Number(response.headers.get('Content-Length'));
    if (!length || !response.body || response.headers.get('Content-Encoding')) return response.blob();
    const reader = response.body.getReader();
    const chunks = [];
    let loaded = 0;
    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        chunks.push(value);
        loaded += value.byteLength;
        soundtrackProgress = Math.min(0.98, loaded / length);
        updateDownloads();
      }
    } finally {
      reader.releaseLock();
    }
    return new Blob(chunks, { type: response.headers.get('Content-Type') || 'audio/mpeg' });
  }

  async function prepareAudio() {
    const track = audio.dataset.filmAudio;
    if (location.protocol !== 'file:' && !exportMode) {
      // Keep a complete local copy so seeking also works on hosts without byte ranges.
      let objectUrl;
      try {
        const response = await fetch(track, { signal: AbortSignal.timeout(60000) });
        if (!response.ok) throw new Error('Could not download the soundtrack.');
        objectUrl = URL.createObjectURL(await soundtrackBlob(response));
        await waitForMetadata(objectUrl);
        return;
      } catch {
        if (objectUrl) URL.revokeObjectURL(objectUrl);
      }
    }
    await waitForMetadata(track);
  }

  function loadArtwork(tasks) {
    let completed = 0;
    return Promise.all(tasks.map(async task => {
      const asset = await task;
      artworkProgress = ++completed / tasks.length;
      updateDownloads();
      return asset;
    }));
  }

  function waitForFrame(gl) {
    const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!fence) return Promise.reject(new Error('Could not submit the opening frame.'));
    gl.flush();
    return new Promise((resolve, reject) => {
      const deadline = performance.now() + 20000;
      function poll() {
        const state = gl.clientWaitSync(fence, 0, 0);
        if (state === gl.TIMEOUT_EXPIRED && performance.now() < deadline) {
          // Measure frame work without rounding up to a display refresh interval.
          setTimeout(poll, 4);
          return;
        }
        gl.deleteSync(fence);
        if (state === gl.WAIT_FAILED || state === gl.TIMEOUT_EXPIRED) {
          reject(new Error('Could not prepare the opening frame.'));
        } else resolve();
      }
      setTimeout(poll, 0);
    });
  }

  async function warmOpening(gl, budget, shots, draw, finalFrame) {
    show('Preparing the picture…');
    setProgress(80);
    // Let the loading message paint before scene construction and shader compilation.
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const timings = [];
    let prepared = 0;
    const total = shots.reduce((count, frames) => count + frames.length, 0);
    for (const frames of shots) {
      const durations = [];
      for (const [index, time] of frames.entries()) {
        // Paint the progress bar and yield to the browser outside the timed sample.
        await new Promise(requestAnimationFrame);
        const start = performance.now();
        draw(time);
        await waitForFrame(gl);
        // The first frame of a shot may compile shaders. Use repeat renders to budget playback.
        if (index > 0) durations.push(performance.now() - start);
        setProgress(80 + 15 * ++prepared / total);
      }
      durations.sort((a, b) => a - b);
      timings.push(durations[Math.floor(durations.length / 2)]);
    }
    const busiest = Math.max(...timings);
    if (busiest > 34) budget.lower();
    if (busiest > 65) budget.lower();
    setProgress(96);
    finalFrame();
    await waitForFrame(gl);
    setProgress(99);
  }

  const audioReady = prepareAudio().then(() => {
    soundtrackProgress = 1;
    updateDownloads();
  });
  audioReady.catch(fail);
  addEventListener('error', event => {
    if (event.target.id === 'film-engine' ||
        (event.filename && event.filename === document.getElementById('film-engine')?.src)) {
      fail(new Error('Could not load the film player.'));
    }
  }, true);
  window.filmStartup = {
    audioReady, loadArtwork, show, fail, warmOpening,
    async ready() {
      setProgress(100);
      show('Ready to play');
      // Show completion before switching to the play controls.
      if (!exportMode) await new Promise(resolve => setTimeout(resolve, 180));
      panel.hidden = true;
    }
  };
})();

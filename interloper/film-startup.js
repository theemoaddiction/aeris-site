/* Shared startup for the two Interloper Mall films. */
(() => {
  const audio = document.querySelector('audio[data-film-audio]');
  const panel = document.querySelector('.film-loading');
  const status = panel.querySelector('[role="status"]');
  const retry = panel.querySelector('button');
  const params = new URLSearchParams(location.search);
  const exportMode = params.get('render') === '1' || params.has('reel');
  if (exportMode) panel.hidden = true;

  retry.addEventListener('click', () => location.reload());

  function show(message) {
    if (!exportMode) status.textContent = message;
  }

  function fail(error) {
    console.error(error);
    show('The film could not load.');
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

  async function prepareAudio() {
    const track = audio.dataset.filmAudio;
    if (location.protocol !== 'file:' && !exportMode) {
      // The full local copy makes seeking reliable on hosts that omit byte ranges.
      let objectUrl;
      try {
        const response = await fetch(track, { signal: AbortSignal.timeout(60000) });
        if (!response.ok) throw new Error('Could not download the soundtrack.');
        objectUrl = URL.createObjectURL(await response.blob());
        await waitForMetadata(objectUrl);
        return;
      } catch {
        if (objectUrl) URL.revokeObjectURL(objectUrl);
      }
    }
    await waitForMetadata(track);
  }

  function waitForFrame(gl) {
    const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!fence) return Promise.resolve();
    gl.flush();
    return new Promise((resolve, reject) => {
      function poll() {
        const state = gl.clientWaitSync(fence, 0, 0);
        if (state === gl.TIMEOUT_EXPIRED) {
          requestAnimationFrame(poll);
          return;
        }
        gl.deleteSync(fence);
        if (state === gl.WAIT_FAILED) reject(new Error('Could not prepare the opening frame.'));
        else resolve();
      }
      requestAnimationFrame(poll);
    });
  }

  const audioReady = prepareAudio();
  // The player awaits this same promise. Show the error even if its bundle failed to load.
  audioReady.catch(fail);
  addEventListener('error', event => {
    if (event.target.id === 'film-engine' ||
        (event.filename && event.filename === document.getElementById('film-engine')?.src)) {
      fail(new Error('Could not load the film player.'));
    }
  }, true);
  window.filmStartup = {
    audioReady,
    show,
    fail,
    waitForFrame,
    ready() { panel.hidden = true; }
  };
})();

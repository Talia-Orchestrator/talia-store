'use strict';

(() => {
  if (location.hostname !== 'talia-orchestrator.github.io' || navigator.doNotTrack === '1') return;

  const tracker = document.createElement('script');
  tracker.async = true;
  tracker.src = 'https://analytics.davoxs.com/script.js';
  tracker.dataset.websiteId = 'ede3201b-c0c4-4a98-aff2-460a1952c85f';
  tracker.dataset.excludeSearch = 'true';
  tracker.dataset.excludeHash = 'true';
  document.head.append(tracker);

  // La navigazione resta nativa anche se Umami è lento o bloccato.
  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-platform], a[data-release-target]');
    if (!link || !window.umami) return;
    const { platform, releaseTarget, version, channel, format } = link.dataset;
    if (platform) {
      window.umami.track('download-click', { platform });
      return;
    }
    const [system, architecture] = releaseTarget.split('-');
    const name = { darwin: 'macos', win32: 'windows', linux: 'linux' }[system];
    if (name) window.umami.track('download-' + name, { architecture, version, channel, format });
  });
})();

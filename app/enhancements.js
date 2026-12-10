/* App-only interactions; loaded exclusively for the /app/ experience by the service worker. */
(() => {
  'use strict';

  const modeNav = document.getElementById('modes');
  if (modeNav) {
    let hideTimer;
    const revealModes = () => {
      document.body.classList.remove('zeit-controls-hidden');
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => {
        if (!document.hidden) document.body.classList.add('zeit-controls-hidden');
      }, 3000);
    };
    ['pointerdown', 'keydown', 'touchstart'].forEach((eventName) => {
      document.addEventListener(eventName, revealModes, { passive: true, capture: true });
    });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) revealModes();
      else clearTimeout(hideTimer);
    });
    revealModes();
  }

  const installButton = document.createElement('button');
  installButton.className = 'zeit-install-button';
  installButton.type = 'button';
  installButton.setAttribute('aria-label', 'Install Zeit app');
  installButton.title = 'Install Zeit';
  installButton.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="12.5" rx="2"/><path d="M8 20h8M12 17v3M8 9h8M8 12h5"/></svg>';
  const hint = document.createElement('div');
  hint.className = 'zeit-install-hint';
  hint.setAttribute('role', 'status');
  document.body.append(installButton, hint);

  let installPrompt = null;
  let hintTimer;
  const showHint = (message) => {
    hint.textContent = message;
    hint.classList.add('visible');
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => hint.classList.remove('visible'), 3200);
  };
  const isInstalled = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const updateInstalledState = () => {
    if (!isInstalled()) return;
    installButton.classList.add('zeit-installed');
    installButton.title = 'Zeit is installed';
    installButton.setAttribute('aria-label', 'Zeit is already installed');
  };

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    installPrompt = event;
  });
  window.addEventListener('appinstalled', () => {
    installPrompt = null;
    updateInstalledState();
    showHint('Zeit has been installed.');
  });
  installButton.addEventListener('click', async () => {
    if (isInstalled()) {
      showHint('Zeit is already installed.');
    } else if (installPrompt) {
      installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      installPrompt = null;
      if (choice && choice.outcome === 'accepted') updateInstalledState();
    } else {
      showHint('To install Zeit, use your browser menu and choose “Install app” or “Add to Home Screen”.');
    }
  });
  updateInstalledState();
})();

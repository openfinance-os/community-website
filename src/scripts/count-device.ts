/** The button on /privacy that keeps this browser out of the visit count. */

// public/analytics/posthog.js reads the same key and records nothing while it is set.
const KEY = 'do-not-count';

function isLeftOut(): boolean {
  try {
    return window.localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

export function initCountDevice(): void {
  const button = document.querySelector<HTMLButtonElement>('#count-device');
  const status = document.querySelector<HTMLElement>('#count-status');
  if (!button || !status) return;

  const label = () => {
    button.textContent = isLeftOut() ? 'Count this device again' : 'Stop counting this device';
  };

  button.addEventListener('click', () => {
    try {
      if (isLeftOut()) {
        window.localStorage.removeItem(KEY);
        status.textContent = 'This device is counted again from the next page.';
      } else {
        window.localStorage.setItem(KEY, '1');
        status.textContent = 'This device is no longer counted.';
      }
    } catch {
      status.textContent =
        'Your browser did not save this. Private windows and strict settings can block it.';
    }
    label();
  });

  label();
  button.hidden = false;
}

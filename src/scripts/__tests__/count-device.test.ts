// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { initCountDevice } from '../count-device';

const button = () => document.querySelector<HTMLButtonElement>('#count-device')!;
const status = () => document.querySelector('#count-status')!.textContent;

beforeEach(() => {
  window.localStorage.clear();
  document.body.innerHTML =
    '<button id="count-device" hidden></button><span id="count-status"></span>';
});
afterEach(() => vi.unstubAllGlobals());

it('leaves this device out, remembers it, and brings it back', () => {
  initCountDevice();
  expect(button().hidden).toBe(false);
  expect(button().textContent).toBe('Stop counting this device');
  button().click();
  expect(window.localStorage.getItem('do-not-count')).toBe('1');
  expect(button().textContent).toBe('Count this device again');
  expect(status()).toBe('This device is no longer counted.');
  button().click();
  expect(window.localStorage.getItem('do-not-count')).toBeNull();
  expect(button().textContent).toBe('Stop counting this device');
});

it('says so when the browser will not save the choice', () => {
  initCountDevice();
  vi.stubGlobal('localStorage', {
    getItem: () => null,
    setItem: () => {
      throw new Error('blocked');
    },
  });
  button().click();
  expect(status()).toContain('did not save');
  expect(button().textContent).toBe('Stop counting this device');
});

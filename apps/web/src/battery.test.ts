import { describe, expect, it } from 'vitest';
import { BatteryStore, isLow, type Battery } from './battery.js';

class FakeBattery implements Battery {
  level = 0.5;
  charging = false;
  #listeners: (() => void)[] = [];
  addEventListener(_type: string, listener: () => void) {
    this.#listeners.push(listener);
  }
  change(level: number, charging: boolean) {
    this.level = level;
    this.charging = charging;
    for (const listener of this.#listeners) listener();
  }
}

describe('BatteryStore', () => {
  it('shows nothing where the browser has no battery', async () => {
    const store = new BatteryStore(null);
    await store.start();
    expect(store.getState()).toBeNull();
  });

  it('shows nothing when the browser refuses', async () => {
    const store = new BatteryStore(() => Promise.reject(new Error('no')));
    await store.start();
    expect(store.getState()).toBeNull();
  });

  it('reads the level and follows its changes', async () => {
    const battery = new FakeBattery();
    const store = new BatteryStore(async () => battery);
    await store.start();
    expect(store.getState()).toEqual({ percent: 50, charging: false });
    battery.change(0.876, true);
    expect(store.getState()).toEqual({ percent: 88, charging: true });
  });

  it('tells no one when the rounded value stays the same', async () => {
    const battery = new FakeBattery();
    const store = new BatteryStore(async () => battery);
    await store.start();
    let calls = 0;
    store.subscribe(() => calls++);
    battery.change(0.501, false);
    expect(calls).toBe(0);
  });
});

describe('isLow', () => {
  it('is low at 20% or less, but not while charging', () => {
    expect(isLow({ percent: 20, charging: false })).toBe(true);
    expect(isLow({ percent: 21, charging: false })).toBe(false);
    expect(isLow({ percent: 5, charging: true })).toBe(false);
  });
});

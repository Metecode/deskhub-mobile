// The phone's own battery, next to the connection. Chrome on Android has navigator.getBattery();
// where there is none, nothing is shown.
import { Store } from './store.js';

export interface BatteryState {
  /** 0 to 100. */
  percent: number;
  charging: boolean;
}

/** At or below this, while not charging, the battery is shown as low. */
export const LOW_PERCENT = 20;

/** The part of BatteryManager that is needed. */
export interface Battery {
  level: number;
  charging: boolean;
  addEventListener(type: 'levelchange' | 'chargingchange', listener: () => void): void;
}

export type GetBattery = (() => Promise<Battery>) | null;

export const getBattery = (): GetBattery => {
  const nav = navigator as Navigator & { getBattery?: () => Promise<Battery> };
  return typeof nav.getBattery === 'function' ? () => nav.getBattery!() : null;
};

export const isLow = ({ percent, charging }: BatteryState): boolean => !charging && percent <= LOW_PERCENT;

/** null: the browser doesn't tell, or hasn't yet. */
export class BatteryStore extends Store<BatteryState | null> {
  readonly #get: GetBattery;

  constructor(get: GetBattery) {
    super(null);
    this.#get = get;
  }

  async start(): Promise<void> {
    if (!this.#get) return;
    let battery: Battery;
    try {
      battery = await this.#get();
    } catch {
      return;
    }
    const read = () => {
      const percent = Math.round(battery.level * 100);
      const old = this.getState();
      if (old?.percent === percent && old.charging === battery.charging) return;
      this.setState({ percent, charging: battery.charging });
    };
    battery.addEventListener('levelchange', read);
    battery.addEventListener('chargingchange', read);
    read();
  }
}

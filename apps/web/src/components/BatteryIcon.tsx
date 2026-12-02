// The phone's battery: a filled body and the percentage. Green with a bolt while charging, red when low.
import { isLow, type BatteryState } from '../battery.js';
import styles from './BatteryIcon.module.css';

/** The inside of the body, where the fill goes. */
const INNER = { x: 4.5, y: 9, width: 13, height: 6 };

export function BatteryIcon({ battery }: { battery: BatteryState }) {
  const look = battery.charging ? 'charging' : isLow(battery) ? 'low' : 'normal';
  return (
    <span className={styles.battery} data-look={look}>
      <svg viewBox="0 0 24 24" className={styles.icon} aria-hidden="true">
        <rect x="2.5" y="7" width="17" height="10" rx="2.2" className={styles.body} />
        <path d="M21.5 10.5v3" className={styles.body} />
        <rect
          x={INNER.x}
          y={INNER.y}
          width={(INNER.width * Math.max(battery.percent, 4)) / 100}
          height={INNER.height}
          rx="0.8"
          className={styles.fill}
        />
        {battery.charging && <path d="M12 7.5l-3.2 5h3l-1 4 3.4-5.3h-3z" className={styles.bolt} />}
      </svg>
      <span className={styles.percent}>{battery.percent}%</span>
    </span>
  );
}

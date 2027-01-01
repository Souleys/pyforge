// A streak freeze covers one missed day. Two missed days in a row still break the streak.

export type FreezeResult = {
  /** Activity days plus any days covered by a freeze, for streak counting. */
  days: string[];
  freezesLeft: number;
  frozenDays: string[];
  consumed: boolean;
};

function shiftDay(day: string, delta: number): string {
  const d = new Date(day + "T12:00:00");
  d.setDate(d.getDate() + delta);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${dd}`;
}

/**
 * If yesterday was missed, the day before was active, and a freeze remains,
 * cover yesterday once. Already frozen days stay covered without spending again.
 */
export function applyStreakFreeze(
  activityDays: string[],
  freezes: number,
  frozenDays: string[],
  today: string
): FreezeResult {
  const active = new Set(activityDays);
  const frozen = new Set(frozenDays.filter(Boolean));
  let left = Math.max(0, Math.floor(freezes));
  const yesterday = shiftDay(today, -1);
  const before = shiftDay(today, -2);
  let consumed = false;
  const covered = (day: string) => active.has(day) || frozen.has(day);
  if (!covered(yesterday) && covered(before) && left > 0) {
    frozen.add(yesterday);
    left -= 1;
    consumed = true;
  }
  return {
    days: [...new Set([...active, ...frozen])].sort(),
    freezesLeft: left,
    frozenDays: [...frozen].sort(),
    consumed,
  };
}

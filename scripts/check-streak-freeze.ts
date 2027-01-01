import { applyStreakFreeze } from "../lib/streak-freeze";
import { streakFromDays } from "../lib/gamification";

const problems: string[] = [];
function check(ok: boolean, message: string) {
  if (!ok) problems.push(message);
}

const today = "2027-01-10";
const yesterday = "2027-01-09";
const before = "2027-01-08";

const kept = applyStreakFreeze([before, "2027-01-07"], 1, [], today);
check(kept.consumed && kept.freezesLeft === 0 && kept.frozenDays.includes(yesterday), "one missed day consumes one freeze");
check(streakFromDays(kept.days, today, yesterday) === 3, `frozen yesterday keeps the streak, got ${streakFromDays(kept.days, today, yesterday)}`);

const again = applyStreakFreeze([before, "2027-01-07"], 0, [yesterday], today);
check(!again.consumed && again.freezesLeft === 0, "an already frozen day does not spend another freeze");
check(streakFromDays(again.days, today, yesterday) === 3, "a previously frozen day still counts");

const broke = applyStreakFreeze(["2027-01-07"], 1, [], today);
check(!broke.consumed && broke.freezesLeft === 1, "two missed days do not consume a freeze");
check(streakFromDays(broke.days, today, yesterday) === 0, "two missed days break the streak");

const none = applyStreakFreeze([before], 0, [], today);
check(!none.consumed && streakFromDays(none.days, today, yesterday) === 0, "no freeze means a missed day breaks the streak");

const active = applyStreakFreeze([yesterday, before], 1, [], today);
check(!active.consumed && active.freezesLeft === 1, "an active yesterday does not spend a freeze");

console.log(JSON.stringify({ ok: problems.length === 0, problems }));
process.exit(problems.length === 0 ? 0 : 1);

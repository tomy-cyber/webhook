export function computeCosts(durationSec: number) {
  const min = Math.max(1, Math.ceil(durationSec / 60));
  const twilio = min * Number(process.env.COST_TWILIO_PER_MIN || 0);
  const retell = min * Number(process.env.COST_RETELL_PER_MIN || 0);
  const revenue = min * Number(process.env.REVENUE_PER_MIN || 0);
  return { billedMinutes: min, costTwilio: twilio, costRetell: retell, revenue, net: revenue - twilio - retell };
}

export function speedToIntervalMs(speed: number, snailMs: number, bigDataMs: number): number {
  const t = speed / 100
  return Math.round(Math.exp(Math.log(snailMs) + (Math.log(bigDataMs) - Math.log(snailMs)) * t))
}

export function intervalMsToSpeed(intervalMs: number, snailMs: number, bigDataMs: number): number {
  const t = (Math.log(intervalMs) - Math.log(snailMs)) / (Math.log(bigDataMs) - Math.log(snailMs))
  return Math.min(100, Math.max(0, t * 100))
}

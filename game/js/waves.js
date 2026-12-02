// Wave difficulty: each wave reads harder in a visible way — faster embers,
// shorter gaps between spawns, more ash bombs, and a bigger catch quota.
export function waveConfig(wave) {
  return {
    fallSpeed: 150 + wave * 34,
    fallJitter: 46,
    spawnEvery: Math.max(0.34, 0.92 - wave * 0.07),
    bombChance: Math.min(0.34, 0.08 + wave * 0.03),
    maxFalling: Math.min(11, 4 + wave),
    quota: 9 + wave * 3,
  };
}

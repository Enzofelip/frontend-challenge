/**
 * mulberry32: tiny seeded PRNG. Same seed → same sequence, so fixtures and
 * "random" latency are reproducible across runs, machines and CI.
 */
export function createPrng(seed: number) {
  let state = seed >>> 0
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return {
    /** [0, 1) */
    next,
    /** Integer in [min, max] */
    int: (min: number, max: number) => min + Math.floor(next() * (max - min + 1)),
  }
}

export type Prng = ReturnType<typeof createPrng>

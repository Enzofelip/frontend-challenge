import { z } from 'zod'

/**
 * ETH amounts travel and live in the cache as canonical decimal strings
 * (e.g. "1.25", "0.000001"). All arithmetic goes through this module, which
 * converts to wei (bigint, 18 decimals) internally, so no float ever touches
 * a price.
 *
 * Canonical form: no leading "+", no leading zeros, no trailing fractional
 * zeros, "0" for zero, "-" prefix only for negative values.
 */
export type EthDecimal = string & { readonly __brand: 'EthDecimal' }

const DECIMALS = 18
const SCALE = 10n ** BigInt(DECIMALS)
const PATTERN = /^-?\d+(\.\d{1,18})?$/

function toWei(value: EthDecimal | string): bigint {
  if (!PATTERN.test(value)) throw new RangeError(`Invalid ETH decimal: "${value}"`)
  const negative = value.startsWith('-')
  const [whole = '0', fraction = ''] = (negative ? value.slice(1) : value).split('.')
  const wei = BigInt(whole) * SCALE + BigInt(fraction.padEnd(DECIMALS, '0'))
  return negative ? -wei : wei
}

function fromWei(wei: bigint): EthDecimal {
  const negative = wei < 0n
  const abs = negative ? -wei : wei
  const whole = abs / SCALE
  const fraction = (abs % SCALE).toString().padStart(DECIMALS, '0').replace(/0+$/, '')
  const body = fraction ? `${whole}.${fraction}` : `${whole}`
  return (negative && abs !== 0n ? `-${body}` : body) as EthDecimal
}

function isEthDecimal(value: unknown): value is EthDecimal {
  return typeof value === 'string' && PATTERN.test(value)
}

/** Rounds half away from zero to `digits` fractional digits. */
function roundWei(wei: bigint, digits: number): bigint {
  const step = 10n ** BigInt(DECIMALS - digits)
  const half = step / 2n
  const abs = wei < 0n ? -wei : wei
  const rounded = ((abs + half) / step) * step
  return wei < 0n ? -rounded : rounded
}

export const EthAmount = {
  zero: '0' as EthDecimal,

  /** Validates and canonicalizes. Throws RangeError on invalid input. */
  parse(value: string): EthDecimal {
    return fromWei(toWei(value.trim()))
  },

  is: isEthDecimal,

  add(...values: Array<EthDecimal>): EthDecimal {
    return fromWei(values.reduce((sum, value) => sum + toWei(value), 0n))
  },

  sub(a: EthDecimal, b: EthDecimal): EthDecimal {
    return fromWei(toWei(a) - toWei(b))
  },

  /** Multiplies by an integer quantity. */
  mul(a: EthDecimal, quantity: number): EthDecimal {
    if (!Number.isSafeInteger(quantity))
      throw new RangeError(`Quantity must be an integer: ${quantity}`)
    return fromWei(toWei(a) * BigInt(quantity))
  },

  /** Applies a percentage expressed in basis points (1500 = 15%), rounding down to wei. */
  percent(a: EthDecimal, basisPoints: number): EthDecimal {
    if (!Number.isSafeInteger(basisPoints))
      throw new RangeError(`Basis points must be an integer: ${basisPoints}`)
    return fromWei((toWei(a) * BigInt(basisPoints)) / 10_000n)
  },

  compare(a: EthDecimal, b: EthDecimal): -1 | 0 | 1 {
    const diff = toWei(a) - toWei(b)
    return diff === 0n ? 0 : diff < 0n ? -1 : 1
  },

  min(a: EthDecimal, b: EthDecimal): EthDecimal {
    return EthAmount.compare(a, b) <= 0 ? a : b
  },

  isZero(a: EthDecimal): boolean {
    return toWei(a) === 0n
  },

  /**
   * Display formatting. Rounds to `maxFractionDigits` (default 4) and keeps at
   * least `minFractionDigits` (default 2): format("1.5") → "1.50".
   */
  format(
    a: EthDecimal,
    options: { maxFractionDigits?: number; minFractionDigits?: number } = {},
  ): string {
    const { maxFractionDigits = 4, minFractionDigits = 2 } = options
    const rounded = fromWei(roundWei(toWei(a), maxFractionDigits))
    const [whole, fraction = ''] = rounded.split('.')
    const padded = fraction.padEnd(minFractionDigits, '0')
    return padded ? `${whole}.${padded}` : `${whole}`
  },
} as const

/** Contract schema: accepts a decimal string and yields its canonical EthDecimal. */
export const ethDecimalSchema = z
  .string()
  .regex(PATTERN, 'Expected an ETH decimal string')
  .transform((value) => EthAmount.parse(value))

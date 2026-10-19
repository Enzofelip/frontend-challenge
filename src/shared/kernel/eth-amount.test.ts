import { describe, expect, it } from 'vitest'
import { EthAmount, ethDecimalSchema, type EthDecimal } from './eth-amount'

const eth = (value: string) => EthAmount.parse(value)

describe('EthAmount', () => {
  it('canonicalizes decimal strings', () => {
    expect(eth('001.2500')).toBe('1.25')
    expect(eth('0.000')).toBe('0')
    expect(eth('-0.0')).toBe('0')
    expect(eth('3')).toBe('3')
  })

  it('rejects floats in exponent form and over-precise values', () => {
    expect(() => eth('1e-7')).toThrow(RangeError)
    expect(() => eth('0.1234567890123456789')).toThrow(RangeError)
    expect(() => eth('abc')).toThrow(RangeError)
  })

  it('adds without floating point error', () => {
    expect(EthAmount.add(eth('0.1'), eth('0.2'))).toBe('0.3')
    expect(EthAmount.add(eth('0.000000000000000001'), eth('1'))).toBe('1.000000000000000001')
    expect(EthAmount.add()).toBe('0')
  })

  it('subtracts, including into negatives', () => {
    expect(EthAmount.sub(eth('1'), eth('0.25'))).toBe('0.75')
    expect(EthAmount.sub(eth('0.25'), eth('1'))).toBe('-0.75')
  })

  it('multiplies by integer quantities only', () => {
    expect(EthAmount.mul(eth('0.33'), 3)).toBe('0.99')
    expect(() => EthAmount.mul(eth('1'), 1.5)).toThrow(RangeError)
  })

  it('applies basis-point percentages', () => {
    expect(EthAmount.percent(eth('2'), 1500)).toBe('0.3')
    expect(EthAmount.percent(eth('0.000000000000000003'), 5000)).toBe('0.000000000000000001')
  })

  it('compares', () => {
    expect(EthAmount.compare(eth('1.1'), eth('1.10'))).toBe(0)
    expect(EthAmount.compare(eth('1'), eth('2'))).toBe(-1)
    expect(EthAmount.compare(eth('2'), eth('1'))).toBe(1)
    expect(EthAmount.min(eth('2'), eth('1'))).toBe('1')
  })

  it('formats for display with rounding and padding', () => {
    expect(EthAmount.format(eth('1.5'))).toBe('1.50')
    expect(EthAmount.format(eth('1.23456'))).toBe('1.2346')
    expect(EthAmount.format(eth('0.99995'))).toBe('1.00')
    expect(EthAmount.format(eth('2'), { minFractionDigits: 0 })).toBe('2')
    expect(EthAmount.format('-0.00005' as EthDecimal)).toBe('-0.0001')
  })

  it('exposes a contract schema that canonicalizes', () => {
    expect(ethDecimalSchema.parse('0.50')).toBe('0.5')
    expect(ethDecimalSchema.safeParse(0.5).success).toBe(false)
  })
})

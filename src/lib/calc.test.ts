import { describe, expect, it } from 'vitest'
import * as c from './calc'
import { ACTIVITY, DOSE, DOSE_RATE, EXPOSURE, convert } from './units'
import { getNuclide } from './nuclides'

const close = (a: number, b: number, rel = 1e-3) => expect(Math.abs(a - b) / Math.abs(b)).toBeLessThan(rel)

describe('units', () => {
  it('converts activity', () => {
    close(convert(1, ACTIVITY, 'Ci', 'GBq'), 37)
    close(convert(1, ACTIVITY, 'uCi', 'dpm'), 2.22e6)
    close(convert(100, ACTIVITY, 'MBq', 'mCi'), 2.7027)
  })
  it('converts dose and rates', () => {
    close(convert(1, DOSE, 'rem', 'mSv'), 10)
    close(convert(1, DOSE_RATE, 'mrem/h', 'uSv/h'), 10)
    close(convert(1, EXPOSURE, 'R', 'C/kg'), 2.58e-4)
  })
})

describe('decay', () => {
  it('halves after one half-life', () => {
    close(c.decayedActivity(100, 10, 10), 50)
    close(c.decayedActivity(100, 10, -10), 200)
  })
  it('time to decay and half-life inverse', () => {
    close(c.timeToDecay(100, 25, 8), 16)
    close(c.halfLifeFromMeasurements(100, 25, 16), 8)
  })
})

describe('gamma point source', () => {
  it('1 Ci Co-60 at 1 m ≈ 1.32 R/h', () => {
    const co60 = getNuclide('Co-60')!
    close(c.exposureRate(3.7e10, co60.gammaConstant!, 1), 1.32)
  })
  it('round trips activity and distance', () => {
    const r = c.exposureRate(3.7e10, 0.33, 2, 0.5)
    close(c.activityFromExposureRate(r, 0.33, 2, 0.5), 3.7e10)
    close(c.distanceForExposureRate(3.7e10, 0.33, r, 0.5), 2)
  })
})

describe('inverse square & shielding', () => {
  it('inverse square', () => {
    close(c.inverseSquare(100, 1, 2), 25)
    close(c.inverseSquareDistance(100, 1, 25), 2)
  })
  it('HVL/TVL', () => {
    close(c.transmissionHVL(2, 1), 0.25)
    close(c.thicknessForTransmission(0.1, 1), 3.3219)
    close(c.tvlFromHvl(1), 3.3219)
  })
})

describe('dose', () => {
  it('stay time', () => close(c.stayTime(1, 0.25), 4))
  it('decaying dose tends to R0/λ', () => close(c.decayingDose(1, 1, 1e6), 1 / Math.LN2))
})

describe('specific activity', () => {
  it('Ra-226 ≈ 1 Ci/g', () => {
    const ra = getNuclide('Ra-226')!
    close(c.specificActivity(ra.halfLifeSeconds, ra.atomicMass), 3.66e10, 1e-2)
  })
  it('Co-60 ≈ 1130 Ci/g', () => {
    const co = getNuclide('Co-60')!
    close(c.specificActivity(co.halfLifeSeconds, co.atomicMass) / 3.7e10, 1131, 1e-2)
  })
})

describe('counting', () => {
  it('Currie L_D = 2.71 + 4.65√B for equal times', () => {
    const r = c.currieLimits(1, 100, 100)
    close(r.detectionCounts, 2.71 + 4.65 * 10, 1e-3)
  })
  it('surface activity', () => {
    close(c.surfaceActivity(110, 10, 0.25, 100), 4)
  })
})

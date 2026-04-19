export type Inputs = {
  basePrice:   number  // current selling price
  cogs:        number  // variable cost per unit
  baseUnits:   number  // current units sold
  elasticity:  number  // price elasticity of demand (positive, e.g. 1.5)
  fixedCosts:  number  // monthly fixed costs
}

export type PricePoint = {
  price:        number
  units:        number
  revenue:      number
  grossProfit:  number
  netProfit:    number
  grossMargin:  number
  netMargin:    number
}

export type DiscountPoint = {
  discountPct:  number
  effectivePrice: number
  units:        number
  revenue:      number
  grossProfit:  number
  grossMargin:  number
  revenueImpact: number  // vs. no discount
}

export type Scenario = {
  name:         string
  priceChange:  number  // % change from base
  volumeChange: number  // % change from base
  price:        number
  units:        number
  revenue:      number
  grossProfit:  number
  netProfit:    number
  grossMargin:  number
}

export type SensitivityCell = {
  priceChange:  number
  volumeChange: number
  revenue:      number
  revenueDelta: number  // % vs base
}

// Linear demand model: Q(P) = a - b*P
// Calibrated so Q(basePrice) = baseUnits, with elasticity ε = b*P/Q
function demandParams(inp: Inputs) {
  const { basePrice: P0, baseUnits: Q0, elasticity: e } = inp
  const b = (e * Q0) / P0
  const a = Q0 + b * P0
  return { a, b }
}

export function calcPriceCurve(inp: Inputs, steps = 80): PricePoint[] {
  const { a, b } = demandParams(inp)
  const minP = Math.max(inp.cogs * 0.5, inp.basePrice * 0.3)
  const maxP = inp.basePrice * 2.2
  const result: PricePoint[] = []

  for (let i = 0; i <= steps; i++) {
    const price = minP + (maxP - minP) * (i / steps)
    const units = Math.max(0, a - b * price)
    const revenue = price * units
    const grossProfit = (price - inp.cogs) * units
    const netProfit = grossProfit - inp.fixedCosts
    const grossMargin = revenue > 0 ? (grossProfit / revenue) * 100 : 0
    const netMargin = revenue > 0 ? (netProfit / revenue) * 100 : 0
    result.push({ price, units, revenue, grossProfit, netProfit, grossMargin, netMargin })
  }
  return result
}

export function calcDiscountImpact(inp: Inputs): DiscountPoint[] {
  const { a, b } = demandParams(inp)
  const baseRevenue = inp.basePrice * inp.baseUnits
  const discounts = [0, 5, 10, 15, 20, 25, 30, 35, 40]

  return discounts.map(d => {
    const effectivePrice = inp.basePrice * (1 - d / 100)
    const units = Math.max(0, a - b * effectivePrice)
    const revenue = effectivePrice * units
    const grossProfit = (effectivePrice - inp.cogs) * units
    const grossMargin = revenue > 0 ? (grossProfit / revenue) * 100 : 0
    const revenueImpact = ((revenue - baseRevenue) / baseRevenue) * 100
    return { discountPct: d, effectivePrice, units, revenue, grossProfit, grossMargin, revenueImpact }
  })
}

export function calcScenarios(inp: Inputs): Scenario[] {
  const { a, b } = demandParams(inp)

  const scenarios = [
    { name: 'Pessimistic',  priceChange: -10, volumeChange: -15 },
    { name: 'Conservative', priceChange: -5,  volumeChange: -5  },
    { name: 'Base Case',    priceChange: 0,   volumeChange: 0   },
    { name: 'Optimistic',   priceChange: +8,  volumeChange: +10 },
    { name: 'Aggressive',   priceChange: +15, volumeChange: +20 },
  ]

  return scenarios.map(s => {
    const price = inp.basePrice * (1 + s.priceChange / 100)
    // Volume shift = elasticity-driven demand + independent volume change
    const elasticUnits = Math.max(0, a - b * price)
    const units = Math.max(0, elasticUnits * (1 + s.volumeChange / 100))
    const revenue = price * units
    const grossProfit = (price - inp.cogs) * units
    const netProfit = grossProfit - inp.fixedCosts
    const grossMargin = revenue > 0 ? (grossProfit / revenue) * 100 : 0
    return { ...s, price, units, revenue, grossProfit, netProfit, grossMargin }
  })
}

export function calcSensitivity(inp: Inputs): SensitivityCell[] {
  const { a, b } = demandParams(inp)
  const baseRevenue = inp.basePrice * inp.baseUnits
  const priceChanges  = [-20, -10, -5, 0, +5, +10, +20]
  const volumeChanges = [-20, -10, 0, +10, +20]
  const result: SensitivityCell[] = []

  for (const vc of volumeChanges) {
    for (const pc of priceChanges) {
      const price = inp.basePrice * (1 + pc / 100)
      const elasticUnits = Math.max(0, a - b * price)
      const units = elasticUnits * (1 + vc / 100)
      const revenue = price * units
      const revenueDelta = ((revenue - baseRevenue) / baseRevenue) * 100
      result.push({ priceChange: pc, volumeChange: vc, revenue, revenueDelta })
    }
  }
  return result
}

export function findOptimalPrices(inp: Inputs) {
  const curve = calcPriceCurve(inp, 500)
  const optRev  = curve.reduce((best, p) => p.revenue     > best.revenue     ? p : best)
  const optProf = curve.reduce((best, p) => p.netProfit   > best.netProfit   ? p : best)
  const optGM   = curve.reduce((best, p) => p.grossMargin > best.grossMargin ? p : best)
  return { optRev, optProf, optGM }
}

export function fmt(n: number, d = 0) {
  return n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
}

export function fmtPct(n: number, d = 1) {
  return n.toFixed(d) + '%'
}

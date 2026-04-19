'use client'
import { useState, useMemo } from 'react'
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, ReferenceLine, Cell,
} from 'recharts'
import {
  calcPriceCurve, calcDiscountImpact, calcScenarios, calcSensitivity,
  findOptimalPrices, fmt, fmtPct,
} from '@/lib/revenue'
import type { Inputs } from '@/lib/revenue'

const ACCENT  = '#818cf8'
const GREEN   = '#22c55e'
const RED     = '#ef4444'
const AMBER   = '#f59e0b'
const MUTED   = '#8a9ab8'

const TOOLTIP_STYLE = {
  backgroundColor: '#0e1020', border: '1px solid #1a2038',
  borderRadius: 8, fontSize: '0.78rem', color: '#e8eaf0',
}

function MetricCard({ label, value, sub, color, delta }: {
  label: string; value: string; sub?: string; color?: string; delta?: string
}) {
  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '14px 16px' }}>
      <div style={{ fontSize: '0.62rem', color: 'var(--faint)', letterSpacing: 1.4, textTransform: 'uppercase', marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: '1.1rem', fontWeight: 800, color: color ?? 'var(--text)', fontVariantNumeric: 'tabular-nums' }}>{value}</div>
      {sub   && <div style={{ fontSize: '0.68rem', color: 'var(--muted)', marginTop: 3 }}>{sub}</div>}
      {delta && <div style={{ fontSize: '0.68rem', color: parseFloat(delta) >= 0 ? GREEN : RED, marginTop: 3 }}>{parseFloat(delta) >= 0 ? '+' : ''}{delta}</div>}
    </div>
  )
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: 1.8, textTransform: 'uppercase', color: ACCENT, marginBottom: 14 }}>
      {children}
    </div>
  )
}

const DEFAULT: Inputs = {
  basePrice:  100,
  cogs:        38,
  baseUnits: 1000,
  elasticity:  1.6,
  fixedCosts: 15000,
}

export default function RevenueApp() {
  const [inp, setInp] = useState<Inputs>(DEFAULT)

  function set(key: keyof Inputs, val: number) {
    setInp(prev => ({ ...prev, [key]: val }))
  }

  const priceCurve     = useMemo(() => calcPriceCurve(inp), [inp])
  const discountData   = useMemo(() => calcDiscountImpact(inp), [inp])
  const scenarios      = useMemo(() => calcScenarios(inp), [inp])
  const sensitivity    = useMemo(() => calcSensitivity(inp), [inp])
  const { optRev, optProf } = useMemo(() => findOptimalPrices(inp), [inp])

  const baseRevenue    = inp.basePrice * inp.baseUnits
  const baseGP         = (inp.basePrice - inp.cogs) * inp.baseUnits
  const baseNP         = baseGP - inp.fixedCosts
  const baseGM         = baseRevenue > 0 ? (baseGP / baseRevenue) * 100 : 0
  const revGap         = ((optRev.revenue - baseRevenue) / baseRevenue) * 100
  const profGap        = ((optProf.netProfit - baseNP) / Math.abs(baseNP || 1)) * 100
  const breakEvenPrice = inp.cogs + inp.fixedCosts / inp.baseUnits

  // Chart data — normalise for display
  const curveData = priceCurve.map(p => ({
    price:       +p.price.toFixed(2),
    Revenue:     +p.revenue.toFixed(0),
    'Gross Profit': +p.grossProfit.toFixed(0),
    'Net Profit':   +p.netProfit.toFixed(0),
  }))

  const discountChartData = discountData.map(d => ({
    name:          `${d.discountPct}%`,
    Revenue:       +d.revenue.toFixed(0),
    'Gross Profit': +d.grossProfit.toFixed(0),
    'Margin %':    +d.grossMargin.toFixed(1),
    revImpact:     +d.revenueImpact.toFixed(1),
  }))

  const scenarioChartData = scenarios.map(s => ({
    name:    s.name,
    Revenue: +s.revenue.toFixed(0),
    'Gross Profit': +s.grossProfit.toFixed(0),
    'Net Profit':   +s.netProfit.toFixed(0),
  }))

  // Price changes for sensitivity columns
  const priceChanges  = [-20, -10, -5, 0, +5, +10, +20]
  const volumeChanges = [-20, -10, 0, +10, +20]

  function getSensCell(pc: number, vc: number) {
    return sensitivity.find(c => c.priceChange === pc && c.volumeChange === vc)
  }

  function sensColor(delta: number) {
    if (delta > 10)  return 'rgba(34,197,94,0.18)'
    if (delta > 0)   return 'rgba(34,197,94,0.08)'
    if (delta > -10) return 'rgba(239,68,68,0.08)'
    return 'rgba(239,68,68,0.18)'
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', flexDirection: 'column' }}>

      {/* Header */}
      <header style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: '28px 32px' }}>
        <h1 style={{ fontSize: '2.1rem', fontWeight: 800, color: '#fff', marginBottom: 8 }}>
          Revenue Optimization Model
        </h1>
        <p style={{ color: '#9ca3f0', fontSize: '1rem', maxWidth: 600, marginBottom: 16 }}>
          Adjust your pricing inputs and instantly see the optimal price point, discount break-even, scenario outcomes, and a full revenue sensitivity matrix — built for executive pricing decisions.
        </p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {['Price Elasticity', 'Discount Impact', 'Scenario Modelling', 'Sensitivity Matrix', 'Margin Analysis'].map(t => (
            <span key={t} style={{ fontSize: '0.7rem', padding: '4px 11px', borderRadius: 20, background: 'rgba(79,70,229,0.1)', border: '1px solid rgba(129,140,248,0.2)', color: ACCENT }}>{t}</span>
          ))}
        </div>
      </header>

      <div style={{ flex: 1, display: 'flex', gap: 0 }}>

        {/* Left: Inputs */}
        <aside style={{ width: 240, borderRight: '1px solid var(--border)', padding: '20px 16px', display: 'flex', flexDirection: 'column', gap: 20, flexShrink: 0, overflowY: 'auto' }}>
          <div>
            <SectionTitle>Model Inputs</SectionTitle>

            {([
              { key: 'basePrice',  label: 'Base Price ($)',       min: 1,    max: 10000, step: 0.5  },
              { key: 'cogs',       label: 'Variable Cost / Unit', min: 0,    max: 9000,  step: 0.5  },
              { key: 'baseUnits',  label: 'Current Units Sold',   min: 1,    max: 100000, step: 10  },
              { key: 'fixedCosts', label: 'Fixed Costs / Period', min: 0,    max: 1000000, step: 100 },
            ] as { key: keyof Inputs; label: string; min: number; max: number; step: number }[]).map(f => (
              <div key={f.key} style={{ marginBottom: 14 }}>
                <label className="field-label">{f.label}</label>
                <input
                  type="number" min={f.min} max={f.max} step={f.step}
                  value={inp[f.key]}
                  onChange={e => set(f.key, parseFloat(e.target.value) || 0)}
                />
              </div>
            ))}

            <div style={{ marginBottom: 14 }}>
              <label className="field-label">
                Price Elasticity&nbsp;
                <span style={{ color: ACCENT, fontWeight: 700 }}>{inp.elasticity.toFixed(1)}</span>
              </label>
              <input type="range" min={0.5} max={4} step={0.1}
                value={inp.elasticity}
                onChange={e => set('elasticity', parseFloat(e.target.value))}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.6rem', color: 'var(--faint)', marginTop: 3 }}>
                <span>Inelastic (0.5)</span><span>Elastic (4.0)</span>
              </div>
            </div>
          </div>

          {/* Derived */}
          <div style={{ background: 'var(--surface2)', border: '1px solid var(--border2)', borderRadius: 10, padding: 14 }}>
            <div style={{ fontSize: '0.62rem', color: 'var(--faint)', letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 10 }}>Derived</div>
            {[
              { label: 'Gross Margin',    value: fmtPct(baseGM) },
              { label: 'Break-even Price', value: '$' + fmt(breakEvenPrice, 2) },
              { label: 'Contribution/Unit', value: '$' + fmt(inp.basePrice - inp.cogs, 2) },
            ].map(r => (
              <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: 7 }}>
                <span style={{ color: 'var(--muted)' }}>{r.label}</span>
                <span style={{ fontWeight: 700 }}>{r.value}</span>
              </div>
            ))}
          </div>
        </aside>

        {/* Main */}
        <main style={{ flex: 1, overflowY: 'auto', padding: '24px 28px' }}>

          {/* KPI Strip */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 28 }}>
            <MetricCard label="Current Revenue"   value={'$' + fmt(baseRevenue)}   sub={`${fmt(inp.baseUnits)} units @ $${fmt(inp.basePrice, 2)}`} />
            <MetricCard label="Optimal Rev. Price" value={'$' + fmt(optRev.price, 2)}  delta={revGap.toFixed(1) + '% revenue uplift'} color={ACCENT} />
            <MetricCard label="Max-Profit Price"   value={'$' + fmt(optProf.price, 2)} delta={profGap.toFixed(1) + '% profit uplift'} color={GREEN} />
            <MetricCard label="Current Net Profit" value={'$' + fmt(baseNP)}
              color={baseNP >= 0 ? GREEN : RED}
              sub={`GM: ${fmtPct(baseGM)}`} />
          </div>

          {/* Row 1: Price Optimisation Curve */}
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '20px 22px', marginBottom: 20 }}>
            <SectionTitle>Price Optimisation Curve</SectionTitle>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={curveData} margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#141828" />
                <XAxis dataKey="price" tickFormatter={v => '$' + fmt(v, 0)} tick={{ fill: MUTED, fontSize: 11 }} />
                <YAxis tickFormatter={v => '$' + fmt(v / 1000, 0) + 'k'} tick={{ fill: MUTED, fontSize: 11 }} />
                <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number) => '$' + fmt(v)} labelFormatter={l => 'Price: $' + fmt(+l, 2)} />
                <Legend wrapperStyle={{ fontSize: '0.75rem', color: MUTED }} />
                <ReferenceLine x={+inp.basePrice.toFixed(2)} stroke={MUTED} strokeDasharray="4 3" label={{ value: 'Current', fill: MUTED, fontSize: 10 }} />
                <ReferenceLine x={+optRev.price.toFixed(2)}  stroke={ACCENT} strokeDasharray="4 3" label={{ value: 'Opt Rev', fill: ACCENT, fontSize: 10 }} />
                <ReferenceLine x={+optProf.price.toFixed(2)} stroke={GREEN}  strokeDasharray="4 3" label={{ value: 'Opt Profit', fill: GREEN, fontSize: 10 }} />
                <Line type="monotone" dataKey="Revenue"      stroke={ACCENT} strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="Gross Profit" stroke={GREEN}  strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="Net Profit"   stroke={AMBER}  strokeWidth={1.5} dot={false} strokeDasharray="4 2" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Row 2: Discount Impact + Scenarios */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>

            {/* Discount Impact */}
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '20px 22px' }}>
              <SectionTitle>Discount Impact Analysis</SectionTitle>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={discountChartData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#141828" />
                  <XAxis dataKey="name" tick={{ fill: MUTED, fontSize: 11 }} />
                  <YAxis tickFormatter={v => '$' + fmt(v / 1000, 0) + 'k'} tick={{ fill: MUTED, fontSize: 11 }} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number, name: string) => name === 'Margin %' ? fmtPct(v) : '$' + fmt(v)} />
                  <Legend wrapperStyle={{ fontSize: '0.72rem', color: MUTED }} />
                  <Bar dataKey="Revenue" fill={ACCENT} radius={[3,3,0,0]}>
                    {discountChartData.map((d, i) => (
                      <Cell key={i} fill={d.revImpact < -10 ? RED : d.revImpact < 0 ? AMBER : ACCENT} />
                    ))}
                  </Bar>
                  <Bar dataKey="Gross Profit" fill={GREEN} radius={[3,3,0,0]} />
                </BarChart>
              </ResponsiveContainer>
              <div style={{ marginTop: 10, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {discountData.slice(1).map(d => (
                  <div key={d.discountPct} style={{ fontSize: '0.65rem', color: d.revenueImpact < 0 ? RED : GREEN }}>
                    {d.discountPct}%: {d.revenueImpact >= 0 ? '+' : ''}{fmtPct(d.revenueImpact)}
                  </div>
                ))}
              </div>
            </div>

            {/* Scenario Analysis */}
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '20px 22px' }}>
              <SectionTitle>Scenario Analysis</SectionTitle>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={scenarioChartData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#141828" />
                  <XAxis dataKey="name" tick={{ fill: MUTED, fontSize: 10 }} />
                  <YAxis tickFormatter={v => '$' + fmt(v / 1000, 0) + 'k'} tick={{ fill: MUTED, fontSize: 11 }} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number) => '$' + fmt(v)} />
                  <Legend wrapperStyle={{ fontSize: '0.72rem', color: MUTED }} />
                  <Bar dataKey="Revenue"      fill={ACCENT} radius={[3,3,0,0]} />
                  <Bar dataKey="Net Profit"   radius={[3,3,0,0]}>
                    {scenarioChartData.map((s, i) => (
                      <Cell key={i} fill={s['Net Profit'] >= 0 ? GREEN : RED} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <div style={{ marginTop: 10 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.7rem' }}>
                  <thead>
                    <tr style={{ color: 'var(--faint)' }}>
                      {['Scenario', 'Price', 'Revenue', 'Net Profit', 'GM%'].map(h => (
                        <th key={h} style={{ textAlign: 'left', padding: '3px 6px', fontWeight: 600 }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {scenarios.map(s => (
                      <tr key={s.name} style={{ borderTop: '1px solid var(--border)' }}>
                        <td style={{ padding: '3px 6px', color: 'var(--muted)' }}>{s.name}</td>
                        <td style={{ padding: '3px 6px', fontVariantNumeric: 'tabular-nums' }}>${fmt(s.price, 2)}</td>
                        <td style={{ padding: '3px 6px', fontVariantNumeric: 'tabular-nums' }}>${fmt(s.revenue)}</td>
                        <td style={{ padding: '3px 6px', color: s.netProfit >= 0 ? GREEN : RED, fontVariantNumeric: 'tabular-nums' }}>
                          {s.netProfit >= 0 ? '+' : ''}${fmt(s.netProfit)}
                        </td>
                        <td style={{ padding: '3px 6px', color: 'var(--muted)' }}>{fmtPct(s.grossMargin)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Row 3: Sensitivity Matrix */}
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '20px 22px', marginBottom: 28 }}>
            <SectionTitle>Revenue Sensitivity Matrix — Price vs Volume Change</SectionTitle>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ borderCollapse: 'collapse', fontSize: '0.72rem', width: '100%' }}>
                <thead>
                  <tr>
                    <th style={{ padding: '7px 12px', color: 'var(--faint)', textAlign: 'left', borderBottom: '1px solid var(--border2)', fontWeight: 600 }}>
                      Vol ↕ / Price →
                    </th>
                    {priceChanges.map(pc => (
                      <th key={pc} style={{ padding: '7px 12px', color: pc === 0 ? ACCENT : 'var(--muted)', textAlign: 'center', borderBottom: '1px solid var(--border2)', fontWeight: 600, whiteSpace: 'nowrap' }}>
                        {pc >= 0 ? '+' : ''}{pc}%
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {volumeChanges.map(vc => (
                    <tr key={vc}>
                      <td style={{ padding: '7px 12px', color: vc === 0 ? ACCENT : 'var(--muted)', fontWeight: 600, borderBottom: '1px solid var(--border)', whiteSpace: 'nowrap' }}>
                        {vc >= 0 ? '+' : ''}{vc}%
                      </td>
                      {priceChanges.map(pc => {
                        const cell = getSensCell(pc, vc)
                        const delta = cell?.revenueDelta ?? 0
                        const isBase = pc === 0 && vc === 0
                        return (
                          <td key={pc} style={{
                            padding: '7px 12px', textAlign: 'center', borderBottom: '1px solid var(--border)',
                            background: isBase ? 'rgba(129,140,248,0.12)' : sensColor(delta),
                            color: isBase ? ACCENT : delta >= 0 ? GREEN : RED,
                            fontWeight: isBase ? 700 : 500,
                            fontVariantNumeric: 'tabular-nums',
                          }}>
                            {delta >= 0 ? '+' : ''}{fmtPct(delta)}
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ marginTop: 10, fontSize: '0.65rem', color: 'var(--faint)' }}>
              Values show % change in revenue vs. current base. Green = uplift, Red = decline. Assumes linear demand with elasticity ε = {inp.elasticity.toFixed(1)}.
            </div>
          </div>

          {/* Footer */}
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 22, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
            <div style={{ color: 'var(--faint)', fontSize: '0.82rem', lineHeight: 1.8 }}>
              <span style={{ color: 'var(--text)', fontWeight: 700, fontSize: '0.85rem' }}>Muhammed Adediran</span><br />
              Quantitative AI Engineer · Financial Data Scientist · FP&A and IB Analyst
            </div>
            <a href="https://adediran.xyz/contact" target="_blank" rel="noopener noreferrer" style={{
              color: ACCENT, fontWeight: 600, fontSize: '0.85rem',
              border: '1px solid rgba(129,140,248,0.25)', borderRadius: 8,
              padding: '9px 20px', textDecoration: 'none',
            }}>
              Get in touch
            </a>
          </div>

        </main>
      </div>
    </div>
  )
}

# Revenue Optimization Model

A pricing strategy and profitability analysis tool. Models price elasticity, discount impact, and scenario-based revenue outcomes — designed for executive decision-making.

## What It Does

- Computes **price elasticity of demand** from historical pricing and volume data
- Models the **revenue and margin impact** of pricing changes across product lines
- Runs **scenario modelling** — optimistic, base, and downside pricing strategies simultaneously
- Generates a **sensitivity matrix** showing how revenue responds to combined price and volume changes
- Identifies the profit-maximising price point per segment
- Analyses discount depth impact on gross margin contribution

## Key Outputs

| Output | Description |
|---|---|
| Optimal Price Point | Revenue/margin maximising price per SKU or segment |
| Elasticity Coefficient | % change in demand per 1% price change |
| Discount Break-even | Minimum volume uplift required to justify a discount |
| Scenario P&L | Revenue and margin under 3 pricing scenarios |
| Sensitivity Matrix | Revenue grid across price × volume combinations |

## Tech Stack

- **Next.js 14** (App Router)
- **TypeScript**
- **Recharts** — scenario comparison and sensitivity heatmap
- **Tailwind CSS**
- All modelling runs client-side

## Run Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

Built by [Muhammed Adediran](https://adediran.xyz/contact)

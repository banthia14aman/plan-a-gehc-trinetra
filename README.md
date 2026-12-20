# TRINETRA·MED — Team Plan A

**An AI-assisted rules engine for GE HealthCare supply-chain resilience** (ThinkAloud 2026 case competition, Round 1).
Team Plan A: Aman Banthia, Vidhi.

Live dashboard: https://banthia14aman.github.io/plan-a-gehc-trinetra/

> AI senses and predicts. A deterministic rulebook scores and checks. A human approves. Every step is hash-chained.

Built on the architecture of our TRINETRA prototype (ET Hackathon), re-pointed from crude oil to MedTech.

## How the logic works
1. **AI sense-making (advisory)** — an LLM turns regulator notices and supplier mail into candidate facts (cached output, so the demo replays identically).
2. **Validation gate** — a strict zod schema + domain rules (known BOM materials, plausible ranges, "is it in the source text?") drop invented fields. The model can never set a score.
3. **Predict & re-score (zero LLM)** — rule events switch "rule gates" (export licence, tariffs, tender limits) on the supply graph; ML inputs (demand, licence lead time, failures) feed a pure re-score of days of cover.
4. **Decision Charter (zero LLM)** — human-written articles (cover floor, country cap, re-qualification, trade compliance) are enforced by pure validators (critic) and a severity lattice (arbiter): approved / conditional / blocked. Edit a parameter and every card re-arbitrates live.
5. **Human approval** — a named planner approves; every step is appended to a SHA-256 hash chain.

## Data honesty
Rule events are real (2025–26, public sources). Network, volumes, shares, cover days and costs are **synthetic** and site locations are illustrative. Not GE HealthCare data.

## Run
```bash
npm install
npm run dev      # local
npm run build    # → dist/
```

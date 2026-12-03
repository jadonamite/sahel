# Sahel

Sahel checks a solar quote from a Chinese supplier before a Nigerian installer pays for it.

[![Watch the demo](https://img.youtube.com/vi/4JaCrQv9Ri0/hqdefault.jpg)](https://youtu.be/4JaCrQv9Ri0)

Demo video: https://youtu.be/4JaCrQv9Ri0

Send the supplier's quote as a photo, a PDF or the pasted message, and pick the town where the system will go. Sahel reads the supplier and each line (panels with their watts, inverters, lithium batteries), you correct anything, and the check runs. Sahel returns:

- The landed cost in naira, line by line: price at the port, freight and insurance, duty, the 7% surcharge on the duty, 1% CISS, 0.5% ETLS and 7.5% VAT where it applies, converted at the exchange rate Nigeria Customs publishes for that day.
- What the panels will really produce in that town in a year, from the EU JRC PVGIS satellite record (2005-2023), against the "label watts for 5 hours a day" figure quotes are often sold on. Heat loss is shown on its own.
- The cost per kWh over 25 years, and, if you give them, the cost per kWh of a petrol generator and your margin at your selling price.
- A harmattan check: the dust forecast for the town over the next two days.
- A supplier screen against the US Treasury OFAC list and the GLEIF company registry.
- Apapa port waiting time and a 40 ft container freight rate, with a part load charged its share by volume.

## The call

Each report opens with a call: Good to pay, Renegotiate or Don't pay. Panels are compared with the FOB China module price (about $0.10 to $0.13 per watt, OPIS and InfoLink, November 2026) and lithium rack batteries with supplier listings (about $105 to $145 per kWh). A sanctions match stops the payment; a price well above the market or a margin under 10% means renegotiate, with the price to ask for. Prices well below the market and a supplier with no registry record come with what to ask before paying.

## Telegraph

Each check buys four answers on Telegraph and pays for each with test USDC over x402. The report lists every purchase with its miner, price, payment transaction and signal hash.

| Answer | Intent | Miner |
|---|---|---|
| Container freight rate | SHIP_RATE_ETA_GENERAL | ChainSight (6204) |
| Apapa waiting time | LIVE_PORT_CONGESTION_GENERAL | ChainSight (6204) |
| Supplier screen | VENDOR_VERIFY_GENERAL | DataWire Vendor Verify (4474) |
| Dust forecast | AIR_QUALITY_INDEX_GENERAL | Open-Meteo AQ Hourly (3005) |

## Duty oracle

Telegraph has no intent for import duty, so Sahel serves one. `GET /api/duty?hs=8541.43&fob_usd=1000&freight_usd=120` returns the charges for that line in dollars and naira at the customs rate of the day, signed with EIP-191 by the oracle key so any app can verify where it came from. `GET /api/duty` lists the lines served.

| HS | Item | Duty | VAT | Source |
|---|---|---|---|---|
| 8541.43 | Solar panels | 0% | none | Customs circular T&T/2024/18 |
| 8504.40 | Inverters | 10% | 7.5% | ECOWAS CET band, to confirm against the official schedule |
| 8507.60 | Lithium batteries | 20% | 7.5% | ECOWAS CET band, to confirm against the official schedule |

The exchange rate is read live from `api.customs.gov.ng/api/exchange-rates`.

## Run it

```bash
pnpm install
psql "$DATABASE_URL" -f src/db.sql
pnpm dev
pnpm test
```

## Configuration

| Variable | Use |
|---|---|
| `DATABASE_URL` | Postgres (Neon) for saved checks |
| `TELEGRAPH_BASE_URL` | Telegraph node, for example `https://devnode.telegraphprotocol.com` |
| `AGENT_PRIVATE_KEY` | Test wallet that pays for Telegraph answers and signs oracle answers |
| `ORACLE_PRIVATE_KEY` | Optional separate key for oracle signatures |
| `PAY_RAIL`, `PAY_NETWORK`, `PAY_ASSET`, `PAY_MAX_PER_CALL`, `ESCROW_NETWORK` | x402 payment settings |
| `GROQ_API_KEY` | Reads a quote from a photo, PDF or pasted message |
| `SITE_URL` | Public address used in page metadata |

## Layout

- `src/core`: duty, customs rate, PVGIS yield and the report arithmetic
- `src/telegraph`: x402 client and the four purchases
- `src/server`: running and loading a check, the signed duty answer
- `src/app`: the quote form, the report at `/q/[id]`, the oracle page and API

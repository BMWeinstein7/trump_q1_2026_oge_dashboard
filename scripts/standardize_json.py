"""
Standardize the JSON data file so field names match the TypeScript interfaces exactly.
This eliminates the need for runtime normalization in the useTransactionData hook.
"""
import json

DATA_PATH = "client/src/data/transactions.json"

with open(DATA_PATH) as f:
    data = json.load(f)

# Standardize sectorSummary to match SectorSummary interface:
# { sector, count, totalLow, totalHigh, totalMid, buys, sells }
raw_sectors = data.get("sectorSummary", data.get("sectors", []))
new_sectors = []
for s in raw_sectors:
    new_sectors.append({
        "sector": s["sector"],
        "count": s["count"],
        "totalLow": s.get("totalLow", 0),
        "totalHigh": s.get("totalHigh", 0),
        "totalMid": s.get("totalMid") or s.get("totalVolume") or s.get("volume", 0),
        "buys": s.get("buys", 0),
        "sells": s.get("sells", 0),
    })
data["sectorSummary"] = sorted(new_sectors, key=lambda x: -x["totalMid"])
if "sectors" in data:
    del data["sectors"]

# Standardize topHoldings to match TopHolding interface:
# { company, count, totalMid, totalLow, totalHigh, sector, buys, sells }
raw_holdings = data.get("topHoldings", [])
new_holdings = []
for h in raw_holdings:
    new_holdings.append({
        "company": h["company"],
        "count": h["count"],
        "totalMid": h.get("totalMid") or h.get("volume", 0),
        "totalLow": h.get("totalLow", 0),
        "totalHigh": h.get("totalHigh", 0),
        "sector": h["sector"],
        "buys": h.get("buys", 0),
        "sells": h.get("sells", 0),
    })
data["topHoldings"] = sorted(new_holdings, key=lambda x: -x["totalMid"])

# Standardize securityTypes to match SecurityTypeSummary interface:
# { securityType, count, totalMid }
raw_sec_types = data.get("securityTypes", [])
new_sec_types = []
for st in raw_sec_types:
    new_sec_types.append({
        "securityType": st.get("securityType") or st.get("type", "Unknown"),
        "count": st["count"],
        "totalMid": st.get("totalMid") or st.get("volume", 0),
    })
data["securityTypes"] = sorted(new_sec_types, key=lambda x: -x["count"])

# Standardize buySellSummary to match BuySellSummary interface:
# { buys, sells, buyVolumeMid, sellVolumeMid }
raw_bs = data.get("buySellSummary", {})
data["buySellSummary"] = {
    "buys": raw_bs.get("buys") or raw_bs.get("totalBuys", 0),
    "sells": raw_bs.get("sells") or raw_bs.get("totalSells", 0),
    "buyVolumeMid": raw_bs.get("buyVolumeMid") or raw_bs.get("buyVolume", 0),
    "sellVolumeMid": raw_bs.get("sellVolumeMid") or raw_bs.get("sellVolume", 0),
}

# Ensure largeTrades are full transaction objects with all fields
raw_large = data.get("largeTrades", [])
# If they're already full objects, keep them; if they're missing fields, rebuild from transactions
txn_map = {t["id"]: t for t in data["transactions"]}
new_large = []
for lt in raw_large:
    if "id" in lt and lt["id"] in txn_map:
        new_large.append(txn_map[lt["id"]])
    elif "company" in lt and "mid" in lt:
        new_large.append(lt)
# Also ensure we catch any over5m transactions not in largeTrades
for t in data["transactions"]:
    if t.get("over5m") and t["id"] not in {x.get("id") for x in new_large}:
        new_large.append(t)
data["largeTrades"] = sorted(new_large, key=lambda x: -x.get("mid", 0))

# Ensure meta has all required fields
meta = data.get("meta", {})
meta.setdefault("totalTransactions", len(data["transactions"]))
meta.setdefault("totalCompanies", len(set(t["company"] for t in data["transactions"])))
meta.setdefault("totalSectors", len(data["sectorSummary"]))
meta.setdefault("filingDate", "2026-05-08")
meta.setdefault("reportingPeriod", "Q1 2026 (Jan-Mar)")
meta.setdefault("sourceUrl", "https://extapps2.oge.gov/201/Presiden.nsf/PAS+Index/405E4EC4E27BE8D185258DF7002DD1C0/$FILE/Trump%2C%20Donald%20J.-05.08.2026-278T(2).pdf")
data["meta"] = meta

# Ensure events exist
data.setdefault("events", [])

with open(DATA_PATH, "w") as f:
    json.dump(data, f, separators=(",", ":"))

print("JSON standardized successfully.")
print(f"  Transactions: {len(data['transactions'])}")
print(f"  Sectors: {len(data['sectorSummary'])}")
print(f"  Top Holdings: {len(data['topHoldings'])}")
print(f"  Security Types: {len(data['securityTypes'])}")
print(f"  Large Trades: {len(data['largeTrades'])}")
print(f"  Events: {len(data['events'])}")
print(f"  Buy/Sell: {data['buySellSummary']}")

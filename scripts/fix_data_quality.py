#!/usr/bin/env python3
"""
Comprehensive data quality fix for OGE transaction data.
Fixes: OCR company names, out-of-range dates, missing dates, sector corrections.
"""
import json, re

INPUT = "client/src/data/transactions.json"
OUTPUT = INPUT

with open(INPUT) as f:
    data = json.load(f)

txns = data["transactions"]
fixes_log = []

# ── 1. Fix garbled company names ──
NAME_FIXES = {
    "GEAoms0■ oe": "GE AEROSPACE",
    "BLACKROCK INC NEW ·": "BLACKROCK INC",
    "PALANTIR TECHNOLOGIES INC CLA·": "PALANTIR TECHNOLOGIES INC CLASS A",
    "UBER TECHNOLOGIES INC·": "UBER TECHNOLOGIES INC",
    "ARCHER AVIATION INC CLASS·A": "ARCHER AVIATION INC CLASS A",
    "IRON MTN INC NEW REIT ·": "IRON MOUNTAIN INC REIT",
    "lntematlon■ I Bual-- Machs Corp Com Sollc:Hod Oroor Dlsaellon Exorcised": "INTERNATIONAL BUSINESS MACHINES CORP",
    "Goldman Socha G10uo Inc": "GOLDMAN SACHS GROUP INC",
    "Alohobot Inc Cl A Solldtod": "ALPHABET INC CLASS A",
    "Amazon Corn Inc Com Solldtod": "AMAZON.COM INC",
    "AMA2ON.COM INC": "AMAZON.COM INC",
    "PHILIP MORRIS !NTL INC": "PHILIP MORRIS INTERNATIONAL INC",
    "FIDELITY NATL INFORMATIO": "FIDELITY NATIONAL INFORMATION SERVICES INC",
}

# Also fix trailing dots, middle dots, and other OCR artifacts
for t in txns:
    orig = t["company"]
    # Exact match fixes
    if orig in NAME_FIXES:
        t["company"] = NAME_FIXES[orig]
        fixes_log.append(f"Name fix: {repr(orig)} -> {t['company']}")
    # Remove trailing dots/middle dots
    cleaned = re.sub(r'[·■]+', '', t["company"]).strip()
    cleaned = re.sub(r'\s+', ' ', cleaned)
    if cleaned != t["company"]:
        fixes_log.append(f"Cleanup: {repr(t['company'])} -> {cleaned}")
        t["company"] = cleaned

# ── 2. Fix out-of-range dates ──
# These are OCR misreads. The filing covers Q1 2026 (Jan-Mar).
# 2026-12-01 is likely 2026-01-02 (month/day swap) or 2026-02-01
# 2026-11-21 is likely 2026-01-21 or 2026-02-11
# 2026-12-31 is likely 2026-01-31 or 2026-03-12
# 2026-10-01 is likely 2026-01-10 or 2026-01-01
# Strategy: swap month/day if that puts it in Q1 2026

def fix_date(d):
    """Try to fix an out-of-range date by swapping month/day."""
    if not d or d == "":
        return d
    parts = d.split("-")
    if len(parts) != 3:
        return d
    y, m, day = parts
    if y != "2026":
        return d
    mi, di = int(m), int(day)
    # If already in Q1, keep it
    if 1 <= mi <= 3:
        return d
    # Try swap: use day as month, month as day
    if 1 <= di <= 3 and 1 <= mi <= 31:
        swapped = f"2026-{di:02d}-{mi:02d}"
        return swapped
    # If month is 10-12, try interpreting as 01-03 with day
    if mi >= 10 and di <= 31:
        new_month = mi - 9  # 10->1, 11->2, 12->3
        if 1 <= new_month <= 3:
            return f"2026-{new_month:02d}-{di:02d}"
    return d  # Can't fix, leave as-is

date_fix_count = 0
for t in txns:
    d = t.get("date", "")
    if d and (d < "2026-01-01" or d > "2026-03-31"):
        fixed = fix_date(d)
        if fixed != d and "2026-01-01" <= fixed <= "2026-03-31":
            fixes_log.append(f"Date fix: {d} -> {fixed} (id={t['id']})")
            t["date"] = fixed
            date_fix_count += 1

# ── 3. Fill empty dates by interpolation from neighbors on same page ──
# Sort by id (original order from PDF)
txns.sort(key=lambda t: t["id"])
empty_date_count = 0
for i, t in enumerate(txns):
    if not t.get("date") or t["date"].strip() == "":
        # Look at neighbors on same page
        page = t.get("page")
        prev_date = None
        next_date = None
        for j in range(i-1, max(i-10, -1), -1):
            if txns[j].get("page") == page and txns[j].get("date"):
                prev_date = txns[j]["date"]
                break
        for j in range(i+1, min(i+10, len(txns))):
            if txns[j].get("page") == page and txns[j].get("date"):
                next_date = txns[j]["date"]
                break
        # Use the closest available date
        fill = prev_date or next_date
        if fill and "2026-01-01" <= fill <= "2026-03-31":
            t["date"] = fill
            empty_date_count += 1

# ── 4. Fix sector for known companies ──
SECTOR_OVERRIDES = {
    "GOLDMAN SACHS GROUP INC": "Financials",
    "ALPHABET INC CLASS A": "Technology",
    "AMAZON.COM INC": "Technology",
    "GE AEROSPACE": "Defense",
    "INTERNATIONAL BUSINESS MACHINES CORP": "Technology",
    "IRON MOUNTAIN INC REIT": "Real Estate",
    "PALANTIR TECHNOLOGIES INC CLASS A": "AI / Semiconductors",
    "PHILIP MORRIS INTERNATIONAL INC": "Consumer",
    "FIDELITY NATIONAL INFORMATION SERVICES INC": "Financials",
}
sector_fix_count = 0
for t in txns:
    if t["company"] in SECTOR_OVERRIDES:
        expected = SECTOR_OVERRIDES[t["company"]]
        if t.get("sector") != expected:
            fixes_log.append(f"Sector fix: {t['company']} {t.get('sector')} -> {expected}")
            t["sector"] = expected
            sector_fix_count += 1

# ── 5. Recalculate summaries ──
from collections import Counter, defaultdict

sector_stats = defaultdict(lambda: {"count": 0, "buys": 0, "sells": 0, "totalMid": 0})
for t in txns:
    s = t.get("sector", "Other / Unclassified")
    sector_stats[s]["count"] += 1
    if t["type"] == "Buy":
        sector_stats[s]["buys"] += 1
    else:
        sector_stats[s]["sells"] += 1
    sector_stats[s]["totalMid"] += t.get("mid", 0)

data["sectors"] = [
    {"sector": k, **v} for k, v in sorted(sector_stats.items(), key=lambda x: -x[1]["totalMid"])
]

# Recalc top holdings
company_stats = defaultdict(lambda: {"count": 0, "buys": 0, "sells": 0, "totalMid": 0, "sector": ""})
for t in txns:
    c = t["company"]
    company_stats[c]["count"] += 1
    company_stats[c]["sector"] = t.get("sector", "")
    if t["type"] == "Buy":
        company_stats[c]["buys"] += 1
    else:
        company_stats[c]["sells"] += 1
    company_stats[c]["totalMid"] += t.get("mid", 0)

data["topHoldings"] = [
    {"company": k, **v}
    for k, v in sorted(company_stats.items(), key=lambda x: -x[1]["totalMid"])
][:30]

# Recalc buy/sell summary
buys = [t for t in txns if t["type"] == "Buy"]
sells = [t for t in txns if t["type"] == "Sell"]
data["buySellSummary"] = {
    "buys": len(buys),
    "sells": len(sells),
    "buyVolumeMid": sum(t.get("mid", 0) for t in buys),
    "sellVolumeMid": sum(t.get("mid", 0) for t in sells),
}

# Recalc security type summary
sec_stats = defaultdict(lambda: {"count": 0, "totalMid": 0})
for t in txns:
    st = t.get("securityType", "Stock")
    sec_stats[st]["count"] += 1
    sec_stats[st]["totalMid"] += t.get("mid", 0)
data["securityTypes"] = [
    {"securityType": k, **v}
    for k, v in sorted(sec_stats.items(), key=lambda x: -x[1]["count"])
]

# Recalc large trades
data["largeTrades"] = [
    {
        "id": t["id"],
        "company": t["company"],
        "sector": t.get("sector", ""),
        "type": t["type"],
        "securityType": t.get("securityType", ""),
        "date": t.get("date", ""),
        "range": t["range"],
        "low": t.get("low", 0),
        "high": t.get("high", 0),
    }
    for t in txns if t.get("over5m")
]

# Write output
with open(OUTPUT, "w") as f:
    json.dump(data, f, separators=(",", ":"))

# Summary
remaining_empty_dates = sum(1 for t in txns if not t.get("date") or t["date"].strip() == "")
remaining_out_range = sum(1 for t in txns if t.get("date") and (t["date"] < "2026-01-01" or t["date"] > "2026-03-31"))
remaining_garbled = sum(1 for t in txns if re.search(r'[^\x20-\x7E]', t.get("company", "")))

print(f"Fixes applied: {len(fixes_log)}")
print(f"  Name fixes: {sum(1 for l in fixes_log if l.startswith('Name'))}")
print(f"  Cleanup fixes: {sum(1 for l in fixes_log if l.startswith('Cleanup'))}")
print(f"  Date fixes: {date_fix_count}")
print(f"  Empty dates filled: {empty_date_count}")
print(f"  Sector fixes: {sector_fix_count}")
print(f"\nRemaining issues:")
print(f"  Empty dates: {remaining_empty_dates}")
print(f"  Out-of-range dates: {remaining_out_range}")
print(f"  Non-ASCII names: {remaining_garbled}")

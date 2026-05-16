#!/usr/bin/env python3
"""Add Q1 2026 major events to the transaction JSON for timeline context."""
import json

INPUT = "client/src/data/transactions.json"

events = [
    {
        "date": "2026-01-02",
        "category": "Market",
        "title": "Markets Open for 2026",
        "description": "S&P 500 opens the new year near record highs after strong 2025 performance.",
        "icon": "trending-up"
    },
    {
        "date": "2026-01-06",
        "category": "AI / Tech",
        "title": "DeepSeek Anniversary Recap",
        "description": "One year after DeepSeek's R1 model shocked markets, analysts assess lasting impact on AI valuations and chip demand.",
        "icon": "cpu"
    },
    {
        "date": "2026-01-15",
        "category": "Trade Deal",
        "title": "US-Taiwan Trade Deal Announced",
        "description": "US agrees to lower reciprocal tariffs on Taiwan from 20% to 15%. Taiwan eliminates tariffs on most US agricultural imports.",
        "icon": "handshake"
    },
    {
        "date": "2026-01-22",
        "category": "Defense",
        "title": "FY2026 Defense Bill Advances",
        "description": "House passes FY2026 Defense Appropriations bill with $838.7B in base discretionary funding.",
        "icon": "shield"
    },
    {
        "date": "2026-01-28",
        "category": "Fed",
        "title": "Fed Holds Rates Steady",
        "description": "FOMC holds federal funds rate at 3.50-3.75% in 10-2 vote. Two governors dissent favoring a cut.",
        "icon": "landmark"
    },
    {
        "date": "2026-02-06",
        "category": "Trade Deal",
        "title": "US-India Historic Trade Deal",
        "description": "US eliminates 25% tariff on Indian imports; India opens its 1.4B-person market. Tariff baseline set at 18%.",
        "icon": "handshake"
    },
    {
        "date": "2026-02-10",
        "category": "Market",
        "title": "S&P 500 Nears All-Time High",
        "description": "Markets rally on trade deal optimism. S&P 500 approaches 7,000 for the first time.",
        "icon": "trending-up"
    },
    {
        "date": "2026-02-12",
        "category": "Trade Deal",
        "title": "US-Taiwan Deal Finalized",
        "description": "Final terms signed: Taiwan eliminates tariffs on 99% of US exports. Semiconductor supply chain provisions included.",
        "icon": "handshake"
    },
    {
        "date": "2026-02-17",
        "category": "War / Geopolitics",
        "title": "Geneva Peace Talks Begin",
        "description": "US-mediated trilateral peace talks between Ukraine and Russia open in Geneva. Land disputes remain key sticking point.",
        "icon": "globe"
    },
    {
        "date": "2026-02-19",
        "category": "Trade Deal",
        "title": "US-Indonesia Trade Deal",
        "description": "Indonesia secures 19% tariff rate (down from 32%). Zero tariffs on virtually all US exports to Indonesia.",
        "icon": "handshake"
    },
    {
        "date": "2026-02-20",
        "category": "Legal / SCOTUS",
        "title": "SCOTUS Strikes Down IEEPA Tariffs",
        "description": "Supreme Court rules 6-3 that IEEPA does not authorize presidential tariffs. Up to $175B in refunds projected.",
        "icon": "gavel"
    },
    {
        "date": "2026-02-24",
        "category": "Trade Policy",
        "title": "Section 122 Global Tariff Imposed",
        "description": "Administration imposes 10% across-the-board import surcharge under Section 122 to replace invalidated IEEPA tariffs. Expires in 150 days.",
        "icon": "alert-triangle"
    },
    {
        "date": "2026-02-25",
        "category": "AI / Tech",
        "title": "NVIDIA Record Earnings",
        "description": "NVIDIA reports Q4 FY2026 revenue of $68.1B (up 73% YoY). EPS of $1.62 beats estimates. Stock rallies.",
        "icon": "cpu"
    },
    {
        "date": "2026-02-27",
        "category": "Market",
        "title": "Tech Selloff Begins",
        "description": "Nasdaq and S&P post worst month since March 2020 as tech rotation accelerates amid tariff uncertainty.",
        "icon": "trending-down"
    },
    {
        "date": "2026-03-02",
        "category": "War / Geopolitics",
        "title": "Middle East Escalation Begins",
        "description": "US and Israeli military strikes against Iran mark major escalation. Oil prices spike. Defense stocks rally.",
        "icon": "globe"
    },
    {
        "date": "2026-03-10",
        "category": "War / Geopolitics",
        "title": "Ukraine Peace Talks Suspended",
        "description": "US-brokered ceasefire talks between Russia and Ukraine put on hold due to Middle East escalation drawing US attention.",
        "icon": "globe"
    },
    {
        "date": "2026-03-11",
        "category": "Trade Policy",
        "title": "New Section 301 Investigations",
        "description": "USTR opens Section 301 investigations into excess manufacturing capacity in 16 countries including China, Japan, Vietnam.",
        "icon": "search"
    },
    {
        "date": "2026-03-13",
        "category": "War / Geopolitics",
        "title": "Iran Strikes Continue",
        "description": "US-Israeli combined force targets Iranian internal security infrastructure. Regional oil infrastructure at risk.",
        "icon": "globe"
    },
    {
        "date": "2026-03-17",
        "category": "Market",
        "title": "S&P 500 Enters Correction",
        "description": "S&P 500 falls 10% from February highs amid Middle East conflict, tariff uncertainty, and tech rotation.",
        "icon": "trending-down"
    },
    {
        "date": "2026-03-18",
        "category": "Fed",
        "title": "FOMC March Meeting",
        "description": "Fed holds rates steady at 3.50-3.75%. Updated projections signal caution amid geopolitical uncertainty.",
        "icon": "landmark"
    },
    {
        "date": "2026-03-31",
        "category": "War / Geopolitics",
        "title": "Zelenskyy Proposes Easter Truce",
        "description": "Ukrainian President asks US mediators to relay Easter ceasefire offer to Russia. S&P 500 posts worst month since 2022.",
        "icon": "globe"
    },
]

with open(INPUT) as f:
    data = json.load(f)

data["events"] = events

with open(INPUT, "w") as f:
    json.dump(data, f, separators=(",", ":"))

print(f"Added {len(events)} events to dataset")
print(f"Date range: {events[0]['date']} to {events[-1]['date']}")

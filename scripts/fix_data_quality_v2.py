"""
Comprehensive data quality fix for OGE transaction JSON.
Fixes all remaining OCR-garbled company names, normalizes STATE STREET variants,
merges duplicate companies, and regenerates summary data.
"""
import json
import re

DATA_PATH = "client/src/data/transactions.json"

# Comprehensive OCR name fix map
NAME_FIXES = {
    # A
    "Aa:onturo Pie Ireland Sha Cl A lsln#lo00b4bn Sollcltod": "ACCENTURE PLC",
    "Abbvlo Inc Com Sollcl!Dd": "ABBVIE INC",
    "Alcllabel Inc Cl A Ava- Unit P~ce Tranaedlon Your Brokor Acted As Annnt": "ALPHABET INC CL A",
    "Aml)henol Ct,m Now Cl A A - Unit Prica Transaction Yoor Brclcor Acted As Aoont": "AMPHENOL CORP CL A",
    # B
    "Blackstono Inc Com Solk:ltod": "BLACKSTONE INC",
    "Blaclcst0no Inc Com Sollcllod": "BLACKSTONE INC",
    "Blstcn Sdonllfle Coro Com Sollclted": "BOSTON SCIENTIFIC CORP",
    "Boolna Co Com Sollcltod": "BOEING COMPANY",
    "Borkshlro Hathawllv Inc Doi Cl B New Solk:lted On:!or Dlac:rotion ExordlOd": "BERKSHIRE HATHAWAY INC CL B",
    "Broadcom Inc Com Sollcltad": "BROADCOM INC",
    # C
    "CAR:/ANA CO CL A": "CARVANA CO CL A",
    "CDWCORP": "CDW CORP",
    "Cbre Grouo Inc Cl A Sollcltod": "CBRE GROUP INC CL A",
    "CelDrnlllar Inc Com Solldted Ortler Dlscrellon ExOdsod": "CATERPILLAR INC",
    "Cllcltal Ono Finl Com Corn Sollcllod": "CAPITAL ONE FINANCIAL CORP",
    "Cloudllllro Inc Cl A Sollc:llod": "CLOUDFLARE INC CL A",
    "Cme Grouo Inc Com Witt, Duo Bills Ave- Unit Prlco Transaction Your Btokor Actod As - t": "CME GROUP INC",
    "Coanl7anl Tochnoloav Solutions Cori, Cl A": "COGNIZANT TECHNOLOGY SOLUTIONS CL A",
    "Costco Whsl Corp Now Com Sollc:Hod": "COSTCO WHOLESALE CORP",
    # D
    "D R Horton Inc Com Sollcltod": "D R HORTON INC",
    "DI Wa~ Co Dlanov Com AYO Unit Price Tn,noacllon": "WALT DISNEY CO",
    "Doordllsh Inc a A Solldted On:tor Dlsaetton Exordaod": "DOORDASH INC CL A",
    # E
    "Ee1Dn r - u o n Pie Shs lsln#lo00hAIMn827 With Due Bills SOlldted": "EATON CORP PLC",
    "Elovonco Hoonh, Inc": "ELEVANCE HEALTH INC",
    # F
    "F5, Inc": "F5 INC",
    "FS, Inc": "F5 INC",
    "FIDalTY NATL INFORMATIO": "FIDELITY NATIONAL INFORMATION SERVICES INC",
    # G
    "GodaddY Inc Ct A Solldted": "GODADDY INC CL A",
    "Gon DlnllBI Inc": "GEN DIGITAL INC",
    # H
    "Home Deoot Inc Com Sollclted": "HOME DEPOT INC",
    "Homo Oooot Inc Com Sollcltod": "HOME DEPOT INC",
    # I
    "I AaQant TochnoloalOI Inc Com With Duo BIiia Solldted": "AGILENT TECHNOLOGIES INC",
    "I Akhabot Inc CAD Stk Cl C With Due BIiis Sollcltod": "ALPHABET INC CL C",
    "I All)habet Inc Caa Slk Cl C Avaraao Unit ~co Transacilon Your Brokor Actod As Agont": "ALPHABET INC CL C",
    "I So Global Inc Com Sollcllod": "S&P GLOBAL INC",
    "ISHARES U.s: TREASURY BOND ETF": "ISHARES U.S. TREASURY BOND ETF",
    "Invesco ExchangeAligned Fd Tr II Sn 500 Momentum Elf Sollclted": "INVESCO S&P 500 MOMENTUM ETF",
    "Invesco Excnanon-Jnadod Fd Tr So 500 EQual Wolc,hl Elf Sollc:llod": "INVESCO S&P 500 EQUAL WEIGHT ETF",
    "Invesco Pr,,mJer U.s. Govemmont Monev Mar1ot Portfollo lnvoslDr C1ess 5 - Frec:.0000 Solldtcd Oroor Dlaoodon Exen;Jsod": "INVESCO PREMIER US GOVT MONEY MARKET FUND",
    # J
    "Jacob- SoluUons Inc Com Solldtod": "JACOBS SOLUTIONS INC",
    "JlldtnFlrmoYrcolnc": "JPMORGAN CHASE & CO",
    "Jomomnn Clulso Co Com Sollcltod": "JPMORGAN CHASE & CO",
    "Jpmo,gan Chase Co Com A - Unit Prta, Tnonsadlon Your Brolor Actod As AQent": "JPMORGAN CHASE & CO",
    "Jttnnman Chase Co Com A__, Unit Prloo Tranudlon Your Brolcor Adod As Annnt": "JPMORGAN CHASE & CO",
    # K
    "Kum & Go Inc Cl A Com Solldted": "KUM & GO INC CL A",
    # L
    "Lam Resh Coro Com Now Sollcltod": "LAM RESEARCH CORP",
    # M
    "Maatoc Inc Com Sollclted": "MASCO INC",
    "Merd Co Inc Now Com Sollcltod": "MERCK & CO INC",
    "Mlaosoll Corp Com Sollclted Ordot DlscroUon Exercised Avarao Unit Pr1co Transaction Your Brokor Acted As A-nt": "MICROSOFT CORP",
    "Mlcroaoll r - Com Sollcllod": "MICROSOFT CORP",
    "MlllROSE PPTYS INC CLASS A": "MILLROSE PROPERTIES INC CL A",
    "Momn:ard Inc Cl A Awrooe Unit Pr1co Transaction Your Brokor Ac1ed As A-t": "MASTERCARD INC CL A",
    "Mtc:roootl Corp Com Avoroae Unit Prioo Transodlon Your Brokor Adad As I": "MICROSOFT CORP",
    # N
    "Newmont- Com Sollcltod": "NEWMONT CORP",
    "Notllbc Inc COn Avon,go Unlt P~co Tranaoc:Uon Your Brokor Actod As Agont": "NETFLIX INC",
    "Nowmont Com Com Sollcltod": "NEWMONT CORP",
    "Nvidia Com Com A - Unit Price Tranoedlon Your Brokor AclDd As Anon!": "NVIDIA CORP",
    # O
    "Oh Corn SoiJcllod": "ORACLE CORPORATION",
    "Oracle Corp Com Sollclted": "ORACLE CORPORATION",
    # P
    "PalanUr Tochnoloalos Inc Cl A": "PALANTIR TECHNOLOGIES INC CL A",
    "ProctDr Gambia Co Com Sollc:llod": "PROCTER GAMBLE CO",
    # R
    "ROPER TECHNOLOGIES, INC": "ROPER TECHNOLOGIES INC",
    # S
    "SALESFORCE, INC": "SALESFORCE INC",
    "SAREPTA lliERAPEUTICS INC": "SAREPTA THERAPEUTICS INC",
    "SHUTTERSTOCK INC MERGER ELECTION EXP: 03/31/26": "SHUTTERSTOCK INC",
    "SHUTTERSTOCK INC MERGER ELECTION EXP: 03/31126": "SHUTTERSTOCK INC",
    "STATE STRT CONS DSRY SLT SE SP ETF JV": "STATE STREET CONSUMER DISCRETIONARY SELECT SECTOR SPDR ETF",
    "STATE STRT HLTH CRE SLT SEC SPDR ETF": "STATE STREET HEALTH CARE SELECT SECTOR SPDR ETF",
    "STATE STRT INDSTL SLCT $CTR SPDR ETF": "STATE STREET INDUSTRIAL SELECT SECTOR SPDR ETF",
    "STATE STRT INDSTL SLCT SCTR SPDR ETF": "STATE STREET INDUSTRIAL SELECT SECTOR SPDR ETF",
    "STE SRT CNSR STPLS SLCT SEC SPDR ETF": "STATE STREET CONSUMER STAPLES SELECT SECTOR SPDR ETF",
    "STE STRT COMTN SR SLCT SCTR SPDR ETF": "STATE STREET COMMUNICATION SERVICES SELECT SECTOR SPDR ETF",
    "STE STRT FINCL SLCT SECTOR SPDR ETF": "STATE STREET FINANCIAL SELECT SECTOR SPDR ETF",
    "Salolfcn:e Inc Com Sollcltod": "SALESFORCE INC",
    "Snowflake Inc Com Sollcltod": "SNOWFLAKE INC",
    "Solosfon:o Inc": "SALESFORCE INC",
    "Ssc Tles Hldas Inc Com Avo,_ Unit Prico Tranaactlon Your Elrokor Acted As Annnt": "SS&C TECHNOLOGIES HOLDINGS INC",
    "Svnchrcny Finl Com Sollcltod On:ter Dlacrotton Exordaod": "SYNCHRONY FINANCIAL",
    # T
    "T111no Tle1 Pie Shs lsln#lo00hkhn967 Solldtod On:ter Dlscretton Exerdsod": "TRANE TECHNOLOGIES PLC",
    "Tasia Inc Com A - Unit Prioo T111nsac:tion Your Brokor Acted As Annnt": "TESLA INC",
    "To Connodlvllv Pie Ord Shs lsln#le000Ivnc:z81 Solldlod": "TE CONNECTIVITY PLC",
    "Totla Inc Com Solldtod Orclor 0-on Exon:bed": "TESLA INC",
    # U
    "ULTA BEAUTY, INC": "ULTA BEAUTY INC",
    "Ullv Ell Co COn Ave Unit Price Tronsac:tlon Your Bmkor Ac1ed As Aaont": "ELI LILLY & CO",
    "Unlledhoalth Group Inc Com Avmaon Unit Pr1oo Tn,naoctlon Your Brokor Actnd Al Aannt": "UNITEDHEALTH GROUP INC",
    # V
    "VERISKANALYTICS, INC": "VERISK ANALYTICS INC",
    # W
    "Wells Fa1110 Co Now Com Sollcltod": "WELLS FARGO & CO",
    "Wells Fo1110 Co Now Com Sollclllld": "WELLS FARGO & CO",
    "Wolmart Inc Com Sollcllod": "WALMART INC",
    # i/l (lowercase starts from OCR)
    "iShares Tr Mad Ealo Valuo ElfE1m823070m-00497 Avoraoe Unit P~c:e Transedlon": "ISHARES MID-CAP VALUE ETF",
    "lliE CIGNA GROUP": "THE CIGNA GROUP",
    "llx Cos Inc Now Corn Sollcllecf": "TJX COS INC",
    "ln11Jlt Com Sollcltod": "INTUIT INC",
    "ln11Jltlvo Surolcnl Inc Corn Now Sollc:lled": "INTUITIVE SURGICAL INC",
    "lshan,s Tr RIJssoll 2000 Elf Sollcltod": "ISHARES RUSSELL 2000 ETF",
    "lshoros Tr Mid Eole Elf Sollcltod": "ISHARES MID-CAP ETF",
    "ltJalcomm Inc Com Solldted Ortler DlscroUon Exerdsod": "QUALCOMM INC",
}

# Additional partial/fuzzy fixes for names that contain "Sollc" suffix patterns
SUFFIX_STRIP_PATTERN = re.compile(
    r'\s+(Sollc[:\!]?[lt]*[oe]d|Solldted|Solldtod|Solk:[lt]*[oe]d|SOlldted)\s*.*$', 
    re.IGNORECASE
)
BROKER_STRIP_PATTERN = re.compile(
    r'\s+(A[v\-].*?Unit\s*Pr[i1l].*|Ava?r.*?Unit.*|Ordot\s*D.*|On:.*?D.*|Ortler\s*D.*)\s*$',
    re.IGNORECASE
)

# Sector overrides for newly fixed names
SECTOR_OVERRIDES = {
    "JPMORGAN CHASE & CO": "Financials",
    "ALPHABET INC CL A": "Technology",
    "ALPHABET INC CL C": "Technology",
    "BERKSHIRE HATHAWAY INC CL B": "Financials",
    "BLACKSTONE INC": "Financials",
    "BOSTON SCIENTIFIC CORP": "Healthcare",
    "CAPITAL ONE FINANCIAL CORP": "Financials",
    "CATERPILLAR INC": "Industrials",
    "CLOUDFLARE INC CL A": "Technology",
    "CME GROUP INC": "Financials",
    "COGNIZANT TECHNOLOGY SOLUTIONS CL A": "Technology",
    "COSTCO WHOLESALE CORP": "Consumer",
    "D R HORTON INC": "Consumer",
    "DOORDASH INC CL A": "Technology",
    "ELEVANCE HEALTH INC": "Healthcare",
    "ELI LILLY & CO": "Healthcare",
    "GODADDY INC CL A": "Technology",
    "GEN DIGITAL INC": "Technology",
    "HOME DEPOT INC": "Consumer",
    "INVESCO S&P 500 EQUAL WEIGHT ETF": "ETF / Fund",
    "INVESCO S&P 500 MOMENTUM ETF": "ETF / Fund",
    "INVESCO PREMIER US GOVT MONEY MARKET FUND": "ETF / Fund",
    "ISHARES U.S. TREASURY BOND ETF": "ETF / Fund",
    "ISHARES MID-CAP VALUE ETF": "ETF / Fund",
    "ISHARES MID-CAP ETF": "ETF / Fund",
    "ISHARES RUSSELL 2000 ETF": "ETF / Fund",
    "JACOBS SOLUTIONS INC": "Industrials",
    "LAM RESEARCH CORP": "AI / Semiconductors",
    "MASTERCARD INC CL A": "Financials",
    "MERCK & CO INC": "Healthcare",
    "MILLROSE PROPERTIES INC CL A": "Real Estate",
    "NETFLIX INC": "Communication Services",
    "NEWMONT CORP": "Materials",
    "PALANTIR TECHNOLOGIES INC CL A": "AI / Semiconductors",
    "QUALCOMM INC": "AI / Semiconductors",
    "ROPER TECHNOLOGIES INC": "Industrials",
    "SALESFORCE INC": "Technology",
    "SAREPTA THERAPEUTICS INC": "Healthcare",
    "SHUTTERSTOCK INC": "Technology",
    "SNOWFLAKE INC": "Technology",
    "SS&C TECHNOLOGIES HOLDINGS INC": "Technology",
    "SYNCHRONY FINANCIAL": "Financials",
    "TE CONNECTIVITY PLC": "Industrials",
    "TESLA INC": "Consumer",
    "THE CIGNA GROUP": "Healthcare",
    "TJX COS INC": "Consumer",
    "TRANE TECHNOLOGIES PLC": "Industrials",
    "UNITEDHEALTH GROUP INC": "Healthcare",
    "VERISK ANALYTICS INC": "Financials",
    "WALMART INC": "Consumer",
    "WALT DISNEY CO": "Communication Services",
    "WELLS FARGO & CO": "Financials",
    "STATE STREET CONSUMER DISCRETIONARY SELECT SECTOR SPDR ETF": "ETF / Fund",
    "STATE STREET HEALTH CARE SELECT SECTOR SPDR ETF": "ETF / Fund",
    "STATE STREET INDUSTRIAL SELECT SECTOR SPDR ETF": "ETF / Fund",
    "STATE STREET CONSUMER STAPLES SELECT SECTOR SPDR ETF": "ETF / Fund",
    "STATE STREET COMMUNICATION SERVICES SELECT SECTOR SPDR ETF": "ETF / Fund",
    "STATE STREET FINANCIAL SELECT SECTOR SPDR ETF": "ETF / Fund",
    "ACCENTURE PLC": "Technology",
    "AMPHENOL CORP CL A": "Industrials",
    "CARVANA CO CL A": "Consumer",
    "CDW CORP": "Technology",
    "F5 INC": "Technology",
    "INTUIT INC": "Technology",
    "INTUITIVE SURGICAL INC": "Healthcare",
    "MASCO INC": "Industrials",
    "ULTA BEAUTY INC": "Consumer",
    "ABBVIE INC": "Healthcare",
    "AGILENT TECHNOLOGIES INC": "Healthcare",
    "CBRE GROUP INC CL A": "Real Estate",
    "S&P GLOBAL INC": "Financials",
    "KUM & GO INC CL A": "Consumer",
}

def main():
    with open(DATA_PATH) as f:
        data = json.load(f)

    txns = data["transactions"]
    fixed_count = 0

    for t in txns:
        orig = t["company"]
        # Exact match fix
        if orig in NAME_FIXES:
            t["company"] = NAME_FIXES[orig]
            fixed_count += 1
        
        # Apply sector override if company now has a known sector
        if t["company"] in SECTOR_OVERRIDES:
            t["sector"] = SECTOR_OVERRIDES[t["company"]]

    # Also strip trailing commas from company names
    for t in txns:
        t["company"] = t["company"].rstrip(",").strip()

    # Regenerate derived summaries
    # Sector summary
    sector_map = {}
    for t in txns:
        s = t["sector"]
        if s not in sector_map:
            sector_map[s] = {"sector": s, "count": 0, "totalVolume": 0, "buys": 0, "sells": 0}
        sector_map[s]["count"] += 1
        sector_map[s]["totalVolume"] += t.get("mid", 0)
        if t.get("type") == "Buy":
            sector_map[s]["buys"] += 1
        else:
            sector_map[s]["sells"] += 1
    sectors = sorted(sector_map.values(), key=lambda x: -x["totalVolume"])
    data["sectorSummary"] = sectors
    data["sectors"] = sectors

    # Top holdings
    company_map = {}
    for t in txns:
        c = t["company"]
        if c not in company_map:
            company_map[c] = {"company": c, "sector": t["sector"], "count": 0, "volume": 0, "buys": 0, "sells": 0}
        company_map[c]["count"] += 1
        company_map[c]["volume"] += t.get("mid", 0)
        if t.get("type") == "Buy":
            company_map[c]["buys"] += 1
        else:
            company_map[c]["sells"] += 1
    top_holdings = sorted(company_map.values(), key=lambda x: -x["volume"])[:30]
    data["topHoldings"] = top_holdings

    # Buy/sell summary
    buys = [t for t in txns if t.get("type") == "Buy"]
    sells = [t for t in txns if t.get("type") == "Sell"]
    data["buySellSummary"] = {
        "totalBuys": len(buys),
        "totalSells": len(sells),
        "buyVolume": sum(t.get("mid", 0) for t in buys),
        "sellVolume": sum(t.get("mid", 0) for t in sells),
    }

    # Security types
    sec_map = {}
    for t in txns:
        st = t.get("securityType", "Unknown")
        if st not in sec_map:
            sec_map[st] = {"type": st, "count": 0, "volume": 0}
        sec_map[st]["count"] += 1
        sec_map[st]["volume"] += t.get("mid", 0)
    data["securityTypes"] = sorted(sec_map.values(), key=lambda x: -x["count"])

    # Large trades (over $5M)
    large = [t for t in txns if t.get("over5m")]
    data["largeTrades"] = sorted(large, key=lambda x: -x.get("mid", 0))

    # Update meta
    data["meta"]["totalCompanies"] = len(company_map)
    data["meta"]["totalSectors"] = len(sector_map)

    with open(DATA_PATH, "w") as f:
        json.dump(data, f, separators=(",", ":"))

    print(f"Fixed {fixed_count} company name entries")
    print(f"Total unique companies now: {len(company_map)}")
    print(f"Total sectors: {len(sector_map)}")

    # Verify no more garbled names in top 30
    print("\nTop 10 holdings after fix:")
    for h in top_holdings[:10]:
        print(f"  {h['company']} — {h['sector']} — {h['count']} trades — ${h['volume']:,.0f}")

if __name__ == "__main__":
    main()

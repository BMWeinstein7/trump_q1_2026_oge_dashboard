# Dashboard Upgrade TODO

## Phase 1: Skills & Audit
- [ ] Read stock-analysis skill
- [ ] Read investment-dashboard-builder skill
- [ ] Read excel-generator skill
- [ ] Audit current data quality (NaN, OCR artifacts, missing fields)
- [ ] Audit current formatting/design issues

## Phase 2: Research Events
- [ ] Research Q1 2026 Fed decisions (rate changes, FOMC meetings)
- [ ] Research Q1 2026 trade deals / tariff actions
- [ ] Research Q1 2026 defense/war events (Ukraine, Middle East)
- [ ] Research Q1 2026 major bills signed
- [ ] Research Q1 2026 major market events
- [ ] Create events JSON dataset

## Phase 3: Fix Data Quality & Formatting
- [ ] Fix any remaining OCR artifacts in company names
- [ ] Validate all date fields
- [ ] Validate all amount ranges
- [ ] Fix formatting issues in all components
- [ ] Ensure consistent sector classification
- [ ] Fix any card/layout alignment issues

## Phase 4: Company Drill-Down Modals
- [ ] Create CompanyDetailModal component
- [ ] Show all trades for clicked company
- [ ] Show buy/sell mini-chart per company
- [ ] Show total exposure summary
- [ ] Make all company names clickable (table, top holdings, large trades)

## Phase 5: Event Timeline
- [ ] Create EventTimeline component
- [ ] Correlate events with trade dates
- [ ] Show event markers on timeline
- [ ] Add event detail tooltips/cards

## Phase 6: Polish & Test
- [ ] Test all interactions (sort, filter, search, pagination, modals)
- [ ] Test CSV export
- [ ] Test responsive layout
- [ ] Final visual review
- [ ] Checkpoint

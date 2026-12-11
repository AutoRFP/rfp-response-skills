# Workbook

The reference spreadsheet for the dashboard, written out as a build spec. Build the `.xlsx` in the run from this file (with the spreadsheet tool or skill you have, such as openpyxl), then fill it with the pulled data. Keep the tab names, column order and cell positions below exactly: every formula refers to them.

## Tabs and conventions

Seven tabs, in this order: **Read me**, **Deals**, **Bids**, **Leaks**, **Renewals**, **Dashboard**, **War room**.

- **Navy headers** are export columns: paste data under them. **Gray headers** are formula columns: fill them down. **Yellow cells with blue text** are the inputs the user sets.
- Data starts in row 2. Fill formulas to row 500 on Deals and to row 200 on Bids, Leaks and Renewals, and further if there are more rows (then widen every range that ends at row 200 or 500 to match).
- Dates are real dates (exported as YYYY-MM-DD). Amounts are plain numbers in one currency.
- Formats: currency with no decimals for money, `0%` for rates and shares, `0.0"×"` for the content-use multiple, `#,##0` for dollar-days and counts, a short date for dates.
- Each data tab has an **Example** column. Leave it blank for real data; use it only to mark test rows, and delete those rows before any real report.
- Freeze the header row on each data tab.

## Read me

A short guide: the title "Bid reporting dashboard", what it is (the seven numbers plus the war room, this period against last period), and five steps: 1) export the four data tabs in the column order below, 2) paste rows under the navy headers (on Bids, Value in column E is a formula, so paste Bid ID to Bid type into A:D and the rest from column F), 3) set the yellow cells on Dashboard, 4) read the tiles, 5) write **Not tracked** and the field to start capturing for any tile whose data is not captured, never zero. Add one line per tab and the definitions from the per-number references.

## Data tabs

The export columns are the ones in [Connections](connections.md), section 4. The formula columns follow them.
### Deals

| Col | Header | Formula in row 2 (fill down) |
| --- | --- | --- |
| A | Deal ID |  |
| B | Account |  |
| C | Deal name |  |
| D | Segment |  |
| E | Size band |  |
| F | Amount |  |
| G | Status |  |
| H | Created |  |
| I | Close date |  |
| J | Forecast category |  |
| K | Needs an RFP |  |
| L | Owner |  |
| M | Stage |  |
| N | Last activity |  |
| O | Buyer contacts |  |
| P | Readiness |  |
| Q | Main risk |  |
| R | The ask |  |
| S | Example |  |
| T | Bid touched | `=IF(A2="","",IF(COUNTIF(Bids!$B$2:$B$200,A2)>0,"Y","N"))` |
| U | Cycle days | `=IF(AND(G2="Won",ISNUMBER(H2),ISNUMBER(I2)),IF(I2>=H2,DATEDIF(H2,I2,"D"),""),"")` |
| V | Next bid due | `=IF(A2="","",IFERROR(INDEX(Bids!$G$2:$G$200,MATCH(A2,Bids!$AB$2:$AB$200,0)),""))` |
| W | Must-win key | `=IF(AND(G2="Open",T2="Y",OR(J2="Commit",J2="Most likely"),ISNUMBER(F2)),F2+ROW()/1000000,"")` |

### Bids

| Col | Header | Formula in row 2 (fill down) |
| --- | --- | --- |
| A | Bid ID |  |
| B | Deal ID |  |
| C | Account |  |
| D | Bid type |  |
| E | Value | `=IF(B2="","",IFERROR(INDEX(Deals!$F$2:$F$500,MATCH(B2,Deals!$A$2:$A$500,0)),""))` |
| F | Received |  |
| G | Due |  |
| H | Submitted |  |
| I | Go/no-go call |  |
| J | Overridden (Yes or blank) |  |
| K | Outcome |  |
| L | Outcome date |  |
| M | SME days: product |  |
| N | SME days: legal |  |
| O | SME days: security |  |
| P | Library items used |  |
| Q | Gap or objection |  |
| R | Status |  |
| S | Notes |  |
| T | Owner |  |
| U | Example |  |
| V | SME days total | `=SUM(M2:O2)` |
| W | Tax: product | `=IF(ISNUMBER(M2),AC2*M2,0)` |
| X | Tax: legal | `=IF(ISNUMBER(N2),AC2*N2,0)` |
| Y | Tax: security | `=IF(ISNUMBER(O2),AC2*O2,0)` |
| Z | SME tax | `=W2+X2+Y2` |
| AA | Submit to close days | `=IF(AND(K2="Won",ISNUMBER(H2),ISNUMBER(L2)),IF(L2>=H2,DATEDIF(H2,L2,"D"),""),"")` |
| AB | Live deal ID | `=IF(AND(K2="Pending",B2<>""),B2,"")` |
| AC | Value if known | `=IF(ISNUMBER(E2),E2,0)` |

### Leaks

| Col | Header | Formula in row 2 (fill down) |
| --- | --- | --- |
| A | Deal ID |  |
| B | Account |  |
| C | Value |  |
| D | Leak type |  |
| E | Days delayed |  |
| F | Hand-off reason |  |
| G | Date recorded |  |
| H | What happened |  |
| I | Example |  |
| J | Delay cost | `=IF(AND(D2="Delayed",ISNUMBER(C2),ISNUMBER(E2)),C2*E2,0)` |

### Renewals

| Col | Header | Formula in row 2 (fill down) |
| --- | --- | --- |
| A | Account |  |
| B | ARR |  |
| C | RFP type |  |
| D | Due |  |
| E | Status |  |
| F | Outcome |  |
| G | ARR after |  |
| H | Closed |  |
| I | Owner |  |
| J | Example |  |
| K | ARR lost | `=IF(ISNUMBER(B2),IF(F2="Churned",B2,IF(AND(F2="Contracted",ISNUMBER(G2)),B2-G2,0)),0)` |
| L | At risk this period | `=IF(AND(ISNUMBER(B2),ISNUMBER(D2),F2<>"Retained",F2<>"Contracted",F2<>"Churned"),IF(AND(D2>Dashboard!$B$5,D2<=Dashboard!$B$5+Dashboard!$B$9),1,0),IF(AND(ISNUMBER(B2),ISNUMBER(D2),ISNUMBER(H2)),IF(AND(D2>Dashboard!$B$5,D2<=Dashboard!$B$5+Dashboard!$B$9,H2>Dashboard!$B$5),1,0),0))` |
| M | At risk last period | `=IF(AND(ISNUMBER(B2),ISNUMBER(D2),F2<>"Retained",F2<>"Contracted",F2<>"Churned"),IF(AND(D2>Dashboard!$B$7,D2<=Dashboard!$B$7+Dashboard!$B$9),1,0),IF(AND(ISNUMBER(B2),ISNUMBER(D2),ISNUMBER(H2)),IF(AND(D2>Dashboard!$B$7,D2<=Dashboard!$B$7+Dashboard!$B$9,H2>Dashboard!$B$7),1,0),0))` |

## Dashboard

### Inputs and period (rows 1 to 11)

| Cell | Content |
| --- | --- |
| A1 | Title: "Bid reporting dashboard" |
| A2 | "Yellow cells are yours to set; everything else is a formula." |
| A4 / B4 | "This period starts" / input date. C4: "Set the period. Last period is the same length, just before it." |
| A5 / B5 | "This period ends" / input date |
| A6 / B6 | "Last period starts" / `=B4-(B5-B4+1)` |
| A7 / B7 | "Last period ends" / `=B4-1` |
| A8 / B8 | "Must-win deals listed" / input, default 5. C8: "War room lists this many of the largest open bid-touched deals in Commit or Most likely." |
| A9 / B9 | "Renewal look-ahead (days)" / input, default 180. C9: "ARR at risk counts renewal RFPs due this many days after the period ends." |
| A10 / B10 | "Join match rate (bids with a deal)" / `=IFERROR(COUNT(Bids!$E$2:$E$200)/COUNTA(Bids!$A$2:$A$200),"No data")` |
| A11 / B11 | "As at (activity flags)" / input date, the refresh date. C11: "Must-win deals with no activity for 14+ days before it are flagged." |

### The eight tiles (header in row 13: Tile, This period, Last period, Change, Unit, Note)

War room's last period (C21) is the must-win ACV saved from the previous run; enter it by hand, or leave "Not saved" on the first run.

| Row | Tile (A) | This period (B) | Last period (C) | Change (D) | Unit (E) | Note (F) |
| --- | --- | --- | --- | --- | --- | --- |
| 14 | Pipeline influenced | `=B27` | `=C27` | `=IF(AND(ISNUMBER(B14),ISNUMBER(C14)),IF(C14=0,"No prior data",B14/C14-1),"No prior data")` | new pipeline with a bid | `="Won with a bid "&"$"&FIXED(B28,0)&". Won-deal cycle "&IF(ISNUMBER(B36),FIXED(B36,0)&" days","no data")&" with a bid, "&IF(ISNUMBER(B37),FIXED(B37,0)&" days","no data")&" without."` |
| 15 | Revenue leakage | `=B39` | `=C39` | `=IF(AND(ISNUMBER(B15),ISNUMBER(C15)),IF(C15=0,"No prior data",B15/C15-1),"No prior data")` | slipped away | `="Most from: "&B47&". Lost "&"$"&FIXED(B40,0)&", delayed "&"$"&FIXED(B41,0)&"."` |
| 16 | Go/no-go accuracy | `=B55` | `=C55` | `=IF(AND(ISNUMBER(B16),ISNUMBER(C16)),(B16-C16)*100,"No prior data")` | of calls right | `="Backed bids won "&IF(ISNUMBER(B53),FIXED(B53*100,0)&"%","no data")&", overridden no-gos won "&IF(ISNUMBER(B54),FIXED(B54*100,0)&"%","no data")&". No-go ledger: "&B56&" declined, worth "&"$"&FIXED(B57,0)&"."` |
| 17 | SME bottleneck tax | `=B62` | `=C62` | `=IF(AND(ISNUMBER(B17),ISNUMBER(C17)),IF(C17=0,"No prior data",B17/C17-1),"No prior data")` | dollar-days waiting on SMEs | `="Average wait "&IF(ISNUMBER(B63),FIXED(B63,0)&" days","no data")&" per bid. Most tax: "&B64&"."` |
| 18 | Content use | `=B72` | `=C72` | `=IF(AND(ISNUMBER(B18),ISNUMBER(C18)),B18-C18,"No prior data")` | win rate with library content | `="With library content "&IF(ISNUMBER(B70),FIXED(B70*100,0)&"%","no data")&", without "&IF(ISNUMBER(B71),FIXED(B71*100,0)&"%","no data")&". Top item by won $: "&IF(MAX(K26:K30)=0,"None",INDEX(I26:I30,MATCH(MAX(K26:K30),K26:K30,0)))&"."` |
| 19 | Requirement gaps | `=B74` | `=C74` | `=IF(AND(ISNUMBER(B19),ISNUMBER(C19)),IF(C19=0,"No prior data",B19/C19-1),"No prior data")` | lost on bids naming a gap | `=B75&" lost bids named a gap. Top gap: "&IF(MAX(K35:K38)=0,"None",INDEX(I35:I38,MATCH(MAX(K35:K38),K35:K38,0)))&", with $"&FIXED(IF(MAX(K35:K38)=0,0,INDEX(L35:L38,MATCH(MAX(K35:K38),K35:K38,0))),0)&" of open pipeline asking."` |
| 20 | Churn from RFPs | `=B79` | `=C79` | `=IF(AND(ISNUMBER(B20),ISNUMBER(C20)),(B20-C20)*100,"No prior data")` | of renewal ARR lost | `="ARR lost "&"$"&FIXED(B78,0)&". ARR at risk in the next "&$B$9&" days: "&"$"&FIXED(B80,0)&"."` |
| 21 | War room | `=B82` | Not saved | `=IF(AND(ISNUMBER(B21),ISNUMBER(C21)),IF(C21=0,"No prior data",B21/C21-1),"No prior data")` | ACV on the must-win list | `=B83&" at risk, "&B84&" on watch, "&B85&" flagged. "&IF(ISNUMBER(B86),FIXED(B86*100,0)&"%","no data")&" of forecast pipeline expected to need an RFP."` |

Row 22 holds the note: "Change: % for money and dollar-days, points for rates, a difference for counts and multiples. Leakage, the SME tax, gaps and churn are better when they fall."

### Detail (A24 "Detail"; header in row 25: Measure, This period, Last period)

Bold rows are section labels with no formula. "Same as B, last period" means column C repeats column B's formula with `$B$6` and `$B$7` in place of `$B$4` and `$B$5`, and with any reference to another column B cell moved to column C.

| Row | Measure (A) | This period (B) | Last period (C) |
| --- | --- | --- | --- |
| 26 | **Pipeline influenced** | | |
| 27 | Pipeline influenced (bid-touched deals created) | `=SUMIFS(Deals!$F$2:$F$500,Deals!$T$2:$T$500,"Y",Deals!$H$2:$H$500,">="&$B$4,Deals!$H$2:$H$500,"<="&$B$5)` | Same as B, last period |
| 28 | Closed-won on bid-touched deals | `=SUMIFS(Deals!$F$2:$F$500,Deals!$T$2:$T$500,"Y",Deals!$G$2:$G$500,"Won",Deals!$I$2:$I$500,">="&$B$4,Deals!$I$2:$I$500,"<="&$B$5)` | Same as B, last period |
| 29 | Velocity: days from bid submitted to close | `=IFERROR(AVERAGEIFS(Bids!$AA$2:$AA$200,Bids!$K$2:$K$200,"Won",Bids!$L$2:$L$200,">="&$B$4,Bids!$L$2:$L$200,"<="&$B$5),"No data")` | Same as B, last period |
| 30 | Cycle days, Small, with a bid | `=IFERROR(AVERAGEIFS(Deals!$U$2:$U$500,Deals!$T$2:$T$500,"Y",Deals!$E$2:$E$500,"Small",Deals!$I$2:$I$500,">="&$B$4,Deals!$I$2:$I$500,"<="&$B$5),"No data")` | Same as B, last period |
| 31 | Cycle days, Small, no bid | `=IFERROR(AVERAGEIFS(Deals!$U$2:$U$500,Deals!$T$2:$T$500,"N",Deals!$E$2:$E$500,"Small",Deals!$I$2:$I$500,">="&$B$4,Deals!$I$2:$I$500,"<="&$B$5),"No data")` | Same as B, last period |
| 32 | Cycle days, Mid-market, with a bid | `=IFERROR(AVERAGEIFS(Deals!$U$2:$U$500,Deals!$T$2:$T$500,"Y",Deals!$E$2:$E$500,"Mid-market",Deals!$I$2:$I$500,">="&$B$4,Deals!$I$2:$I$500,"<="&$B$5),"No data")` | Same as B, last period |
| 33 | Cycle days, Mid-market, no bid | `=IFERROR(AVERAGEIFS(Deals!$U$2:$U$500,Deals!$T$2:$T$500,"N",Deals!$E$2:$E$500,"Mid-market",Deals!$I$2:$I$500,">="&$B$4,Deals!$I$2:$I$500,"<="&$B$5),"No data")` | Same as B, last period |
| 34 | Cycle days, Enterprise, with a bid | `=IFERROR(AVERAGEIFS(Deals!$U$2:$U$500,Deals!$T$2:$T$500,"Y",Deals!$E$2:$E$500,"Enterprise",Deals!$I$2:$I$500,">="&$B$4,Deals!$I$2:$I$500,"<="&$B$5),"No data")` | Same as B, last period |
| 35 | Cycle days, Enterprise, no bid | `=IFERROR(AVERAGEIFS(Deals!$U$2:$U$500,Deals!$T$2:$T$500,"N",Deals!$E$2:$E$500,"Enterprise",Deals!$I$2:$I$500,">="&$B$4,Deals!$I$2:$I$500,"<="&$B$5),"No data")` | Same as B, last period |
| 36 | Cycle days, all won deals with a bid | `=IFERROR(SUMIFS(Deals!$U$2:$U$500,Deals!$T$2:$T$500,"Y",Deals!$I$2:$I$500,">="&$B$4,Deals!$I$2:$I$500,"<="&$B$5)/COUNTIFS(Deals!$U$2:$U$500,">0",Deals!$T$2:$T$500,"Y",Deals!$I$2:$I$500,">="&$B$4,Deals!$I$2:$I$500,"<="&$B$5),"No data")` | Same as B, last period |
| 37 | Cycle days, all won deals with no bid | `=IFERROR(SUMIFS(Deals!$U$2:$U$500,Deals!$T$2:$T$500,"N",Deals!$I$2:$I$500,">="&$B$4,Deals!$I$2:$I$500,"<="&$B$5)/COUNTIFS(Deals!$U$2:$U$500,">0",Deals!$T$2:$T$500,"N",Deals!$I$2:$I$500,">="&$B$4,Deals!$I$2:$I$500,"<="&$B$5),"No data")` | Same as B, last period |
| 38 | **Revenue leakage** | | |
| 39 | Leakage (lost or delayed at a hand-off) | `=SUMIFS(Leaks!$C$2:$C$200,Leaks!$G$2:$G$200,">="&$B$4,Leaks!$G$2:$G$200,"<="&$B$5)` | Same as B, last period |
| 40 | Lost deals | `=SUMIFS(Leaks!$C$2:$C$200,Leaks!$D$2:$D$200,"Lost",Leaks!$G$2:$G$200,">="&$B$4,Leaks!$G$2:$G$200,"<="&$B$5)` | Same as B, last period |
| 41 | Delayed deals | `=SUMIFS(Leaks!$C$2:$C$200,Leaks!$D$2:$D$200,"Delayed",Leaks!$G$2:$G$200,">="&$B$4,Leaks!$G$2:$G$200,"<="&$B$5)` | Same as B, last period |
| 42 | Delay cost (days added x value, dollar-days) | `=SUMIFS(Leaks!$J$2:$J$200,Leaks!$G$2:$G$200,">="&$B$4,Leaks!$G$2:$G$200,"<="&$B$5)` | Same as B, last period |
| 43 | Sales to bid | `=SUMIFS(Leaks!$C$2:$C$200,Leaks!$F$2:$F$200,"Sales to bid",Leaks!$G$2:$G$200,">="&$B$4,Leaks!$G$2:$G$200,"<="&$B$5)` | Same as B, last period |
| 44 | Bid to legal | `=SUMIFS(Leaks!$C$2:$C$200,Leaks!$F$2:$F$200,"Bid to legal",Leaks!$G$2:$G$200,">="&$B$4,Leaks!$G$2:$G$200,"<="&$B$5)` | Same as B, last period |
| 45 | Negotiation | `=SUMIFS(Leaks!$C$2:$C$200,Leaks!$F$2:$F$200,"Negotiation",Leaks!$G$2:$G$200,">="&$B$4,Leaks!$G$2:$G$200,"<="&$B$5)` | Same as B, last period |
| 46 | To delivery | `=SUMIFS(Leaks!$C$2:$C$200,Leaks!$F$2:$F$200,"To delivery",Leaks!$G$2:$G$200,">="&$B$4,Leaks!$G$2:$G$200,"<="&$B$5)` | Same as B, last period |
| 47 | Hand-off that leaked the most | `=IF(MAX(B43:B46)=0,"None",INDEX($A$43:$A$46,MATCH(MAX(B43:B46),B43:B46,0)))` | Same as B, last period |
| 48 | **Go/no-go accuracy** | | |
| 49 | Backed (go) and won | `=COUNTIFS(Bids!$I$2:$I$200,"Go",Bids!$K$2:$K$200,"Won",Bids!$L$2:$L$200,">="&$B$4,Bids!$L$2:$L$200,"<="&$B$5)` | Same as B, last period |
| 50 | Backed (go) and lost | `=COUNTIFS(Bids!$I$2:$I$200,"Go",Bids!$K$2:$K$200,"Lost",Bids!$L$2:$L$200,">="&$B$4,Bids!$L$2:$L$200,"<="&$B$5)` | Same as B, last period |
| 51 | Advised against, overridden, won | `=COUNTIFS(Bids!$I$2:$I$200,"No-go",Bids!$J$2:$J$200,"<>",Bids!$K$2:$K$200,"Won",Bids!$L$2:$L$200,">="&$B$4,Bids!$L$2:$L$200,"<="&$B$5)` | Same as B, last period |
| 52 | Advised against, overridden, lost | `=COUNTIFS(Bids!$I$2:$I$200,"No-go",Bids!$J$2:$J$200,"<>",Bids!$K$2:$K$200,"Lost",Bids!$L$2:$L$200,">="&$B$4,Bids!$L$2:$L$200,"<="&$B$5)` | Same as B, last period |
| 53 | Win rate on backed bids | `=IFERROR(B49/(B49+B50),"No data")` | Same as B, last period |
| 54 | Win rate on overridden no-gos | `=IFERROR(B51/(B51+B52),"No data")` | Same as B, last period |
| 55 | Calls right | `=IFERROR((B49+B52)/(B49+B50+B51+B52),"No data")` | Same as B, last period |
| 56 | No-go ledger: bids declined | `=COUNTIFS(Bids!$I$2:$I$200,"No-go",Bids!$K$2:$K$200,"Not submitted",Bids!$L$2:$L$200,">="&$B$4,Bids!$L$2:$L$200,"<="&$B$5)` | Same as B, last period |
| 57 | No-go ledger: value declined | `=SUMIFS(Bids!$AC$2:$AC$200,Bids!$I$2:$I$200,"No-go",Bids!$K$2:$K$200,"Not submitted",Bids!$L$2:$L$200,">="&$B$4,Bids!$L$2:$L$200,"<="&$B$5)` | Same as B, last period |
| 58 | **SME bottleneck tax (bids due in the period, dollar-days)** | | |
| 59 | Tax: product | `=SUMIFS(Bids!$W$2:$W$200,Bids!$G$2:$G$200,">="&$B$4,Bids!$G$2:$G$200,"<="&$B$5)` | Same as B, last period |
| 60 | Tax: legal | `=SUMIFS(Bids!$X$2:$X$200,Bids!$G$2:$G$200,">="&$B$4,Bids!$G$2:$G$200,"<="&$B$5)` | Same as B, last period |
| 61 | Tax: security | `=SUMIFS(Bids!$Y$2:$Y$200,Bids!$G$2:$G$200,">="&$B$4,Bids!$G$2:$G$200,"<="&$B$5)` | Same as B, last period |
| 62 | SME bottleneck tax | `=SUMIFS(Bids!$Z$2:$Z$200,Bids!$G$2:$G$200,">="&$B$4,Bids!$G$2:$G$200,"<="&$B$5)` | Same as B, last period |
| 63 | Average days waiting per bid with a wait | `=IFERROR(SUMIFS(Bids!$V$2:$V$200,Bids!$G$2:$G$200,">="&$B$4,Bids!$G$2:$G$200,"<="&$B$5)/COUNTIFS(Bids!$V$2:$V$200,">0",Bids!$G$2:$G$200,">="&$B$4,Bids!$G$2:$G$200,"<="&$B$5),"No data")` | Same as B, last period |
| 64 | Team with the most tax | `=IF(MAX(B59:B61)=0,"None",MID(INDEX($A$59:$A$61,MATCH(MAX(B59:B61),B59:B61,0)),6,20))` | Same as B, last period |
| 65 | **Content use (decided bids)** | | |
| 66 | Won bids | `=COUNTIFS(Bids!$K$2:$K$200,"Won",Bids!$L$2:$L$200,">="&$B$4,Bids!$L$2:$L$200,"<="&$B$5)` | Same as B, last period |
| 67 | Lost bids | `=COUNTIFS(Bids!$K$2:$K$200,"Lost",Bids!$L$2:$L$200,">="&$B$4,Bids!$L$2:$L$200,"<="&$B$5)` | Same as B, last period |
| 68 | Won bids with library content | `=COUNTIFS(Bids!$K$2:$K$200,"Won",Bids!$P$2:$P$200,"<>",Bids!$L$2:$L$200,">="&$B$4,Bids!$L$2:$L$200,"<="&$B$5)` | Same as B, last period |
| 69 | Lost bids with library content | `=COUNTIFS(Bids!$K$2:$K$200,"Lost",Bids!$P$2:$P$200,"<>",Bids!$L$2:$L$200,">="&$B$4,Bids!$L$2:$L$200,"<="&$B$5)` | Same as B, last period |
| 70 | Win rate with library content | `=IFERROR(B68/(B68+B69),"No data")` | Same as B, last period |
| 71 | Win rate without library content | `=IFERROR((B66-B68)/((B66+B67)-(B68+B69)),"No data")` | Same as B, last period |
| 72 | Content use (win rate with ÷ without) | `=IFERROR(B70/B71,"No data")` | Same as B, last period |
| 73 | **Requirement gaps** | | |
| 74 | Lost value on bids naming a gap | `=SUMIFS(Bids!$AC$2:$AC$200,Bids!$K$2:$K$200,"Lost",Bids!$Q$2:$Q$200,"<>",Bids!$L$2:$L$200,">="&$B$4,Bids!$L$2:$L$200,"<="&$B$5)` | Same as B, last period |
| 75 | Lost bids naming a gap | `=COUNTIFS(Bids!$K$2:$K$200,"Lost",Bids!$Q$2:$Q$200,"<>",Bids!$L$2:$L$200,">="&$B$4,Bids!$L$2:$L$200,"<="&$B$5)` | Same as B, last period |
| 76 | **Churn and contraction from RFPs** | | |
| 77 | ARR on renewal RFPs closed | `=SUMIFS(Renewals!$B$2:$B$200,Renewals!$E$2:$E$200,"Closed",Renewals!$H$2:$H$200,">="&$B$4,Renewals!$H$2:$H$200,"<="&$B$5)` | Same as B, last period |
| 78 | ARR lost or contracted | `=SUMIFS(Renewals!$K$2:$K$200,Renewals!$E$2:$E$200,"Closed",Renewals!$H$2:$H$200,">="&$B$4,Renewals!$H$2:$H$200,"<="&$B$5)` | Same as B, last period |
| 79 | Churn from RFPs | `=IFERROR(B78/B77,"No data")` | Same as B, last period |
| 80 | ARR at risk in the look-ahead | `=SUMIFS(Renewals!$B$2:$B$200,Renewals!$L$2:$L$200,1)` | `=SUMIFS(Renewals!$B$2:$B$200,Renewals!$M$2:$M$200,1)` |
| 81 | **War room** | | |
| 82 | ACV on the must-win list | `=SUM('War room'!$D$5:$D$14)` |  |
| 83 | Must-win deals at risk | `=COUNTIF('War room'!$F$5:$F$14,"At risk")` |  |
| 84 | Must-win deals on watch | `=COUNTIF('War room'!$F$5:$F$14,"Watch")` |  |
| 85 | Must-win deals flagged | `=COUNTIF('War room'!$J$5:$J$14,"?*")` |  |
| 86 | Share of forecast pipeline expected to need an RFP | `='War room'!$C$16` |  |

### Library item table (I24 "Library items, this period (ranked by won $)"; header in row 25: Library item, Uses, Won $, Win rate with, Win rate without)

Rows 26 to 30. Column I is a yellow input: the names of the user's library items, spelled as they appear in the Bids tab's Library items used column. Fill J to M down from row 26:
- J: `=COUNTIFS(Bids!$P$2:$P$200,"*"&$I26&"*",Bids!$K$2:$K$200,"Won",Bids!$L$2:$L$200,">="&$B$4,Bids!$L$2:$L$200,"<="&$B$5)+COUNTIFS(Bids!$P$2:$P$200,"*"&$I26&"*",Bids!$K$2:$K$200,"Lost",Bids!$L$2:$L$200,">="&$B$4,Bids!$L$2:$L$200,"<="&$B$5)`
- K: `=SUMIFS(Bids!$AC$2:$AC$200,Bids!$P$2:$P$200,"*"&$I26&"*",Bids!$K$2:$K$200,"Won",Bids!$L$2:$L$200,">="&$B$4,Bids!$L$2:$L$200,"<="&$B$5)`
- L: `=IFERROR(COUNTIFS(Bids!$P$2:$P$200,"*"&$I26&"*",Bids!$K$2:$K$200,"Won",Bids!$L$2:$L$200,">="&$B$4,Bids!$L$2:$L$200,"<="&$B$5)/J26,"No data")`
- M: `=IFERROR(($B$66-COUNTIFS(Bids!$P$2:$P$200,"*"&$I26&"*",Bids!$K$2:$K$200,"Won",Bids!$L$2:$L$200,">="&$B$4,Bids!$L$2:$L$200,"<="&$B$5))/(($B$66+$B$67)-J26),"No data")`

I31: "Add your own items in the yellow cells. A small sample (fewer than 10 decided bids) needs a note beside the number."

### Requirement gap table (I33 "Requirement gaps, this period (ranked by lost value)"; header in row 34: Gap or objection, Lost bids, Lost value, Open pipeline asking)

Rows 35 to 38. Column I is a yellow input: the gap names, spelled exactly as in the Bids tab's Gap or objection column. Fill J to L down from row 35:
- J: `=COUNTIFS(Bids!$K$2:$K$200,"Lost",Bids!$Q$2:$Q$200,$I35,Bids!$L$2:$L$200,">="&$B$4,Bids!$L$2:$L$200,"<="&$B$5)`
- K: `=SUMIFS(Bids!$AC$2:$AC$200,Bids!$K$2:$K$200,"Lost",Bids!$Q$2:$Q$200,$I35,Bids!$L$2:$L$200,">="&$B$4,Bids!$L$2:$L$200,"<="&$B$5)`
- L: `=SUMIFS(Bids!$AC$2:$AC$200,Bids!$K$2:$K$200,"Pending",Bids!$Q$2:$Q$200,$I35)`

I39: "Use one short name per gap, the same on every bid."

## War room

A1: "War room: must-win deals". A2: "The largest open bid-touched deals in Commit or Most likely, by ACV. The CRO one-pager uses the same must-win list." Header in row 4: #, Deal, Stage, ACV, Due, Readiness, Main risk, The ask, Owner, Flags, Row. Column K (Row) is a helper: hide it.

Rows 5 to 14 list up to ten deals; Dashboard B8 sets how many show. Column A holds the rank, 1 to 10. Fill B to K down from row 5:
- B (Deal): `=IF($K5="","",IF(INDEX(Deals!$B$2:$B$500,$K5)="","",INDEX(Deals!$B$2:$B$500,$K5)))`
- C (Stage): `=IF($K5="","",IF(INDEX(Deals!$M$2:$M$500,$K5)="","",INDEX(Deals!$M$2:$M$500,$K5)))`
- D (ACV): `=IF($K5="","",IF(INDEX(Deals!$F$2:$F$500,$K5)="","",INDEX(Deals!$F$2:$F$500,$K5)))`
- E (Due): `=IF($K5="","",IF(INDEX(Deals!$V$2:$V$500,$K5)="","",INDEX(Deals!$V$2:$V$500,$K5)))`
- F (Readiness): `=IF($K5="","",IF(INDEX(Deals!$P$2:$P$500,$K5)="","",INDEX(Deals!$P$2:$P$500,$K5)))`
- G (Main risk): `=IF($K5="","",IF(INDEX(Deals!$Q$2:$Q$500,$K5)="","",INDEX(Deals!$Q$2:$Q$500,$K5)))`
- H (The ask): `=IF($K5="","",IF(INDEX(Deals!$R$2:$R$500,$K5)="","",INDEX(Deals!$R$2:$R$500,$K5)))`
- I (Owner): `=IF($K5="","",IF(INDEX(Deals!$L$2:$L$500,$K5)="","",INDEX(Deals!$L$2:$L$500,$K5)))`
- J (Flags): `=IF($K5="","",TRIM(IF(ISNUMBER(INDEX(Deals!$N$2:$N$500,$K5)),IF(INDEX(Deals!$N$2:$N$500,$K5)<=Dashboard!$B$11,IF(DATEDIF(INDEX(Deals!$N$2:$N$500,$K5),Dashboard!$B$11,"D")>=14,"No activity 14+ days. ",""),""),"")&IF(ISNUMBER(INDEX(Deals!$O$2:$O$500,$K5)),IF(INDEX(Deals!$O$2:$O$500,$K5)<=1,"Single buyer contact.",""),"")))`
- K (Row): `=IF(A5>Dashboard!$B$8,"",IFERROR(MATCH(LARGE(Deals!$W$2:$W$500,A5),Deals!$W$2:$W$500,0),""))`

A16: "Forecast pipeline". B16: "Share expected to need an RFP". C16:
`=IFERROR((SUMIFS(Deals!$F$2:$F$500,Deals!$G$2:$G$500,"Open",Deals!$J$2:$J$500,"Commit",Deals!$K$2:$K$500,"Y")+SUMIFS(Deals!$F$2:$F$500,Deals!$G$2:$G$500,"Open",Deals!$J$2:$J$500,"Most likely",Deals!$K$2:$K$500,"Y")+SUMIFS(Deals!$F$2:$F$500,Deals!$G$2:$G$500,"Open",Deals!$J$2:$J$500,"Best case",Deals!$K$2:$K$500,"Y"))/(SUMIFS(Deals!$F$2:$F$500,Deals!$G$2:$G$500,"Open",Deals!$J$2:$J$500,"Commit")+SUMIFS(Deals!$F$2:$F$500,Deals!$G$2:$G$500,"Open",Deals!$J$2:$J$500,"Most likely")+SUMIFS(Deals!$F$2:$F$500,Deals!$G$2:$G$500,"Open",Deals!$J$2:$J$500,"Best case")),"No data")`

A17: "Open deals in Commit, Most likely or Best case marked "Needs an RFP" on Deals, by value. Plan bid capacity from it."

## Before handing the file back

1. Recalculate and check that no cell shows an error (#REF!, #VALUE!, #NAME?, #DIV/0!).
2. Check the tiles against a quick independent computation of one or two numbers from the raw rows.
3. Replace the note of any tile whose data is missing with **Not tracked** and the field to start capturing.

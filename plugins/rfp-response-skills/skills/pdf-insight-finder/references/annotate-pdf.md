# Annotating the PDF

How to turn the evidence manifest into a colour-highlighted copy of the PDF. Nothing here is bundled as a script: write the few lines it needs in the run, using Python 3 and PyMuPDF.

PyMuPDF is not part of this plugin. If it is missing, ask the user before installing anything, and point them to the PyMuPDF installation guide (https://pymupdf.readthedocs.io/en/latest/installation.html). Without it, use the fallback in SKILL.md: the ledger and the manifest, with no claim that a PDF was modified.

## The manifest

A JSON array with one object per highlight, saved beside the ledger as `pdf-evidence-manifest.json`:

```json
[
  { "page": 4, "category": "stat", "text": "Operating costs rose 12% in 2024" },
  { "page": 9, "category": "risk", "text": "the contract expires in March 2026" }
]
```

- `page`: the physical page, counting from 1.
- `category`: `stat`, `risk` or `opportunity`.
- `text`: the exact excerpt as it appears in the PDF, the smallest self-contained span that carries the claim.

## Colours

| Category | Colour | RGB (0 to 1) |
| --- | --- | --- |
| `stat` | Blue | 0.20, 0.55, 0.95 |
| `risk` | Red | 0.92, 0.24, 0.24 |
| `opportunity` | Green | 0.18, 0.66, 0.34 |

Use an opacity of 0.36, and set each annotation's content to the category name (Stat, Risk, Opportunity) so a reader can hover to see it.

## Steps

1. Read the manifest. Stop if it is not a non-empty array, an entry lacks `page`, `category` or `text`, the category is not one of the three, or the page is outside the document.
2. Open the PDF with PyMuPDF (`pymupdf.open`).
3. For each entry, search its page for the exact text with `page.search_for(text, quads=True)`. If nothing is found, record the entry as missing and move on.
4. If any entry is missing, write no output at all. Report the missing entries (number, page, text), fix the excerpts against the PDF, and run again. Never highlight a near match.
5. Otherwise add one highlight per entry with `page.add_highlight_annot(quads)`, then set its colour with `set_colors(stroke=...)`, its opacity, and its content with `set_info`, and call `update()`.
6. Save to a new file, such as `[original name]-annotated.pdf`, with `garbage=4` and `deflate=True`. Never overwrite the original unless the user asked for that.
7. Report how many highlights each category got.

## Check before handoff

Render the annotated pages (for example with `page.get_pixmap()`), look at them, and confirm each highlight covers the intended words and nothing else. Then return the annotated PDF, the ledger and the five-bullet summary.

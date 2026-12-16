# Annotating the PDF

How to turn the evidence manifest into a colour-highlighted copy of the PDF. Nothing here is bundled as a script: write the few lines it needs in the run, using Python 3 and PyMuPDF.

PyMuPDF is not part of this plugin. Only run this annotation step if Python 3 and PyMuPDF are already available in the environment; otherwise use the fallback in SKILL.md: produce the ledger and the manifest, with no claim that a PDF was modified.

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

1. Read the manifest. Do not proceed if it is not a non-empty array, an entry lacks `page`, `category` or `text`, the category is not one of the three, or the page is outside the document.
2. Open the PDF with PyMuPDF.
3. For each entry, search its page for the exact text with quad coordinates enabled. If nothing is found, record the entry as missing and move on.
4. If any entry is missing, write no output at all. Report the missing entries (number, page, text), fix the excerpts against the PDF, and run again. Never highlight a near match.
5. Otherwise add one highlight annotation per entry from those quads, set its stroke colour, opacity, and info content, and apply the annotation update.
6. Save to a new file, such as `[original name]-annotated.pdf`, with garbage collection level 4 and deflate enabled. Never overwrite the original unless the user asked for that.
7. Report how many highlights each category got.

## Check before handoff

Render the annotated pages as page images, look at them, and confirm each highlight covers the intended words and nothing else. Then return the annotated PDF, the ledger and the five-bullet summary.

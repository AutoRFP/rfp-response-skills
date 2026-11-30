# RFP Response Skills

Sixteen agent skills for teams that answer RFPs, tenders, ITTs and DDQs, packaged as a Claude plugin by [AutoRFP.ai](https://autorfp.ai). They cover the whole response: go/no-go, compliance matrix, buyer and competitor research, SME interviews, executive summary, contradiction checks, evaluation panel review and bid reporting.

**The plugin is in [`plugins/rfp-response-skills`](plugins/rfp-response-skills).** Its [README](plugins/rfp-response-skills/README.md) lists every skill, example prompts, and what the skills run, send and fetch.

## Install

From Anthropic's plugin directory: search for "RFP Response Skills" in Claude or Claude Code.

From this repository in Claude Code:

```bash
claude plugin marketplace add AutoRFP/rfp-response-skills
claude plugin install rfp-response-skills@rfp-response-skills
```

In claude.ai: open Customize, then Plugins, add `AutoRFP/rfp-response-skills` as a marketplace and install the plugin.

## Repository layout

| Path | What it is |
| --- | --- |
| `plugins/rfp-response-skills/` | The plugin: `.claude-plugin/plugin.json`, the listing icon, `skills/`, its README and LICENSE. This folder is what gets submitted to Anthropic's directory. |
| `.claude-plugin/marketplace.json` | Makes the repo a one-plugin marketplace that points at the plugin folder. |
| `scripts/` | Maintainer tooling (Node 22, no dependencies). Kept outside the plugin, because the directory accepts only Markdown, text, JSON, YAML and images from an organization that is not Verified. |
| `.github/workflows/validate.yml` | Runs the validator on every pull request and on pushes to `main`. |

## Maintaining

The skills are written on the AutoRFP.ai website (`ConquestCapital/site`), which is the source of truth. Copy them in with:

```bash
node scripts/sync-site-skills.mjs --site ../site
```

The sync stops, and changes nothing, if a skill holds a file Anthropic's directory would refuse (a script, a package list, a Word or Excel file, an SVG) or frontmatter that isn't plain `key: value` lines. Fix the skill on the site, then sync again. Don't edit `plugins/rfp-response-skills/skills/` by hand; where a skill's `SOURCE.md` lists directory edits, port them to the site before the next sync.

Check the plugin against the directory's rules, then try it locally:

```bash
node scripts/validate-plugin.mjs
```

```bash
claude --plugin-dir plugins/rfp-response-skills
```

## Submitting to Anthropic's directory

Submit the `plugins/rfp-response-skills` folder of this repository, not the repository root. Run **Validate** again after every push, since validation applies to one commit.

## Licence

[MIT](LICENSE). Six customer-research skills carry their own `LICENSE.txt`, which takes precedence for those folders; see the plugin README.

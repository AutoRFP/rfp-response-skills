#!/usr/bin/env node
// Checks the plugin against the rules Anthropic's directory and the Agent
// Skills spec apply, so problems show up in CI before the portal's Validate
// step. Errors exit 1; warnings flag what the directory holds for a reviewer.
//
// The plugin lives in its own folder (sync-config.json pluginDir), which is the
// folder submitted to the directory. This tooling stays outside it, because the
// directory accepts only Markdown, text, JSON, YAML and images from an
// organization that is not Verified.
//
// Usage: node scripts/validate-plugin.mjs

import { execFileSync } from 'node:child_process';
import { existsSync, lstatSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkPluginFile, frontmatterLineProblems, imageMentions, policyTextProblems } from './lib/directory-rules.mjs';
import { RESERVED_WORDS, SKILL_NAME, readSkillFrontmatter, splitFrontmatter } from './lib/frontmatter.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const config = JSON.parse(readFileSync(join(root, 'scripts/sync-config.json'), 'utf8'));
const errors = [];
const warnings = [];
const err = (m) => errors.push(m);
const warn = (m) => warnings.push(m);

function readJson(rel) {
  try {
    return JSON.parse(readFileSync(join(root, rel), 'utf8'));
  } catch (e) {
    err(`${rel}: ${e.code === 'ENOENT' ? 'missing' : `invalid JSON (${e.message})`}`);
    return null;
  }
}

const isHttpsUrl = (v) => {
  try {
    return new URL(v).protocol === 'https:';
  } catch {
    return false;
  }
};

// Marketplace manifest at the repo root (lets users add this repo as a marketplace)
const market = readJson('.claude-plugin/marketplace.json');
const entries = market?.plugins ?? [];
if (market) {
  if (!market.owner?.name) err('marketplace.json owner.name is missing');
  if (!market.metadata?.description && !market.description) warn('marketplace.json has no description');
  if (entries.length !== 1) err(`marketplace.json must list exactly one plugin, found ${entries.length}`);
}
const entry = entries[0] ?? {};
const pluginRel = config.pluginDir;
if (typeof entry.source !== 'string' || resolve(root, entry.source) !== resolve(root, pluginRel)) {
  err(`marketplace.json plugin source "${entry.source}" must point at "./${pluginRel}" (sync-config.json pluginDir)`);
}
const pluginDir = join(root, pluginRel);
const rel = (p) => relative(root, p);

// Plugin manifest
const plugin = readJson(`${pluginRel}/.claude-plugin/plugin.json`);
const LISTING_FIELDS = ['documentationUrl', 'supportUrl', 'privacyPolicyUrl', 'termsOfServiceUrl'];
if (plugin) {
  const n = plugin.name ?? '';
  if (!SKILL_NAME.test(n) || n.length > 64) err(`plugin.json name "${n}" must be lowercase kebab-case, max 64 chars`);
  if (/^(claude|anthropics?|cc-plugin)-/.test(n) || /^(claude|anthropics?|claude-code|claude-mods)$/.test(n)) {
    err(`plugin.json name "${n}" is reserved by Anthropic`);
  } else if (RESERVED_WORDS.test(n)) warn(`plugin.json name "${n}" contains claude/anthropic`);
  if (/claude|anthropic/i.test(plugin.displayName ?? '')) warn('plugin.json displayName mentions Claude/Anthropic; the portal may hold it as a brand match');
  for (const f of ['version', 'description', 'author', 'license', 'homepage', 'repository']) if (!plugin[f]) err(`plugin.json is missing ${f}`);
  if (plugin.version && !/^\d+\.\d+\.\d+$/.test(plugin.version)) err(`plugin.json version "${plugin.version}" is not semver`);
  if (!plugin.author?.name) err('plugin.json author.name is missing');
  for (const f of ['homepage', ...LISTING_FIELDS]) {
    if (plugin[f] !== undefined && !isHttpsUrl(plugin[f])) err(`plugin.json ${f} must be an https URL`);
  }
  for (const f of LISTING_FIELDS) if (!plugin[f]) warn(`plugin.json has no ${f} (the directory listing reads it)`);
  if (plugin.icon !== undefined) {
    if (!/^\.\//.test(plugin.icon)) err(`plugin.json icon "${plugin.icon}" must start with ./ (the documented form)`);
    const icon = resolve(pluginDir, plugin.icon);
    if (!icon.startsWith(pluginDir + '/')) err(`plugin.json icon ${plugin.icon} must be inside the plugin folder`);
    else if (!existsSync(icon)) err(`plugin.json icon ${plugin.icon} does not exist`);
    if (/(^|\/)bin\//.test(plugin.icon)) err('plugin.json icon must not be in bin/');
  }
  if (market && entry.name !== plugin.name) err(`marketplace.json plugin name "${entry.name}" must equal plugin.json name "${plugin.name}"`);
  if (entry.version && entry.version !== plugin.version) err(`marketplace.json version ${entry.version} must equal plugin.json version ${plugin.version}`);
  for (const f of ['icon', ...LISTING_FIELDS]) if (entry[f] !== undefined) err(`marketplace.json entry sets ${f}; set it only in plugin.json`);
}

// Skills
const skillsDir = join(pluginDir, 'skills');
const skillNames = [];
if (!existsSync(skillsDir)) err(`${rel(skillsDir)} is missing`);
else {
  for (const dir of readdirSync(skillsDir).sort()) {
    if (dir.startsWith('.')) continue;
    const base = join(skillsDir, dir);
    const where = rel(base);
    if (!lstatSync(base).isDirectory()) {
      err(`${where} is not a folder`);
      continue;
    }
    const md = join(base, 'SKILL.md');
    if (!existsSync(md)) {
      err(`${where}/SKILL.md is missing`);
      continue;
    }
    skillNames.push(dir);
    const text = readFileSync(md, 'utf8');
    const fm = readSkillFrontmatter(text);
    if (!fm) {
      err(`${where}/SKILL.md has no frontmatter`);
      continue;
    }
    for (const p of frontmatterLineProblems(splitFrontmatter(text).raw)) err(`${where}/SKILL.md frontmatter ${p}`);
    const name = fm.name ?? '';
    if (name !== dir) err(`${where}: frontmatter name "${name}" must equal the folder name`);
    if (!SKILL_NAME.test(name) || name.length > 64) err(`${where}: name must be lowercase kebab-case, max 64 chars`);
    if (RESERVED_WORDS.test(name)) err(`${where}: name may not contain claude or anthropic`);
    const desc = fm.description ?? '';
    if (!desc) err(`${where}: description is empty`);
    if (desc.length > 1024) err(`${where}: description is ${desc.length} chars (max 1024)`);
    if (/<\/?[a-zA-Z][^>]*>/.test(desc)) err(`${where}: description contains XML/HTML tags`);
    if (desc && desc.length < 80) warn(`${where}: description is ${desc.length} chars; say what it does and when to use it`);
    if (!fm._body.trim()) err(`${where}: SKILL.md body is empty`);
    const lines = text.split('\n').length;
    if (lines > 500) err(`${where}: SKILL.md is ${lines} lines (max 500)`);
    if (!existsSync(join(base, 'SOURCE.md'))) warn(`${where}: no SOURCE.md; was it synced with scripts/sync-site-skills.mjs?`);
    // Relative Markdown links in SKILL.md must resolve inside the skill
    for (const m of fm._body.matchAll(/\]\(([^)\s#]+)(?:#[^)]*)?\)/g)) {
      const target = m[1];
      if (/^[a-z]+:/i.test(target)) continue;
      const abs = resolve(base, target);
      if (!abs.startsWith(base + '/')) err(`${where}/SKILL.md links outside the skill: ${target}`);
      else if (!existsSync(abs)) err(`${where}/SKILL.md links to a missing file: ${target}`);
    }
  }
  if (!skillNames.length) err(`${rel(skillsDir)} has no skills`);
}

// The plugin README is the directory listing's description
const readmePath = join(pluginDir, 'README.md');
if (!existsSync(readmePath)) err(`${pluginRel}/README.md is missing`);
else {
  const readme = readFileSync(readmePath, 'utf8');
  const prose = readme.replace(/```[\s\S]*?```/g, ' ');
  const words = prose.split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)).length;
  if (words < 40) err(`${pluginRel}/README.md has ${words} words outside code blocks (min 40)`);
  if (plugin) {
    for (const s of skillNames) if (!readme.includes(`/${plugin.name}:${s}`)) err(`${pluginRel}/README.md does not list /${plugin.name}:${s}`);
  }
  if (!/example prompts/i.test(readme)) err(`${pluginRel}/README.md needs an "Example prompts" section (the directory asks for at least three)`);
}
if (!existsSync(join(pluginDir, 'LICENSE'))) err(`${pluginRel}/LICENSE is missing`);
if (!existsSync(join(root, 'README.md'))) warn('README.md (repo) is missing');

// File hygiene: the files that would be committed
let files = [];
try {
  files = execFileSync('git', ['-C', root, 'ls-files', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' })
    .split('\n')
    .filter(Boolean)
    .filter((f) => existsSync(join(root, f)));
} catch {
  warn('git is unavailable; skipped the file hygiene checks');
}
const JUNK = /(^|\/)(\.DS_Store|Thumbs\.db|desktop\.ini|__MACOSX)(\/|$)/;
const pluginFiles = [];
for (const f of files) {
  const st = lstatSync(join(root, f));
  if (JUNK.test(f)) err(`${f}: OS junk file (blocks submission)`);
  if (st.isSymbolicLink()) err(`${f}: symlink (blocks submission)`);
  if (/(^|\/)\.env(\.|$)/.test(f)) err(`${f}: environment file (may hold secrets)`);
  if (f.startsWith(`${pluginRel}/`)) pluginFiles.push(f.slice(pluginRel.length + 1));
}
if (pluginFiles.length > 512) warn(`${pluginFiles.length} files in the plugin (the directory holds plugins with more than 512)`);
const texts = new Map();
const images = [];
for (const f of pluginFiles) {
  const buf = readFileSync(join(pluginDir, f));
  const result = checkPluginFile(f, buf);
  for (const e of result.errors) err(`${pluginRel}/${e}`);
  for (const w of result.warnings) warn(`${pluginRel}/${w}`);
  if (result.kind === 'text') {
    const text = buf.toString('utf8');
    texts.set(f, text);
    for (const p of policyTextProblems(f, text)) err(`${pluginRel}/${p}`);
  }
  if (result.kind === 'image') images.push(f);
}
for (const w of imageMentions(texts, images)) warn(`${pluginRel}/${w}`);

for (const w of warnings) console.log(`warn   ${w}`);
for (const e of errors) console.log(`error  ${e}`);
console.log(`\n${skillNames.length} skills, ${pluginFiles.length} files in ${pluginRel}: ${errors.length} errors, ${warnings.length} warnings`);
process.exit(errors.length ? 1 : 0);

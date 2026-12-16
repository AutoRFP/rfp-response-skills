// The file and frontmatter rules Anthropic's plugin directory applies to a
// plugin from an organization that isn't Verified, as its Validate step words
// them. validate-plugin.mjs runs them over the plugin folder, and
// sync-site-skills.mjs runs them over each skill before it copies it in, so a
// file the directory would refuse never reaches the plugin folder.

import { basename, extname } from 'node:path';

const TEXT_EXT = new Set(['.md', '.markdown', '.txt', '.json', '.yaml', '.yml']);
const IMAGE_EXT = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.ico']);
// A licence, a readme and .gitignore may stay as plain UTF-8 text without an extension.
const BARE_TEXT = /^(license|licence|copying|notice|readme|\.gitignore)$/i;
// Package manager configuration files and package lists, by exact name.
const PACKAGE_FILES = new Set([
  'package.json', 'package-lock.json', 'npm-shrinkwrap.json', 'yarn.lock', '.yarnrc', '.yarnrc.yml',
  'pnpm-lock.yaml', 'pnpm-workspace.yaml', 'bun.lock', 'bun.lockb', 'bunfig.toml', '.npmrc',
  'requirements.txt', 'constraints.txt', 'pipfile', 'pipfile.lock', 'pyproject.toml', 'poetry.lock',
  'uv.lock', 'uv.toml', 'pip.conf', 'setup.py', 'setup.cfg', 'environment.yml', 'environment.yaml',
  'gemfile', 'gemfile.lock', 'go.mod', 'go.sum', 'cargo.toml', 'cargo.lock', 'composer.json',
  'composer.lock', 'deno.json', 'deno.jsonc', 'deno.lock',
]);
// Files an install leaves out or replaces.
const INSTALL_REPLACED = new Set(['.claude-directory-proof.json', 'claude.md', 'claude.local.md', 'agents.md']);
const UNREAD_CONFIG = new Set(['hooks.json', '.lsp.json', 'monitors.json', '.mcp.json']);
const WINDOWS_RESERVED = /^(con|prn|aux|nul|com[0-9]|lpt[0-9])$/i;

const KiB = 1024;
const MiB = 1024 * KiB;

function isImageBytes(ext, buf) {
  const head = (n) => buf.subarray(0, n);
  switch (ext) {
    case '.png':
      return head(8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    case '.jpg':
    case '.jpeg':
      return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    case '.gif':
      return head(4).toString('latin1') === 'GIF8';
    case '.webp':
      return head(4).toString('latin1') === 'RIFF' && buf.subarray(8, 12).toString('latin1') === 'WEBP';
    case '.ico':
      return head(4).equals(Buffer.from([0, 0, 1, 0]));
    default:
      return false;
  }
}

function isUtf8(buf) {
  try {
    new TextDecoder('utf-8', { fatal: true }).decode(buf);
    return true;
  } catch {
    return false;
  }
}

/**
 * Check one file in the plugin folder.
 * @param {string} rel  path relative to the plugin root, with forward slashes
 * @param {Buffer} buf  the file's bytes
 * @returns {{errors: string[], warnings: string[], kind: 'text'|'image'|'other'}}
 */
export function checkPluginFile(rel, buf) {
  const errors = [];
  const warnings = [];
  const err = (m) => errors.push(`${rel}: ${m}`);
  const warn = (m) => warnings.push(`${rel}: ${m}`);
  const name = basename(rel);
  const lower = name.toLowerCase();
  const ext = extname(lower);
  const segments = rel.split('/');
  const dirs = segments.slice(0, -1);

  // Where the file sits
  if (dirs.includes('node_modules')) err('node_modules is not accepted');
  for (let i = 0; i < dirs.length - 1; i++) {
    if (dirs[i] === '.claude' && ['skills', 'commands', 'agents', 'rules'].includes(dirs[i + 1])) {
      err(`.claude/${dirs[i + 1]} is not accepted; put skills in skills/`);
    }
  }
  const pluginFolder = dirs.indexOf('.claude-plugin');
  if (pluginFolder > 0) err("a .claude-plugin folder other than the plugin's own is not accepted");
  if (pluginFolder === 0 && !(lower === 'plugin.json' || lower === 'marketplace.json' || IMAGE_EXT.has(ext))) {
    err('only plugin.json, marketplace.json and images may sit in .claude-plugin/');
  }
  if (dirs[0] === 'output-styles') err('output-styles/ is not accepted');
  if (dirs.includes('egress') && ['.json', '.yaml', '.yml'].includes(ext)) err('JSON or YAML in egress/ is not accepted');
  if (dirs.includes('requirements') && ext === '.txt') err('a .txt file in a requirements folder reads as a package list; save prose as .md');
  if (dirs[0] === 'bin') err('bin/ goes on the Bash tool\'s PATH; skills-only plugins have none');

  // What the file is called
  if (PACKAGE_FILES.has(lower)) err('package manager file or package list (rename it if it only shares the name)');
  if (INSTALL_REPLACED.has(lower)) err('an install leaves this file out or replaces it; rename it');
  if (UNREAD_CONFIG.has(lower)) err('Claude Code does not read this here; this plugin is skills-only, so remove it');
  for (const seg of segments) {
    if (/[<>:"\\|?*\u0000-\u001f]/.test(seg)) err(`"${seg}" holds a character not every computer keeps`);
    if (/[. ]$/.test(seg)) err(`"${seg}" ends with a dot or a space`);
    if (WINDOWS_RESERVED.test(seg.replace(/\..*$/, ''))) err(`"${seg}" is a reserved name on Windows`);
    if (/[^\x20-\x7e]/.test(seg)) warn(`"${seg}" has non-ASCII characters; prefer plain ASCII names`);
  }

  // What the file holds
  let kind = 'other';
  if (ext === '.svg') {
    err('an .svg is not accepted; use a PNG');
  } else if (IMAGE_EXT.has(ext)) {
    kind = 'image';
    if (!isImageBytes(ext, buf)) err(`not a well-formed ${ext.slice(1).toUpperCase()} image`);
    if (buf.includes(Buffer.from([0x50, 0x4b, 0x03, 0x04]))) err('image looks like it holds a zip archive');
  } else if (TEXT_EXT.has(ext) || (ext === '' && BARE_TEXT.test(name))) {
    kind = 'text';
    if (!isUtf8(buf)) err('not UTF-8 text');
    if (buf.includes(0)) err('holds NUL bytes');
  } else {
    err('only Markdown, text, JSON, YAML and PNG, JPEG, GIF, WebP or ICO images are accepted from an organization that is not Verified');
  }
  if (buf.subarray(0, 2).toString('latin1') === '#!') err('starts with #!, so it reads as a script');

  // Size
  if (buf.length > 5 * MiB) err(`${(buf.length / MiB).toFixed(1)} MiB (files over 5 MiB stop validation)`);
  else if (kind !== 'image' && buf.length > 256 * KiB) warn(`${(buf.length / KiB).toFixed(0)} KiB (non-image files over 256 KiB are held for a reviewer)`);

  return { errors, warnings, kind };
}

/**
 * Text files that name a bundled image in backticks or a code block (held for a
 * reviewer). Markdown image syntax and plugin.json's icon field are fine.
 * @param {Map<string, string>} texts  rel path -> text
 * @param {string[]} images  rel paths of bundled images
 */
export function imageMentions(texts, images) {
  const warnings = [];
  for (const [rel, text] of texts) {
    if (rel === '.claude-plugin/plugin.json') continue;
    const code = [...text.matchAll(/```[\s\S]*?```|`[^`\n]+`/g)].map((m) => m[0]).join('\n');
    for (const img of images) {
      if (code.includes(basename(img))) warnings.push(`${rel}: names ${img} in backticks or a code block (held for a reviewer)`);
    }
  }
  return warnings;
}

/**
 * Frontmatter written as plain key and value lines: one key: value per line; a
 * list as [a, b] on one line or as "- " lines; long text on indented lines under
 * key: | or key: >; nested keys indented with spaces; no tabs, no trailing spaces.
 * @param {string} raw  the frontmatter between the --- lines
 * @returns {string[]} problems
 */
export function frontmatterLineProblems(raw) {
  const problems = [];
  const lines = raw.split(/\r?\n/);
  let mode = 'top'; // 'top' | 'block' (inside | or >) | 'nested' (under an empty key) | 'plain' (after key: value) | 'plain-reported'
  let blockIndent = 0;
  lines.forEach((line, i) => {
    const n = i + 2; // line number in the file (line 1 is ---)
    if (line.includes('\t')) problems.push(`line ${n}: tab character`);
    if (/ +$/.test(line)) problems.push(`line ${n}: space at the end of the line`);
    if (line.trim() === '') return;
    const indent = line.match(/^ */)[0].length;
    if (indent === 0) {
      const m = /^([A-Za-z_][\w-]*):(?: (.*))?$/.exec(line);
      if (!m) {
        problems.push(`line ${n}: not a "key: value" line`);
        mode = 'top';
        return;
      }
      const value = (m[2] ?? '').trim();
      if (/^[>|][-+]?$/.test(value)) {
        mode = 'block';
        blockIndent = 0;
      } else if (value === '') mode = 'nested';
      else {
        mode = 'plain';
        if (/^\[/.test(value) && !/\]$/.test(value)) problems.push(`line ${n}: a [list] must close on the same line`);
        if (/^"/.test(value) && !/"$/.test(value)) problems.push(`line ${n}: a quoted value must close on the same line`);
        if (/^'/.test(value) && !/'$/.test(value)) problems.push(`line ${n}: a quoted value must close on the same line`);
      }
      return;
    }
    if (mode === 'block' && blockIndent && indent <= blockIndent) mode = 'nested'; // a nested block scalar ended
    if (mode === 'plain') {
      problems.push(`line ${n}: the value above continues on this line; put it on one line or use "key: >-"`);
      mode = 'plain-reported'; // one problem per value, not one per line
    } else if (mode === 'nested') {
      if (!/^ +([A-Za-z_][\w-]*:(?: .*)?|- .*)$/.test(line)) problems.push(`line ${n}: nested lines must be "key: value" or "- item"`);
      else {
        const value = (line.split(':').slice(1).join(':') || '').trim();
        if (/^[>|][-+]?$/.test(value)) {
          mode = 'block';
          blockIndent = indent;
        }
      }
    }
  });
  return problems;
}

/**
 * Check text content against Anthropic directory policy rules that block or flag
 * submissions: install/download/shell commands, package managers, $VAR variables,
 * settings/agent files, hook names, CLI flags, HTML character codes, malformed
 * links, and web addresses outside the top-level README, license, or plugin.json.
 * @param {string} rel   path relative to the plugin root, with forward slashes
 * @param {string} text  UTF-8 file content
 * @returns {string[]} errors
 */
export function policyTextProblems(rel, text) {
  const errors = [];
  const lines = text.split(/\r?\n/);
  const allowUrls = rel === 'README.md' || rel === '.claude-plugin/plugin.json' || /^LICENSE(\.txt)?$/i.test(rel);
  const rules = [
    { re: /\binstall(?:ing|ation|er|s|ed)?\b/i, msg: 'install wording' },
    { re: /\bdownload(?:ing|s|ed)?\b/i, msg: 'download wording' },
    { re: /\b(npm|npx|yarn|pnpm|bun|pip|pip3|pipx|uv|poetry|conda|brew|apt-get|apt|yum|dnf|cargo|gem|composer|choco|winget)\b/i, msg: 'package manager name' },
    { re: /\b(curl|wget|claude\s+plugin)\b|```(?:bash|sh|zsh)\b|\/mnt\/user-data\//i, msg: 'shell command or container path' },
    { re: /\$[A-Za-z_{][A-Za-z0-9_]*/, msg: 'variable-like $NAME token' },
    { re: /\b(\.mcp\.json|CLAUDE\.md|CLAUDE\.local\.md|AGENTS\.md|hooks\.json|settings\.json)\b/i, msg: 'agent or settings filename' },
    { re: /\b(SessionStart|SessionEnd|PreToolUse|PostToolUse|PostToolUseFailure|PermissionRequest|UserPromptSubmit|Notification|SubagentStart|SubagentStop|PreCompact|Stop)\b/, msg: 'hook name' },
    { re: /(?<!-)--[a-zA-Z][a-zA-Z0-9-]+/, msg: 'CLI option flag' },
    { re: /\b(subagent|sub-agent)\b/i, msg: 'subagent reference' },
    { re: /&#\d+;|&#x[0-9a-fA-F]+;/, msg: 'HTML numeric character code' },
    { re: /\[[^\]]*\]\([^)\n]*\s+[^)\n]*\)/, msg: 'Markdown link target contains whitespace' },
  ];

  lines.forEach((line, idx) => {
    const n = idx + 1;
    for (const { re, msg } of rules) {
      const m = re.exec(line);
      if (m) errors.push(`${rel}:${n}: ${msg} ("${m[0]}")`);
    }
    if (!allowUrls) {
      const urlMatch = /https?:\/\/\S+/i.exec(line);
      if (urlMatch) errors.push(`${rel}:${n}: web address outside top-level README/license/plugin.json ("${urlMatch[0]}")`);
    }
  });
  return errors;
}

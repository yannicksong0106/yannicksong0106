#!/usr/bin/env node
// 生成纯终端风格个人主页 SVG（暗色 Ghostty / Tokyo Night + 浅色 GitHub Paper 自适应）
// 用法: node scripts/build-hero.mjs
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';

const HERE = path.dirname(url.fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');

const STATS = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/stats.json'), 'utf8'));

const W = 880;
const H = 414;

const PAL = {
  dark: {
    bg: '#0d1117',
    bar: '#161b22',
    panel: '#11161f',
    rule: '#262f3d',
    border: '#30363d',
    text: '#e6edf3',
    sub: '#a9b1d6',
    mute: '#6e7681',
    dim: '#484f58',
    blue: '#7aa2f7',
    cyan: '#7dcfff',
    green: '#9ece6a',
    purple: '#bb9af7',
    yellow: '#e0af68',
    red: '#f7768e',
    dot1: '#ff5f56',
    dot2: '#ffbd2e',
    dot3: '#27c93f',
    gradA: '#7aa2f7',
    gradB: '#7dcfff',
    gradC: '#bb9af7',
    ansi: ['#414868', '#f7768e', '#9ece6a', '#e0af68', '#7aa2f7', '#bb9af7', '#7dcfff', '#c0caf5'],
  },
  light: {
    bg: '#ffffff',
    bar: '#f6f8fa',
    panel: '#f8fafc',
    rule: '#e1e4e8',
    border: '#d0d7de',
    text: '#1f2328',
    sub: '#424a53',
    mute: '#656d76',
    dim: '#8c959f',
    blue: '#0969da',
    cyan: '#0e7490',
    green: '#1a7f37',
    purple: '#8250df',
    yellow: '#9a6700',
    red: '#cf222e',
    dot1: '#ff5f56',
    dot2: '#ffbd2e',
    dot3: '#27c93f',
    gradA: '#0969da',
    gradB: '#0e7490',
    gradC: '#8250df',
    ansi: ['#24292f', '#cf222e', '#1a7f37', '#9a6700', '#0969da', '#8250df', '#0e7490', '#6e7781'],
  },
};

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const MONO = `ui-monospace,'JetBrains Mono','Cascadia Code','SF Mono',Menlo,Consolas,'Liberation Mono',monospace`;

// 7 行几何像素块字形：yannick（全部对齐 1 格标准笔宽，绝不依赖系统字体宽度）
const GLYPHS = {
  y: [
    '.....',
    '█...█',
    '█...█',
    '█...█',
    '.████',
    '....█',
    '.███.',
  ],
  a: [
    '.....',
    '.███.',
    '....█',
    '.████',
    '█...█',
    '.████',
    '.....',
  ],
  n: [
    '.....',
    '█.██.',
    '██..█',
    '█...█',
    '█...█',
    '█...█',
    '.....',
  ],
  i: [
    '█',
    '.',
    '█',
    '█',
    '█',
    '█',
    '.',
  ],
  c: [
    '....',
    '.███',
    '█...',
    '█...',
    '█...',
    '.███',
    '....',
  ],
  k: [
    '█...',
    '█...',
    '█..█',
    '███.',
    '█.█.',
    '█..█',
    '....',
  ],
};

function composeWord(word) {
  const rows = Array.from({ length: 7 }, () => '');
  [...word].forEach((ch, idx) => {
    const g = GLYPHS[ch];
    if (!g) return;
    for (let r = 0; r < 7; r++) {
      rows[r] += (idx > 0 ? '.' : '') + g[r];
    }
  });
  return rows;
}

const BANNER_ROWS = composeWord('yannick');
const BANNER_COLS = BANNER_ROWS[0].length; // 35 cols

// 同步输出一份纯文本版到 assets/ascii.txt 方便仓库查阅
fs.writeFileSync(
  path.join(ROOT, 'assets/ascii.txt'),
  BANNER_ROWS.map(r => r.replaceAll('.', ' ')).join('\n') + '\n',
);

function renderBannerBlocks(ox, oy, cell, gap, gradId, isDark) {
  const rects = [];
  const step = cell + gap;
  for (let r = 0; r < BANNER_ROWS.length; r++) {
    const row = BANNER_ROWS[r];
    for (let c = 0; c < row.length; c++) {
      if (row[c] !== '█') continue;
      const x = (ox + c * step).toFixed(1);
      const y = (oy + r * step).toFixed(1);
      rects.push(`<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="1.5"/>`);
    }
  }
  const inner = rects.join('');
  return (
    (isDark ? `<g fill="url(#${gradId})" opacity="0.22" filter="url(#glow)">${inner}</g>\n` : '') +
    `<g fill="url(#${gradId})">${inner}</g>`
  );
}

function build(mode) {
  const p = PAL[mode];
  const isDark = mode === 'dark';
  const o = [];

  const cell = 7.5;
  const gap = 1.8;
  const bannerW = BANNER_COLS * cell + (BANNER_COLS - 1) * gap;
  const bannerH = 7 * cell + 6 * gap;
  const leftCenter = 200;
  const bx = leftCenter - bannerW / 2;
  const by = 122;

  o.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="ttl dsc">`);
  o.push(`<title id="ttl">yannicksong0106 — terminal profile</title>`);
  o.push(`<desc id="dsc">Ghostty and Tokyo Night inspired terminal profile card for yannicksong0106 with yannick block banner and live GitHub summary.</desc>`);
  o.push(`<defs>`);
  o.push(`<linearGradient id="brandGrad" gradientUnits="userSpaceOnUse" x1="${bx.toFixed(1)}" y1="${by.toFixed(1)}" x2="${(bx + bannerW).toFixed(1)}" y2="${(by + bannerH).toFixed(1)}">`);
  o.push(`  <stop offset="0%" stop-color="${p.gradA}"/>`);
  o.push(`  <stop offset="52%" stop-color="${p.gradB}"/>`);
  o.push(`  <stop offset="100%" stop-color="${p.gradC}"/>`);
  o.push(`</linearGradient>`);
  if (isDark) {
    o.push(`<filter id="glow" x="-15%" y="-30%" width="130%" height="160%"><feGaussianBlur stdDeviation="4.5"/></filter>`);
    o.push(`<radialGradient id="ambient" cx="24%" cy="44%" r="48%">`);
    o.push(`  <stop offset="0%" stop-color="${p.blue}" stop-opacity="0.1"/>`);
    o.push(`  <stop offset="100%" stop-color="${p.bg}" stop-opacity="0"/>`);
    o.push(`</radialGradient>`);
  }
  o.push(`<clipPath id="winClip"><rect width="${W}" height="${H}" rx="12"/></clipPath>`);
  o.push(`</defs>`);

  o.push(`<style>
text{font-family:${MONO}}
.title{font-size:12px;fill:${p.mute}}
.tag{font-size:10.5px;fill:${p.dim};letter-spacing:0.6px}
.tag-accent{font-size:10.5px;fill:${p.cyan};letter-spacing:0.8px;font-weight:600}
.cmd{font-size:12px;fill:${p.text}}
.k{font-size:12px;font-weight:600;fill:${p.blue}}
.v{font-size:12px;fill:${p.text}}
.sub{font-size:11px;fill:${p.mute}}
.sub-bright{font-size:11.5px;fill:${p.sub}}
.stat-n{font-size:12.5px;font-weight:700}
.stat-l{font-size:11.5px;fill:${p.mute}}
.cur{animation:blink 1.05s steps(2,start) infinite}
@keyframes blink{0%,49%{opacity:1}50%,100%{opacity:0}}
@media (prefers-reduced-motion:reduce){.cur{animation:none}}
</style>`);

  o.push(`<g clip-path="url(#winClip)">`);
  // Window backdrop
  o.push(`<rect width="${W}" height="${H}" fill="${p.bg}"/>`);
  if (isDark) {
    o.push(`<rect width="${W}" height="${H}" fill="url(#ambient)"/>`);
  }

  // Title bar (Ghostty / modern terminal chrome)
  o.push(`<rect width="${W}" height="38" fill="${p.bar}"/>`);
  o.push(`<rect y="38" width="${W}" height="1" fill="${p.rule}"/>`);
  o.push(`<circle cx="20" cy="19" r="5.5" fill="${p.dot1}" opacity="${isDark ? 0.85 : 0.9}"/>`);
  o.push(`<circle cx="38" cy="19" r="5.5" fill="${p.dot2}" opacity="${isDark ? 0.85 : 0.9}"/>`);
  o.push(`<circle cx="56" cy="19" r="5.5" fill="${p.dot3}" opacity="${isDark ? 0.85 : 0.9}"/>`);
  o.push(`<text x="${W / 2}" y="23" text-anchor="middle" class="title">yannicksong0106@changsha: ~</text>`);
  o.push(`<text x="${W - 20}" y="23" text-anchor="end" class="tag">pwsh · tty0</text>`);

  // Left pane: command line + yannick geometric banner + clean terminal meta
  o.push(`<text x="${bx.toFixed(1)}" y="72" class="cmd"><tspan fill="${p.green}" font-weight="700">❯</tspan><tspan fill="${p.cyan}"> ~</tspan><tspan fill="${p.text}"> fastfetch</tspan><tspan fill="${p.dim}"> --minimal</tspan></text>`);

  o.push(renderBannerBlocks(bx, by, cell, gap, 'brandGrad', isDark));

  // Subtle caption under yannick banner
  o.push(`<rect x="${bx.toFixed(1)}" y="210" width="${bannerW.toFixed(1)}" height="1" fill="${p.rule}"/>`);
  o.push(`<text x="${bx.toFixed(1)}" y="236" class="sub"><tspan fill="${p.purple}">//</tspan> ziyang song · changsha, cn</text>`);
  o.push(`<circle cx="${(bx + 5).toFixed(1)}" cy="259" r="3.5" fill="${p.green}"/>`);
  o.push(`<text x="${(bx + 16).toFixed(1)}" y="263" class="sub"><tspan fill="${p.green}" font-weight="600">online</tspan><tspan fill="${p.dim}">  ·  </tspan>vibe coding &amp; tech explorer</text>`);

  // Minimal terminal session note box on left bottom
  o.push(`<rect x="${bx.toFixed(1)}" y="290" width="${bannerW.toFixed(1)}" height="56" rx="7" fill="${p.panel}" stroke="${p.rule}"/>`);
  o.push(`<text x="${(bx + 14).toFixed(1)}" y="311" class="tag">SESSION · MOTTO</text>`);
  o.push(`<text x="${(bx + bannerW - 14).toFixed(1)}" y="311" text-anchor="end" class="tag-accent">ACTIVE</text>`);
  o.push(`<text x="${(bx + 14).toFixed(1)}" y="332" class="sub-bright">if it works, don't touch it.</text>`);

  // Center vertical divider
  o.push(`<rect x="394" y="60" width="1" height="292" fill="${p.rule}"/>`);

  // Right pane: fastfetch spec list
  const rx = 422;
  const vx = 508;
  const rw = 430;
  o.push(`<text x="${rx}" y="72" font-size="13.5" font-weight="700"><tspan fill="${p.green}">yannicksong0106</tspan><tspan fill="${p.mute}">@</tspan><tspan fill="${p.cyan}">github</tspan></text>`);
  o.push(`<rect x="${rx}" y="84" width="${rw}" height="1" fill="${p.rule}"/>`);

  const rows = [
    ['user', 'Ziyang Song'],
    ['role', 'shit-mountain code producer'],
    ['location', 'Changsha, CN'],
    ['os', 'Windows 11 x86_64'],
    ['stack', 'JavaScript · Python · C++'],
    ['editor', 'VS Code'],
    ['shell', 'PowerShell'],
    ['email', 'yannicksong0106@163.com'],
  ];
  rows.forEach(([k, v], i) => {
    const y = 109 + i * 24;
    o.push(`<text x="${rx}" y="${y}" class="k">${esc(k)}</text>`);
    o.push(`<text x="${vx}" y="${y}" class="v">${esc(v)}</text>`);
  });

  // Stats row (auto-updated daily via GitHub Actions)
  o.push(`<rect x="${rx}" y="294" width="${rw}" height="1" fill="${p.rule}"/>`);
  o.push(`<text x="${rx}" y="317" class="k">github</text>`);
  o.push(
    `<text x="${vx}" y="317">` +
    `<tspan class="stat-n" fill="${p.cyan}">${esc(STATS.repos ?? '—')}</tspan><tspan class="stat-l"> repos</tspan>` +
    `<tspan class="stat-l" fill="${p.dim}">  ·  </tspan>` +
    `<tspan class="stat-n" fill="${p.yellow}">${esc(STATS.stars ?? '—')}</tspan><tspan class="stat-l"> stars</tspan>` +
    `<tspan class="stat-l" fill="${p.dim}">  ·  </tspan>` +
    `<tspan class="stat-n" fill="${p.green}">${esc(STATS.forks ?? '—')}</tspan><tspan class="stat-l"> forks</tspan>` +
    `<tspan class="stat-l" fill="${p.dim}">  ·  </tspan>` +
    `<tspan class="stat-n" fill="${p.purple}">${esc(STATS.followers ?? '—')}</tspan><tspan class="stat-l"> followers</tspan>` +
    `</text>`,
  );

  // Classic 8-color ANSI palette strip
  p.ansi.forEach((hex, idx) => {
    const sx = rx + idx * 24;
    o.push(`<rect x="${sx}" y="334" width="18" height="12" rx="3" fill="${hex}"/>`);
  });
  o.push(`<text x="${rx + rw}" y="344" text-anchor="end" class="tag">ANSI-16 / TOKYO NIGHT</text>`);

  // Bottom status / prompt bar
  o.push(`<rect y="372" width="${W}" height="42" fill="${p.bar}"/>`);
  o.push(`<rect y="372" width="${W}" height="1" fill="${p.rule}"/>`);
  o.push(`<text x="24" y="397" class="cmd"><tspan fill="${p.green}" font-weight="700">❯</tspan><tspan fill="${p.cyan}"> ~</tspan><tspan fill="${p.mute}"> $ </tspan></text>`);
  o.push(`<rect x="73" y="386" width="7.5" height="14" rx="1.5" fill="${p.blue}" class="cur"/>`);
  o.push(`<text x="${W - 24}" y="397" text-anchor="end" class="tag">utf-8  ·  lf  ·  synced ${esc(STATS.updated || '')}</text>`);

  o.push(`</g>`);
  o.push(`<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="12" fill="none" stroke="${p.border}"/>`);
  o.push(`</svg>`);
  return o.join('\n') + '\n';
}

fs.writeFileSync(path.join(ROOT, 'assets/hero-dark.svg'), build('dark'));
fs.writeFileSync(path.join(ROOT, 'assets/hero-light.svg'), build('light'));
console.log(`built terminal hero svg: ${W}x${H}, stats=${JSON.stringify(STATS)}`);

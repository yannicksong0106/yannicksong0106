#!/usr/bin/env node
// 从 GitHub 公开 API 重算个人汇总统计（repos / stars / forks / followers），写入 scripts/stats.json
// 用法: GITHUB_TOKEN=xxx node scripts/fetch-stats.mjs
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';

const HERE = path.dirname(url.fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const USER = process.env.GH_USER || 'yannicksong0106';
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';

const headers = {
  accept: 'application/vnd.github+json',
  'user-agent': 'yannick-terminal-profile',
  ...(TOKEN ? { authorization: `Bearer ${TOKEN}` } : {}),
};

async function get(urlPath) {
  const res = await fetch(`https://api.github.com${urlPath}`, { headers });
  if (!res.ok) throw new Error(`${urlPath} -> ${res.status} ${res.statusText}`);
  return res.json();
}

const user = await get(`/users/${USER}`);
const repos = await get(`/users/${USER}/repos?per_page=100&type=owner&sort=pushed`);

const originalRepos = repos.filter(r => !r.fork);
const stars = repos.reduce((n, r) => n + (r.stargazers_count || 0), 0);
const forks = repos.reduce((n, r) => n + (r.forks_count || 0), 0);

const stats = {
  updated: new Date().toISOString().slice(0, 10),
  repos: originalRepos.length,
  stars,
  forks,
  followers: user.followers || 0,
};

const statsPath = path.join(ROOT, 'scripts/stats.json');
fs.writeFileSync(statsPath, JSON.stringify(stats, null, 2) + '\n');
console.log('stats.json', JSON.stringify(stats));

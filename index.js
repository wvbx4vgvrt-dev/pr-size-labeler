'use strict';

const fs = require('node:fs');
const { categorize, parseThresholds } = require('./src/size.js');

// 每个体积档位对应一个标签颜色(GitHub 标签的 16 进制色值,不带 #)。
const SIZE_COLORS = { XS: '3cbf00', S: '5d9801', M: 'a8a800', L: 'dd7f00', XL: 'd93f0b' };

/** 读取 Action 输入(模拟 @actions/core 的 getInput,免依赖)。 */
function getInput(name) {
  const key = `INPUT_${name.replace(/ /g, '_').toUpperCase()}`;
  return (process.env[key] || '').trim();
}

/** 标记本次运行失败。 */
function fail(message) {
  console.log(`::error::${message}`);
  process.exitCode = 1;
}

/** 统一封装一次 GitHub REST API 调用。 */
async function api(method, url, token, body) {
  return fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'pr-size-labeler',
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
}

/** 确保仓库里存在该标签(并赋予颜色)。已存在(422)视为正常。 */
async function ensureLabel(apiUrl, repo, token, name, color) {
  const res = await api('POST', `${apiUrl}/repos/${repo}/labels`, token, { name, color });
  if (!res.ok && res.status !== 422) {
    console.log(`::warning::无法创建标签 "${name}"(HTTP ${res.status})`);
  }
}

async function main() {
  const token = getInput('token') || process.env.GITHUB_TOKEN;
  if (!token) return fail('未提供 GitHub token,请传入 `token` 或设置 GITHUB_TOKEN。');

  const eventPath = process.env.GITHUB_EVENT_PATH;
  if (!eventPath || !fs.existsSync(eventPath)) {
    return fail('找不到事件载荷(GITHUB_EVENT_PATH)。');
  }

  const payload = JSON.parse(fs.readFileSync(eventPath, 'utf8'));
  const pr = payload.pull_request;
  if (!pr) {
    console.log('该事件不是 Pull Request,无需处理。');
    return;
  }

  const apiUrl = process.env.GITHUB_API_URL || 'https://api.github.com';
  const repo = process.env.GITHUB_REPOSITORY;
  const number = pr.number;

  const prefix = getInput('label-prefix') || 'size/';
  const thresholds = parseThresholds(getInput('thresholds'));
  const countDeletions = getInput('count-deletions') !== 'false';

  const additions = pr.additions || 0;
  const deletions = pr.deletions || 0;
  const changed = additions + (countDeletions ? deletions : 0);

  const size = categorize(changed, thresholds);
  const desiredLabel = `${prefix}${size}`;
  console.log(`PR #${number}: +${additions} -${deletions}(计入 ${changed} 行)-> ${desiredLabel}`);

  // 确保目标标签存在且有颜色。
  await ensureLabel(apiUrl, repo, token, desiredLabel, SIZE_COLORS[size]);

  // PR 当前已有的标签里,哪些是本工具管理的体积标签。
  const current = (pr.labels || []).map((l) => l.name);
  const staleSizeLabels = current.filter((n) => n.startsWith(prefix) && n !== desiredLabel);

  // 移除过时的体积标签。
  for (const name of staleSizeLabels) {
    const res = await api(
      'DELETE',
      `${apiUrl}/repos/${repo}/issues/${number}/labels/${encodeURIComponent(name)}`,
      token,
    );
    if (res.ok) console.log(`已移除过时标签:${name}`);
  }

  // 添加目标标签(若尚未存在)。
  if (!current.includes(desiredLabel)) {
    const res = await api(
      'POST',
      `${apiUrl}/repos/${repo}/issues/${number}/labels`,
      token,
      { labels: [desiredLabel] },
    );
    if (res.ok) {
      console.log(`已添加标签:${desiredLabel}`);
    } else {
      return fail(`添加标签 "${desiredLabel}" 失败(HTTP ${res.status}):${await res.text()}`);
    }
  } else {
    console.log(`标签 ${desiredLabel} 已存在,无需改动。`);
  }

  // 把结果作为 Action 输出,供后续步骤使用。
  if (process.env.GITHUB_OUTPUT) {
    fs.appendFileSync(process.env.GITHUB_OUTPUT, `size=${size}\nlabel=${desiredLabel}\n`);
  }
}

main().catch((err) => fail(err && err.stack ? err.stack : String(err)));

// Cloudflare Worker relay for Europe Aflame2 anonymous player feedback.
// Creates GitHub issues on ryanmark1867/strategy-game-harness2 without requiring
// players to have a GitHub account — and without exposing any token in the browser.
//
// Required Worker Secret (set via `wrangler secret put GITHUB_TOKEN` or Dashboard):
//   GITHUB_TOKEN  — fine-grained PAT scoped ONLY to ryanmark1867/strategy-game-harness2
//                   with Repository permission: Issues = Read and write.

const ALLOWED_ORIGINS = new Set([
  'https://ryanmark1867.github.io',
  'http://localhost:8080',
  'http://127.0.0.1:8080',
]);

const ALLOWED_LABELS = new Set(['bug', 'enhancement', 'feedback']);

function corsHeaders(origin) {
  const allow = ALLOWED_ORIGINS.has(origin) ? origin : 'https://ryanmark1867.github.io';
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin',
  };
}

function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...corsHeaders(origin),
    },
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    if (request.method !== 'POST') {
      return json({ error: 'Method not allowed' }, 405, origin);
    }

    if (!env.GITHUB_TOKEN) {
      return json({ error: 'Server missing GITHUB_TOKEN secret' }, 500, origin);
    }

    let payload;
    try {
      payload = await request.json();
    } catch {
      return json({ error: 'Invalid JSON body' }, 400, origin);
    }

    const title = String(payload?.title || '').trim().slice(0, 140);
    const body = String(payload?.body || '').trim().slice(0, 4000);
    const rawLabels = Array.isArray(payload?.labels) ? payload.labels : [];
    const labels = rawLabels.map((l) => String(l)).filter((l) => ALLOWED_LABELS.has(l));
    if (labels.length === 0) labels.push('feedback');

    if (!title || !body) {
      return json({ error: 'Title and body are required' }, 400, origin);
    }

    const owner = env.GITHUB_OWNER || 'ryanmark1867';
    const repo = env.GITHUB_REPO || 'strategy-game-harness2';

    const ghRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/issues`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${env.GITHUB_TOKEN}`,
        'Accept': 'application/vnd.github+json',
        'Content-Type': 'application/json',
        'User-Agent': 'europe-aflame2-feedback-worker',
        'X-GitHub-Api-Version': '2022-11-28',
      },
      body: JSON.stringify({ title, body, labels }),
    });

    if (!ghRes.ok) {
      const errText = await ghRes.text().catch(() => '');
      return json(
        { error: `GitHub API error (${ghRes.status})`, detail: errText.slice(0, 200) },
        502,
        origin,
      );
    }

    const issue = await ghRes.json();
    return json(
      { ok: true, number: issue.number, html_url: issue.html_url },
      201,
      origin,
    );
  },
};

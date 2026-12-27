// Player feedback module for Europe Aflame2.
// IMPORTANT SECURITY NOTE:
// Never place a GitHub Personal Access Token (PAT) in client-side JavaScript.
// - If `endpointUrl` is set (e.g., a Cloudflare Worker / serverless relay that holds
//   a repo-scoped token server-side), Submit creates a truly anonymous GitHub issue
//   with no GitHub login required.
// - When `endpointUrl` is empty, Submit opens a pre-filled GitHub New Issue URL
//   with all selected fields and lets the player copy the formatted report as backup.

export const FEEDBACK_CONFIG = {
  repoOwner: 'ryanmark1867',
  repoName: 'strategy-game-harness2',
  endpointUrl: '', // Set to your deployed anonymous-issue proxy URL to POST directly.
};

export const FEEDBACK_TYPES = [
  { id: 'bug', label: 'Report bug', issueLabel: 'bug', prefix: 'Bug' },
  { id: 'feature', label: 'Request feature', issueLabel: 'enhancement', prefix: 'Feature' },
  { id: 'other', label: 'Other', issueLabel: 'feedback', prefix: 'Feedback' },
];

export const FEEDBACK_CATEGORIES = [
  { id: 'historical-accuracy', label: 'Historical accuracy' },
  { id: 'game-play', label: 'Game play' },
  { id: 'map', label: 'Map' },
  { id: 'ui', label: 'Overall user interface' },
  { id: 'love-it', label: 'LOVE IT!!' },
  { id: 'other', label: 'Other' },
];

export function buildIssuePayload({ type, categories = [], details = '', context = {} }) {
  const typeMeta = FEEDBACK_TYPES.find((t) => t.id === type) || FEEDBACK_TYPES[2];
  const catLabels = categories
    .map((id) => FEEDBACK_CATEGORIES.find((c) => c.id === id)?.label || id)
    .filter(Boolean);

  const trimmedDetails = String(details || '').trim();
  const snippet = trimmedDetails
    ? trimmedDetails.replace(/\s+/g, ' ').slice(0, 60) + (trimmedDetails.length > 60 ? '…' : '')
    : (catLabels.length ? catLabels.join(', ') : 'Player feedback');

  const title = `[${typeMeta.prefix}] ${snippet}`;

  const lines = [
    '### Feedback Type',
    typeMeta.label,
    '',
    '### Categories',
    catLabels.length ? catLabels.map((c) => `- [x] ${c}`).join('\n') : '_None selected_',
    '',
    '### Details',
    trimmedDetails || '_No additional details provided._',
  ];

  const ctxParts = [];
  if (context.scenarioId) ctxParts.push(`Scenario: \`${context.scenarioId}\``);
  if (context.playerPower) ctxParts.push(`Power: \`${context.playerPower}\``);
  if (context.date) ctxParts.push(`Date: \`${context.date}\``);
  if (context.turn) ctxParts.push(`Turn: \`${context.turn}\``);
  if (context.phase) ctxParts.push(`Phase: \`${context.phase}\``);
  if (ctxParts.length > 0) {
    lines.push('', '### Game Context', ctxParts.join(' · '));
  }

  lines.push('', '_Submitted via in-game anonymous feedback button._');

  return {
    title,
    body: lines.join('\n'),
    labels: [typeMeta.issueLabel],
  };
}

export function buildGitHubIssueUrl(payload) {
  const base = `https://github.com/${FEEDBACK_CONFIG.repoOwner}/${FEEDBACK_CONFIG.repoName}/issues/new`;
  const params = new URLSearchParams({
    title: payload.title,
    body: payload.body,
    labels: (payload.labels || []).join(','),
  });
  return `${base}?${params.toString()}`;
}

export async function submitFeedback(payload) {
  if (FEEDBACK_CONFIG.endpointUrl) {
    const res = await fetch(FEEDBACK_CONFIG.endpointUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error(`Feedback endpoint returned HTTP ${res.status}`);
    }
    const data = await res.json().catch(() => ({}));
    return {
      mode: 'created',
      url: data.html_url || data.url || '',
      number: data.number || null,
    };
  }

  const url = buildGitHubIssueUrl(payload);
  return { mode: 'prefill', url };
}

export function initFeedbackUI(getContext) {
  const btnOpen = document.getElementById('btn-feedback');
  const modal = document.getElementById('modal-feedback');
  const btnCancel = document.getElementById('btn-feedback-cancel');
  const btnSubmit = document.getElementById('btn-feedback-submit');
  const btnClose = document.getElementById('btn-feedback-close');
  const detailsSection = document.getElementById('feedback-details-section');
  const catGrid = document.getElementById('feedback-categories');
  const typeGroup = document.getElementById('feedback-types');
  const textarea = document.getElementById('feedback-text');
  const statusEl = document.getElementById('feedback-status');

  if (!btnOpen || !modal) return;

  let selectedType = null;

  // Populate type radio buttons
  typeGroup.innerHTML = '';
  for (const t of FEEDBACK_TYPES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'fb-type-btn';
    btn.dataset.type = t.id;
    btn.textContent = t.label;
    btn.addEventListener('click', () => {
      selectedType = t.id;
      for (const el of typeGroup.querySelectorAll('.fb-type-btn')) {
        el.classList.toggle('selected', el.dataset.type === t.id);
      }
      detailsSection.classList.remove('hidden');
      btnSubmit.disabled = false;
      statusEl.classList.add('hidden');
      statusEl.textContent = '';
    });
    typeGroup.appendChild(btn);
  }

  // Populate category checkboxes (multi-select, optional)
  catGrid.innerHTML = '';
  for (const c of FEEDBACK_CATEGORIES) {
    const label = document.createElement('label');
    label.className = 'fb-cat-item';
    label.innerHTML = `<input type="checkbox" value="${c.id}"><span>${c.label}</span>`;
    catGrid.appendChild(label);
  }

  function resetModal() {
    selectedType = null;
    for (const el of typeGroup.querySelectorAll('.fb-type-btn')) {
      el.classList.remove('selected');
    }
    for (const cb of catGrid.querySelectorAll('input[type="checkbox"]')) {
      cb.checked = false;
    }
    textarea.value = '';
    detailsSection.classList.add('hidden');
    btnSubmit.disabled = true;
    btnSubmit.textContent = 'Submit';
    statusEl.classList.add('hidden');
    statusEl.textContent = '';
    statusEl.className = 'fb-status hidden';
  }

  function openModal() {
    resetModal();
    modal.classList.remove('hidden');
  }

  function closeModal() {
    modal.classList.add('hidden');
    resetModal();
  }

  btnOpen.addEventListener('click', openModal);
  btnCancel.addEventListener('click', closeModal);
  if (btnClose) btnClose.addEventListener('click', closeModal);

  btnSubmit.addEventListener('click', async () => {
    if (!selectedType) return;
    const categories = [...catGrid.querySelectorAll('input[type="checkbox"]:checked')].map((cb) => cb.value);
    const details = textarea.value;
    const context = typeof getContext === 'function' ? getContext() : {};
    const payload = buildIssuePayload({ type: selectedType, categories, details, context });

    btnSubmit.disabled = true;
    btnSubmit.textContent = 'Submitting…';
    statusEl.className = 'fb-status';
    statusEl.classList.remove('hidden');

    try {
      const result = await submitFeedback(payload);
      if (result.mode === 'created') {
        const ref = result.number ? ` (#${result.number})` : '';
        statusEl.classList.add('ok');
        statusEl.textContent = `Thanks! Your anonymous feedback has been submitted${ref}.`;
        btnSubmit.textContent = 'Submitted';
      } else {
        // Relay not configured yet: copy feedback cleanly so users without GitHub can still share it,
        // and optionally offer the GitHub issue link for users who do have an account.
        if (navigator.clipboard?.writeText) {
          navigator.clipboard.writeText(`${payload.title}\n\n${payload.body}`).catch(() => {});
        }
        statusEl.classList.add('info');
        statusEl.innerHTML = `Anonymous submission relay isn't configured yet (see <code>feedback-worker/README.md</code>). Your feedback was copied to your clipboard. If you have a GitHub account, you can also <a href="${result.url}" target="_blank" rel="noopener">submit it on GitHub</a>.`;
        btnSubmit.textContent = 'Submit';
        btnSubmit.disabled = false;
      }
    } catch (err) {
      statusEl.classList.add('err');
      statusEl.textContent = `Could not submit feedback: ${err.message}`;
      btnSubmit.textContent = 'Submit';
      btnSubmit.disabled = false;
    }
  });
}

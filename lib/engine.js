// Toute la logique, sans dépendance à VS Code : la vie de l'avatar (pet) et ce que fait l'agent (sessions).
const MIN = 60000, HOUR = 60 * MIN;
const clamp = (v, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, v));

// ---------- L'avatar ----------
const newPet = now => ({ name: 'Bidule', theme: 'aquarium', xp: 0, snacks: 5, trained: 0, last: now });
const levelOf = xp => Math.floor((1 + Math.sqrt(1 + (4 * xp) / 25)) / 2);
const xpFor = level => 25 * level * (level - 1);
const stageOf = level => (level >= 12 ? 3 : level >= 5 ? 2 : 1);

// Une friandise offerte toutes les 2 h, tant qu'il en a moins de 3.
function tick(p, now) {
  const h = Math.max(0, now - p.last) / HOUR;
  p.last = now;
  if (p.snacks < 3) p.snacks = Math.min(3, p.snacks + h / 2);
  return p;
}
function gain(p, { xp = 0, snacks = 0 }) { p.xp += xp; p.snacks = clamp(p.snacks + snacks, 0, 20); }
function act(p, action) {
  if (action === 'feed') {
    if (p.snacks < 1) return { ok: false, say: 'Plus de paillettes… Un commit, et on en a deux !' };
    gain(p, { xp: 3, snacks: -1 });
    return { ok: true, say: 'Miam, des paillettes !' };
  }
  if (action === 'play') return { ok: true, say: 'Encore ! Encore !' };
  if (action === 'train') { // l'XP est limitée, pas le plaisir
    if (p.last - (p.trained || 0) > 10 * MIN) { gain(p, { xp: 6 }); p.trained = p.last; }
    return { ok: true, say: 'Et une longueur… et deux…' };
  }
  if (action === 'pet') return { ok: true, say: 'Blub !' };
  return { ok: false, say: '' };
}

// ---------- Ce que fait l'agent ----------
const TEST = /\b(pytest|vitest|jest|mocha|playwright test|phpunit|rspec|ctest|(npm|pnpm|yarn|bun|deno|cargo|go|dotnet|mvn|gradle|make)\s+(run\s+)?test|unittest|tox|nox|cypress run)\b|\bnode\b[^|;&\n]*\s--test\b|--test-(enable|tags)\b/i;
const FAIL = /\b[1-9]\d* (?:failed|failing|failures?|errors?)\b|\bfail(?:ures?|ed)?\s*[:=]\s*[1-9]|^# fail [1-9]/im;
const COMMIT = /\bgit\b[^|;&\n]*\scommit\b/;
const isShell = t => t === 'Bash' || t === 'PowerShell';
const isEdit = t => /^(Edit|MultiEdit|Write|NotebookEdit)$/.test(t || '');
const base = f => (f || '').split(/[\\/]/).pop();
const short = (s, n = 60) => (s && s.length > n ? s.slice(0, n - 1) + '…' : s);

function describe(e) {
  const t = e.tool || '', f = base(e.file);
  if (t === 'Read') return ['read', f ? `Je lis ${f}` : 'Je lis'];
  if (isEdit(t)) return ['write', f ? `J'écris dans ${f}` : 'J\'écris'];
  if (/^(Grep|Glob|LS|ToolSearch)$/.test(t)) return ['search', 'Je fouille le code'];
  if (/^Web/.test(t)) return ['web', 'Je cherche sur le web'];
  if (/^(Task|Agent)$/.test(t)) return ['think', 'J\'envoie un assistant'];
  if (isShell(t)) {
    if (TEST.test(e.command || '')) return ['test', 'Je lance les tests'];
    if (COMMIT.test(e.command || '')) return ['run', 'Je fais un commit'];
    return ['run', short(e.description) || 'Je lance une commande'];
  }
  if (t.startsWith('mcp__')) return ['web', `J'utilise ${t.split('__')[1].replace(/_/g, ' ')}`];
  return ['think', 'Je bosse'];
}
function permissionText(e) {
  if (e.tool === 'AskUserQuestion') return 'J\'ai une question pour toi !';
  if (e.tool === 'ExitPlanMode') return 'Mon plan est prêt, tu regardes ?';
  if (isShell(e.tool)) return 'Je peux lancer une commande ?';
  if (isEdit(e.tool)) return `Je peux modifier ${base(e.file) || 'un fichier'} ?`;
  return 'J\'ai besoin de ton accord !';
}

// Fin d'un test lancé en fond. ok : true, false, ou null si on ne connaît pas le résultat.
function finish(p, s, id, ok, at) {
  if (!s.jobs.delete(id)) return;
  if (ok !== null) { s.lab = ok ? 'ok' : 'ko'; s.labAt = at; }
  if (ok) gain(p, { xp: 5, snacks: 1 });
  if (s.mode === 'ask' || ok === null) return;
  s.mode = ok ? 'happy' : 'error'; s.at = at;
  s.say = ok ? 'Tests au vert ! +1 paillette' : 'Aïe, un test a cassé';
}
// Repère dans la conversation les avis de fin de tâche de fond.
function notices(text) {
  const out = [];
  for (const m of text.matchAll(/<task-id>([^<]+)<\/task-id>([\s\S]{0,4000}?)<\/task-notification>/g)) {
    const status = /<status>(\w+)/.exec(m[2])?.[1], code = /exit code (\d+)/.exec(m[2])?.[1];
    const ok = status === 'failed' || (code && code !== '0') ? false : status === 'completed' ? true : null;
    out.push({ id: m[1], ok, file: /<output-file>([^<]+)/.exec(m[2])?.[1]?.replace(/\\\\/g, '\\') });
  }
  return out;
}

// Applique un événement. sessions : Map. Renvoie rien, modifie pet et sessions.
function apply(p, sessions, e) {
  if (!e?.event || !e.session) return;
  if (e.event === 'SessionEnd') { sessions.delete(e.session); return; }
  let s = sessions.get(e.session);
  if (!s) sessions.set(e.session, s = { mode: 'idle', say: '', at: e.at, agents: new Set(), tools: 0, files: new Set(), fails: 0, jobs: new Map() });
  if (e.transcript) s.transcript = e.transcript;
  const set = (mode, say) => { s.mode = mode; s.say = say; s.at = e.at; };
  // Les hooks tournent en parallèle : l'annonce de l'outil peut arriver juste après la demande d'accord.
  const late = s.mode === 'ask' && e.event === 'PreToolUse' && e.at - s.at < 1500;

  switch (e.event) {
    case 'SessionStart':
      if (e.source === 'compact') set('think', 'Hein ? On en était où ?');
      else set('hello', 'Coucou, me voilà !');
      break;
    case 'UserPromptSubmit':
      Object.assign(s, { tools: 0, files: new Set(), fails: 0, agents: new Set() });
      set('think', 'Hmm, je réfléchis…');
      break;
    case 'PreToolUse': if (!late) set(...describe(e)); break;
    case 'PostToolUse': {
      s.tools++; s.fails = 0;
      if (isEdit(e.tool) && e.file) s.files.add(e.file);
      gain(p, { xp: 1 });
      const cmd = isShell(e.tool) ? e.command || '' : '';
      if (e.background) {
        if (TEST.test(cmd) && (e.agentName || 'claude') === 'claude') { s.jobs.set(e.task || `?${e.at}`, { at: e.at, command: cmd }); set('test', 'Les tests tournent en fond…'); }
        else set('think', 'Ça tourne en fond, je continue');
      }
      else if (TEST.test(cmd) && e.failed) { s.lab = 'ko'; s.labAt = e.at; set('error', 'Aïe, un test a cassé'); }
      else if (COMMIT.test(cmd)) { gain(p, { xp: 8, snacks: 2 }); set('happy', 'Commit fait ! +2 paillettes'); }
      else if (TEST.test(cmd)) { s.lab = 'ok'; s.labAt = e.at; gain(p, { xp: 5, snacks: 1 }); set('happy', 'Tests au vert ! +1 paillette'); }
      else if (e.agentName === 'cursor') set(...describe(e)); // prévient seulement après coup
      else set('think', s.mode === 'ask' ? 'Merci, je continue' : 'Je réfléchis…');
      break;
    }
    case 'PostToolUseFailure':
      if (e.interrupted) { set('idle', 'Ok, j\'arrête.'); break; }
      s.fails++; if (isShell(e.tool) && TEST.test(e.command || '')) { s.lab = 'ko'; s.labAt = e.at; }
      set('error', s.fails >= 3 ? `${s.fails} ratés de suite, je tourne en rond…`
        : TEST.test(isShell(e.tool) ? e.command || '' : '') ? 'Aïe, un test a cassé' : 'Oups, ça a planté');
      break;
    case 'PermissionRequest': set('ask', permissionText(e)); break;
    case 'Notification':
      if (e.notification === 'permission_prompt' && s.mode !== 'ask') set('ask', permissionText(e));
      break;
    case 'SubagentStart': s.agents.add(e.agent || `a${e.at}`); s.at = e.at; break;
    case 'SubagentStop': if (e.agent) s.agents.delete(e.agent); else s.agents.clear(); s.at = e.at; break;
    case 'PreCompact': set('nap', 'Je range ma mémoire…'); break;
    case 'Stop': {
      s.agents.clear();
      // Claude Code liste ici ce qui tourne encore : un test absent de la liste est terminé.
      if (e.tasks) for (const [id, j] of s.jobs) if (!e.tasks.some(t => t.id === id || t.command === j.command)) finish(p, s, id, null, e.at);
      if (s.tools) gain(p, { xp: 2 });
      if (e.interrupted) { set('idle', 'Ok, j\'arrête.'); break; }
      const n = s.files.size;
      set('done', n ? `Fini ! ${n} fichier${n > 1 ? 's' : ''} modifié${n > 1 ? 's' : ''}, tu relis ?` : 'Et voilà !');
      break;
    }
  }
}

// Un état ne dure pas éternellement (interruption avec Échap = aucun événement).
const JOB_LIFE = 45 * MIN;
const LIFE = { test: 30 * MIN, ask: 20 * MIN, error: 2 * MIN, happy: 2 * MIN, done: 5 * MIN, hello: 15000, think: 4 * MIN, nap: 5 * MIN };
const RANK = { ask: 5, error: 3, happy: 3, read: 3, write: 3, search: 3, web: 3, run: 3, test: 3, think: 3, nap: 3, done: 2, hello: 2, idle: 0 };
const BUSY = new Set(['error', 'happy', 'read', 'write', 'search', 'web', 'run', 'test', 'think', 'nap']);

function display(p, sessions, now) {
  let best = null, tests = 0, lab = null, minis = 0, active = 0, lastSeen = 0;
  for (const [id, s] of sessions) {
    if (now - s.at > 6 * HOUR) { sessions.delete(id); continue; }
    lastSeen = Math.max(lastSeen, s.at);
    if (s.mode !== 'idle' && now - s.at > (LIFE[s.mode] || 12 * MIN)) { s.mode = 'idle'; s.agents.clear(); }
    for (const [k, j] of s.jobs) if (now - j.at > JOB_LIFE) s.jobs.delete(k);
    tests += s.jobs.size;
    if (s.lab && now - s.labAt < 25000) lab = s.lab;
    minis += s.agents.size;
    if (BUSY.has(s.mode) || s.mode === 'ask') active++;
    if (!best || RANK[s.mode] > RANK[best.mode] || (RANK[s.mode] === RANK[best.mode] && s.at > best.at)) best = s;
  }
  let mode = best?.mode || 'idle', say = best && now - best.at < 5 * MIN ? best.say : '';
  if (mode === 'test' && best.say.includes('en fond') && !tests) { mode = 'think'; say = 'Je réfléchis…'; }
  if (tests && ['idle', 'done', 'hello'].includes(mode)) { mode = 'test'; say = 'Les tests tournent en fond…'; }
  if (tests || mode === 'test') lab = 'run';
  if (mode === 'idle' && lastSeen && now - lastSeen > 10 * MIN) { mode = 'sleep'; say = ''; }
  const level = levelOf(p.xp);
  return {
    mode, say, tests, lab, minis: Math.min(minis, 4), active, name: p.name, level, stage: stageOf(level),
    progress: (p.xp - xpFor(level)) / (xpFor(level + 1) - xpFor(level)),
    snacks: Math.floor(p.snacks)
  };
}
function seen(sessions) { for (const s of sessions.values()) if (s.mode === 'ask') s.mode = 'idle'; }

module.exports = { finish, notices, FAIL, newPet, tick, act, apply, display, seen, levelOf, xpFor, stageOf, describe, TEST, COMMIT };

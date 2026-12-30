// Ajoute / retire nos hooks dans la configuration de chaque agent, sans toucher au reste.
const fs = require('fs'), path = require('path'), os = require('os');
const MARK = /[\\/]\.bidule[\\/]hook\.(js|ps1)/;
const home = (env, dir) => process.env[env] || path.join(os.homedir(), dir);

// shape : nested = { hooks: { Ev: [{ hooks: [h] }] } }, flat = { version, hooks: { Ev: [h] } }, own = un fichier rien qu'à nous
const AGENTS = {
  claude: { label: 'Claude Code', dir: () => home('CLAUDE_CONFIG_DIR', '.claude'), file: 'settings.json', shape: 'nested', extra: { async: true, timeout: 10 },
    events: ['SessionStart', 'SessionEnd', 'UserPromptSubmit', 'PreToolUse', 'PostToolUse', 'PostToolUseFailure', 'PermissionRequest', 'Notification', 'SubagentStart', 'SubagentStop', 'PreCompact', 'Stop'] },
  codex: { label: 'Codex', dir: () => home('CODEX_HOME', '.codex'), file: 'hooks.json', shape: 'nested', extra: { async: true, timeout: 10 }, note: 'Dans Codex, lance /hooks pour approuver IA Agent Mascott.',
    events: ['SessionStart', 'UserPromptSubmit', 'PreToolUse', 'PermissionRequest', 'PostToolUse', 'PreCompact', 'SubagentStart', 'SubagentStop', 'Stop'] },
  copilot: { label: 'GitHub Copilot', dir: () => home('COPILOT_HOME', '.copilot'), file: path.join('hooks', 'bidule.json'), shape: 'own',
    events: ['SessionStart', 'SessionEnd', 'UserPromptSubmit', 'PreToolUse', 'PostToolUse', 'PostToolUseFailure', 'Notification', 'SubagentStart', 'SubagentStop', 'PreCompact', 'Stop'] },
  gemini: { label: 'Gemini CLI', dir: () => path.join(os.homedir(), '.gemini'), file: 'settings.json', shape: 'nested', extra: { name: 'bidule', timeout: 5000 },
    events: ['SessionStart', 'SessionEnd', 'BeforeAgent', 'BeforeTool', 'AfterTool', 'Notification', 'PreCompress', 'AfterAgent'] },
  // Pas de preToolUse ici : ce hook-là décide des autorisations, on n'y touche pas.
  cursor: { label: 'Cursor', dir: () => path.join(os.homedir(), '.cursor'), file: 'hooks.json', shape: 'flat', extra: { timeout: 5 }, note: 'Cursor ne signale pas les demandes d\'accord.',
    events: ['sessionStart', 'sessionEnd', 'beforeSubmitPrompt', 'postToolUse', 'postToolUseFailure', 'preCompact', 'stop'] }
};
const fileOf = id => path.join(AGENTS[id].dir(), AGENTS[id].file);
const present = id => fs.existsSync(AGENTS[id].dir());
const isOurs = h => typeof h?.command === 'string' && MARK.test(h.command);

function read(file) {
  if (!fs.existsSync(file)) return {};
  const text = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  if (!text.trim()) return {};
  const s = JSON.parse(text);
  if (!s || typeof s !== 'object' || Array.isArray(s)) throw new Error('format inattendu');
  return s;
}
function without(settings) {
  const s = structuredClone(settings);
  for (const [ev, groups] of Object.entries(s.hooks || {})) {
    if (!Array.isArray(groups)) continue;
    const kept = groups.map(g => {
      if (isOurs(g)) return null;
      if (!Array.isArray(g?.hooks) || !g.hooks.some(isOurs)) return g;
      const hooks = g.hooks.filter(h => !isOurs(h));
      return hooks.length ? { ...g, hooks } : null;
    }).filter(Boolean);
    if (kept.length) s.hooks[ev] = kept; else if (groups.length) delete s.hooks[ev];
  }
  if (s.hooks && !Object.keys(s.hooks).length) delete s.hooks;
  return s;
}
function withHooks(settings, command, id = 'claude') {
  const a = AGENTS[id], s = without(settings);
  if (a.shape === 'flat' && s.version === undefined) s.version = 1;
  s.hooks = s.hooks || {};
  for (const ev of a.events) {
    const h = a.shape === 'flat' ? { command, ...a.extra } : { type: 'command', command, ...a.extra };
    (s.hooks[ev] = s.hooks[ev] || []).push(a.shape === 'flat' ? h : { hooks: [h] });
  }
  return s;
}
// Chez Copilot, un hook qui échoue bloque l'outil : on force la réussite, même si Node disparaît.
const ownFile = (command, a) => ({ version: 1, hooks: Object.fromEntries(a.events.map(ev => [ev, [{ type: 'command', bash: `${command} || true`, powershell: `try { $input | ${command} } catch { }; exit 0`, timeoutSec: 5 }]])) });

function save(file, s) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (fs.existsSync(file)) fs.copyFileSync(file, file + '.avant-bidule');
  fs.writeFileSync(file, JSON.stringify(s, null, 2) + '\n');
}
function install(id, command) {
  const file = fileOf(id), a = AGENTS[id];
  if (a.shape === 'own') { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(ownFile(command, a), null, 2) + '\n'); }
  else save(file, withHooks(read(file), command, id));
}
function remove(id) {
  const file = fileOf(id);
  if (!installed(id)) return;
  if (AGENTS[id].shape === 'own') { fs.rmSync(file, { force: true }); return; }
  const s = without(read(file));
  if (AGENTS[id].shape === 'flat' && Object.keys(s).join() === 'version') s.hooks = {};
  save(file, s);
}
function installed(id) {
  const file = fileOf(id);
  if (AGENTS[id].shape === 'own') return fs.existsSync(file);
  try { return Object.values(read(file).hooks || {}).flat().some(g => isOurs(g) || g?.hooks?.some(isOurs)); } catch { return false; }
}
module.exports = { AGENTS, fileOf, present, read, without, withHooks, install, remove, installed };

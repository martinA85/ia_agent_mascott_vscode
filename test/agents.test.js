const test = require('node:test'), assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const E = require('../lib/engine'), H = require('../lib/hooks');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bidule ')); fs.mkdirSync(path.join(dir, 'events')); fs.writeFileSync(path.join(dir, 'alive'), '');
fs.copyFileSync(path.join(__dirname, '../hook/hook.js'), path.join(dir, 'hook.js'));
const send = (agent, d) => {
  const env = { ...process.env }; delete env.CLAUDE_PROJECT_DIR;
  const r = spawnSync('node', [path.join(dir, 'hook.js'), agent], { input: typeof d === 'string' ? d : JSON.stringify(d), encoding: 'utf8', env });
  const f = fs.readdirSync(path.join(dir, 'events')), raw = f.map(n => fs.readFileSync(path.join(dir, 'events', n), 'utf8')); f.forEach(n => fs.unlinkSync(path.join(dir, 'events', n)));
  assert.equal(r.status, 0); assert.equal(r.stderr, ''); assert(!raw.join().includes('SECRET'));
  return { out: r.stdout, e: raw[0] && JSON.parse(raw[0]) };
};
const say = (...evs) => { const p = E.newPet(0), s = new Map(); evs.forEach(e => E.apply(p, s, e)); return E.display(p, s, evs.at(-1).at); };

test('codex', () => {
  const b = { session_id: '1', cwd: '/p' };
  assert.equal(say(send('codex', { ...b, hook_event_name: 'PreToolUse', tool_name: 'apply_patch', tool_input: { command: '*** Begin Patch\n*** Update File: src/a.ts\n+SECRET' } }).e).say, 'J\'écris dans a.ts');
  assert.equal(say(send('codex', { ...b, hook_event_name: 'PermissionRequest', tool_name: 'Bash', tool_input: { command: 'ls' } }).e).mode, 'ask');
  assert.equal(say(send('codex', { ...b, hook_event_name: 'PostToolUse', tool_name: 'Bash', tool_input: { command: 'npm test' }, tool_response: 'Process exited with code 1\nSECRET' }).e).say, 'Aïe, un test a cassé');
  assert.equal(say(send('codex', { ...b, hook_event_name: 'PostToolUse', tool_name: 'Bash', tool_input: { command: 'npm test' }, tool_response: 'Process exited with code 0\n12 passed' }).e).mode, 'happy');
  assert.equal(send('codex', { ...b, hook_event_name: 'Stop' }).out, '');
});
test('gemini : répond toujours du JSON', () => {
  const b = { session_id: '1', cwd: '/p' };
  const r = send('gemini', { ...b, hook_event_name: 'BeforeTool', tool_name: 'read_file', tool_input: { file_path: '/p/b.py' } }); assert.equal(r.out, '{}'); assert.equal(say(r.e).say, 'Je lis b.py');
  assert.equal(send('gemini', { ...b, hook_event_name: 'BeforeAgent', prompt: 'SECRET' }).e.event, 'UserPromptSubmit');
  assert.equal(say(send('gemini', { ...b, hook_event_name: 'Notification', notification_type: 'ToolPermission', message: 'SECRET' }).e).mode, 'ask');
  assert.equal(say(send('gemini', { ...b, hook_event_name: 'AfterTool', tool_name: 'run_shell_command', tool_input: { command: 'pytest' }, tool_response: { llmContent: 'Exit Code: 1\n2 failed' } }).e).mode, 'error');
  assert.equal(say(send('gemini', { ...b, hook_event_name: 'AfterAgent', prompt_response: 'SECRET' }).e).mode, 'done');
});
test('copilot', () => {
  const b = { session_id: '1', cwd: '/p', timestamp: 'x' };
  assert.equal(say(send('copilot', { ...b, hook_event_name: 'PreToolUse', tool_name: 'Bash', tool_input: '{"command":"npx vitest"}' }).e).mode, 'test');
  assert.equal(say(send('copilot', { sessionId: '1', cwd: '/p', hook_event_name: 'Notification', notification_type: 'permission_prompt', message: 'x' }).e).mode, 'ask');
  assert.equal(say(send('copilot', { ...b, hook_event_name: 'PostToolUse', tool_name: 'Bash', tool_input: { command: 'git commit -m x' }, tool_result: { result_type: 'success', text_result_for_llm: 'ok <exited with exit code 0>' } }).e).say, 'Commit fait ! +2 paillettes');
});
test('cursor : laisse passer les prompts, comprend les chemins Windows', () => {
  const b = { conversation_id: '1', workspace_roots: ['/c:/dev/app'], cursor_version: '3' };
  const r = send('cursor', { ...b, hook_event_name: 'beforeSubmitPrompt', prompt: 'SECRET' }); assert.equal(r.out, '{"continue":true}'); assert.equal(r.e.cwd, 'c:/dev/app');
  assert.equal(say(send('cursor', { ...b, hook_event_name: 'postToolUse', tool_name: 'Read', tool_input: { path: 'x/c.go' }, tool_output: '{}' }).e).say, 'Je lis c.go');
  assert.equal(say(send('cursor', { ...b, hook_event_name: 'postToolUse', tool_name: 'Shell', tool_input: { command: 'npm test' }, tool_output: '{"exitCode":1,"stdout":"SECRET"}' }).e).mode, 'error');
  assert.equal(send('claude', { ...b, hook_event_name: 'stop' }).e, undefined);
});
test('entrée illisible, événement inconnu, VS Code fermé : silence et succès', () => {
  assert.equal(send('codex', 'pas du json').e, undefined); assert.equal(send('gemini', { hook_event_name: 'AfterModel', session_id: '1' }).e, undefined);
  fs.utimesSync(path.join(dir, 'alive'), 1, 1); const r = send('cursor', { conversation_id: '1', hook_event_name: 'beforeSubmitPrompt' }); assert.equal(r.e, undefined); assert.equal(r.out, '{"continue":true}'); fs.writeFileSync(path.join(dir, 'alive'), '');
});
test('configuration : ajout et retrait sans dégât chez chaque agent', () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'h')), keep = { ...process.env };
  for (const k of ['CLAUDE_CONFIG_DIR', 'CODEX_HOME', 'COPILOT_HOME']) delete process.env[k]; process.env.HOME = process.env.USERPROFILE = home;
  const mine = { claude: { model: 'x' }, codex: { hooks: { Stop: [{ hooks: [{ type: 'command', command: 'say ok' }] }] } }, gemini: { theme: 'y' }, cursor: { version: 1, hooks: { stop: [{ command: './a.sh' }] } } };
  for (const id of Object.keys(H.AGENTS)) {
    const f = H.fileOf(id); if (mine[id]) { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(mine[id])); }
    assert(!H.installed(id)); H.install(id, `node "${home}/.bidule/hook.js" ${id}`); H.install(id, `node "${home}/.bidule/hook.js" ${id}`); assert(H.installed(id), id);
    const s = H.read(f); for (const ev of H.AGENTS[id].events) assert.equal(JSON.stringify(s.hooks[ev]).match(/hook\.js/g).length, id === 'copilot' ? 2 : 1);
    H.remove(id); assert(!H.installed(id)); if (mine[id]) assert.deepEqual(H.read(f), mine[id]); else assert(!fs.existsSync(f));
  }
  process.env = keep;
});
test('copilot : le hook réussit même si le script a disparu', () => {
  const s = H.AGENTS.copilot; assert(s); const home = fs.mkdtempSync(path.join(os.tmpdir(), 'c')); process.env.COPILOT_HOME = home;
  H.install('copilot', 'node "/nulle/part/.bidule/hook.js" copilot'); const h = H.read(H.fileOf('copilot')).hooks.PreToolUse[0]; delete process.env.COPILOT_HOME;
  if (process.platform !== 'win32') assert.equal(spawnSync('sh', ['-c', h.bash]).status, 0);
});

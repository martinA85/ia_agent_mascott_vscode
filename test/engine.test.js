const test = require('node:test'), assert = require('assert'), E = require('../lib/engine'), H = require('../lib/hooks');
const run = (evs, p = E.newPet(0)) => { const s = new Map(); let at = 0; for (const e of evs) E.apply(p, s, { session: 'a', at: at += 2000, ...e }); return { p, s, d: E.display(p, s, at) }; };

test('tour complet : travail puis fini', () => {
  const pre = [{ event: 'UserPromptSubmit' }, { event: 'PreToolUse', tool: 'Edit', file: 'C:\\x\\a.ts' }];
  assert.equal(run(pre).d.say, 'J\'écris dans a.ts');
  assert.match(run([...pre, { event: 'PostToolUse', tool: 'Edit', file: 'C:\\x\\a.ts' }, { event: 'Stop' }]).d.say, /1 fichier modifié,/);
});
test('la demande d\'accord survit à un PreToolUse en retard, puis se lève', () => {
  const p = E.newPet(0), s = new Map(), ev = (event, at) => E.apply(p, s, { event, at, session: 'a', tool: 'Bash' });
  ev('PermissionRequest', 1000); ev('PreToolUse', 1100);
  assert.equal(E.display(p, s, 1200).mode, 'ask');
  ev('PostToolUse', 9000); assert.equal(E.display(p, s, 9001).mode, 'think');
});
test('tests, commits, échecs', () => {
  assert.equal(run([{ event: 'PostToolUse', tool: 'Bash', command: 'npm test' }]).p.snacks, 6);
  assert.equal(run([{ event: 'PostToolUse', tool: 'Bash', command: 'git add . && git commit -m x' }]).p.snacks, 7);
  assert.equal(run([{ event: 'PostToolUse', tool: 'Bash', command: 'git log' }]).p.snacks, 5);
  assert.match(run(Array(3).fill({ event: 'PostToolUseFailure', tool: 'Bash' })).d.say, /rond/);
  assert.equal(run([{ event: 'PostToolUseFailure', tool: 'Bash', interrupted: true }]).d.mode, 'idle');
});
const BG = { event: 'PostToolUse', tool: 'Bash', command: 'npm test', background: true, task: 'b1' };
test('tests en fond : pas de victoire avant la fin, et ça survit à la fin de tour', () => {
  const { p, s, d } = run([BG, { event: 'Stop', tasks: [{ id: 'b1' }] }]);
  assert.equal(p.snacks, 5); assert.equal(d.mode, 'test'); assert.equal(d.lab, 'run');
  E.finish(p, s.get('a'), 'b1', true, 9000);
  const r = E.display(p, s, 9001); assert.equal(r.mode, 'happy'); assert.equal(r.lab, 'ok'); assert.equal(p.snacks, 6);
  E.finish(p, s.get('a'), 'b1', true, 9002); assert.equal(p.snacks, 6);
});
test('tests en fond : disparus de la liste = terminés sans verdict', () => {
  const { p, d } = run([BG, { event: 'Stop', tasks: [] }]); assert.equal(d.tests, 0); assert.equal(d.mode, 'done'); assert.equal(p.snacks, 5);
});
test('tests en fond : le travail et les demandes d\'accord restent prioritaires', () => {
  assert.equal(run([BG, { event: 'PreToolUse', tool: 'Read' }]).d.mode, 'read');
  const { p, s } = run([BG, { event: 'PermissionRequest', tool: 'Bash' }]); E.finish(p, s.get('a'), 'b1', false, 5000);
  assert.equal(E.display(p, s, 5001).mode, 'ask');
});
test('avis de fin', () => {
  const n = (st, c) => JSON.stringify({ content: `<task-notification>\n<task-id>b1</task-id>\n<output-file>C:\\t\\b1.output</output-file>\n<status>${st}</status>\n<summary>Background command "x" (exit code ${c})</summary>\n</task-notification>` });
  assert.deepEqual(E.notices(n('completed', 0)), [{ id: 'b1', ok: true, file: 'C:\\t\\b1.output' }]);
  assert.equal(E.notices(n('completed', 1))[0].ok, false); assert.equal(E.notices(n('failed', 1))[0].ok, false);
});
test('repère les tests et leurs échecs', () => {
  for (const c of ['npx vitest run', 'npm run test:unit', 'python -m unittest', 'node --test test/', './odoo-bin -d x --test-enable', 'cd a && pytest -q']) assert(E.TEST.test(c), c);
  for (const c of ['cat test.js', 'git status']) assert(!E.TEST.test(c), c);
  for (const o of ['Tests: 2 failed, 10 passed', '# fail 1', 'FAILED (failures=3)']) assert(E.FAIL.test(o), o);
  for (const o of ['10 passed, 0 failed', '# fail 0', '0 failed, 0 error(s)']) assert(!E.FAIL.test(o), o);
});
test('la priorité va à la session qui attend', () => {
  const { d } = run([{ event: 'PermissionRequest', session: 'b', tool: 'Bash' }, { event: 'PreToolUse', tool: 'Read' }]);
  assert.equal(d.mode, 'ask'); assert.equal(d.active, 2);
});
test('trois semaines d\'absence : tout va bien, et les paillettes reviennent', () => {
  const p = E.newPet(0); p.snacks = 0; E.tick(p, 21 * 864e5);
  assert.equal(p.snacks, 3); assert.equal(E.display(p, new Map(), p.last).mode, 'idle');
});
test('un ancien compagnon (avec jauges à zéro) reste utilisable', () => {
  const p = { ...E.newPet(0), food: 0, mood: 0, energy: 0 }; assert(E.act(p, 'play').ok && E.act(p, 'train').ok && E.act(p, 'feed').ok);
});
test('s\'entraîner en boucle ne fait pas grimper le niveau', () => {
  const p = E.tick(E.newPet(0), 36e5); for (let i = 0; i < 50; i++) E.act(p, 'train'); assert.equal(p.xp, 6);
});
test('niveaux', () => { assert.equal(E.levelOf(0), 1); for (let l = 2; l < 30; l++) { assert.equal(E.levelOf(E.xpFor(l)), l); assert.equal(E.levelOf(E.xpFor(l) - 1), l - 1); } });
test('hooks : ajout répétable et retrait sans dégât', () => {
  const user = { model: 'opus', hooks: { Stop: [{ hooks: [{ type: 'command', command: 'say fini' }] }] } };
  const cmd = 'node "C:/Users/m/.bidule/hook.js"', once = H.withHooks(user, cmd);
  assert.deepEqual(H.withHooks(once, cmd), once);
  assert.equal(once.hooks.Stop.length, 2);
  assert.deepEqual(H.without(once), user); assert.deepEqual(H.without(H.withHooks({}, cmd)), {});
});

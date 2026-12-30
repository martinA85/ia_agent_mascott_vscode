const vscode = require('vscode');
const fs = require('fs'), path = require('path'), os = require('os');
const { execFile } = require('child_process');
const E = require('./lib/engine'), H = require('./lib/hooks'), THEMES = require('./lib/themes');

const HOME = path.join(os.homedir(), '.bidule');
const EVENTS = path.join(HOME, 'events'), ALIVE = path.join(HOME, 'alive'), PET = path.join(HOME, 'pet.json');
const ICON = { test: '$(beaker)', ask: '$(bell-dot)', error: '$(warning)', done: '$(check)', happy: '$(heart)', sleep: '$(moon)', nap: '$(moon)', idle: '$(smiley)', hello: '$(smiley)', sad: '$(smiley)' };
const norm = p => { const n = path.resolve(p); return process.platform === 'win32' ? n.toLowerCase() : n; };

function activate(ctx) {
  fs.mkdirSync(EVENTS, { recursive: true });
  const sessions = new Map();
  let view = null, demo = null, flash = null;

  // L'avatar est partagé par toutes les fenêtres : on relit le fichier avant chaque changement.
  let cache = null;
  const load = () => {
    try { cache = { ...E.newPet(Date.now()), ...JSON.parse(fs.readFileSync(PET, 'utf8')) }; }
    catch { cache = cache || E.newPet(Date.now()); }
    return cache;
  };
  const change = fn => {
    const p = E.tick(load(), Date.now());
    const r = fn && fn(p);
    try { const t = `${PET}.${process.pid}`; fs.writeFileSync(t, JSON.stringify(p)); fs.renameSync(t, PET); } catch { /* au prochain tour */ }
    return r;
  };

  const mine = e => {
    if (sessions.has(e.session)) return true;
    const roots = vscode.workspace.workspaceFolders || [];
    if (!e.cwd) return false;
    const c = norm(e.cwd);
    return roots.some(f => { const r = norm(f.uri.fsPath); return c === r || c.startsWith(r.endsWith(path.sep) ? r : r + path.sep); });
  };
  const collect = () => {
    let names; try { names = fs.readdirSync(EVENTS); } catch { return; }
    const got = [];
    for (const n of names) {
      const f = path.join(EVENTS, n), old = Date.now() - parseInt(n, 10) > 30000;
      try {
        if (n.endsWith('.json')) {
          const e = JSON.parse(fs.readFileSync(f, 'utf8'));
          if (mine(e)) { fs.unlinkSync(f); got.push(e); continue; } // l'effacement vaut réservation
        }
        if (old) fs.unlinkSync(f);
      } catch { if (old) fs.rm(f, { force: true }, () => {}); }
    }
    if (!got.length) return;
    got.sort((a, b) => a.at - b.at);
    change(p => got.forEach(e => E.apply(p, sessions, e)));
    render();
  };

  // Fin des tests de fond : aucun hook ne la signale, mais elle est notée dans le fichier de la conversation.
  const tail = (file, from) => {
    const fd = fs.openSync(file, 'r');
    try {
      const size = fs.fstatSync(fd).size, start = Math.max(0, Math.min(from ?? size - 65536, size), size - 4194304);
      const buf = Buffer.alloc(size - start); fs.readSync(fd, buf, 0, buf.length, start);
      return { text: buf.toString('utf8'), size };
    } finally { fs.closeSync(fd); }
  };
  const watchJobs = () => {
    const done = [];
    for (const s of sessions.values()) {
      if (!s.jobs.size || !s.transcript) { s.seek = undefined; continue; }
      try {
        const r = tail(s.transcript, s.seek === undefined ? undefined : Math.max(0, s.seek - 8192)); // petit recouvrement : une ligne peut être à moitié écrite
        s.seek = r.size;
        for (const n of E.notices(r.text)) {
          if (!s.jobs.has(n.id)) continue;
          if (n.ok && n.file) try { if (E.FAIL.test(tail(n.file, fs.statSync(n.file).size - 8192).text)) n.ok = false; } catch { /* sortie déjà effacée */ }
          done.push([s, n]);
        }
      } catch { /* conversation illisible : la fin de tour prendra le relais */ }
    }
    if (done.length) { change(p => done.forEach(([s, n]) => E.finish(p, s, n.id, n.ok, Date.now()))); render(); }
  };

  const status = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 50);
  status.command = 'bidule.view.focus'; status.show();

  const theme = () => { const k = (cache || load()).theme; return Object.hasOwn(THEMES, k) ? k : 'aquarium'; };
  const setTheme = id => { change(p => { p.theme = id; }); render(); };
  function render() {
    const s = demo ? { ...demo } : E.display(cache || load(), sessions, Date.now());
    if (flash && Date.now() < flash.until) { if (s.mode !== 'ask') Object.assign(s, { mode: flash.mode, say: flash.say }); }
    if (s.say) s.say = THEMES[theme()].words.reduce((a, [from, to]) => a.replace(from, to), s.say);
    status.text = `${ICON[s.mode] || '$(sync~spin)'} ${s.name}${s.tests && s.mode !== 'test' ? ' $(beaker)' : ''}`;
    status.tooltip = s.say || `${s.name}, niveau ${s.level}`;
    status.backgroundColor = s.mode === 'ask' ? new vscode.ThemeColor('statusBarItem.warningBackground') : undefined;
    view?.webview.postMessage({ type: 'state', state: { ...s, theme: theme(), connected: linked } });
  }

  function sprites(webview) {
    const dir = vscode.workspace.getConfiguration('bidule').get('spritesFolder');
    const out = {};
    if (dir) for (const k of ['idle', 'work', 'ask', 'error', 'done', 'sleep']) {
      const x = ['gif', 'png', 'webp'].map(e => path.join(dir, `${k}.${e}`)).find(f => fs.existsSync(f));
      if (x) out[k] = String(webview.asWebviewUri(vscode.Uri.file(x)));
    }
    return out.idle ? out : null;
  }
  function html(webview) {
    const u = f => webview.asWebviewUri(vscode.Uri.joinPath(ctx.extensionUri, 'media', f));
    const data = JSON.stringify(sprites(webview)).replace(/</g, '\\u003c');
    const nonce = require('crypto').randomBytes(16).toString('hex');
    return fs.readFileSync(path.join(ctx.extensionPath, 'media', 'view.html'), 'utf8')
      .replace(/\{\{(\w+)\}\}/g, (_, k) => ({ csp: webview.cspSource, nonce, css: u('view.css'), sprites: u('sprites.js'), land: u('land.js'), js: u('view.js'), custom: data })[k]);
  }
  const setup = v => {
    const dir = vscode.workspace.getConfiguration('bidule').get('spritesFolder');
    v.webview.options = { enableScripts: true, localResourceRoots: [vscode.Uri.joinPath(ctx.extensionUri, 'media'), ...(dir ? [vscode.Uri.file(dir)] : [])] };
    v.webview.html = html(v.webview);
  };

  const act = a => {
    if (a === 'pet') E.seen(sessions);
    const r = change(p => E.act(p, a));
    flash = { mode: r.ok ? { feed: 'eat', play: 'play', train: 'train', pet: 'love' }[a] : 'no', say: r.say, until: Date.now() + 2800 };
    render(); setTimeout(render, 2850);
  };

  const findNode = () => new Promise(ok => execFile('node', ['-v'], { timeout: 8000, windowsHide: true }, err => ok(!err)));
  const ids = Object.keys(H.AGENTS);
  let linked = ids.some(H.installed);
  async function connect() {
    const picks = await vscode.window.showQuickPick(ids.map(id => ({
      id, label: H.AGENTS[id].label, picked: H.installed(id) || (!linked && H.present(id)),
      description: H.installed(id) ? 'branché' : H.present(id) ? 'détecté' : 'non détecté', detail: H.fileOf(id)
    })), { canPickMany: true, title: 'Quels agents IA Agent Mascott doit-il suivre ?', placeHolder: 'Des hooks sont ajoutés dans ces fichiers. L\'original est copié à côté, tes autres réglages ne bougent pas.' });
    if (!picks) return;
    const want = new Set(picks.map(p => p.id)), node = await findNode(), ok = [], notes = [], bad = [];
    try { copyHooks(); } catch (err) { vscode.window.showErrorMessage(`Impossible de préparer IA Agent Mascott : ${err.message}`); return; }
    for (const id of ids) {
      const { label, note } = H.AGENTS[id];
      try {
        if (!want.has(id)) { H.remove(id); continue; }
        const p = f => path.join(HOME, f).replace(/\\/g, '/'); // même commande valable dans Git Bash et PowerShell
        if (node) H.install(id, `node "${p('hook.js')}" ${id}`);
        else if (id === 'claude' && process.platform === 'win32') H.install(id, `powershell -NoProfile -ExecutionPolicy Bypass -File "${p('hook.ps1')}"`);
        else throw new Error('Node.js est introuvable dans le PATH');
        ok.push(label); if (note) notes.push(note);
      } catch (err) { bad.push(`${label} : ${err.message}`); }
    }
    linked = ids.some(H.installed); render();
    if (bad.length) vscode.window.showErrorMessage(`Pas modifié. ${bad.join(' ; ')}`);
    if (ok.length) vscode.window.showInformationMessage(`IA Agent Mascott suit ${ok.join(', ')}. ${notes.join(' ')} S'il ne réagit pas, relance ta session.`.replace(/ +/g, ' '));
  }
  function disconnect() {
    const bad = [];
    for (const id of ids) try { H.remove(id); } catch (err) { bad.push(`${H.AGENTS[id].label} : ${err.message}`); }
    linked = ids.some(H.installed); sessions.clear(); render();
    if (bad.length) vscode.window.showErrorMessage(`Impossible de débrancher ${bad.join(' ; ')}`);
    else vscode.window.showInformationMessage('IA Agent Mascott ne suit plus aucun agent.');
  }
  const copyHooks = () => { for (const f of ['hook.js', 'hook.ps1']) fs.copyFileSync(path.join(ctx.extensionPath, 'hook', f), path.join(HOME, f)); };

  async function rename() {
    const n = await vscode.window.showInputBox({ prompt: 'Son nom', value: load().name, validateInput: v => (v.trim() && v.length <= 20 ? null : 'Entre 1 et 20 caractères') });
    if (n) { change(p => { p.name = n.trim(); }); render(); }
  }
  async function pickTheme() {
    const now = theme();
    const r = await vscode.window.showQuickPick(Object.entries(THEMES).map(([id, k]) => ({ id, label: k.label, detail: k.detail, description: id === now ? 'actuel' : '' })), { placeHolder: 'Quel décor ?' });
    if (r) setTheme(r.id);
  }
  let demoTimer;
  function runDemo() {
    vscode.commands.executeCommand('bidule.view.focus');
    clearTimeout(demoTimer);
    const steps = [['think', 'Hmm, je réfléchis…'], ['read', 'Je lis panier.ts'], ['write', 'J\'écris dans panier.ts'], ['ask', 'Je peux lancer une commande ?'],
      ['test', 'Les tests tournent en fond…', 0, 'run'], ['error', 'Aïe, un test a cassé', 0, 'ko'], ['think', 'J\'envoie un assistant', 3], ['happy', 'Tests au vert ! +1 paillette', 0, 'ok'], ['nap', 'Je range ma mémoire…'], ['done', 'Fini ! 2 fichiers modifiés, tu relis ?']];
    const next = i => {
      demo = i < steps.length ? { ...E.display(load(), new Map(), Date.now()), mode: steps[i][0], say: steps[i][1], minis: steps[i][2] || 0, lab: steps[i][3] } : null;
      render(); if (demo) demoTimer = setTimeout(next, 2800, i + 1);
    };
    next(0);
  }

  const beat = () => { try { fs.writeFileSync(ALIVE, ''); } catch { /* tant pis */ } };
  beat();
  if (linked) try { copyHooks(); } catch { /* garde l'ancienne version */ }
  const timers = [setInterval(collect, 400), setInterval(watchJobs, 1000), setInterval(beat, 15000), setInterval(() => { change(); render(); }, 20000)];
  // Reprend le choix fait en 0.6, quand le thème était un réglage VS Code.
  const old = vscode.workspace.getConfiguration('bidule').get('theme');
  let raw = {}; try { raw = JSON.parse(fs.readFileSync(PET, 'utf8')); } catch { /* premier lancement */ }
  change(p => { if (!raw.theme && Object.hasOwn(THEMES, old)) p.theme = old; }); render();

  ctx.subscriptions.push(status,
    vscode.window.registerWebviewViewProvider('bidule.view', {
      resolveWebviewView(v) {
        view = v;
        v.onDidDispose(() => { if (view === v) view = null; });
        v.webview.onDidReceiveMessage(m => {
          if (m.type === 'ready') render();
          else if (m.type === 'connect') connect();
          else if (m.type === 'theme') { const all = Object.keys(THEMES); setTheme(all[(all.indexOf(theme()) + 1) % all.length]); }
          else if (m.type === 'act') act(m.action);
        });
        setup(v);
      }
    }),
    vscode.commands.registerCommand('bidule.connect', connect),
    vscode.commands.registerCommand('bidule.disconnect', disconnect),
    vscode.commands.registerCommand('bidule.rename', rename),
    vscode.commands.registerCommand('bidule.theme', pickTheme),
    vscode.commands.registerCommand('bidule.demo', runDemo),
    vscode.workspace.onDidChangeConfiguration(e => { if (e.affectsConfiguration('bidule') && view) setup(view); }),
    { dispose: () => { timers.forEach(clearInterval); clearTimeout(demoTimer); } });
}
module.exports = { activate, deactivate() {} };

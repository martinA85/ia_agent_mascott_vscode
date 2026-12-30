// Lancé par l'agent à chaque événement : node hook.js <agent>
// Traduit l'événement dans un vocabulaire commun et dépose un mini-résumé que l'extension lit puis efface.
// Ne garde ni les prompts, ni le contenu des fichiers, ni la sortie des outils. N'autorise ni ne bloque jamais rien.
const fs = require('fs'), path = require('path');
const dir = __dirname, at = Date.now(), agent = process.argv[2] || 'claude';

const EVENT = {
  sessionstart: 'SessionStart', sessionend: 'SessionEnd', notification: 'Notification', permissionrequest: 'PermissionRequest',
  userpromptsubmit: 'UserPromptSubmit', beforeagent: 'UserPromptSubmit', beforesubmitprompt: 'UserPromptSubmit',
  pretooluse: 'PreToolUse', beforetool: 'PreToolUse', posttooluse: 'PostToolUse', aftertool: 'PostToolUse', posttoolusefailure: 'PostToolUseFailure',
  subagentstart: 'SubagentStart', subagentstop: 'SubagentStop', precompact: 'PreCompact', precompress: 'PreCompact', stop: 'Stop', afteragent: 'Stop'
};
const TOOL = [
  [/^(bash|powershell|shell|run_shell_command|exec_command)$/i, 'Bash'], [/^(read|read_file|read_many_files|view)$/i, 'Read'],
  [/^(edit|multiedit|write|write_file|replace|create|delete|notebookedit|str_replace_editor|apply_patch)$/i, 'Edit'],
  [/^(grep|rg|glob|ls|grep_search|search_file_content|list_directory)$/i, 'Grep'], [/^(webfetch|web_fetch)$/i, 'WebFetch'], [/^(websearch|web_search|google_web_search)$/i, 'WebSearch'],
  [/^(task|agent|spawn_agent)$/i, 'Agent'], [/^(askuserquestion|ask_user)$/i, 'AskUserQuestion']
];
const toolName = n => { if (!n) return undefined; const hit = TOOL.find(([re]) => re.test(n)); return hit ? hit[1] : n.replace(/^MCP:/, 'mcp__'); };
// Un « npm test | tail » réussit même si les tests cassent : on regarde le bilan, sans le garder.
const FAIL = /\b[1-9]\d* (?:failed|failing|failures?|errors?)\b|\bfail(?:ures?|ed)?\s*[:=]\s*[1-9]|^# fail [1-9]/im;
const EXIT = /(?:exit(?:ed with)?[ _]?code"?:?)\s*[1-9]/i;
const cut = v => (typeof v === 'string' ? v.slice(0, 300) : undefined);
const text = v => (v == null ? '' : typeof v === 'string' ? v : JSON.stringify(v));
const parse = v => { if (typeof v !== 'string') return v || {}; try { return JSON.parse(v) || {}; } catch { return {}; } };

let d = {};
try { d = JSON.parse(fs.readFileSync(0, 'utf8').replace(/^\uFEFF/, '')); } catch { /* rien à lire */ }
let event = EVENT[String(d.hook_event_name || '').toLowerCase()];
// Ces deux agents attendent du JSON : on répond « rien à signaler ».
if (agent === 'gemini') process.stdout.write('{}');
if (agent === 'cursor') process.stdout.write(event === 'UserPromptSubmit' ? '{"continue":true}' : '{}');

try {
  const awake = at - fs.statSync(path.join(dir, 'alive')).mtimeMs < 60000; // VS Code fermé : on n'écrit rien
  const relayed = agent === 'claude' && d.cursor_version; // Cursor peut relire les hooks d'un autre agent : évite les doublons
  const id = d.session_id || d.sessionId || d.conversation_id;
  if (awake && event && id && !relayed) {
    const i = parse(d.tool_input), r = d.tool_response ?? d.tool_output ?? d.tool_result, raw = d.tool_name, tool = toolName(raw), shell = tool === 'Bash';
    const out = text(r).slice(-16000).replace(/\\r?\\n|\\n/g, '\n');
    const patch = /apply_patch/i.test(raw || '') ? /^\*\*\* (?:Update|Add|Delete) File: (.+)$/m.exec(text(i.command || i.patch || i.input))?.[1] : undefined;
    if (event === 'PostToolUse' && (r?.error || agent !== 'claude' && shell && EXIT.test(out))) event = 'PostToolUseFailure';
    const root = agent === 'claude' && process.env.CLAUDE_PROJECT_DIR || d.cwd || (d.workspace_roots || [])[0] || '';
    const summary = {
      at, event, agentName: agent, session: agent === 'claude' ? id : `${agent}:${id}`, agent: d.agent_id || d.agentId, cwd: root.replace(/^\/([a-z]:)/i, '$1'), tool,
      file: cut(i.file_path || i.filePath || i.path || i.notebook_path || patch), command: shell ? cut(i.command) : undefined, description: shell ? cut(i.description) : undefined,
      interrupted: d.is_interrupt || (event === 'Stop' && d.status === 'aborted') || undefined,
      notification: /permission/i.test(d.notification_type || '') ? 'permission_prompt' : d.notification_type, source: d.source, transcript: agent === 'claude' ? d.transcript_path : undefined,
      background: i.run_in_background === true || i.is_background === true || !!r?.backgroundTaskId, task: r?.backgroundTaskId,
      failed: (shell && FAIL.test(out)) || undefined,
      tasks: Array.isArray(d.background_tasks) ? d.background_tasks.map(t => ({ id: t.id, command: cut(t.command) })) : undefined
    };
    const base = path.join(dir, 'events', `${at}-${process.pid}`);
    fs.writeFileSync(base + '.tmp', JSON.stringify(summary), { mode: 0o600 });
    fs.renameSync(base + '.tmp', base + '.json');
  }
} catch { /* un compagnon ne doit jamais gêner l'agent */ }
process.exitCode = 0;

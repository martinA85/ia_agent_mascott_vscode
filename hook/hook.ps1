# Secours Windows quand Node n'est pas installe. Meme role que hook.js.
try {
  $at = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()
  $alive = Get-Item -LiteralPath (Join-Path $PSScriptRoot 'alive') -ErrorAction Stop
  if (([DateTime]::UtcNow - $alive.LastWriteTimeUtc).TotalSeconds -gt 60) { exit 0 }
  $utf8 = New-Object System.Text.UTF8Encoding($false)
  $d = (New-Object System.IO.StreamReader([Console]::OpenStandardInput(), $utf8)).ReadToEnd() | ConvertFrom-Json
  function Cut($v) { if ($v -is [string]) { $v.Substring(0, [Math]::Min(300, $v.Length)) } }
  $i = $d.tool_input
  $cwd = $d.cwd; if ($env:CLAUDE_PROJECT_DIR) { $cwd = $env:CLAUDE_PROJECT_DIR }
  $file = $i.file_path; if (-not $file) { $file = $i.notebook_path }
  $out = @{
    at = $at; event = $d.hook_event_name; session = $d.session_id; agent = $d.agent_id; cwd = $cwd
    tool = $d.tool_name; file = (Cut $file); command = (Cut $i.command); description = (Cut $i.description)
    interrupted = $d.is_interrupt; notification = $d.notification_type; source = $d.source
  }
  $out.transcript = $d.transcript_path
  $out.task = $d.tool_response.backgroundTaskId
  $out.background = [bool]($i.run_in_background -or $out.task)
  if ($null -ne $d.background_tasks) { $out.tasks = @($d.background_tasks | ForEach-Object { @{ id = $_.id; command = (Cut $_.command) } }) }
  $base = Join-Path $PSScriptRoot "events\$at-$PID"
  [System.IO.File]::WriteAllText("$base.tmp", ($out | ConvertTo-Json -Compress -Depth 5), $utf8)
  Move-Item -LiteralPath "$base.tmp" -Destination "$base.json"
} catch { }
exit 0

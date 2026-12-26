(() => {
  const BUNDLE_BASE = '../../../NeoM4trixApps/';
  const DEFAULT_BUNDLE = 'apps.json';
  const STORAGE_KEY = 'neom4trix-4.0.0-state';

  const availableBundles = {
    'apps.json': 'General Applications',
    'games.json': 'Games Bundle',
    '4ndyTools.json': '4ndy Development Tools'
  };

  const state = {
    apps: [],
    windows: [], // {id, title, kind, app, workspace, createdAt}
    activeWindowId: null,
    workspace: 1,
    workspaces: [1, 2, 3, 4],
    layout: 'master',
    gaps: 10,
    theme: 'aurora',
    bundle: DEFAULT_BUNDLE,
    nextId: 1,
  };

  const els = {
    tilingRoot: document.getElementById('tilingRoot'),
    workspaces: document.getElementById('workspaces'),
    activeWindowLabel: document.getElementById('activeWindowLabel'),
    emptyHint: document.getElementById('emptyHint'),
    dockApps: document.getElementById('dockApps'),
    windowCount: document.getElementById('windowCount'),
    layoutName: document.getElementById('layoutName'),
    clock: document.getElementById('clock'),
    cpuStat: document.getElementById('cpuStat'),
    memStat: document.getElementById('memStat'),
    netStat: document.getElementById('netStat'),
    launcherOverlay: document.getElementById('launcherOverlay'),
    launcherInput: document.getElementById('launcherInput'),
    launcherResults: document.getElementById('launcherResults'),
    settingsOverlay: document.getElementById('settingsOverlay'),
    themeSelect: document.getElementById('themeSelect'),
    layoutSelect: document.getElementById('layoutSelect'),
    gapsRange: document.getElementById('gapsRange'),
    bundleInput: document.getElementById('bundleInput'),
    toasts: document.getElementById('toasts'),
    modePill: document.getElementById('modePill'),
  };

  function uid() { return state.nextId++; }
  function save() {
    const data = { layout: state.layout, gaps: state.gaps, theme: state.theme, bundle: state.bundle, workspace: state.workspace };
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch {}
  }
  function loadSaved() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (data.layout) state.layout = data.layout;
      if (typeof data.gaps === 'number') state.gaps = data.gaps;
      if (data.theme) state.theme = data.theme;
      if (data.bundle) state.bundle = String(data.bundle).split('/').pop();
      if (data.workspace) state.workspace = data.workspace;
    } catch {}
  }

  function toast(msg) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    els.toasts.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .2s'; }, 2400);
    setTimeout(() => el.remove(), 2700);
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  function applyTheme() {
    document.body.className = '';
    if (state.theme && state.theme !== 'aurora') document.body.classList.add(`theme-${state.theme}`);
  }
  function applyGaps() {
    document.documentElement.style.setProperty('--gap', state.gaps + 'px');
  }
  function applyLayout() {
    els.tilingRoot.classList.toggle('layout-grid', state.layout === 'grid');
    els.tilingRoot.classList.toggle('layout-stack', state.layout === 'stack');
    els.layoutName.textContent = state.layout;
    els.modePill.textContent = state.layout.toUpperCase();
  }

  function getWorkspaceWindows(ws = state.workspace) {
    return state.windows.filter(w => w.workspace === ws);
  }
  function getActiveWindow() {
    return state.windows.find(w => w.id === state.activeWindowId) || null;
  }

  function setWorkspace(ws) {
    state.workspace = ws;
    const wins = getWorkspaceWindows(ws);
    if (!wins.find(w => w.id === state.activeWindowId)) {
      state.activeWindowId = wins.length ? wins[wins.length - 1].id : null;
    }
    render();
    save();
  }

  function focusWindow(id) {
    const win = state.windows.find(w => w.id === id);
    if (!win) return;
    state.workspace = win.workspace;
    state.activeWindowId = id;
    render();
  }

  function closeWindow(id) {
    const idx = state.windows.findIndex(w => w.id === id);
    if (idx === -1) return;
    const [removed] = state.windows.splice(idx, 1);
    if (state.activeWindowId === id) {
      const wins = getWorkspaceWindows(removed.workspace);
      state.activeWindowId = wins.length ? wins[wins.length - 1].id : null;
    }
    render();
  }

  function moveWindowToWorkspace(id, ws) {
    const win = state.windows.find(w => w.id === id);
    if (!win) return;
    win.workspace = ws;
    toast(`Moved "${win.title}" to workspace ${ws}`);
    if (state.activeWindowId === id) {
      const wins = getWorkspaceWindows(state.workspace);
      state.activeWindowId = wins.length ? wins[wins.length - 1].id : null;
    }
    render();
  }

  function createTerminal() {
    const id = uid();
    const win = { id, title: `terminal ${id}`, kind: 'terminal', app: null, workspace: state.workspace, createdAt: Date.now(), lines: [], history: [], histIndex: -1 };
    win.lines.push({ type: 'success', text: 'NeoM4trix 4.0.0 terminal' });
    win.lines.push({ type: 'muted', text: 'Type "help" for commands. "apps" to list bundle apps.' });
    state.windows.push(win);
    state.activeWindowId = id;
    render();
    focusTerminalInput(id);
    return win;
  }

  function openApp(app) {
    const id = uid();
    const win = { id, title: app.name || app.command || 'app', kind: 'app', app, workspace: state.workspace, createdAt: Date.now() };
    state.windows.push(win);
    state.activeWindowId = id;
    render();
    toast(`Opened ${win.title}`);
    return win;
  }

  function openAppByCommand(cmd) {
    const q = cmd.trim().toLowerCase();
    const app = state.apps.find(a => (a.command || '').toLowerCase() === q || (a.name || '').toLowerCase() === q);
    if (!app) return null;
    return openApp(app);
  }

  function renderWorkspaces() {
    els.workspaces.innerHTML = '';
    state.workspaces.forEach(ws => {
      const btn = document.createElement('button');
      btn.className = 'ws' + (ws === state.workspace ? ' active' : '') + (getWorkspaceWindows(ws).length ? ' has-windows' : '');
      btn.textContent = ws;
      btn.title = `Workspace ${ws}`;
      btn.addEventListener('click', () => setWorkspace(ws));
      els.workspaces.appendChild(btn);
    });
  }

  function render() {
    renderWorkspaces();
    const wins = getWorkspaceWindows();
    els.tilingRoot.innerHTML = '';
    els.tilingRoot.classList.toggle('empty', wins.length === 0);
    els.emptyHint.classList.toggle('hidden', wins.length !== 0);

    wins.forEach((win, index) => {
      const tile = document.createElement('section');
      tile.className = 'tile' + (win.id === state.activeWindowId ? ' active' : '') + (index === 0 && state.layout === 'master' ? ' master' : '');
      tile.dataset.id = String(win.id);
      tile.addEventListener('mousedown', () => { if (state.activeWindowId !== win.id) { state.activeWindowId = win.id; render(); } });

      const head = document.createElement('div');
      head.className = 'tile-head';
      head.innerHTML = `
        <div class="tile-title">
          <span class="tile-dot"></span>
          <span class="tile-name">${escapeHtml(win.title)}</span>
          <span class="tile-sub">${win.kind === 'terminal' ? 'term' : 'app'} • ws ${win.workspace}</span>
        </div>
        <div class="tile-actions">
          <button class="tile-btn" data-act="promote" title="Make master">◧</button>
          <button class="tile-btn close" data-act="close" title="Close">✕</button>
        </div>`;
      head.querySelector('[data-act="close"]').addEventListener('click', (e) => { e.stopPropagation(); closeWindow(win.id); });
      head.querySelector('[data-act="promote"]').addEventListener('click', (e) => { e.stopPropagation(); promoteWindow(win.id); });
      tile.appendChild(head);

      const body = document.createElement('div');
      body.className = 'tile-body';
      if (win.kind === 'terminal') {
        body.appendChild(renderTerminal(win));
      } else {
        body.appendChild(renderApp(win));
      }
      tile.appendChild(body);
      els.tilingRoot.appendChild(tile);
    });

    renderDock(wins);
    const active = getActiveWindow();
    els.activeWindowLabel.textContent = active ? active.title : 'Desktop';
    els.windowCount.textContent = `${wins.length} window${wins.length === 1 ? '' : 's'}`;
    applyLayout();
  }

  function promoteWindow(id) {
    const ws = state.workspace;
    const idx = state.windows.findIndex(w => w.id === id && w.workspace === ws);
    if (idx <= 0) return;
    const [win] = state.windows.splice(idx, 1);
    // insert before first window of this workspace
    const firstWsIdx = state.windows.findIndex(w => w.workspace === ws);
    state.windows.splice(firstWsIdx === -1 ? 0 : firstWsIdx, 0, win);
    state.activeWindowId = id;
    render();
  }

  function renderDock(wins) {
    els.dockApps.innerHTML = '';
    wins.forEach(win => {
      const b = document.createElement('button');
      b.className = 'dock-pill' + (win.id === state.activeWindowId ? ' active' : '');
      b.textContent = win.title;
      b.addEventListener('click', () => focusWindow(win.id));
      els.dockApps.appendChild(b);
    });
  }
  function renderTerminal(win) {
    const wrap = document.createElement('div');
    wrap.className = 'terminal';

    const out = document.createElement('div');
    out.className = 'term-output';
    win.lines.forEach(line => {
      const p = document.createElement('div');
      p.className = 'term-line ' + (line.type || '');
      p.textContent = line.text;
      out.appendChild(p);
    });

    const row = document.createElement('div');
    row.className = 'term-prompt-row';
    const prompt = document.createElement('span');
    prompt.className = 'term-prompt';
    prompt.textContent = `neo@ws${win.workspace}:~$`;
    const input = document.createElement('input');
    input.className = 'term-input';
    input.type = 'text';
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.dataset.termId = String(win.id);
    input.addEventListener('keydown', (e) => onTerminalKey(e, win.id));
    row.appendChild(prompt);
    row.appendChild(input);

    wrap.appendChild(out);
    wrap.appendChild(row);

    queueMicrotask(() => { out.scrollTop = out.scrollHeight; });
    return wrap;
  }

  function renderApp(win) {
    if (!win.app || !win.app.path) {
      const d = document.createElement('div');
      d.className = 'app-fallback';
      d.textContent = 'No app path.';
      return d;
    }
    const iframe = document.createElement('iframe');
    iframe.className = 'app-frame';
    iframe.src = win.app.path;
    iframe.title = win.title;
    iframe.loading = 'lazy';
    return iframe;
  }

  function focusTerminalInput(id) {
    const input = document.querySelector(`.term-input[data-term-id="${id}"]`);
    if (input) input.focus();
  }

  function termPrint(win, text, type = '') {
    win.lines.push({ type, text: String(text) });
  }

  function onTerminalKey(e, id) {
    const win = state.windows.find(w => w.id === id && w.kind === 'terminal');
    if (!win) return;
    const input = e.target;
    if (e.key === 'Enter') {
      const cmd = input.value.trim();
      if (cmd) {
        win.history.push(cmd);
        win.histIndex = win.history.length;
        termPrint(win, `neo@ws${win.workspace}:~$ ${cmd}`, 'cmd');
        runCommand(cmd, win);
      }
      input.value = '';
      e.preventDefault();
      render();
      focusTerminalInput(id);
    } else if (e.key === 'ArrowUp') {
      if (win.history.length) {
        win.histIndex = Math.max(0, win.histIndex - 1);
        input.value = win.history[win.histIndex] || '';
        setTimeout(() => input.setSelectionRange(input.value.length, input.value.length), 0);
      }
      e.preventDefault();
    } else if (e.key === 'ArrowDown') {
      if (win.history.length) {
        win.histIndex = Math.min(win.history.length, win.histIndex + 1);
        input.value = win.history[win.histIndex] || '';
        setTimeout(() => input.setSelectionRange(input.value.length, input.value.length), 0);
      }
      e.preventDefault();
    }
  }

  function runCommand(raw, win) {
    const parts = raw.trim().split(/\s+/);
    const cmd = (parts[0] || '').toLowerCase();
    const args = parts.slice(1);

    // try open app by command
    const app = state.apps.find(a => (a.command || '').toLowerCase() === cmd);
    if (app) {
      openApp(app);
      termPrint(win, `Opened ${app.name}.`, 'success');
      return;
    }

    switch (cmd) {
      case 'help':
        termPrint(win, `Commands:
  help                 Show this help
  apps                 List loaded apps
  open <app>           Open app by command/name
  switch <bundle>      Switch app bundle (apps/games/4ndyTools)
  bundles              List available bundles
  terminal / newterm   Open a new terminal tile
  clear                Clear terminal
  ls [workspace]       List windows
  ws <1-4>             Switch workspace
  move <id> <ws>       Move window to workspace
  close <id>           Close window
  focus <id>           Focus window
  layout <name>        master | stack | grid
  theme <name>         aurora | matrix | sunset | frost
  gaps <n>             Set gap size
  neofetch             System info
  date                 Current date/time
  whoami               Current user
  echo <text>          Print text
  shutdown             Return to main menu`);
        break;
      case 'apps':
        if (!state.apps.length) {
          termPrint(win, 'No apps loaded. Use: switch <bundle-name>', 'muted');
        } else {
          termPrint(win, `Current bundle: ${availableBundles[state.bundle] || state.bundle}`);
          termPrint(win, `Loaded apps (${state.apps.length}):`);
          state.apps.forEach(a => termPrint(win, `  ${(a.command || '').padEnd(12)} ${a.name || ''}  ${a.description ? '- ' + a.description : ''}`));
        }
        break;
      case 'bundles':
        termPrint(win, `Available App Bundles:
═══════════════════════════════════════

${Object.entries(availableBundles).map(([file, desc]) => `${file === state.bundle ? '→ ' : '  '}${file.padEnd(15)} - ${desc}`).join('\n')}

Current: ${availableBundles[state.bundle] || state.bundle}
Loaded Apps: ${state.apps.length}

Use 'switch <bundle-name>' to change bundles`);
        break;
      case 'open': {
        const name = args.join(' ');
        if (!name) { termPrint(win, 'Usage: open <app-command-or-name>', 'error'); break; }
        const opened = openAppByCommand(name);
        if (!opened) termPrint(win, `App not found: ${name}`, 'error');
        else termPrint(win, `Opened ${opened.title}.`, 'success');
        break;
      }
      case 'switch':
      case 'loadapps': {
        const name = args.join(' ').trim();
        if (!name) {
          termPrint(win, `Available app bundles:
- apps.json      (General Applications)
- games.json     (Games Bundle)
- 4ndyTools.json (4ndy Development Tools)

Current bundle: ${availableBundles[state.bundle] || state.bundle}

Usage: switch <bundle-name>
Example: switch games.json`);
          break;
        }
        const filename = name.split('/').pop();
        if (!filename.endsWith('.json')) { termPrint(win, 'Bundle must be a JSON file.', 'error'); break; }
        if (!availableBundles[filename]) {
          termPrint(win, `Unknown bundle: ${filename}
Available bundles: ${Object.keys(availableBundles).join(', ')}`, 'error');
          break;
        }
        loadApps(filename)
          .then(() => termPrint(win, `Switched to ${availableBundles[filename] || filename}.`, 'success'))
          .catch(err => termPrint(win, `Failed to load ${filename}: ${err.message}`, 'error'));
        break;
      }
      case 'terminal':
      case 'newterm':
      case 'newterminal':
        createTerminal();
        termPrint(win, 'Opened new terminal.', 'success');
        break;
      case 'clear':
        win.lines = [];
        break;
      case 'ls': {
        const ws = args[0] ? Number(args[0]) : state.workspace;
        const wins = getWorkspaceWindows(ws);
        if (!wins.length) { termPrint(win, `No windows on workspace ${ws}.`, 'muted'); break; }
        termPrint(win, `Workspace ${ws}:`);
        wins.forEach(w => termPrint(win, `  [${w.id}] ${w.title} (${w.kind})${w.id === state.activeWindowId ? ' *' : ''}`));
        break;
      }
      case 'ws': {
        const ws = Number(args[0]);
        if (!state.workspaces.includes(ws)) { termPrint(win, 'Usage: ws <1-4>', 'error'); break; }
        setWorkspace(ws);
        termPrint(win, `Switched to workspace ${ws}.`, 'success');
        break;
      }
      case 'move': {
        const id = Number(args[0]); const ws = Number(args[1]);
        if (!id || !state.workspaces.includes(ws)) { termPrint(win, 'Usage: move <window-id> <workspace>', 'error'); break; }
        moveWindowToWorkspace(id, ws);
        break;
      }
      case 'close': {
        const id = Number(args[0] || state.activeWindowId);
        if (!id) { termPrint(win, 'No window to close.', 'error'); break; }
        closeWindow(id);
        termPrint(win, `Closed window ${id}.`, 'success');
        break;
      }
      case 'focus': {
        const id = Number(args[0]);
        if (!id) { termPrint(win, 'Usage: focus <window-id>', 'error'); break; }
        focusWindow(id);
        break;
      }
      case 'layout': {
        const l = (args[0] || '').toLowerCase();
        if (!['master','stack','grid'].includes(l)) { termPrint(win, 'Usage: layout <master|stack|grid>', 'error'); break; }
        state.layout = l; applyLayout(); save(); render();
        termPrint(win, `Layout: ${l}`, 'success');
        break;
      }
      case 'theme': {
        const t = (args[0] || '').toLowerCase();
        if (!['aurora','matrix','sunset','frost'].includes(t)) { termPrint(win, 'Usage: theme <aurora|matrix|sunset|frost>', 'error'); break; }
        state.theme = t; applyTheme(); save();
        termPrint(win, `Theme: ${t}`, 'success');
        break;
      }
      case 'gaps': {
        const g = Number(args[0]);
        if (Number.isNaN(g) || g < 0 || g > 24) { termPrint(win, 'Usage: gaps <0-24>', 'error'); break; }
        state.gaps = g; applyGaps(); save();
        termPrint(win, `Gaps: ${g}`, 'success');
        break;
      }
      case 'neofetch':
        termPrint(win, `
  ███╗   ██╗██╗  ██╗    NeoM4trix 4.0.0
  ████╗  ██║██║  ██║    -----------------
  ██╔██╗ ██║███████║    OS: NeoM4trix 4.0.0
  ██║╚██╗██║╚════██║    WM: Hypr-tile (web)
  ██║ ╚████║     ██║    Layout: ${state.layout}
  ╚═╝  ╚═══╝     ╚═╝    Workspaces: ${state.workspaces.length}
                       Windows: ${state.windows.length}
                       Apps loaded: ${state.apps.length}
                       Theme: ${state.theme}`);
        break;
      case 'date':
        termPrint(win, new Date().toString());
        break;
      case 'whoami':
        termPrint(win, 'user');
        break;
      case 'echo':
        termPrint(win, args.join(' '));
        break;
      case 'shutdown':
        termPrint(win, 'Shutting down...', 'muted');
        setTimeout(() => { window.location.href = '../../../index.html'; }, 700);
        break;
      default:
        termPrint(win, `Command not found: ${cmd}. Try "help".`, 'error');
    }
  }
  function resolveBundlePath(name) {
    const n = (name || '').trim();
    if (!n) return BUNDLE_BASE + DEFAULT_BUNDLE;
    // If it's a known bundle filename, resolve from base
    const filename = n.split('/').pop();
    if (availableBundles[filename] && !n.includes('/') && !n.includes('..')) {
      return BUNDLE_BASE + filename;
    }
    // Allow direct filename like games.json
    if (filename.endsWith('.json') && !n.includes('/') && !n.includes('..')) {
      return BUNDLE_BASE + filename;
    }
    // For existing saved paths (compat), keep as-is
    return n;
  }

  async function loadApps(bundleName = state.bundle) {
    const requested = (bundleName || '').trim() || DEFAULT_BUNDLE;
    const source = resolveBundlePath(requested);
    const res = await fetch(source);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data)) throw new Error('Bundle must be a JSON array of apps');

    const base = new URL(source, window.location.href);
    base.pathname = base.pathname.replace(/[^/]*$/, '');

    state.apps = data.map(app => {
      const resolved = { ...app };
      if (resolved.path && !/^(https?:|data:|blob:|\/)/i.test(resolved.path)) {
        resolved.path = new URL(resolved.path, base).toString();
      }
      return resolved;
    });
    state.bundle = requested.split('/').pop();
    save();
    renderLauncherResults();
    toast(`Loaded ${state.apps.length} apps`);
    return state.apps;
  }

  // Launcher
  function openLauncher() {
    els.launcherOverlay.classList.add('show');
    els.launcherOverlay.setAttribute('aria-hidden', 'false');
    els.launcherInput.value = '';
    renderLauncherResults();
    setTimeout(() => els.launcherInput.focus(), 0);
  }
  function closeLauncher() {
    els.launcherOverlay.classList.remove('show');
    els.launcherOverlay.setAttribute('aria-hidden', 'true');
  }
  function toggleLauncher() {
    if (els.launcherOverlay.classList.contains('show')) closeLauncher(); else openLauncher();
  }

  function getLauncherItems(filter = '') {
    const q = filter.trim().toLowerCase();
    const items = [];

    // Actions
    const actions = [
      { type: 'action', name: 'New Terminal', desc: 'Open a tiled terminal window', meta: 'action', run: () => createTerminal() },
      { type: 'action', name: 'Cycle Layout', desc: `Current: ${state.layout}`, meta: 'action', run: () => cycleLayout() },
      { type: 'action', name: 'Quick Settings', desc: 'Theme, layout, gaps, bundle', meta: 'action', run: () => openSettings() },
      { type: 'action', name: 'Reload App Bundle', desc: state.bundle, meta: 'action', run: () => loadApps(state.bundle).catch(e => toast(e.message)) },
    ];
    actions.forEach(a => { if (!q || a.name.toLowerCase().includes(q)) items.push(a); });

    // Apps
    state.apps.forEach(app => {
      const hay = `${app.name || ''} ${app.command || ''} ${app.description || ''}`.toLowerCase();
      if (!q || hay.includes(q)) {
        items.push({ type: 'app', name: app.name || app.command, desc: app.description || app.path || '', meta: app.command || 'app', run: () => openApp(app) });
      }
    });

    // Command fallback
    if (q) {
      items.push({ type: 'command', name: `Run command: ${filter}`, desc: 'Execute in a new terminal context', meta: 'command', run: () => runLauncherCommand(filter) });
    }

    return items;
  }

  function renderLauncherResults() {
    const q = els.launcherInput.value || '';
    const items = getLauncherItems(q);
    els.launcherResults.innerHTML = '';
    let lastType = '';
    items.forEach((item, i) => {
      if (item.type !== lastType) {
        lastType = item.type;
        const sec = document.createElement('div');
        sec.className = 'result-section';
        sec.textContent = item.type;
        els.launcherResults.appendChild(sec);
      }
      const row = document.createElement('div');
      row.className = 'result' + (i === 0 ? ' selected' : '');
      row.dataset.index = String(i);
      row.innerHTML = `
        <div class="result-left">
          <div class="result-name">${escapeHtml(item.name)}</div>
          <div class="result-desc">${escapeHtml(item.desc || '')}</div>
        </div>
        <div class="result-meta">${escapeHtml(item.meta || '')}</div>`;
      row.addEventListener('mouseenter', () => selectLauncherIndex(i));
      row.addEventListener('click', () => { item.run(); closeLauncher(); });
      els.launcherResults.appendChild(row);
    });
    els.launcherResults._items = items;
    els.launcherResults._selected = 0;
  }

  function selectLauncherIndex(i) {
    const rows = els.launcherResults.querySelectorAll('.result');
    rows.forEach(r => r.classList.toggle('selected', Number(r.dataset.index) === i));
    els.launcherResults._selected = i;
  }

  function runSelectedLauncher() {
    const items = els.launcherResults._items || [];
    const idx = els.launcherResults._selected || 0;
    const item = items[idx];
    if (item) { item.run(); closeLauncher(); }
  }

  function runLauncherCommand(text) {
    // run in active terminal or create one
    let term = getActiveWindow();
    if (!term || term.kind !== 'terminal') {
      term = getWorkspaceWindows().find(w => w.kind === 'terminal') || createTerminal();
    }
    termPrint(term, `neo@ws${term.workspace}:~$ ${text}`, 'cmd');
    runCommand(text, term);
    render();
    focusWindow(term.id);
  }

  // Settings
  function openSettings() {
    els.settingsOverlay.classList.add('show');
    els.themeSelect.value = state.theme;
    els.layoutSelect.value = state.layout;
    els.gapsRange.value = String(state.gaps);
    els.bundleInput.value = state.bundle;
  }
  function closeSettings() {
    els.settingsOverlay.classList.remove('show');
  }

  function cycleLayout() {
    const order = ['master', 'stack', 'grid'];
    const next = order[(order.indexOf(state.layout) + 1) % order.length];
    state.layout = next;
    applyLayout();
    save();
    render();
    toast(`Layout: ${next}`);
  }

  // Keyboard
  function onGlobalKey(e) {
    if (e.key === 'Escape') {
      if (els.launcherOverlay.classList.contains('show')) { closeLauncher(); e.preventDefault(); return; }
      if (els.settingsOverlay.classList.contains('show')) { closeSettings(); e.preventDefault(); return; }
    }

    // Launcher nav
    if (els.launcherOverlay.classList.contains('show')) {
      const items = els.launcherResults._items || [];
      let idx = els.launcherResults._selected || 0;
      if (e.key === 'ArrowDown') { idx = Math.min(items.length - 1, idx + 1); selectLauncherIndex(idx); e.preventDefault(); return; }
      if (e.key === 'ArrowUp') { idx = Math.max(0, idx - 1); selectLauncherIndex(idx); e.preventDefault(); return; }
      if (e.key === 'Enter') { runSelectedLauncher(); e.preventDefault(); return; }
      return; // let typing happen
    }

    // Alt shortcuts
    if (!e.altKey) return;
    const key = e.key.toLowerCase();
    if (key === 'enter') { createTerminal(); e.preventDefault(); }
    else if (key === ' ') { toggleLauncher(); e.preventDefault(); }
    else if (key === 'q') { if (state.activeWindowId) closeWindow(state.activeWindowId); e.preventDefault(); }
    else if (key === 'l') { cycleLayout(); e.preventDefault(); }
    else if (key === 's') { openSettings(); e.preventDefault(); }
    else if (['1','2','3','4'].includes(key)) { setWorkspace(Number(key)); e.preventDefault(); }
  }

  // Stats / clock
  function updateClock() {
    const d = new Date();
    els.clock.textContent = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  function updateStats() {
    const cpu = 5 + Math.floor(Math.random() * 25) + getWorkspaceWindows().length * 4;
    const mem = 22 + Math.floor(Math.random() * 20) + state.windows.length * 3;
    els.cpuStat.textContent = `CPU ${Math.min(cpu, 99)}%`;
    els.memStat.textContent = `MEM ${Math.min(mem, 99)}%`;
    els.netStat.textContent = `NET ${navigator.onLine ? 'online' : 'offline'}`;
  }

  function wireUI() {
    document.getElementById('launcherBtn').addEventListener('click', toggleLauncher);
    document.getElementById('closeLauncherBtn').addEventListener('click', closeLauncher);
    els.launcherInput.addEventListener('input', renderLauncherResults);
    els.launcherOverlay.addEventListener('click', (e) => { if (e.target === els.launcherOverlay) closeLauncher(); });

    document.getElementById('quickSettingsBtn').addEventListener('click', openSettings);
    document.getElementById('closeSettingsBtn').addEventListener('click', closeSettings);
    els.settingsOverlay.addEventListener('click', (e) => { if (e.target === els.settingsOverlay) closeSettings(); });

    els.themeSelect.addEventListener('change', () => { state.theme = els.themeSelect.value; applyTheme(); save(); });
    els.layoutSelect.addEventListener('change', () => { state.layout = els.layoutSelect.value; applyLayout(); save(); render(); });
    els.gapsRange.addEventListener('input', () => { state.gaps = Number(els.gapsRange.value); applyGaps(); save(); });
    document.getElementById('loadBundleBtn').addEventListener('click', () => {
      const url = els.bundleInput.value.trim();
      if (!url) return;
      loadApps(url).catch(e => toast(e.message));
    });
    document.getElementById('resetLayoutBtn').addEventListener('click', () => {
      state.layout = 'master'; state.gaps = 10; state.theme = 'aurora';
      applyTheme(); applyLayout(); applyGaps(); save(); render(); openSettings();
    });
    document.getElementById('shutdownBtn').addEventListener('click', () => { window.location.href = '../../../index.html'; });

    document.addEventListener('keydown', onGlobalKey);
  }

  function init() {
    loadSaved();
    applyTheme();
    applyLayout();
    applyGaps();
    wireUI();
    render();
    updateClock();
    updateStats();
    setInterval(updateClock, 1000);
    setInterval(updateStats, 3000);

    // Boot
    createTerminal();
    loadApps(state.bundle).catch(err => {
      toast(`Bundle not loaded: ${err.message}`);
      const term = getWorkspaceWindows().find(w => w.kind === 'terminal');
      if (term) { termPrint(term, `Could not load bundle: ${err.message}`, 'error'); termPrint(term, 'Use "loadapps <url-or-path>" to load one.'); render(); }
    });

    toast('NeoM4trix 4.0.0 ready');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

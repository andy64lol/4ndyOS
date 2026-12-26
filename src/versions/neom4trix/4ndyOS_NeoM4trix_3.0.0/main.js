// System Variables
        let apps = [];
        let zIndex = 1002;
        let isMinimized = false;
        let isShutdownConfirmation = false;
        let currentTheme = 'green';
        let systemStats = { cpu: 0, memory: 0, activeApps: 0 };
        let customBackground = false;

        // Terminal Management
        let terminalInstances = new Map();
        let nextTerminalId = 2; // Start at 2 since 1 is the main terminal
        let activeTerminalId = null;
        const MAX_TERMINALS = 10;
        let availableIds = new Set(); // Track reusable IDs

        // Alpine.js Data - Define globally before DOM content
        window.statusData = function() {
            return {
                currentTime: '',
                location: 'San Francisco, CA',
                cpuUsage: 0,
                currentBundle: 'apps',
                activeApps: 0,

                init() {
                    this.updateTime();
                    setInterval(() => this.updateTime(), 1000);
                    setInterval(() => this.updateStats(), 3000);
                },

                updateTime() {
                    this.currentTime = moment().format('HH:mm:ss');
                },

                updateStats() {
                    this.cpuUsage = Math.floor(Math.random() * 30) + 10;
                    this.activeApps = systemStats.activeApps;
                    this.currentBundle = currentBundle.replace('.json', '');
                }
            };
        };

        // Matrix Canvas Variables
        let matrixCanvas = document.getElementById('matrix-canvas');
        let matrixCtx = matrixCanvas.getContext('2d');
        let matrixDrops = [];
        let matrixChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ123456789@#$%^&*()*&^%+-/~{[|`]}';

        // DOM Elements
        const output = document.getElementById('output');
        const mainTerminal = document.getElementById('terminal');
        const commandInput = mainTerminal.querySelector('.command-input');
        const prompt = document.getElementById('prompt');

        // Window Manager Class
        class WindowManager {
            static createWindow(app) {
                const windowId = `window-${Date.now()}`;

                const windowHTML = `
                    <div class="app-window" id="${windowId}">
                        <div class="window-header">
                            <span class="window-title">${app.name}</span>
                            <div class="window-controls">
                                <div class="window-button window-close" onclick="WindowManager.closeWindow('${windowId}')">×</div>
                            </div>
                        </div>
                        <div style="position: relative; flex: 1;">
                            <div class="loading">Loading ${app.name}...</div>
                            <iframe class="app-frame" 
                                    src="${app.path}" 
                                    sandbox="allow-scripts allow-same-origin"
                                    onload="this.previousElementSibling.style.display='none'"
                                    onerror="this.previousElementSibling.textContent = 'Failed to load ${app.name}'"></iframe>
                        </div>
                    </div>`;

                document.body.insertAdjacentHTML('beforeend', windowHTML);
                this.makeDraggable(windowId);
                this.centerWindow(windowId);
                systemStats.activeApps++;
                updateStatusBar();
                return windowId;
            }

            static makeDraggable(windowId) {
                const windowEl = document.getElementById(windowId);
                const header = windowEl.querySelector('.window-header');
                let isDragging = false;
                let offset = [0, 0];

                const startDrag = (e) => {
                    // Don't drag if window is maximized
                    if (windowEl.classList.contains('maximized')) return;

                    // Don't drag if clicking on window controls (close button)
                    if (e.target.classList.contains('window-close')) return;
                    if (e.target.closest('.window-close')) return;
                    if (e.target.closest('.window-controls')) return;

                    isDragging = true;
                    offset = [
                        windowEl.offsetLeft - e.clientX,
                        windowEl.offsetTop - e.clientY
                    ];
                    windowEl.style.zIndex = zIndex++;

                    // Add visual feedback
                    windowEl.style.cursor = 'grabbing';
                    document.body.style.userSelect = 'none';

                    e.preventDefault();
                    e.stopPropagation();
                };

                const drag = (e) => {
                    if (isDragging) {
                        e.preventDefault();

                        const x = e.clientX + offset[0];
                        const y = e.clientY + offset[1];

                        // Constrain to viewport with padding
                        const padding = 50;
                        const maxX = window.innerWidth - windowEl.offsetWidth;
                        const maxY = window.innerHeight - windowEl.offsetHeight;
                        const minX = -windowEl.offsetWidth + padding;
                        const minY = 0;

                        windowEl.style.left = `${Math.max(minX, Math.min(x, maxX))}px`;
                        windowEl.style.top = `${Math.max(minY, Math.min(y, maxY))}px`;
                    }
                };

                const stopDrag = (e) => {
                    if (isDragging) {
                        isDragging = false;
                        windowEl.style.cursor = '';
                        document.body.style.userSelect = '';
                        e.preventDefault();
                    }
                };

                // Add event listeners
                header.addEventListener('mousedown', startDrag);
                document.addEventListener('mousemove', drag);
                document.addEventListener('mouseup', stopDrag);

                // Also handle mouse leave to stop dragging
                document.addEventListener('mouseleave', stopDrag);
            }

            static closeWindow(windowId) {
                const windowEl = document.getElementById(windowId);
                if (windowEl && !windowEl.classList.contains('terminal')) {
                    windowEl.classList.add('closing');
                    setTimeout(() => {
                        windowEl.remove();
                        systemStats.activeApps = Math.max(0, systemStats.activeApps - 1);
                        updateStatusBar();
                    }, 300);
                }
            }

            static centerWindow(windowId) {
                const windowEl = document.getElementById(windowId);
                windowEl.style.left = `${(window.innerWidth - windowEl.offsetWidth) / 2}px`;
                windowEl.style.top = `${(window.innerHeight - windowEl.offsetHeight) / 2}px`;
            }
        }

        window.WindowManager = WindowManager;

        // --- New Terminal System Rewrite ---
        class TerminalManager {
            static createTerminal() {
                if (terminalInstances.size >= MAX_TERMINALS) {
                    addOutput(`Maximum number of terminals (${MAX_TERMINALS}) reached.`);
                    return null;
                }
                // If no terminals exist, always assign id 1 and reset ids
                if (terminalInstances.size === 0) {
                    nextTerminalId = 2;
                    availableIds.clear();
                }
                // Assign terminalId
                let terminalId;
                if (availableIds.size > 0) {
                    terminalId = Math.min(...availableIds);
                    availableIds.delete(terminalId);
                } else {
                    terminalId = terminalInstances.size === 0 ? 1 : nextTerminalId++;
                }
                const windowId = `terminal-${terminalId}`;
                // Terminal HTML
                const terminalHTML = `
                    <div class="terminal" id="${windowId}" data-terminal-id="${terminalId}">
                        <div class="title-bar">
                            <div class="buttons">
                                <div class="button close" onclick="TerminalManager.closeTerminal(${terminalId})"></div>
                                <div class="button minimize" onclick="TerminalManager.minimizeTerminal(${terminalId})"></div>
                                <div class="button maximize" onclick="TerminalManager.maximizeTerminal(${terminalId})"></div>
                            </div>
                            <div class="window-title">NeoM4trix Terminal v3.0.0 - Matrix System</div>
                        </div>
                        <div class="content">
                            <div class="terminal-output"></div>
                            <div class="input-line">
                                <span class="prompt">tester@user:~$</span>
                                <input type="text" class="command-input" autocomplete="off">
                            </div>
                        </div>
                    </div>`;
                document.body.insertAdjacentHTML('beforeend', terminalHTML);
                const terminalEl = document.getElementById(windowId);
                // Register instance
                terminalInstances.set(terminalId, {
                    windowId: windowId,
                    element: terminalEl,
                    isMinimized: false
                });
                this.makeDraggable(windowId);
                this.centerWindow(windowId);
                this.setupTerminalEvents(terminalId);
                this.addToTaskbar(terminalId);
                this.setActiveTerminal(terminalId);
                this.updateCounter();
                // Welcome message
                this.addOutput(terminalId, `Terminal ${terminalId} initialized.`);
                this.addOutput(terminalId, 'Type "help" for available commands.');
                return terminalId;
            }
            static closeTerminal(terminalId) {
                const terminal = terminalInstances.get(terminalId);
                if (terminal) {
                    terminal.element.remove();
                    terminalInstances.delete(terminalId);
                    this.removeFromTaskbar(terminalId);
                    if (terminalId !== 1) availableIds.add(terminalId);
                    this.updateCounter();
                    if (activeTerminalId === terminalId) {
                        const remaining = Array.from(terminalInstances.keys());
                        if (remaining.length > 0) this.setActiveTerminal(remaining[0]);
                        else activeTerminalId = null;
                    }
                }
            }
            static minimizeTerminal(terminalId) {
                const terminal = terminalInstances.get(terminalId);
                if (terminal) {
                    if (terminal.isMinimized) {
                        terminal.element.style.transform = '';
                        terminal.element.style.opacity = '1';
                        terminal.isMinimized = false;
                        this.setActiveTerminal(terminalId);
                    } else {
                        terminal.element.style.transform = 'translateY(calc(100vh - 100px))';
                        terminal.element.style.opacity = '0.3';
                        terminal.isMinimized = true;
                    }
                    this.updateTaskbarTab(terminalId);
                }
            }
            static maximizeTerminal(terminalId) {
                const terminal = terminalInstances.get(terminalId);
                if (terminal) {
                    terminal.element.classList.toggle('maximized');
                    terminal.element.style.zIndex = zIndex++;
                    this.setActiveTerminal(terminalId);
                }
            }
            static focusTerminal(terminalId) {
                const terminal = terminalInstances.get(terminalId);
                if (terminal) {
                    if (terminal.isMinimized) this.minimizeTerminal(terminalId);
                    else {
                        terminal.element.style.zIndex = zIndex++;
                        this.setActiveTerminal(terminalId);
                    }
                }
            }
            static setActiveTerminal(terminalId) {
                document.querySelectorAll('.terminal-tab').forEach(tab => tab.classList.remove('active'));
                const tab = document.querySelector(`[data-terminal-id="${terminalId}"]`);
                if (tab) tab.classList.add('active');
                activeTerminalId = terminalId;
                const terminal = terminalInstances.get(terminalId);
                if (terminal) {
                    terminal.element.style.zIndex = zIndex++;
                    const input = terminal.element.querySelector('.command-input');
                    if (input) setTimeout(() => input.focus(), 50);
                }
            }
            static addToTaskbar(terminalId) {
                const taskbar = document.getElementById('terminal-taskbar');
                const tab = document.createElement('div');
                tab.className = 'terminal-tab';
                tab.setAttribute('data-terminal-id', terminalId);
                tab.innerHTML = `T${terminalId}<div class="close-tab" onclick="event.stopPropagation(); TerminalManager.closeTerminal(${terminalId})">×</div>`;
                tab.onclick = () => this.focusTerminal(terminalId);
                const counter = document.getElementById('terminal-counter');
                taskbar.insertBefore(tab, counter);
            }
            static removeFromTaskbar(terminalId) {
                const tab = document.querySelector(`[data-terminal-id="${terminalId}"]`);
                if (tab) tab.remove();
            }
            static updateTaskbarTab(terminalId) {
                const tab = document.querySelector(`[data-terminal-id="${terminalId}"]`);
                const terminal = terminalInstances.get(terminalId);
                if (tab && terminal) tab.style.opacity = terminal.isMinimized ? '0.5' : '1';
            }
            static updateCounter() {
                const counter = document.getElementById('terminal-counter');
                counter.textContent = `Terminals: ${terminalInstances.size}/${MAX_TERMINALS}`;
            }
            static makeDraggable(windowId) {
                const windowEl = document.getElementById(windowId);
                const titleBar = windowEl.querySelector('.title-bar');
                let isDragging = false;
                let offset = [0, 0];
                const startDrag = (e) => {
                    if (windowEl.classList.contains('maximized')) return;
                    if (e.target.classList.contains('button')) return;
                    isDragging = true;
                    offset = [windowEl.offsetLeft - e.clientX, windowEl.offsetTop - e.clientY];
                    windowEl.style.zIndex = zIndex++;
                    e.preventDefault();
                };
                const drag = (e) => {
                    if (isDragging) {
                        const x = e.clientX + offset[0];
                        const y = e.clientY + offset[1];
                        const maxX = window.innerWidth - windowEl.offsetWidth;
                        const maxY = window.innerHeight - windowEl.offsetHeight;
                        windowEl.style.left = `${Math.max(0, Math.min(x, maxX))}px`;
                        windowEl.style.top = `${Math.max(0, Math.min(y, maxY))}px`;
                    }
                };
                const stopDrag = () => isDragging = false;
                titleBar.addEventListener('mousedown', startDrag);
                document.addEventListener('mousemove', drag);
                document.addEventListener('mouseup', stopDrag);
            }
            static centerWindow(windowId) {
                const windowEl = document.getElementById(windowId);
                const offset = (terminalInstances.size - 1) * 30;
                windowEl.style.left = `${(window.innerWidth - windowEl.offsetWidth) / 2 + offset}px`;
                windowEl.style.top = `${(window.innerHeight - windowEl.offsetHeight) / 2 + offset}px`;
            }
            static setupTerminalEvents(terminalId) {
                const terminal = terminalInstances.get(terminalId);
                if (!terminal) return;
                const input = terminal.element.querySelector('.command-input');
                const output = terminal.element.querySelector('.terminal-output');
                if (!input || !output) return;
                const self = TerminalManager;
                // Per-terminal history
                terminal.history = [];
                terminal.historyIndex = -1;
                input.onkeydown = function(e) {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        e.stopPropagation();
                        const command = this.value.trim();
                        if (command) {
                            // Add to history (avoid duplicate consecutive)
                            if (terminal.history.length === 0 || terminal.history[terminal.history.length-1] !== command) {
                                terminal.history.push(command);
                            }
                            terminal.historyIndex = terminal.history.length;
                            if (terminalId !== 1) console.log(`[T${terminalId}] ${command}`);
                            self.addOutput(terminalId, `[T${terminalId}] ${command}`, 'command');
                            if (isShutdownConfirmation) {
                                if (command.toLowerCase() === 'y' || command.toLowerCase() === 'yes') confirmShutdown();
                                else {
                                    self.addOutput(terminalId, 'Shutdown canceled.');
                                    isShutdownConfirmation = false;
                                }
                            } else {
                                const result = executeCommand(command, terminalId);
                                if (result === 'CLEAR_TERMINAL') output.innerHTML = '';
                                else if (result) self.addOutput(terminalId, result);
                            }
                        }
                        this.value = '';
                        return false;
                    } else if (e.key === 'ArrowUp') {
                        if (terminal.history && terminal.history.length > 0) {
                            if (terminal.historyIndex > 0) terminal.historyIndex--;
                            else terminal.historyIndex = 0;
                            this.value = terminal.history[terminal.historyIndex] || '';
                            setTimeout(() => this.setSelectionRange(this.value.length, this.value.length), 0);
                            e.preventDefault();
                        }
                    } else if (e.key === 'ArrowDown') {
                        if (terminal.history && terminal.history.length > 0) {
                            if (terminal.historyIndex < terminal.history.length - 1) terminal.historyIndex++;
                            else terminal.historyIndex = terminal.history.length;
                            this.value = terminal.history[terminal.historyIndex] || '';
                            setTimeout(() => this.setSelectionRange(this.value.length, this.value.length), 0);
                            e.preventDefault();
                        } else if (terminal.historyIndex === terminal.history.length) {
                            this.value = '';
                        }
                    }
                };
                terminal.element.onclick = function() {
                    self.setActiveTerminal(terminalId);
                    const currentInput = terminal.element.querySelector('.command-input');
                    if (currentInput) currentInput.focus();
                };
                setTimeout(() => { input.focus(); }, 100);
            }
            static addOutput(terminalId, text, className = '') {
                const terminal = terminalInstances.get(terminalId);
                if (!terminal) return;
                const output = terminal.element.querySelector('.terminal-output');
                if (!output) return;
                const div = document.createElement('div');
                div.className = `output-text ${className}`;
                div.textContent = text;
                output.appendChild(div);
                output.scrollTop = output.scrollHeight;
                if (typeof anime !== 'undefined') {
                    anime({ targets: div, translateX: [-20, 0], opacity: [0, 1], duration: 300, easing: 'easeOutQuad' });
                }
            }
        }
        window.TerminalManager = TerminalManager;

        // Background Upload Functionality
        function initBackgroundUpload() {
            const uploadInput = document.getElementById('background-upload');
            uploadInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                        document.body.style.backgroundImage = `url(${event.target.result})`;
                        document.body.style.backgroundSize = 'cover';
                        document.body.style.backgroundPosition = 'center';
                        matrixCanvas.style.display = 'none';
                        customBackground = true;
                        addOutput('Custom background applied. Matrix rain disabled.');
                    };
                    reader.readAsDataURL(file);
                }
            });
        }

        // Matrix Background Animation
        function initMatrix() {
            matrixCanvas.width = window.innerWidth;
            matrixCanvas.height = window.innerHeight;

            const columns = matrixCanvas.width / 15;
            for (let i = 0; i < columns; i++) {
                matrixDrops[i] = 1;
            }
        }

        function drawMatrix() {
            matrixCtx.fillStyle = 'rgba(10, 10, 10, 0.05)';
            matrixCtx.fillRect(0, 0, matrixCanvas.width, matrixCanvas.height);

            matrixCtx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--accent');
            matrixCtx.font = '15px JetBrains Mono';

            for (let i = 0; i < matrixDrops.length; i++) {
                const text = matrixChars[Math.floor(Math.random() * matrixChars.length)];
                matrixCtx.fillText(text, i * 15, matrixDrops[i] * 15);

                if (matrixDrops[i] * 15 > matrixCanvas.height && Math.random() > 0.975) {
                    matrixDrops[i] = 0;
                }
                matrixDrops[i]++;
            }
        }

        // Terminal Functions
        function confirmCloseTerminal() {
            addOutput('Close terminal? This will exit NeoM4trix. (y/n)');
            isShutdownConfirmation = true;
        }

        function minimizeTerminal() {
            TerminalManager.minimizeTerminal(1);
        }

        function maximizeTerminal() {
            TerminalManager.maximizeTerminal(1);
        }

        function shutdownSystem() {
            addOutput('Are you sure you want to shutdown? (y/n)');
            isShutdownConfirmation = true;
        }

        function confirmShutdown() {
            addOutput('Shutting down NeoM4trix...');
            document.getElementById('shutdown-screen').style.display = 'flex';
            setTimeout(() => {
                window.location.href = '../../../index.html';
            }, 3000);
        }

        function cancelShutdown() {
            addOutput('Shutdown canceled.');
            isShutdownConfirmation = false;
        }

        // Enhanced Command System
        function executeCommand(c, terminalId = 1) {
            const fullCommand = c.trim();
            const [cmd, ...args] = fullCommand.split(' ');
            const app = apps.find(a => a.command === cmd.toLowerCase());

            if (app) {
                WindowManager.createWindow(app);
                return `${app.name} launched successfully.`;
            }

            switch (cmd.toLowerCase()) {
                case 'help':
                    return `NeoM4trix v3.0.0 - Command Reference:
═══════════════════════════════════════════════

SYSTEM COMMANDS:
help              - Show this help menu
clear             - Clear terminal output  
shutdown          - Shutdown the system
restart           - Restart NeoM4trix
status            - Show system status

APP BUNDLES:
apps              - List current bundle apps
bundles           - Show available bundles
switch <bundle>   - Switch app bundle (apps.json/games.json/4ndyTools.json)

BUILT-IN APPS:
calc              - Launch Calculator
editor            - Launch Text Editor  
browser           - Launch Matrix Browser
rain              - Launch Matrix Rain Visualizer
monitor           - Launch System Monitor

CUSTOMIZATION:
theme <color>     - Change theme (green/blue/purple/red)
matrix <on/off>   - Toggle matrix background
glitch            - Apply glitch effect
prompt <text>     - Change terminal prompt

SYSTEM INFO:
date              - Show current date/time
uptime            - Show system uptime
performance       - Show performance stats
weather           - Show weather simulation
whoami            - Display user info

UTILITIES:
echo <text>       - Display text
cowsay <text>     - ASCII art text display
figlet <text>     - Large ASCII text
uname             - System information
ps                - List running processes
background <cmd>  - Background management (upload/reset)
location          - Show current location

TERMINAL MANAGEMENT:
newterminal       - Create new terminal window
newterm           - Create new terminal window (alias)

KEYBOARD SHORTCUTS:
Press 'n'         - Open new terminal window

Type any command to get started!`;

                case 'switch':
                    if (!args.length) {
                        return `Available app bundles:
- apps.json      (General Applications)
- games.json     (Games Bundle) 
- 4ndyTools.json (4ndy Development Tools)

Current bundle: ${availableBundles[currentBundle] || currentBundle}

Usage: switch <bundle-name>
Example: switch games.json`;
                    }
                    const filename = args.join(' ');
                    if (!filename.endsWith('.json')) return 'Bundle must be a JSON file';
                    if (!availableBundles[filename]) {
                        return `Unknown bundle: ${filename}
Available bundles: ${Object.keys(availableBundles).join(', ')}`;
                    }
                    loadApps(filename);
                    return '';

                case 'clear':
                    // Clear will be handled by the calling terminal
                    return 'CLEAR_TERMINAL';

                case 'theme':
                    if (!args.length) return 'Available themes: green, blue, purple, red';
                    const theme = args[0].toLowerCase();
                    const themes = ['green', 'blue', 'purple', 'red'];
                    if (themes.includes(theme)) {
                        document.body.className = `theme-${theme}`;
                        currentTheme = theme;
                        updateStatusBar();
                        return `Theme changed to ${theme}`;
                    }
                    return 'Invalid theme. Available: green, blue, purple, red';

                case 'matrix':
                    const action = args[0]?.toLowerCase();
                    if (action === 'off') {
                        matrixCanvas.style.display = 'none';
                        return 'Matrix background disabled';
                    } else if (action === 'on') {
                        matrixCanvas.style.display = 'block';
                        return 'Matrix background enabled';
                    }
                    return 'Usage: matrix <on/off>';

                case 'glitch':
                    const terminal = document.querySelector('.terminal');
                    terminal.classList.add('glitch-effect');
                    setTimeout(() => terminal.classList.remove('glitch-effect'), 1000);
                    return 'Reality.exe has encountered an error...';

                case 'prompt':
                    if (args.length === 0) return 'Usage: prompt <text>';
                    const newPrompt = args.join(' ') + '$';
                    // Update prompt for current terminal
                    if (terminalId && terminalId !== 1) {
                        const terminal = terminalInstances.get(terminalId);
                        if (terminal) {
                            const promptElement = terminal.element.querySelector('.prompt');
                            if (promptElement) promptElement.textContent = newPrompt;
                        }
                    } else {
                        prompt.textContent = newPrompt;
                    }
                    return 'Prompt updated';

                case 'date':
                    return new Date().toString();

                case 'uptime':
                    const uptime = performance.now() / 1000;
                    const hours = Math.floor(uptime / 3600);
                    const minutes = Math.floor((uptime % 3600) / 60);
                    const seconds = Math.floor(uptime % 60);
                    return `System uptime: ${hours}h ${minutes}m ${seconds}s`;

                case 'performance':
                    return `System Performance:
CPU Usage: ${systemStats.cpu}%
Memory Usage: ${systemStats.memory}%
Active Applications: ${systemStats.activeApps}
Theme: ${currentTheme}
Matrix Effect: ${matrixCanvas.style.display !== 'none' ? 'Active' : 'Inactive'}`;

                case 'background':
                    if (args[0] === 'upload') {
                        document.getElementById('background-upload').click();
                        return 'Background upload dialog opened.';
                    } else if (args[0] === 'reset') {
                        document.body.style.backgroundImage = '';
                        matrixCanvas.style.display = 'block';
                        customBackground = false;
                        return 'Background reset. Matrix rain enabled.';
                    }
                    return 'Usage: background <upload/reset>';

                case 'whoami':
                    return `User: tester
Hostname: user
Location: San Francisco, CA, USA
IP: 192.168.1.${Math.floor(Math.random() * 200) + 50}
Timezone: PST (UTC-8)
Shell: /bin/bash
Groups: sudo, admin, developers`;

                case 'echo':
                    return args.length > 0 ? args.join(' ') : '';

                case 'cowsay':
                    const text = args.length > 0 ? args.join(' ') : 'Hello Matrix!';
                    return `
 ${'-'.repeat(text.length + 2)}
< ${text} >
 ${'-'.repeat(text.length + 2)}
        \\   ^__^
         \\  (oo)\\_______
            (__)\\       )\\/\\
                ||----w |
                ||     ||`;

                case 'figlet':
                    const figText = args.length > 0 ? args.join(' ') : 'MATRIX';
                    return `
███╗   ███╗ █████╗ ████████╗██████╗ ██╗██╗  ██╗
████╗ ████║██╔══██╗╚══██╔══╝██╔══██╗██║╚██╗██╔╝
██╔████╔██║███████║   ██║   ██████╔╝██║ ╚███╔╝ 
██║╚██╔╝██║██╔══██║   ██║   ██╔══██╗██║ ██╔██╗ 
██║ ╚═╝ ██║██║  ██║   ██║   ██║  ██║██║██╔╝ ██╗
╚═╝     ╚═╝╚═╝  ╚═╝   ╚═╝   ╚═╝  ╚═╝╚═╝╚═╝  ╚═╝`;

                case 'uname':
                    return `NeoM4trix v3.0.0 (Matrix Edition)
Platform: ${navigator.platform}
Browser: ${navigator.userAgent.split(' ')[0]}
Cores: ${navigator.hardwareConcurrency || 'Unknown'}`;

                case 'location':
                    return `Current Location Information:
═══════════════════════════════════════
City: San Francisco
State: California
Country: United States
Coordinates: 37.7749° N, 122.4194° W
Timezone: Pacific Standard Time (PST)
Local Time: ${new Date().toLocaleString('en-US', {timeZone: 'America/Los_Angeles'})}
ISP: Replit Networks
Connection: High-Speed Fiber`;

                case 'ps':
                    return `PID  CMD
1    matrix-core
2    neo-terminal 
3    system-monitor
4    matrix-rain
${systemStats.activeApps > 0 ? `5-${4 + systemStats.activeApps}  user-apps` : ''}`;

                case 'restart':
                    addOutput('Restarting NeoM4trix...');
                    setTimeout(() => location.reload(), 2000);
                    return '';

                case 'status':
                    return `NeoM4trix System Status:
═══════════════════════════════════════
Version: 3.0.0
Status: Operational
Theme: ${currentTheme}
Current Bundle: ${availableBundles[currentBundle] || currentBundle}
Loaded Apps: ${apps.length}
Active Windows: ${systemStats.activeApps}
Matrix Effect: ${matrixCanvas.style.display !== 'none' ? 'Active' : 'Inactive'}
Network: ${navigator.onLine ? 'Online' : 'Offline'}
CPU Usage: ${systemStats.cpu}%
Memory Usage: ${systemStats.memory}%`;

                case 'shutdown':
                    if (terminalId !== 1) {
                        return 'Shutdown can only be executed from the main terminal (T1).';
                    }
                    shutdownSystem();
                    return '';

                case 'minimize':
                    minimizeTerminal();
                    return 'Terminal minimized.';

                case 'maximize':
                    maximizeTerminal();
                    return 'Terminal maximized.';

                case 'bundles':
                    return `Available App Bundles:
═══════════════════════════════════════

${Object.entries(availableBundles).map(([file, desc]) => 
    `${file === currentBundle ? '→ ' : '  '}${file.padEnd(15)} - ${desc}`
).join('\n')}

Current: ${availableBundles[currentBundle] || currentBundle}
Loaded Apps: ${apps.length}

Use 'switch <bundle-name>' to change bundles`;

                case 'apps':
                    if (apps.length === 0) {
                        return 'No apps loaded. Use default apps: calc, editor, browser, rain, monitor';
                    }
                    return `Current Bundle: ${availableBundles[currentBundle] || currentBundle}
═══════════════════════════════════════

Available Applications:
${apps.map(a => `${a.command.padEnd(12)} - ${a.description || a.name}`).join('\n')}

Total: ${apps.length} apps loaded`;

                case 'newterminal':
                case 'newterm':
                    const newTerminalId = TerminalManager.createTerminal();
                    if (newTerminalId) {
                        return `New terminal ${newTerminalId} created successfully.`;
                    } else {
                        return `Cannot create new terminal. Maximum of ${MAX_TERMINALS} terminals reached.`;
                    }

                default:
                    return `Command not found: ${cmd}
Type 'help' for available commands.`;
            }
        }

        // App Bundle System
        let currentBundle = 'apps.json';
        let availableBundles = {
            'apps.json': 'General Applications',
            'games.json': 'Games Bundle', 
            '4ndyTools.json': '4ndy Development Tools'
        };

        function loadDefaultApps() {
            apps = [
                { 
                    name: 'Calculator', 
                    command: 'calc', 
                    path: '../../../NeoM4trixApps/calculator.html',
                    description: 'Scientific calculator application'
                },
                { 
                    name: 'Text Editor', 
                    command: 'editor', 
                    path: '../../../NeoM4trixApps/editor.html',
                    description: 'Text editor with syntax highlighting'
                },
                { 
                    name: 'Browser', 
                    command: 'browser', 
                    path: '../../../NeoM4trixApps/browser.html',
                    description: 'Matrix web browser'
                },
                { 
                    name: 'Matrix Rain', 
                    command: 'rain', 
                    path: '../../../NeoM4trixApps/matrix-rain.html',
                    description: 'Matrix rain visualizer'
                },
                { 
                    name: 'System Monitor', 
                    command: 'monitor', 
                    path: '../../../NeoM4trixApps/monitor.html',
                    description: 'Real-time system monitoring'
                }
            ];
        }

        function loadApps(bundlePath = '../../../NeoM4trixApps/apps.json') {
            if (!bundlePath.startsWith('../NeoM4trixApps/') && !bundlePath.startsWith('../../../NeoM4trixApps/') && !bundlePath.startsWith('http')) {
                bundlePath = '../../../NeoM4trixApps/' + bundlePath;
            }

            fetch(bundlePath)
                .then(r => {
                    if (!r.ok) throw new Error(`HTTP ${r.status}`);
                    return r.json();
                })
                .then(d => {
                    const base = new URL(bundlePath, window.location.href);
                    base.pathname = base.pathname.replace(/[^/]*$/, '');
                    apps = Array.isArray(d) ? d.map(app => {
                        const resolved = { ...app };
                        if (resolved.path && !/^(https?:|data:|blob:|\/)/i.test(resolved.path)) {
                            resolved.path = new URL(resolved.path, base).toString();
                        }
                        return resolved;
                    }) : d;
                    currentBundle = bundlePath.split('/').pop();
                    const bundleName = availableBundles[currentBundle] || currentBundle;
                    addOutput(`Bundle loaded: ${bundleName}`);
                    addOutput(`Available apps: ${d.map(a => a.command).join(', ')}`);
                    updateStatusBar();
                })
                .catch(e => {
                    addOutput(`Failed to load ${bundlePath}: ${e.message}`);
                    if (bundlePath !== '../../../NeoM4trixApps/apps.json') {
                        addOutput('Falling back to default apps bundle...');
                        loadApps('../../../NeoM4trixApps/apps.json');
                    } else {
                        loadDefaultApps();
                        addOutput('Using built-in default apps');
                    }
                });
        }

        // System Functions
        function addOutput(text, className = '') {
            const div = document.createElement('div');
            div.className = `output-text ${className}`;
            div.textContent = text;
            output.appendChild(div);
            output.scrollTop = output.scrollHeight;

            // Add subtle animation to new output
            if (typeof anime !== 'undefined') {
                anime({
                    targets: div,
                    translateX: [-20, 0],
                    opacity: [0, 1],
                    duration: 300,
                    easing: 'easeOutQuad'
                });
            }
        }

        // Terminal-specific output helper
        function addOutputToTerminal(terminalId, text, className = '') {
            if (terminalId === 1) {
                addOutput(text, className);
            } else {
                TerminalManager.addOutput(terminalId, text, className);
            }
        }

        function updateStatusBar() {
            // Update the Alpine.js data directly
            const statusElement = document.querySelector('[x-data]');
            if (statusElement && statusElement._x_dataStack) {
                const data = statusElement._x_dataStack[0];
                if (data) {
                    data.cpuUsage = systemStats.cpu;
                    data.activeApps = systemStats.activeApps;
                    data.currentBundle = currentBundle.replace('.json', '');
                }
            }
        }

        function simulateSystemStats() {
            systemStats.cpu = Math.floor(Math.random() * 30) + 10;
            systemStats.memory = Math.floor(Math.random() * 40) + 30;
            systemStats.activeApps = terminalInstances.size + apps.filter(app => document.querySelector(`#window-${app.name}`)).length;
            updateStatusBar();
        }

        // Event Listeners (moved to initialize function)

        window.addEventListener('resize', () => {
            initMatrix();
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key.toLowerCase() === 'n' && !e.ctrlKey && !e.altKey && !e.target.classList.contains('command-input') && document.activeElement !== commandInput) {
                const newTerminalId = TerminalManager.createTerminal();
                if (newTerminalId) {
                    addOutput(`New terminal ${newTerminalId} opened. Press "n" to open another.`);
                }
            }
        });

      const prefixes = ['Neo', 'Matrix', 'Code', 'Cyber', 'Data', 'Bit', 'Byte', 'System', 'Net', 'OS'];
        const suffixes = ['Runner', 'Hacker', 'Warrior', 'Ninja', 'Pilot', 'Ghost', 'Specter', 'Agent', 'User', 'Admin'];

        function generateUsername() {
            return `${prefixes[Math.floor(Math.random() * prefixes.length)]}${suffixes[Math.floor(Math.random() * suffixes.length)]}${Math.floor(Math.random() * 1000)}`;
        }


        // Initialization
        function initialize() {
            initMatrix();
            initBackgroundUpload();
            loadApps();

            // Register the main terminal as terminal 1
            const mainTerminal = document.getElementById('terminal');
            mainTerminal.setAttribute('data-terminal-id', '1');
            
            terminalInstances.set(1, {
                windowId: 'terminal',
                element: mainTerminal,
                isMinimized: false
            });
            
            TerminalManager.addToTaskbar(1);
            TerminalManager.setActiveTerminal(1);
            TerminalManager.updateCounter();
            TerminalManager.makeDraggable('terminal');
            TerminalManager.centerWindow('terminal');
            
            // Setup event handlers for main terminal
            const input = mainTerminal.querySelector('.command-input');
            mainTerminal.history = [];
            mainTerminal.historyIndex = -1;
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    const command = input.value.trim();
                    if (command) {
                        // Add to history (avoid duplicate consecutive)
                        if (mainTerminal.history.length === 0 || mainTerminal.history[mainTerminal.history.length-1] !== command) {
                            mainTerminal.history.push(command);
                        }
                        mainTerminal.historyIndex = mainTerminal.history.length;
                        TerminalManager.addOutput(1, `[T1] ${command}`, 'command');
                        if (isShutdownConfirmation) {
                            if (command.toLowerCase() === 'y' || command.toLowerCase() === 'yes') {
                                confirmShutdown();
                            } else {
                                TerminalManager.addOutput(1, 'Shutdown canceled.');
                                isShutdownConfirmation = false;
                            }
                        } else {
                            const result = executeCommand(command, 1);
                            if (result === 'CLEAR_TERMINAL') {
                                output.innerHTML = '';
                            } else if (result) {
                                TerminalManager.addOutput(1, result);
                            }
                        }
                    }
                    input.value = '';
                    e.preventDefault();
                } else if (e.key === 'ArrowUp') {
                    if (mainTerminal.history && mainTerminal.history.length > 0) {
                        if (mainTerminal.historyIndex > 0) mainTerminal.historyIndex--;
                        else mainTerminal.historyIndex = 0;
                        input.value = mainTerminal.history[mainTerminal.historyIndex] || '';
                        setTimeout(() => input.setSelectionRange(input.value.length, input.value.length), 0);
                        e.preventDefault();
                    }
                } else if (e.key === 'ArrowDown') {
                    if (mainTerminal.history && mainTerminal.history.length > 0) {
                        if (mainTerminal.historyIndex < mainTerminal.history.length - 1) mainTerminal.historyIndex++;
                        else mainTerminal.historyIndex = mainTerminal.history.length;
                        input.value = mainTerminal.history[mainTerminal.historyIndex] || '';
                        setTimeout(() => input.setSelectionRange(input.value.length, input.value.length), 0);
                        e.preventDefault();
                    } else if (mainTerminal.historyIndex === mainTerminal.history.length) {
                        input.value = '';
                    }
                }
            });

            mainTerminal.addEventListener('click', () => {
                TerminalManager.setActiveTerminal(1);
            });

            // Enhanced terminal animation
            if (typeof anime !== 'undefined') {
                anime({
                    targets: '.terminal',
                    scale: [0.8, 1],
                    opacity: [0, 1],
                    duration: 1000,
                    easing: 'easeOutElastic(1, .8)'
                });
            }

            TerminalManager.addOutput(1, 'NeoM4trix v3.0.0 - Powered by Alpine.js & Anime.js');
            TerminalManager.addOutput(1, '='.repeat(60));
            TerminalManager.addOutput(1, `Welcome to AndyOS NeoM4trix version 3.0.0, ${generateUsername()}.`);
            TerminalManager.addOutput(1, 'System location: San Francisco, CA');
            TerminalManager.addOutput(1, '');
            TerminalManager.addOutput(1, 'Type "help" for available commands.');
            TerminalManager.addOutput(1, 'Type "background upload" to set custom background.');
            TerminalManager.addOutput(1, 'Press "n" key to open new terminal window.');
            TerminalManager.addOutput(1, 'Type "bundles" to see available app bundles.');
            TerminalManager.addOutput(1, `Maximum ${MAX_TERMINALS} terminals allowed.`);
            TerminalManager.addOutput(1, '');

            // Start matrix animation
            setInterval(drawMatrix, 50);

            // Initialize and update system stats
            simulateSystemStats();
            setInterval(simulateSystemStats, 2000);
        }

        // Start the system
        initialize();

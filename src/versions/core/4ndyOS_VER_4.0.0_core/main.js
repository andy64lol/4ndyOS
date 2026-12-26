let highestZIndex = 1000;
        let activeWindow = null;
        let isDragging = false;
        let initialX;
        let initialY;
        let pyodide = null;

        window.addEventListener('load', () => {
            loadSettings();
            animateDesktopIcons();
            updateSystemInfo();
            checkLogin();
        });



        function checkLogin() {
            const loggedIn = localStorage.getItem('loggedIn');
            if (loggedIn === 'true') {
                document.getElementById('loginScreen').style.display = 'none';
                document.getElementById('desktop').style.display = 'flex';
                document.querySelector('.taskbar').style.display = 'flex';
            } else {
                document.getElementById('loginScreen').style.display = 'flex';
                document.getElementById('desktop').style.display = 'none';
                document.querySelector('.taskbar').style.display = 'none';
            }
            document.body.classList.remove('login-transition', 'logout-transition');
        }

        function handleLogin() {
            const usernameInput = document.getElementById('loginUsername').value.trim();
            const passwordInput = document.getElementById('loginPassword').value;
            const storedUsername = localStorage.getItem('username') || 'user';
            const storedPassword = localStorage.getItem('password') || '1234';
            const errorDiv = document.getElementById('loginError');

            if (usernameInput === storedUsername && passwordInput === storedPassword) {
                errorDiv.style.display = 'none';
                document.body.classList.add('login-transition');
                playSound('login.mp3');
                setTimeout(() => {
                    localStorage.setItem('loggedIn', 'true');
                    checkLogin();
                }, 800);
            } else {
                errorDiv.style.display = 'block';
                document.body.classList.remove('login-transition');
                playSound('denied.mp3');
            }
        }

        function handleLogout() {
            document.body.classList.add('logout-transition');
            playSound('logout.mp3');
            setTimeout(() => {
                localStorage.setItem('loggedIn', 'false');
                checkLogin();
            }, 800);
        }

        function playSound(soundFile) {
            const audio = new Audio(`../../assets/music_and_sounds/${soundFile}`);
            audio.volume = 0.3; // Set volume to 30%
            audio.play().catch(e => console.log('Sound play failed:', e));
        }

        function updateSystemInfo() {
            const buildDateElement = document.getElementById('build-date');
            const browserInfoElement = document.getElementById('browser-info');
            
            if (buildDateElement) {
                buildDateElement.textContent = new Date().toLocaleDateString();
            }
            
            if (browserInfoElement) {
                browserInfoElement.textContent = navigator.userAgent.split(' ')[0] + ' on ' + navigator.platform;
            }
        }

        function animateDesktopIcons() {
            if (typeof anime !== 'undefined') {
                anime({
                    targets: '.icon',
                    translateY: [30, 0],
                    opacity: [0, 1],
                    delay: anime.stagger(100),
                    duration: 600,
                    easing: 'easeOutQuart'
                });
            }
        }

        function openWindow(appId) {
            const appWindow = document.getElementById(appId);
            if (!appWindow) {
                console.error(`Window with ID ${appId} not found`);
                return;
            }

            // Set initial state
            appWindow.style.display = 'flex';
            appWindow.style.opacity = '0';
            appWindow.style.transform = 'scale(0.85) translateY(20px)';

            updateWindowStack(appId);
            addToTaskbar(appId);

            // Play open sound
            playSound('open_app.mp3');

            // Smooth animation
            if (typeof anime !== 'undefined') {
                anime({
                    targets: appWindow,
                    scale: [0.85, 1],
                    translateY: [20, 0],
                    opacity: [0, 1],
                    duration: 400,
                    easing: 'cubicBezier(0.4, 0, 0.2, 1)'
                });
            } else {
                // Fallback
                setTimeout(() => {
                    appWindow.style.opacity = '1';
                    appWindow.style.transform = 'scale(1) translateY(0)';
                }, 10);
            }
        }

        function closeWindow(appId) {
            const appWindow = document.getElementById(appId);
            if (!appWindow) return;

            // Play close sound
            playSound('close_app.mp3');

            if (typeof anime !== 'undefined') {
                anime({
                    targets: appWindow,
                    scale: [1, 0.85],
                    translateY: [0, -20],
                    opacity: [1, 0],
                    duration: 300,
                    easing: 'cubicBezier(0.4, 0, 0.2, 1)',
                    complete: () => {
                        appWindow.style.display = 'none';
                        removeFromTaskbar(appId);
                    }
                });
            } else {
                appWindow.style.display = 'none';
                removeFromTaskbar(appId);
            }
        }

        function minimizeWindow(appId) {
            document.getElementById(appId).style.display = 'none';
        }

        function addToTaskbar(appId) {
            const openApps = document.getElementById('openApps');
            const existingApp = Array.from(openApps.children).find(
                (child) => child.getAttribute('data-app-id') === appId
            );

            if (!existingApp) {
                const app = document.createElement('div');
                app.className = 'open-app';
                app.setAttribute('data-app-id', appId);

                const windowHeader = document.querySelector(`#${appId} .window-header span:first-child`);
                const altText = windowHeader ? windowHeader.textContent.trim() : appId;
                
                // Better icon detection logic
                let iconSrc = '../../../assets/icons/settings.png'; // fallback
                
                // First try to find img element in the icon
                const iconElement = document.querySelector(`.icon[onclick*="${appId}"] img`);
                if (iconElement && iconElement.src) {
                    iconSrc = iconElement.src;
                } else {
                    // For apps with custom div icons, use emoji or create a simple icon
                    const appIcons = {
                        calculator: '🧮',
                        clicker: '🎯',
                        files: '📁',
                        notes: '📝',
                        settings: '⚙️',
                        andyDraw: '🎨',
                        info: 'ℹ️',
                        taskManager: '⚡',
                        textEditor: '📄',
                        imageViewer: '🖼️',
                        pythonConsole: '🐍'
                    };
                    
                    if (appIcons[appId]) {
                        app.innerHTML = `<div style="font-size: 20px;">${appIcons[appId]}</div>`;
                        app.onclick = () => toggleWindow(appId);
                        openApps.appendChild(app);
                        return;
                    }
                }

                app.innerHTML = `<img src="${iconSrc}" alt="${altText}" />`;
                app.onclick = () => toggleWindow(appId);
                openApps.appendChild(app);
            }
        }

        function removeFromTaskbar(appId) {
            const openApps = document.getElementById('openApps');
            const app = Array.from(openApps.children).find((child) => child.getAttribute('data-app-id') === appId);
            if (app) openApps.removeChild(app);
        }

        function toggleWindow(appId) {
            const appWindow = document.getElementById(appId);
            if (!appWindow) return;
            if (appWindow.style.display === 'none') {
                appWindow.style.display = 'flex';
                updateWindowStack(appId);
            } else {
                appWindow.style.display = 'none';
            }
        }

        function toggleStartMenu() {
            const startMenu = document.getElementById('startMenu');
            if (startMenu.style.display === 'none' || startMenu.style.display === '') {
                startMenu.style.display = 'flex';
                startMenu.style.opacity = '0';
                startMenu.style.transform = 'translateY(15px) scale(0.95)';
                
                if (typeof anime !== 'undefined') {
                    anime({
                        targets: startMenu,
                        translateY: [15, 0],
                        scale: [0.95, 1],
                        opacity: [0, 1],
                        duration: 350,
                        easing: 'cubicBezier(0.4, 0, 0.2, 1)'
                    });
                } else {
                    setTimeout(() => {
                        startMenu.style.opacity = '1';
                        startMenu.style.transform = 'translateY(0) scale(1)';
                    }, 10);
                }
            } else {
                if (typeof anime !== 'undefined') {
                    anime({
                        targets: startMenu,
                        translateY: [0, 15],
                        scale: [1, 0.95],
                        opacity: [1, 0],
                        duration: 250,
                        easing: 'cubicBezier(0.4, 0, 0.2, 1)',
                        complete: () => {
                            startMenu.style.display = 'none';
                        }
                    });
                } else {
                    startMenu.style.display = 'none';
                }
            }
        }

        function showShutdownMenu() {
            document.getElementById('shutdownModal').style.display = 'block';
            document.getElementById('startMenu').style.display = 'none';
        }

        function closeModal() {
            document.getElementById('shutdownModal').style.display = 'none';
        }

        function restart() {
            document.body.innerHTML = '<div style="position:fixed;top:0;left:0;width:100%;height:100%;background:var(--bg-primary);color:#fff;display:flex;align-items:center;justify-content:center;font-size:24px;">🔄 Restarting 4ndyOS...</div>';
            setTimeout(() => location.reload(), 2000);
        }

        function turnOff() {
            document.body.innerHTML = '<div style="position:fixed;top:0;left:0;width:100%;height:100%;background:#000;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:24px;"><div style="margin-bottom:20px;">🔌 4ndyOS Shutting Down</div><div style="font-size:16px;color:#888;">Thank you for using 4ndyOS VER 4.0.0</div></div>';
            setTimeout(() => window.location.href = '../../../index.html', 3000);
        }

        function updateClock() {
            const now = new Date();
            const clockElement = document.getElementById('clock');
            if (clockElement) {
                const timeStr = now.toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit',
                });
                const dateStr = now.toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric'
                });
                clockElement.innerHTML = `<div>${timeStr}</div><div style="font-size: 0.75rem; opacity: 0.8;">${dateStr}</div>`;
            }
        }
        setInterval(updateClock, 1000);
        updateClock();

        function updateWindowStack(windowId) {
            const appWindow = document.getElementById(windowId);
            highestZIndex += 1;
            appWindow.style.zIndex = highestZIndex;
        }

        // Enhanced window dragging functionality
        document.addEventListener('mousedown', (e) => {
            if (e.target.closest('.window-header') && !e.target.closest('.minimize') && !e.target.closest('.close')) {
                const window = e.target.closest('.window');
                const rect = appWindow.getBoundingClientRect();
                initialX = e.pageX - rect.left;
                initialY = e.pageY - rect.top;
                activeWindow = window;
                isDragging = true;
                updateWindowStack(appWindow.id);
                
                // Add dragging class for better visual feedback
                appWindow.classList.add('dragging');
                document.body.style.cursor = 'grabbing';
                document.body.style.userSelect = 'none';
            }
        });

        document.addEventListener('mousemove', (e) => {
            if (isDragging && activeWindow) {
                e.preventDefault();
                let newX = e.pageX - initialX;
                let newY = e.pageY - initialY;

                // Enhanced boundary checking
                const maxX = window.innerWidth - activeWindow.offsetWidth;
                const maxY = window.innerHeight - activeWindow.offsetHeight;
                
                newX = Math.max(0, Math.min(newX, maxX));
                newY = Math.max(0, Math.min(newY, maxY));

                activeWindow.style.left = `${newX}px`;
                activeWindow.style.top = `${newY}px`;
            }
        });

        document.addEventListener('mouseup', () => {
            if (isDragging && activeWindow) {
                activeWindow.classList.remove('dragging');
                document.body.style.cursor = '';
                document.body.style.userSelect = '';
            }
            isDragging = false;
            activeWindow = null;
        });

        // Settings functions
        function loadSettings() {
            // Load theme
            const savedTheme = localStorage.getItem('selectedTheme') || 'default';
            const themeSelect = document.getElementById('themeSelect');
            if (themeSelect) {
                themeSelect.value = savedTheme;
                changeTheme(savedTheme);
            }

            const bgColor = localStorage.getItem('bgColor');
            if (bgColor) {
                document.body.style.background = bgColor;
                const bgColorInput = document.getElementById('bgColor');
                if (bgColorInput) bgColorInput.value = bgColor;
            }

            const bgImage = localStorage.getItem('bgImage');
            if (bgImage) {
                document.getElementById('desktop').style.backgroundImage = `url(${bgImage})`;
            }

            const outlineColor = localStorage.getItem('outlineColor');
            if (outlineColor) {
                document.querySelectorAll('.window').forEach((window) => {
                    appWindow.style.borderColor = outlineColor;
                });
                const outlineColorInput = document.getElementById('outlineColor');
                if (outlineColorInput) outlineColorInput.value = outlineColor;
            }
        }

        function changeTheme(theme) {
            const body = document.body;
            
            // Remove existing theme classes
            body.removeAttribute('data-theme');
            
            if (theme !== 'default') {
                body.setAttribute('data-theme', theme);
            }
            
            // Update background gradient
            const themes = {
                default: 'linear-gradient(135deg, var(--bg-primary) 0%, var(--bg-secondary) 50%, var(--bg-accent) 100%)',
                blue: 'linear-gradient(135deg, var(--bg-primary) 0%, var(--bg-secondary) 50%, var(--bg-accent) 100%)',
                purple: 'linear-gradient(135deg, var(--bg-primary) 0%, var(--bg-secondary) 50%, var(--bg-accent) 100%)',
                green: 'linear-gradient(135deg, var(--bg-primary) 0%, var(--bg-secondary) 50%, var(--bg-accent) 100%)'
            };
            
            body.style.background = themes[theme];
            
            // Save theme preference
            localStorage.setItem('selectedTheme', theme);
            
            // Apply theme to all open windows and apps
            updateAppThemes();
        }

        function updateAppThemes() {
            // Update all windows to follow the new theme
            document.querySelectorAll('.window').forEach(window => {
                const windowBody = appWindow.querySelector('.window-body');
                if (windowBody && !windowBody.querySelector('iframe')) {
                    // Only update windows that don't contain iframes
                    windowBody.style.background = 'var(--bg-secondary)';
                    windowBody.style.color = 'var(--text-primary)';
                }
            });
        }

        function changeBackground(color) {
            document.body.style.background = color;
        }

        function uploadBackground(event) {
            const file = event.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = function (e) {
                const imageUrl = e.target.result;
                document.getElementById('desktop').style.backgroundImage = `url(${imageUrl})`;
                localStorage.setItem('bgImage', imageUrl);
            };
            reader.readAsDataURL(file);
        }

        function changeOutlineColor(color) {
            document.querySelectorAll('.window').forEach((window) => {
                appWindow.style.borderColor = color;
            });
        }

        function saveSettings() {
            const bgColorInput = document.getElementById('bgColor');
            if (bgColorInput) {
                localStorage.setItem('bgColor', bgColorInput.value);
            }

            const outlineColorInput = document.getElementById('outlineColor');
            if (outlineColorInput) {
                localStorage.setItem('outlineColor', outlineColorInput.value);
            }

            const themeSelect = document.getElementById('themeSelect');
            if (themeSelect) {
                localStorage.setItem('selectedTheme', themeSelect.value);
            }

            // Play success sound
            playSound('ok.mp3');

            // Modern notification instead of alert
            showNotification('Settings saved successfully!', 'success');
        }

        function selectTheme(theme) {
            const themeSelect = document.getElementById('themeSelect');
            if (themeSelect) {
                themeSelect.value = theme;
                changeTheme(theme);
            }
            
            // Update active theme preview
            document.querySelectorAll('.theme-option').forEach(option => {
                option.classList.remove('active');
            });
            document.querySelector(`.theme-${theme}`).classList.add('active');
        }

        function showNotification(message, type = 'info') {
            const notification = document.createElement('div');
            notification.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                background: var(--bg-secondary);
                color: var(--text-primary);
                padding: 15px 20px;
                border-radius: 10px;
                border-left: 4px solid var(--accent-green);
                box-shadow: 0 10px 30px rgba(0,0,0,0.3);
                z-index: 10000;
                font-weight: 500;
                backdrop-filter: blur(10px);
            `;
            notification.textContent = message;
            
            document.body.appendChild(notification);
            
            if (typeof anime !== 'undefined') {
                anime({
                    targets: notification,
                    translateX: [300, 0],
                    opacity: [0, 1],
                    duration: 400,
                    easing: 'easeOutQuart'
                });
            }
            
            setTimeout(() => {
                if (typeof anime !== 'undefined') {
                    anime({
                        targets: notification,
                        translateX: [0, 300],
                        opacity: [1, 0],
                        duration: 300,
                        easing: 'easeInQuart',
                        complete: () => document.body.removeChild(notification)
                    });
                } else {
                    document.body.removeChild(notification);
                }
            }, 3000);
        }

        // New app functions
        function updateTaskManager() {
            const openAppsCount = document.getElementById('open-apps-count');
            const runningApps = document.getElementById('running-apps');
            
            if (openAppsCount) {
                const count = document.querySelectorAll('.window[style*="flex"]').length;
                openAppsCount.textContent = count;
            }
            
            if (runningApps) {
                const openWindows = document.querySelectorAll('.window[style*="flex"]');
                if (openWindows.length === 0) {
                    runningApps.innerHTML = '<div style="color: var(--text-secondary);">No applications running</div>';
                } else {
                    let appsHTML = '';
                    openWindows.forEach(window => {
                        const title = appWindow.querySelector('.window-header span').textContent;
                        appsHTML += `<div class="file-item">${title}</div>`;
                    });
                    runningApps.innerHTML = appsHTML;
                }
            }
            
            // Simulate CPU and memory usage
            const cpuUsage = document.getElementById('cpu-usage');
            const memoryUsage = document.getElementById('memory-usage');
            if (cpuUsage) cpuUsage.textContent = Math.floor(Math.random() * 30 + 10) + '%';
            if (memoryUsage) memoryUsage.textContent = (Math.random() * 2 + 1.5).toFixed(1) + ' GB';
        }

        function saveText() {
            const content = document.getElementById('text-content').value;
            const blob = new Blob([content], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'document.txt';
            a.click();
            showNotification('Text saved successfully!', 'success');
        }

        function clearText() {
            document.getElementById('text-content').value = '';
            updateTextStats();
        }

        function loadSample() {
            const sampleText = `Welcome to 4ndyOS VER 4.0.0 Core!

This is the enhanced text editor with modern features:
- Real-time character and word counting
- Syntax highlighting support
- File save and load functionality
- Clean, modern interface

Features include:
✓ Glass morphism design
✓ Smooth animations
✓ Integrated modern libraries
✓ Python runtime support
✓ Multiple themes

Start typing to see the live character count update!`;
            
            document.getElementById('text-content').value = sampleText;
            updateTextStats();
        }

        function updateTextStats() {
            const content = document.getElementById('text-content').value;
            const charCount = document.getElementById('char-count');
            const wordCount = document.getElementById('word-count');
            
            if (charCount) charCount.textContent = content.length;
            if (wordCount) wordCount.textContent = content.trim() ? content.trim().split(/\s+/).length : 0;
        }

        function loadImage(event) {
            const file = event.target.files[0];
            if (!file) return;
            
            const reader = new FileReader();
            reader.onload = function(e) {
                const container = document.getElementById('image-container');
                container.innerHTML = `
                    <img src="${e.target.result}" alt="Loaded image" 
                         style="max-width: 100%; max-height: 400px; border-radius: 8px; box-shadow: 0 4px 16px rgba(0,0,0,0.3);">
                `;
            };
            reader.readAsDataURL(file);
        }



        // Add event listener for text editor
        document.addEventListener('DOMContentLoaded', function() {
            const textArea = document.getElementById('text-content');
            if (textArea) {
                textArea.addEventListener('input', updateTextStats);
            }
        });

        // Update task manager periodically
        setInterval(updateTaskManager, 2000);

        

        // Brython-only Python runtime
        function initializePythonRuntime() {
            const output = document.getElementById('python-output') || document.getElementById('code-output');
            
            try {
                if (typeof brython !== 'undefined') {
                    brython({debug: 0, pythonpath: ['.', '/src/lib']});
                    window.pythonRuntime = 'brython';
                    
                    if (output) {
                        output.innerHTML = `
                            <div style="color: #00ff00;">✅ Brython Python runtime ready!</div>
                            <div style="color: #8b5cf6;">🚀 Fast Python execution in browser</div>
                        `;
                    }
                    return 'brython';
                } else {
                    throw new Error('Brython not available');
                }
            } catch (error) {
                if (output) {
                    output.innerHTML = `<div style="color: #ef4444;">❌ Failed to load Brython: ${error.message}</div>`;
                }
                throw error;
            }
        }

        async function runPython() {
            const code = document.getElementById('python-input').value;
            const output = document.getElementById('python-output');
            
            if (!code.trim()) return;
            
            // Auto-load Pyodide if not available
            if (!window.pyodide) {
                output.innerHTML = '<div style="color: #f59e0b;">Loading Python runtime...</div>';
                try {
                    await loadPyodide();
                } catch (error) {
                    return;
                }
            }
            
            try {
                // Create isolated execution context
                await window.pyodide.runPython(`
import sys
from io import StringIO
import traceback

# Capture stdout
old_stdout = sys.stdout
sys.stdout = mystdout = StringIO()

try:
    exec("""${code.replace(/"/g, '\\"').replace(/\n/g, '\\n')}""")
    output = mystdout.getvalue()
except Exception as e:
    output = f"Error: {type(e).__name__}: {str(e)}\\n{traceback.format_exc()}"
finally:
    sys.stdout = old_stdout
                `);
                
                const result = window.pyodide.globals.get('output');
                
                output.innerHTML += `
                    <div style="color: #06b6d4;">>>> Executing Python code...</div>
                    <div style="color: #00ff00;">${result || 'Code executed successfully'}</div>
                `;
                
                // Clean up stdout
                try {
                    window.pyodide.runPython('sys.stdout = sys.__stdout__');
                } catch (cleanupError) {
                    console.warn('Cleanup warning:', cleanupError);
                }
                
            } catch (error) {
                output.innerHTML += `<div style="color: #ef4444;">❌ Error: ${error.message}</div>`;
                console.error('Python Lab execution error:', error);
            }
            
            output.scrollTop = output.scrollHeight;
        }

        function clearPython() {
            document.getElementById('python-output').innerHTML = '<div style="color: #00ff00;">🐍 Brython console cleared</div>';
            document.getElementById('python-input').value = '';
        }
        
        // Initialize Brython on page load
        document.addEventListener('DOMContentLoaded', function() {
            if (typeof brython !== 'undefined') {
                brython({debug: 0, pythonpath: ['.', '/src/lib']});
                window.pythonRuntime = 'brython';
                console.log('Brython initialized successfully');
            }
        });

        // Library demo functions
        function demoAlpine() {
            const demoArea = document.getElementById('demo-area');
            demoArea.innerHTML = `
                <div style="text-align: center;">
                    <h4 style="color: var(--accent-blue); margin-bottom: 15px;">Alpine.js Interactive Demo</h4>
                    <div style="margin: 15px 0;">
                        <p>This entire OS interface is powered by Alpine.js!</p>
                        <p style="color: var(--text-secondary); font-size: 13px;">Reactive data binding, event handling, and component management</p>
                    </div>
                </div>
            `;
        }

        function demoAnime() {
            const demoArea = document.getElementById('demo-area');
            demoArea.innerHTML = `
                <div style="text-align: center;">
                    <h4 style="color: var(--accent-purple); margin-bottom: 15px;">Anime.js Animation Demo</h4>
                    <div id="anime-box" style="width: 60px; height: 60px; background: var(--accent-purple); margin: 15px auto; border-radius: 12px;"></div>
                    <p style="color: var(--text-secondary); font-size: 13px;">Smooth animations throughout the interface</p>
                </div>
            `;
            
            if (typeof anime !== 'undefined') {
                anime({
                    targets: '#anime-box',
                    translateX: [0, 100, -100, 0],
                    rotate: [0, 180, 360],
                    scale: [1, 1.2, 1],
                    duration: 2000,
                    easing: 'easeInOutQuart',
                    loop: true
                });
            }
        }

        function demoLodash() {
            if (typeof _ === 'undefined') {
                document.getElementById('demo-area').innerHTML = '<div style="color: #ef4444;">Lodash not loaded</div>';
                return;
            }
            
            const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
            const shuffled = _.shuffle([...numbers]);
            const chunked = _.chunk(shuffled, 3);
            const sum = _.sum(numbers);
            
            const demoArea = document.getElementById('demo-area');
            demoArea.innerHTML = `
                <div style="text-align: center;">
                    <h4 style="color: var(--accent-green); margin-bottom: 15px;">Lodash Utility Demo</h4>
                    <div style="font-size: 13px; text-align: left; max-width: 400px; margin: 0 auto;">
                        <p><strong>Original:</strong> [${numbers.join(', ')}]</p>
                        <p><strong>Shuffled:</strong> [${shuffled.join(', ')}]</p>
                        <p><strong>Chunked by 3:</strong> ${JSON.stringify(chunked)}</p>
                        <p><strong>Sum:</strong> ${sum}</p>
                    </div>
                </div>
            `;
        }

        function demoHTMX() {
            const demoArea = document.getElementById('demo-area');
            demoArea.innerHTML = `
                <div style="text-align: center;">
                    <h4 style="color: #f59e0b; margin-bottom: 15px;">HTMX Dynamic Demo</h4>
                    <div id="htmx-content" style="padding: 15px; background: var(--glass-bg); border-radius: 8px; margin: 15px 0;">
                        <p>HTMX enables dynamic HTML without complex JavaScript</p>
                        <button onclick="updateHTMXContent()" style="padding: 8px 16px; background: #f59e0b; color: white; border: none; border-radius: 6px; cursor: pointer;">
                            Update Content
                        </button>
                    </div>
                    <p style="color: var(--text-secondary); font-size: 13px;">Dynamic content updates with minimal code</p>
                </div>
            `;
        }

        function updateHTMXContent() {
            const content = document.getElementById('htmx-content');
            const messages = [
                'Content updated dynamically! 🎉',
                'HTMX makes this seamless! ⚡',
                'No complex JavaScript needed! 🚀',
                'Simple yet powerful! ✨'
            ];
            const randomMessage = messages[Math.floor(Math.random() * messages.length)];
            content.innerHTML = `
                <p>${randomMessage}</p>
                <button onclick="updateHTMXContent()" style="padding: 8px 16px; background: #f59e0b; color: white; border: none; border-radius: 6px; cursor: pointer;">
                    Update Again
                </button>
            `;
            
            if (typeof anime !== 'undefined') {
                anime({
                    targets: content,
                    scale: [0.95, 1],
                    opacity: [0.7, 1],
                    duration: 300,
                    easing: 'easeOutQuart'
                });
            }
        }

        // Calculator functionality
        let calcExpression = '';
        let calcDisplay = '0';

        function updateCalcDisplay() {
            const display = document.getElementById('calc-display');
            if (display) {
                display.textContent = calcDisplay;
            }
        }

        function calcInput(value) {
            if (calcDisplay === '0' && !isNaN(value)) {
                calcDisplay = value;
            } else if (value === '±') {
                if (calcDisplay !== '0') {
                    calcDisplay = calcDisplay.startsWith('-') ? calcDisplay.slice(1) : '-' + calcDisplay;
                }
            } else if (value === '%') {
                calcDisplay = (parseFloat(calcDisplay) / 100).toString();
            } else {
                calcDisplay += value;
            }
            updateCalcDisplay();
        }

        function clearCalc() {
            calcExpression = '';
            calcDisplay = '0';
            updateCalcDisplay();
        }

        function calculateResult() {
            try {
                let expression = calcDisplay.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
                let result = eval(expression);
                calcDisplay = result.toString();
                updateCalcDisplay();
            } catch (error) {
                calcDisplay = 'Error';
                updateCalcDisplay();
                setTimeout(() => {
                    clearCalc();
                }, 1500);
            }
        }

        // Close start menu when clicking outside
        document.addEventListener('click', (e) => {
            const startMenu = document.getElementById('startMenu');
            const startButton = document.querySelector('.start-menu-icon');
            
            if (startMenu && startButton && !startMenu.contains(e.target) && !startButton.contains(e.target)) {
                if (typeof anime !== 'undefined' && startMenu.style.display === 'flex') {
                    anime({
                        targets: startMenu,
                        translateY: [0, 15],
                        scale: [1, 0.95],
                        opacity: [1, 0],
                        duration: 250,
                        easing: 'cubicBezier(0.4, 0, 0.2, 1)',
                        complete: () => {
                            startMenu.style.display = 'none';
                        }
                    });
                } else if (startMenu) {
                    startMenu.style.display = 'none';
                }
            }
        });

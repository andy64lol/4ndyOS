let highestZIndex = 1000;
        let activeWindow = null;
        let isDragging = false;
        let initialX;
        let initialY;

        window.addEventListener('load', async () => {
            loadSettings();
            window.pyodide = await loadPyodide();
        });

        async function runPythonCode() {
            const input = document.getElementById('pythonInput').value;
            const output = document.getElementById('pythonOutput');
            try {
                let result = await window.pyodide.runPythonAsync(input);
                output.textContent = result === undefined ? '' : result.toString();
            } catch (err) {
                output.textContent = err;
            }
        }

        function openWindow(appId) {
            const appWindow = document.getElementById(appId);
            if (!appWindow) {
                console.error(`Window with ID ${appId} not found`);
                return;
            }
            
            appWindow.style.display = 'flex';
            updateWindowStack(appId);
            addToTaskbar(appId);
        }

        function closeWindow(appId) {
            document.getElementById(appId).style.display = 'none';
            removeFromTaskbar(appId);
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
                const iconElement = document.querySelector(`.icon[onclick*="${appId}"] img`);

                app.innerHTML = `<img src="${iconElement?.src || 'default-icon.png'}" alt="${altText}" />`;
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
            if (appWindow.style.display === 'none') {
                appWindow.style.display = 'flex';
                updateWindowStack(appId);
            } else {
                appWindow.style.display = 'none';
            }
        }

        function toggleStartMenu() {
            const startMenu = document.getElementById('startMenu');
            startMenu.style.display = startMenu.style.display === 'none' ? 'flex' : 'none';
        }

function showShutdownMenu() {
    document.getElementById('shutdownModal').style.display = 'block';
    document.getElementById('startMenu').style.display = 'none';
}

function closeModal() {
    document.getElementById('shutdownModal').style.display = 'none';
}

function restart() {
    document.body.innerHTML = '<div style="position:fixed;top:0;left:0;width:100%;height:100%;background:#000;color:#fff;display:flex;align-items:center;justify-content:center;font-size:24px;">Restarting System...</div>';
    setTimeout(() => location.reload(), 2000);
}

function turnOff() {
    document.body.innerHTML = '<div style="position:fixed;top:0;left:0;width:100%;height:100%;background:#000;color:#fff;display:flex;align-items:center;justify-content:center;font-size:24px;">System Powered Off</div>';
    setTimeout(() => window.location.href = '../../../index.html', 2000);
}

        function updateClock() {
            const now = new Date();
            document.getElementById('clock').textContent = now.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
            });
        }
        setInterval(updateClock, 1000);
        updateClock();

        function updateWindowStack(windowId) {
            const appWindow = document.getElementById(windowId);
            highestZIndex += 1;
            appWindow.style.zIndex = highestZIndex;
        }

        document.addEventListener('mousedown', (e) => {
            if (e.target.closest('.window-header')) {
                const window = e.target.closest('.window');
                const rect = appWindow.getBoundingClientRect();
                initialX = e.pageX - rect.left;
                initialY = e.pageY - rect.top;
                activeWindow = window;
                isDragging = true;
                updateWindowStack(appWindow.id);
            }
        });

        document.addEventListener('mousemove', (e) => {
            if (isDragging && activeWindow) {
                e.preventDefault();
                let newX = e.pageX - initialX;
                let newY = e.pageY - initialY;

                newX = Math.max(0, Math.min(newX, window.innerWidth - activeWindow.offsetWidth));
                newY = Math.max(0, Math.min(newY, window.innerHeight - activeWindow.offsetHeight));

                activeWindow.style.left = `${newX}px`;
                activeWindow.style.top = `${newY}px`;
            }
        });

        document.addEventListener('mouseup', () => {
            isDragging = false;
            activeWindow = null;
        });

        function loadSettings() {
            const bgColor = localStorage.getItem('bgColor');
            if (bgColor) {
                document.getElementById('desktop').style.background = bgColor;
                document.getElementById('bgColor').value = bgColor;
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
                document.getElementById('outlineColor').value = outlineColor;
            }
        }

        function changeBackground(color) {
            document.getElementById('desktop').style.background = color;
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

        function changeScreenResolution(resolution) {
            const [width, height] = resolution.split('x');
            if (width && height) {
                alert('Screen resolution changes will take effect after restart');
                localStorage.setItem('screenResolution', resolution);
            }
        }

        function saveSettings() {
            const bgColor = document.getElementById('bgColor').value;
            localStorage.setItem('bgColor', bgColor);

            const outlineColor = document.getElementById('outlineColor').value;
            localStorage.setItem('outlineColor', outlineColor);

            const bgImage = document.getElementById('desktop').style.backgroundImage;
            if (bgImage && bgImage !== 'none') {
                localStorage.setItem('bgImage', bgImage);
            }

            alert('Settings saved!');
        }

        document.addEventListener('click', (e) => {
            if (!e.target.closest('#startMenu') && !e.target.closest('.start-menu-icon')) {
                document.getElementById('startMenu').style.display = 'none';
            }
        });

        document.querySelectorAll('.window').forEach((window) => {
            window.addEventListener('mousedown', () => {
                updateWindowStack(appWindow.id);
            });
        });

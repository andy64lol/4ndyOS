let highestZIndex = 1000;

        
        let activeWindow = null;
        let isDragging = false;
        let initialX;
        let initialY;

        
        window.addEventListener('load', loadSettings);

        function openWindow(appId) {
            const appWindow = document.getElementById(appId);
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
            const existingApp = Array.from(openApps.children).find(child => 
                child.getAttribute('data-app-id') === appId
            );
            
            if (existingApp) {
                
                document.getElementById(appId).style.display = 'flex';
                return;
            }
            
            
            const app = document.createElement('div');
            app.className = 'open-app';
            app.setAttribute('data-app-id', appId);
            
            
            let iconSrc;
            const iconElement = document.querySelector(`.icon img[alt="${document.querySelector(`#${appId} .window-header span`).textContent.trim()}"]`);
            if (iconElement) {
                iconSrc = iconElement.src;
            } else {
                
                iconSrc = "https://cdn-icons-png.flaticon.com/512/1077/1077114.png";
            }
            
            app.innerHTML = `<img src="${iconSrc}" alt="${appId}">`;
            app.onclick = () => toggleWindow(appId);
            openApps.appendChild(app);
        }

        function removeFromTaskbar(appId) {
            const openApps = document.getElementById('openApps');
            const app = Array.from(openApps.children).find(child => 
                child.getAttribute('data-app-id') === appId
            );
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
            alert('System restarting...');
            location.reload();
        }

        function turnOff() {
            alert('Shutting down...');
            
            document.body.innerHTML = '<div style="position:fixed;top:0;left:0;width:100%;height:100%;background:#000;color:#fff;display:flex;align-items:center;justify-content:center;font-size:24px;">System Powered Off</div>';
            
            
            setTimeout(function() {
                window.location.href = '../../../index.html';
            }, 2000);
        }

        
        function updateClock() {
            const now = new Date();
            document.getElementById('clock').textContent = 
                now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        }
        setInterval(updateClock, 1000);
        updateClock();

        
        function updateWindowStack(windowId) {
            const appWindow = document.getElementById(windowId);
            highestZIndex += 1;
            appWindow.style.zIndex = highestZIndex;
        }

                function resetWindowStack() {
            const windows = document.querySelectorAll('.window');
            windows.forEach((window, index) => {
                if (appWindow.style.display !== 'none') {
                    appWindow.style.zIndex = 1000 + index;
                }
            });
            highestZIndex = 1000 + windows.length;
        }

        
        document.addEventListener('mousedown', (e) => {
            if (e.target.closest('.window-header')) {
                const window = e.target.closest('.window');
                initialX = e.clientX - parseInt(appWindow.style.left || 0);
                initialY = e.clientY - parseInt(appWindow.style.top || 0);
                activeWindow = window;
                isDragging = true;
                
                
                updateWindowStack(appWindow.id);
            }
        });

        document.addEventListener('mousemove', (e) => {
            if (isDragging && activeWindow) {
                e.preventDefault();
                let newX = e.clientX - initialX;
                let newY = e.clientY - initialY;
                
                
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
                document.querySelectorAll('.window').forEach(window => {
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
            reader.onload = function(e) {
                const imageUrl = e.target.result;
                document.getElementById('desktop').style.backgroundImage = `url(${imageUrl})`;
                localStorage.setItem('bgImage', imageUrl);
            };
            reader.readAsDataURL(file);
        }

        function changeOutlineColor(color) {
            document.querySelectorAll('.window').forEach(window => {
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
            
            
            const bgImage = document.getElementById('desktop').style.backgroundImage;
            if (bgImage && bgImage !== 'none') {
                const urlMatch = bgImage.match(/url\(["']?([^"']*)["']?\)/);
                if (urlMatch && urlMatch[1]) {
                    localStorage.setItem('bgImage', urlMatch[1]);
                }
            }
            
            
            const outlineColor = document.getElementById('outlineColor').value;
            localStorage.setItem('outlineColor', outlineColor);
            
            alert('Settings saved!');
        }

        
        document.addEventListener('click', (e) => {
            if (!e.target.closest('#startMenu') && !e.target.closest('.start-menu-icon')) {
                document.getElementById('startMenu').style.display = 'none';
            }
        });

        
        document.querySelectorAll('.window').forEach(window => {
            window.addEventListener('mousedown', () => {
                updateWindowStack(appWindow.id);
            });
        });

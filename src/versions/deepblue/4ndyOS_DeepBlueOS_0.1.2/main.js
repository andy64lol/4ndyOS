function setRandomBackground() {
            const randomNum = Math.floor(Math.random() * 13) + 1; 
            const paddedNum = String(randomNum).padStart(3, '0'); 
            const imageUrl = `../../assets/wallpapers/wallpaper_${paddedNum}.png`; 
            document.body.style.backgroundImage = `url('${imageUrl}')`; 
        }

        document.addEventListener('DOMContentLoaded', () => {
            setRandomBackground(); 
            updateTime();
            setInterval(updateTime, 1000);
            initializeTheme();
        });

        function updateTime() {
            document.getElementById("time").textContent = new Date().toLocaleTimeString();
        }

        function initializeTheme() {
            const savedTheme = 'light';
            changeTheme(savedTheme);
            document.getElementById('theme').value = savedTheme;
        }

        function openApp(appName) {
            const appUrls = {
                notes: '../apps/notes.html',
                search: 'https://www.so.com/',
                calculator: '../apps/calculator.html',
                media: 'https://ntim.me/media-player/',
                files: '../apps/files.html',
                terminal: '../apps/4ndyTerminal.html',
                bilibili: 'https://www.bilibili.com/',
                user: '../apps/user.html',
                clicker: '../apps/clicker.html'
            };

            const iframe = document.getElementById('app-iframe');
            const src = appUrls[appName];

            if (!src) {
                alert('Application not found!');
                return;
            }

            iframe.src = src;
            document.getElementById('iframe-container').style.display = 'block';
            addCloseButton();
        }

        function addCloseButton() {
            const existingCloseButton = document.querySelector('.close-btn');
            if (existingCloseButton) existingCloseButton.remove();

            const closeButton = document.createElement('button');
            closeButton.textContent = 'Close';
            closeButton.className = 'close-btn';
            closeButton.onclick = closeApp;
            document.getElementById('iframe-container').appendChild(closeButton);
        }

        function closeApp() {
            const iframe = document.getElementById('app-iframe');
            iframe.src = '';
            document.getElementById('iframe-container').style.display = 'none';
            const closeButton = document.querySelector('.close-btn');
            if (closeButton) closeButton.remove();
        }

        function openShutdownMenu() {
            document.getElementById('shutdown-menu').style.display = 'block';
            document.getElementById('shutdown-menu').setAttribute('aria-hidden', 'false');
        }

        function closeShutdownMenu() {
            document.getElementById('shutdown-menu').style.display = 'none';
            document.getElementById('shutdown-menu').setAttribute('aria-hidden', 'true');
        }

        function openSettings() {
            document.getElementById('settings-menu').style.display = 'block';
            document.getElementById('settings-menu').setAttribute('aria-hidden', 'false');
        }

        function closeSettingsMenu() {
            document.getElementById('settings-menu').style.display = 'none';
            document.getElementById('settings-menu').setAttribute('aria-hidden', 'true');
        }

        function shutdown() {
            alert('The system is shutting down. Redirecting to index.html...');
            window.location.href = '../../../index.html';
        }

        function reboot() {
            if (isRebooting) return;
            isRebooting = true;
            closeShutdownMenu();
            const rebootAnimation = document.getElementById('reboot-animation');
            rebootAnimation.style.display = 'flex';
            setTimeout(() => {
                isRebooting = false;
                window.location.reload();
            }, 2000);
        }

        function changeTheme(theme) {
            document.body.classList.remove('dark-theme', 'light-theme');
            document.body.classList.add(`${theme}-theme`);
        }

const themes = {
            default: {
                primary: '#2c3e50',
                secondary: '#34495e',
                accent: '#e74c3e'
            },
            dark: {
                primary: '#1a1a1a',
                secondary: '#2a2a2a',
                accent: '#e74c3e'
            },
            retro: {
                primary: '#2d1b33',
                secondary: '#47354f',
                accent: '#ffd700'
            }
        };

        let systemState = {
            soundEnabled: true,
            currentTheme: 'default'
        };

        function loadSettings() {
            const savedState = localStorage.getItem('stellaros-settings');
            if (savedState) {
                systemState = JSON.parse(savedState);
                applyTheme(systemState.currentTheme);
                document.querySelector('.sound-toggle').classList.toggle('active', systemState.soundEnabled);
            }
        }

        function saveSettings() {
            localStorage.setItem('stellaros-settings', JSON.stringify(systemState));
        }

        function selectTheme(themeName) {
            systemState.currentTheme = themeName;
            applyTheme(themeName);
            updateThemePreviews(themeName);
            saveSettings();
        }

        function applyTheme(themeName) {
            const root = document.documentElement;
            const theme = themes[themeName];
            
            root.style.setProperty('--primary-color', theme.primary);
            root.style.setProperty('--secondary-color', theme.secondary);
            root.style.setProperty('--accent-color', theme.accent);
        }

        function updateThemePreviews(selectedTheme) {
            document.querySelectorAll('.theme-preview').forEach(theme => {
                theme.classList.toggle('selected', theme.dataset.theme === selectedTheme);
            });
        }

        function toggleSound() {
            systemState.soundEnabled = !systemState.soundEnabled;
            document.querySelector('.sound-toggle').classList.toggle('active', systemState.soundEnabled);
            saveSettings();
        }

        function showPowerConfirmation() {
            document.getElementById('dialogOverlay').style.display = 'block';
            document.getElementById('confirmationDialog').style.display = 'block';
        }

        function confirmPowerOff() {
            window.location.href = '../menu/index.html';
        }

        function cancelPowerOff() {
            document.getElementById('dialogOverlay').style.display = 'none';
            document.getElementById('confirmationDialog').style.display = 'none';
        }

        function updateTime() {
            const clock = document.getElementById('clock');
            const now = new Date();
            clock.textContent = now.toLocaleTimeString();
        }

        function showSettings() {
            document.querySelectorAll('.page').forEach(page => {
                page.classList.remove('active');
            });
            document.getElementById('settingsPage').classList.add('active');
            const savedTheme = localStorage.getItem('stellaros-theme') || 'default';
            selectTheme(savedTheme);
            const soundEnabled = localStorage.getItem('stellaros-sound') === 'true';
            document.querySelector('.sound-toggle').classList.toggle('active', soundEnabled);
        }

        function showMainMenu() {
            document.querySelectorAll('.page').forEach(page => {
                page.classList.remove('active');
            });
            document.getElementById('page1').classList.add('active');
        }

        window.addEventListener('load', () => {
            loadSettings();
            updateTime();
            setInterval(updateTime, 1000);
            
            document.querySelectorAll('.game-icon').forEach(img => {
                img.onerror = () => {
                    img.src = '../../../assets/fallback.png';
                };
            });
        });

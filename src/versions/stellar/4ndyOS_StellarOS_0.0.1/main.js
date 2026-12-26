let currentPage = 1;
        const totalPages = 1; 

        
        function updateTime() {
            const clock = document.getElementById('clock');
            const now = new Date();
            clock.textContent = now.toLocaleTimeString();
        }
        setInterval(updateTime, 1000);
        updateTime();

       
        function selectTheme(themeName) {
            document.querySelectorAll('.theme-preview').forEach(theme => {
                theme.classList.remove('selected');
            });
            document.querySelector(`.theme-preview.${themeName}`).classList.add('selected');
            applyTheme(themeName);
        }

        function applyTheme(themeName) {
            const root = document.documentElement;
            
            switch(themeName) {
                case 'dark':
                    root.style.setProperty('--primary-color', '#1a1a1a');
                    root.style.setProperty('--secondary-color', '#2a2a2a');
                    break;
                case 'retro':
                    root.style.setProperty('--primary-color', '#2d1b33');
                    root.style.setProperty('--secondary-color', '#47354f');
                    root.style.setProperty('--accent-color', '#ffd700');
                    break;
                default:
                    root.style.setProperty('--primary-color', '#2c3e50');
                    root.style.setProperty('--secondary-color', '#34495e');
                    root.style.setProperty('--accent-color', '#e74c3c');
            }
            localStorage.setItem('stellaros-theme', themeName);
        }

        
        function toggleSound(button) {
            button.classList.toggle('active');
            const soundEnabled = button.classList.contains('active');
            localStorage.setItem('stellaros-sound', soundEnabled);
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

       
        window.onload = () => {
            const savedTheme = localStorage.getItem('stellaros-theme');
            if (savedTheme) selectTheme(savedTheme);
            
            const soundEnabled = localStorage.getItem('stellaros-sound') === 'true';
            document.querySelector('.sound-toggle').classList.toggle('active', soundEnabled);
        }

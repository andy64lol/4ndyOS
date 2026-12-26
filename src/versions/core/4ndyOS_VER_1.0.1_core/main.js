const openApps = document.getElementById('openApps');
        const startMenu = document.getElementById('startMenu');

        const appNames = {
            app2: "360 Search",
            app3: "Bilibili",
            app8: "QQ Mail",
            terminal: "Terminal",
            settings: "Settings"
        };

        function openWindow(appId) {
            const app = document.getElementById(appId);
            app.style.display = 'flex';
            addTaskbarApp(appId);
            dragElement(app);
        }

        function closeWindow(appId) {
            const app = document.getElementById(appId);
            app.style.display = 'none';
            removeTaskbarApp(appId);
        }

        function minimizeWindow(appId) {
            const app = document.getElementById(appId);
            app.style.display = 'none';
        }

        function addTaskbarApp(appId) {
            if (!document.getElementById(`task-${appId}`)) {
                const task = document.createElement('div');
                task.id = `task-${appId}`;
                task.className = 'open-app';
                task.textContent = appNames[appId] || appId;
                task.onclick = () => restoreWindow(appId);
                openApps.appendChild(task);
            }
        }

        function removeTaskbarApp(appId) {
            const task = document.getElementById(`task-${appId}`);
            if (task) task.remove();
        }

        function restoreWindow(appId) {
            const app = document.getElementById(appId);
            app.style.display = 'flex';
        }

        function updateClock() {
            const now = new Date();
            document.getElementById('clock').textContent = now.toLocaleTimeString();
        }

        function changeBackground(color) {
            document.getElementById('desktop').style.background = color;
        }

        function uploadBackground(event) {
            const file = event.target.files[0];
            const reader = new FileReader();
            reader.onload = function(e) {
                document.getElementById('desktop').style.backgroundImage = `url(${e.target.result})`;
                document.getElementById('desktop').style.backgroundSize = 'cover';
            };
            if (file) {
                reader.readAsDataURL(file);
            }
        }

        function changeOutlineColor(color) {
            const windows = document.querySelectorAll('.window');
            windows.forEach(win => {
                win.style.borderColor = color;
            });
        }

        function changeScreenResolution(resolution) {
            alert(`Screen resolution set to: ${resolution}`);
        }

        function shutdown() {
            window.location.href = "../../../index.html"; 
        }

        function restart() {
            alert("Restart functionality is not implemented yet, wait 'till the update 1.1.0");
        }

        function toggleStartMenu() {
            startMenu.style.display = startMenu.style.display === 'block' ? 'none' : 'block';
        }

        function saveSettings() {
            alert("Settings saved!");
        }

        function dragElement(elmnt) {
            let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
            const header = elmnt.querySelector('.window-header');
            if (header) {
                header.onmousedown = dragMouseDown;
            }

            function dragMouseDown(e) {
                e = e || window.event;
                e.preventDefault();
                pos3 = e.clientX;
                pos4 = e.clientY;
                document.onmouseup = closeDragElement;
                document.onmousemove = elementDrag;
            }

            function elementDrag(e) {
                e = e || window.event;
                e.preventDefault();
                pos1 = pos3 - e.clientX;
                pos2 = pos4 - e.clientY;
                pos3 = e.clientX;
                pos4 = e.clientY;
                elmnt.style.top = (elmnt.offsetTop - pos2) + "px";
                elmnt.style.left = (elmnt.offsetLeft - pos1) + "px";
            }

            function closeDragElement() {
                document.onmouseup = null;
                document.onmousemove = null;
            }
        }

        setInterval(updateClock, 1000);
        updateClock();

let isRebooting = false;
        document.addEventListener('DOMContentLoaded', () => {
            updateTime();
            setInterval(updateTime, 1000);
        });
        function updateTime() {
            document.getElementById("time").textContent = new Date().toLocaleTimeString();
        }
        function openApp(appName) {
            const iframe = document.getElementById("app-iframe");
            let src = "";
            switch (appName) {
                case "notes":
                    src = "../apps/notes.html";
                    break;
                case "search":
                    src = "https://www.so.com/";
                    break;
                case "calculator":
                    src = "../apps/calculator.html";
                    break;
                case "media":
                    src = "https://ntim.me/media-player/";
                    break;
                case "files":
                    src = "../apps/files.html";
                    break;
                case "terminal":
                    src = "../apps/4ndyTerminal.html";
                    break;
                case "bilibili":
                    src = "https://www.bilibili.com/";
                    break;
                case "user":
                    src = "../apps/user.html";
                    break;
                default:
                    alert("Application not found!");
                    return;
            }
            iframe.src = src;
            document.getElementById("iframe-container").style.display = "block";
            addCloseButton();
        }
        function addCloseButton() {
            const existingCloseButton = document.querySelector(".close-btn");
            if (existingCloseButton) {
                existingCloseButton.remove();
            }
            const closeButton = document.createElement("button");
            closeButton.textContent = "Close";
            closeButton.className = "close-btn";
            closeButton.onclick = closeApp;
            document.getElementById("iframe-container").appendChild(closeButton);
        }
        function closeApp() {
            const iframe = document.getElementById("app-iframe");
            iframe.src = "";
            document.getElementById("iframe-container").style.display = "none";
            const closeButton = document.querySelector(".close-btn");
            if (closeButton) {
                closeButton.remove();
            }
        }
        function openShutdownMenu() {
            document.getElementById("shutdown-menu").style.display = "block";
            document.getElementById("shutdown-menu").setAttribute("aria-hidden", "false");
        }
        function closeShutdownMenu() {
            document.getElementById("shutdown-menu").style.display = "none";
            document.getElementById("shutdown-menu").setAttribute("aria-hidden", "true");
        }
        function openSettings() {
            document.getElementById("settings-menu").style.display = "block";
            document.getElementById("settings-menu").setAttribute("aria-hidden", "false");
        }
        function closeSettingsMenu() {
            document.getElementById("settings-menu").style.display = "none";
            document.getElementById("settings-menu").setAttribute("aria-hidden", "true");
        }
        function shutdown() {
            alert("The system is shutting down. Redirecting to index.html...");
            window.location.href = "../../../index.html";
        }
        function reboot() {
            if (isRebooting) return;
            isRebooting = true;
            closeShutdownMenu();
            const rebootAnimation = document.getElementById("reboot-animation");
            rebootAnimation.style.display = "flex";
            setTimeout(() => {
                isRebooting = false;
                window.location.reload();
            }, 2000);
        }
        function changeTheme(theme) {
            if (theme === "dark") {
                document.body.classList.add('dark-theme');
                document.body.classList.remove('light-theme');
            } else {
                document.body.classList.remove('dark-theme');
                document.body.classList.add('light-theme');
            }
        }

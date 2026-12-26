const UPGRADE_MULTIPLIER = 1.5;
        const MIN_AUTO_SPEED = 100;

        const clickButton = document.getElementById('click-button');
        const counter = document.getElementById('counter');
        const autoSpeedDisplay = document.getElementById('auto-speed-display');
        const clickSound = document.getElementById('click-sound');
        const upgradeSound = document.getElementById('upgrade-sound');
        const autoClickerEmoji = document.getElementById('auto-clicker');

        let count = parseInt(localStorage.getItem("count")) || 0;
        let clickValue = parseInt(localStorage.getItem("clickValue")) || 1;
        let autoClicker = parseInt(localStorage.getItem("autoClicker")) || 0;
        let upgradeCost = parseInt(localStorage.getItem("upgradeCost")) || 10;
        let autoClickerCost = parseInt(localStorage.getItem("autoClickerCost")) || 100;
        let autoSpeedCost = parseInt(localStorage.getItem("autoSpeedCost")) || 500;
        let autoSpeed = parseInt(localStorage.getItem("autoSpeed")) || 1000;
        let autoClickerInterval;

        startAutoClicker();
        updateCounter();

        document.querySelector('.game-container').addEventListener('click', (e) => {
            if (e.target.id === 'click-button') handleClick();
            else if (e.target.id === 'upgrade-button') handleUpgrade();
            else if (e.target.id === 'auto-clicker-button') handleAutoClickerUpgrade();
            else if (e.target.id === 'auto-speed-button') handleAutoSpeedUpgrade();
        });

        function handleClick() {
            count += clickValue;
            clickSound.play();
            showClickEffect();
            updateCounter();
        }

        function handleUpgrade() {
            if (count >= upgradeCost) {
                count -= upgradeCost;
                clickValue++;
                upgradeCost = Math.floor(upgradeCost * UPGRADE_MULTIPLIER);
                upgradeSound.play();
                updateCounter();
            }
        }

        function handleAutoClickerUpgrade() {
            if (count >= autoClickerCost) {
                count -= autoClickerCost;
                autoClicker++;
                autoClickerCost = Math.floor(autoClickerCost * UPGRADE_MULTIPLIER);
                upgradeSound.play();
                updateCounter();
                startAutoClicker();
            }
        }

        function handleAutoSpeedUpgrade() {
            if (count >= autoSpeedCost && autoSpeed > MIN_AUTO_SPEED) {
                count -= autoSpeedCost;
                autoSpeed = Math.max(autoSpeed - 100, MIN_AUTO_SPEED);
                autoSpeedCost = Math.floor(autoSpeedCost * UPGRADE_MULTIPLIER);
                upgradeSound.play();
                updateCounter();
                startAutoClicker();
            }
        }

        function updateCounter() {
            counter.textContent = count;
            document.getElementById('upgrade-button').textContent = `Upgrade Click (+${clickValue} per click) - Cost: ${upgradeCost}`;
            document.getElementById('auto-clicker-button').textContent = `Upgrade Auto-Clicker (+${autoClicker} per sec) - Cost: ${autoClickerCost}`;
            document.getElementById('auto-speed-button').textContent = `Upgrade Auto-Speed (Interval: ${autoSpeed}ms) - Cost: ${autoSpeedCost}`;
            autoSpeedDisplay.textContent = autoSpeed;

            document.getElementById('upgrade-button').disabled = count < upgradeCost;
            document.getElementById('auto-clicker-button').disabled = count < autoClickerCost;
            document.getElementById('auto-speed-button').disabled = count < autoSpeedCost || autoSpeed <= MIN_AUTO_SPEED;

            saveProgress();
        }

        function saveProgress() {
            localStorage.setItem("count", count);
            localStorage.setItem("clickValue", clickValue);
            localStorage.setItem("autoClicker", autoClicker);
            localStorage.setItem("upgradeCost", upgradeCost);
            localStorage.setItem("autoClickerCost", autoClickerCost);
            localStorage.setItem("autoSpeedCost", autoSpeedCost);
            localStorage.setItem("autoSpeed", autoSpeed);
        }

        function startAutoClicker() {
            clearInterval(autoClickerInterval);
            if (autoClicker > 0) {
                autoClickerEmoji.style.opacity = "1";
                autoClickerInterval = setInterval(() => {
                    count += autoClicker;
                    updateCounter();
                }, autoSpeed);
            }
        }

        function showClickEffect() {
            const effect = document.createElement("div");
            effect.textContent = `+${clickValue}`;
            effect.classList.add("click-effect");
            effect.style.left = `${Math.random() * 50 + 25}%`;
            document.body.appendChild(effect);
            setTimeout(() => effect.remove(), 1000);
        }

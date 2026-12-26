class ClickerGame {
            constructor() {
                this.gameData = this.loadGameData();
                this.autoClickInterval = null;
                this.powerupTimers = {};
                
                this.initializeElements();
                this.bindEvents();
                this.renderUpgrades();
                this.renderPowerups();
                this.updateDisplay();
                this.startAutoClicker();
                this.startAutoSave();
                
                // Check for achievements
                this.checkAchievements();
            }
            
            initializeElements() {
                this.scoreDisplay = document.getElementById('score-display');
                this.clickButton = document.getElementById('click-button');
                this.totalClicksDisplay = document.getElementById('total-clicks');
                this.cpsDisplay = document.getElementById('clicks-per-second');
                this.clickPowerDisplay = document.getElementById('click-power');
                this.autoClickersDisplay = document.getElementById('auto-clickers');
                this.levelDisplay = document.getElementById('level-display');
                this.levelProgress = document.getElementById('level-progress');
                this.levelCurrent = document.getElementById('level-current');
                this.levelTarget = document.getElementById('level-target');
                this.upgradesContainer = document.getElementById('upgrades-container');
                this.powerupsContainer = document.getElementById('powerups-container');
                this.floatingNumbers = document.getElementById('floating-numbers');
                this.achievementPopup = document.getElementById('achievement-popup');
                this.achievementText = document.getElementById('achievement-text');
                this.achievementCount = document.getElementById('achievement-count');
                this.achievementProgress = document.getElementById('achievement-progress');
                this.settingsModal = document.getElementById('settings-modal');
            }
            
            bindEvents() {
                this.clickButton.addEventListener('click', (e) => this.handleClick(e));
                
                document.getElementById('settings-btn').addEventListener('click', () => {
                    this.settingsModal.classList.remove('hidden');
                });
                
                document.getElementById('settings-close').addEventListener('click', () => {
                    this.settingsModal.classList.add('hidden');
                });
                
                document.getElementById('reset-game').addEventListener('click', () => {
                    if (confirm('Are you sure you want to reset your game? This cannot be undone!')) {
                        this.resetGame();
                    }
                });
                
                // Keyboard shortcuts
                document.addEventListener('keydown', (e) => {
                    if (e.code === 'Space') {
                        e.preventDefault();
                        this.handleClick();
                    }
                });
            }
            
            loadGameData() {
                const saved = localStorage.getItem('deepblue-clicker-game');
                if (saved) {
                    return JSON.parse(saved);
                }
                
                return {
                    score: 0,
                    totalClicks: 0,
                    clickPower: 1,
                    level: 1,
                    levelProgress: 0,
                    autoClickers: 0,
                    upgrades: {
                        clickPower: 0,
                        autoClicker: 0,
                        energyBoost: 0,
                        quantumClick: 0,
                        megaBoost: 0
                    },
                    achievements: [],
                    powerupsActive: {},
                    totalEarned: 0,
                    startTime: Date.now()
                };
            }
            
            saveGameData() {
                if (document.getElementById('auto-save').checked) {
                    localStorage.setItem('deepblue-clicker-game', JSON.stringify(this.gameData));
                }
            }
            
            handleClick(event = null) {
                const power = this.getClickPower();
                this.gameData.score += power;
                this.gameData.totalClicks++;
                this.gameData.totalEarned += power;
                this.gameData.levelProgress += power;
                
                // Visual feedback
                if (event) {
                    this.clickButton.classList.add('pulse-animation');
                    setTimeout(() => this.clickButton.classList.remove('pulse-animation'), 300);
                    
                    this.showFloatingNumber(power, event.clientX, event.clientY);
                }
                
                this.checkLevelUp();
                this.updateDisplay();
                this.checkAchievements();
            }
            
            getClickPower() {
                let power = this.gameData.clickPower;
                
                // Apply powerup multipliers
                if (this.gameData.powerupsActive.doubleClick && this.gameData.powerupsActive.doubleClick > Date.now()) {
                    power *= 2;
                }
                if (this.gameData.powerupsActive.megaClick && this.gameData.powerupsActive.megaClick > Date.now()) {
                    power *= 5;
                }
                
                return power;
            }
            
            showFloatingNumber(value, x, y) {
                const floatingNum = document.createElement('div');
                floatingNum.className = 'floating-number absolute text-2xl font-bold text-green-400 pointer-events-none';
                floatingNum.textContent = `+${this.formatNumber(value)}`;
                floatingNum.style.left = '50%';
                floatingNum.style.top = '50%';
                floatingNum.style.transform = 'translate(-50%, -50%)';
                
                this.floatingNumbers.appendChild(floatingNum);
                
                setTimeout(() => {
                    if (floatingNum.parentNode) {
                        floatingNum.parentNode.removeChild(floatingNum);
                    }
                }, 1000);
            }
            
            checkLevelUp() {
                const requiredXP = this.getLevelRequirement(this.gameData.level);
                
                if (this.gameData.levelProgress >= requiredXP) {
                    this.gameData.level++;
                    this.gameData.levelProgress = 0;
                    this.gameData.clickPower += Math.floor(this.gameData.level / 5) + 1;
                    
                    this.showAchievement(`Level Up! Reached Level ${this.gameData.level}`);
                }
            }
            
            getLevelRequirement(level) {
                return Math.floor(100 * Math.pow(1.5, level - 1));
            }
            
            buyUpgrade(upgradeType) {
                const cost = this.getUpgradeCost(upgradeType);
                
                if (this.gameData.score >= cost) {
                    this.gameData.score -= cost;
                    this.gameData.upgrades[upgradeType]++;
                    
                    this.applyUpgrade(upgradeType);
                    this.updateDisplay();
                    this.renderUpgrades();
                    this.checkAchievements();
                }
            }
            
            getUpgradeCost(upgradeType) {
                const baseCosts = {
                    clickPower: 50,
                    autoClicker: 100,
                    energyBoost: 500,
                    quantumClick: 2000,
                    megaBoost: 10000
                };
                
                const level = this.gameData.upgrades[upgradeType];
                return Math.floor(baseCosts[upgradeType] * Math.pow(1.5, level));
            }
            
            applyUpgrade(upgradeType) {
                switch (upgradeType) {
                    case 'clickPower':
                        this.gameData.clickPower += 1;
                        break;
                    case 'autoClicker':
                        this.gameData.autoClickers++;
                        break;
                    case 'energyBoost':
                        this.gameData.clickPower += 5;
                        break;
                    case 'quantumClick':
                        this.gameData.clickPower += 10;
                        break;
                    case 'megaBoost':
                        this.gameData.clickPower += 25;
                        break;
                }
            }
            
            activatePowerup(powerupType) {
                const costs = {
                    doubleClick: 1000,
                    megaClick: 5000,
                    timeWarp: 10000
                };
                
                if (this.gameData.score >= costs[powerupType]) {
                    this.gameData.score -= costs[powerupType];
                    
                    const duration = 30000; // 30 seconds
                    this.gameData.powerupsActive[powerupType] = Date.now() + duration;
                    
                    if (powerupType === 'timeWarp') {
                        // Give 10 seconds worth of auto-clicker income
                        const autoIncome = this.gameData.autoClickers * 10;
                        this.gameData.score += autoIncome;
                    }
                    
                    this.updateDisplay();
                    this.renderPowerups();
                    
                    // Clear powerup after duration
                    setTimeout(() => {
                        delete this.gameData.powerupsActive[powerupType];
                        this.renderPowerups();
                    }, duration);
                }
            }
            
            renderUpgrades() {
                const upgrades = [
                    {
                        id: 'clickPower',
                        name: 'Enhanced Cursor',
                        description: '+1 click power',
                        icon: '👆',
                        cost: this.getUpgradeCost('clickPower'),
                        owned: this.gameData.upgrades.clickPower
                    },
                    {
                        id: 'autoClicker',
                        name: 'Auto Clicker',
                        description: 'Clicks automatically',
                        icon: '🤖',
                        cost: this.getUpgradeCost('autoClicker'),
                        owned: this.gameData.upgrades.autoClicker
                    },
                    {
                        id: 'energyBoost',
                        name: 'Energy Boost',
                        description: '+5 click power',
                        icon: '⚡',
                        cost: this.getUpgradeCost('energyBoost'),
                        owned: this.gameData.upgrades.energyBoost
                    },
                    {
                        id: 'quantumClick',
                        name: 'Quantum Click',
                        description: '+10 click power',
                        icon: '🌟',
                        cost: this.getUpgradeCost('quantumClick'),
                        owned: this.gameData.upgrades.quantumClick
                    },
                    {
                        id: 'megaBoost',
                        name: 'Mega Boost',
                        description: '+25 click power',
                        icon: '💥',
                        cost: this.getUpgradeCost('megaBoost'),
                        owned: this.gameData.upgrades.megaBoost
                    }
                ];
                
                this.upgradesContainer.innerHTML = '';
                
                upgrades.forEach(upgrade => {
                    const canAfford = this.gameData.score >= upgrade.cost;
                    
                    const upgradeElement = document.createElement('div');
                    upgradeElement.className = `upgrade-card p-3 bg-white rounded-lg border cursor-pointer transition-all ${
                        canAfford ? 'border-green-300 hover:border-green-400' : 'border-gray-200 opacity-50'
                    }`;
                    
                    upgradeElement.innerHTML = `
                        <div class="flex items-center justify-between">
                            <div class="flex items-center">
                                <span class="text-2xl mr-3">${upgrade.icon}</span>
                                <div>
                                    <h4 class="font-semibold text-gray-800">${upgrade.name}</h4>
                                    <p class="text-xs text-gray-600">${upgrade.description}</p>
                                    <p class="text-xs text-blue-600">Owned: ${upgrade.owned}</p>
                                </div>
                            </div>
                            <div class="text-right">
                                <p class="font-bold text-green-600">${this.formatNumber(upgrade.cost)}</p>
                                <p class="text-xs text-gray-500">Energy</p>
                            </div>
                        </div>
                    `;
                    
                    if (canAfford) {
                        upgradeElement.addEventListener('click', () => this.buyUpgrade(upgrade.id));
                    }
                    
                    this.upgradesContainer.appendChild(upgradeElement);
                });
            }
            
            renderPowerups() {
                const powerups = [
                    {
                        id: 'doubleClick',
                        name: 'Double Click',
                        description: '2x click power for 30s',
                        icon: '⚡',
                        cost: 1000,
                        active: this.gameData.powerupsActive.doubleClick > Date.now()
                    },
                    {
                        id: 'megaClick',
                        name: 'Mega Click',
                        description: '5x click power for 30s',
                        icon: '💫',
                        cost: 5000,
                        active: this.gameData.powerupsActive.megaClick > Date.now()
                    },
                    {
                        id: 'timeWarp',
                        name: 'Time Warp',
                        description: 'Instant 10s income',
                        icon: '🕐',
                        cost: 10000,
                        active: false
                    }
                ];
                
                this.powerupsContainer.innerHTML = '';
                
                powerups.forEach(powerup => {
                    const canAfford = this.gameData.score >= powerup.cost && !powerup.active;
                    
                    const powerupElement = document.createElement('button');
                    powerupElement.className = `p-3 rounded-lg border-2 transition-all ${
                        powerup.active ? 'bg-yellow-100 border-yellow-400' :
                        canAfford ? 'bg-white border-blue-300 hover:border-blue-400 hover:bg-blue-50' :
                        'bg-gray-100 border-gray-200 opacity-50'
                    }`;
                    
                    powerupElement.innerHTML = `
                        <div class="text-center">
                            <div class="text-2xl mb-1">${powerup.icon}</div>
                            <div class="text-xs font-medium">${powerup.name}</div>
                            <div class="text-xs text-gray-600">${this.formatNumber(powerup.cost)}</div>
                        </div>
                    `;
                    
                    if (canAfford) {
                        powerupElement.addEventListener('click', () => this.activatePowerup(powerup.id));
                    }
                    
                    this.powerupsContainer.appendChild(powerupElement);
                });
            }
            
            updateDisplay() {
                this.scoreDisplay.textContent = this.formatNumber(this.gameData.score);
                this.totalClicksDisplay.textContent = this.formatNumber(this.gameData.totalClicks);
                this.clickPowerDisplay.textContent = this.formatNumber(this.getClickPower());
                this.autoClickersDisplay.textContent = this.formatNumber(this.gameData.autoClickers);
                this.levelDisplay.textContent = this.gameData.level;
                
                // Level progress
                const requiredXP = this.getLevelRequirement(this.gameData.level);
                const progressPercent = (this.gameData.levelProgress / requiredXP) * 100;
                this.levelProgress.style.width = `${progressPercent}%`;
                this.levelCurrent.textContent = this.formatNumber(this.gameData.levelProgress);
                this.levelTarget.textContent = this.formatNumber(requiredXP);
                
                // CPS calculation
                const cps = this.gameData.autoClickers;
                this.cpsDisplay.textContent = this.formatNumber(cps);
            }
            
            startAutoClicker() {
                this.autoClickInterval = setInterval(() => {
                    if (this.gameData.autoClickers > 0) {
                        const income = this.gameData.autoClickers;
                        this.gameData.score += income;
                        this.gameData.totalEarned += income;
                        this.gameData.levelProgress += income;
                        
                        this.checkLevelUp();
                        this.updateDisplay();
                    }
                }, 1000);
            }
            
            startAutoSave() {
                setInterval(() => {
                    this.saveGameData();
                }, 10000); // Save every 10 seconds
            }
            
            checkAchievements() {
                const achievements = [
                    { id: 'first_click', name: 'First Click', description: 'Click for the first time', condition: () => this.gameData.totalClicks >= 1 },
                    { id: 'hundred_clicks', name: 'Century', description: 'Click 100 times', condition: () => this.gameData.totalClicks >= 100 },
                    { id: 'thousand_clicks', name: 'Millennium', description: 'Click 1,000 times', condition: () => this.gameData.totalClicks >= 1000 },
                    { id: 'first_upgrade', name: 'First Upgrade', description: 'Buy your first upgrade', condition: () => Object.values(this.gameData.upgrades).some(count => count > 0) },
                    { id: 'level_10', name: 'Double Digits', description: 'Reach level 10', condition: () => this.gameData.level >= 10 },
                    { id: 'million_points', name: 'Millionaire', description: 'Earn 1 million energy points', condition: () => this.gameData.totalEarned >= 1000000 },
                    { id: 'auto_army', name: 'Auto Army', description: 'Own 10 auto clickers', condition: () => this.gameData.autoClickers >= 10 },
                    { id: 'power_house', name: 'Power House', description: 'Reach 100 click power', condition: () => this.gameData.clickPower >= 100 },
                    { id: 'level_25', name: 'Quarter Century', description: 'Reach level 25', condition: () => this.gameData.level >= 25 },
                    { id: 'dedication', name: 'Dedication', description: 'Play for 1 hour', condition: () => Date.now() - this.gameData.startTime >= 3600000 }
                ];
                
                achievements.forEach(achievement => {
                    if (!this.gameData.achievements.includes(achievement.id) && achievement.condition()) {
                        this.gameData.achievements.push(achievement.id);
                        this.showAchievement(achievement.name);
                    }
                });
                
                this.updateAchievementProgress();
            }
            
            updateAchievementProgress() {
                const totalAchievements = 10;
                const unlockedCount = this.gameData.achievements.length;
                const progressPercent = (unlockedCount / totalAchievements) * 100;
                
                this.achievementCount.textContent = `${unlockedCount}/${totalAchievements}`;
                this.achievementProgress.style.width = `${progressPercent}%`;
            }
            
            showAchievement(name) {
                this.achievementText.textContent = name;
                this.achievementPopup.classList.remove('hidden');
                this.achievementPopup.classList.add('achievement-popup');
                
                setTimeout(() => {
                    this.achievementPopup.classList.add('hidden');
                    this.achievementPopup.classList.remove('achievement-popup');
                }, 3000);
            }
            
            formatNumber(num) {
                if (num < 1000) return num.toString();
                if (num < 1000000) return (num / 1000).toFixed(1) + 'K';
                if (num < 1000000000) return (num / 1000000).toFixed(1) + 'M';
                if (num < 1000000000000) return (num / 1000000000).toFixed(1) + 'B';
                return (num / 1000000000000).toFixed(1) + 'T';
            }
            
            resetGame() {
                localStorage.removeItem('deepblue-clicker-game');
                this.gameData = this.loadGameData();
                this.updateDisplay();
                this.renderUpgrades();
                this.renderPowerups();
                this.settingsModal.classList.add('hidden');
            }
        }
        
        // Initialize the game
        const clickerGame = new ClickerGame();
        
        // Prevent context menu on click button
        document.getElementById('click-button').addEventListener('contextmenu', (e) => {
            e.preventDefault();
        });

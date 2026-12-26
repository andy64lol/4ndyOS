class Calculator {
            constructor() {
                this.currentValue = '0';
                this.previousValue = '';
                this.operator = '';
                this.waitingForValue = false;
                this.memory = 0;
                this.history = [];
                this.scientificMode = false;
                this.historyVisible = false;
                
                this.display = document.getElementById('current-display');
                this.previousDisplay = document.getElementById('previous-operation');
                this.memoryDisplay = document.getElementById('memory-display');
                this.memoryValue = document.getElementById('memory-value');
                this.scientificPanel = document.getElementById('scientific-panel');
                this.scientificToggle = document.getElementById('scientific-toggle');
                this.historyPanel = document.getElementById('history-panel');
                this.historyToggle = document.getElementById('history-toggle');
                this.historyList = document.getElementById('history-list');
                
                this.updateDisplay();
                this.loadFromStorage();
            }
            
            inputNumber(num) {
                if (this.waitingForValue) {
                    this.currentValue = num;
                    this.waitingForValue = false;
                } else {
                    this.currentValue = this.currentValue === '0' ? num : this.currentValue + num;
                }
                this.updateDisplay();
            }
            
            inputDecimal() {
                if (this.waitingForValue) {
                    this.currentValue = '0.';
                    this.waitingForValue = false;
                } else if (this.currentValue.indexOf('.') === -1) {
                    this.currentValue += '.';
                }
                this.updateDisplay();
            }
            
            inputOperator(nextOperator) {
                const inputValue = parseFloat(this.currentValue);
                
                if (this.previousValue === '') {
                    this.previousValue = inputValue;
                } else if (this.operator) {
                    const currentValue = this.previousValue || 0;
                    const newValue = this.performCalculation(currentValue, inputValue, this.operator);
                    if (!isFinite(newValue)) {
                        this.currentValue = 'Error';
                        this.previousValue = '';
                        this.operator = '';
                        this.waitingForValue = true;
                        this.updateDisplay();
                        this.clearPreviousDisplay();
                        return;
                    }
                    this.currentValue = String(newValue);
                    this.previousValue = newValue;
                }
                
                this.waitingForValue = true;
                this.operator = nextOperator;
                this.updatePreviousDisplay();
                this.updateDisplay();
            }
            
            calculate() {
                const inputValue = parseFloat(this.currentValue);
                
                if (this.previousValue !== '' && this.operator) {
                    const newValue = this.performCalculation(this.previousValue, inputValue, this.operator);
                    if (!isFinite(newValue)) {
                        this.currentValue = 'Error';
                        this.previousValue = '';
                        this.operator = '';
                        this.waitingForValue = true;
                        this.updateDisplay();
                        this.clearPreviousDisplay();
                        return;
                    }
                    const calculation = `${this.previousValue} ${this.operator} ${inputValue} = ${newValue}`;
                    
                    this.addToHistory(calculation);
                    this.currentValue = String(newValue);
                    this.previousValue = '';
                    this.operator = '';
                    this.waitingForValue = true;
                    this.updateDisplay();
                    this.clearPreviousDisplay();
                    this.saveToStorage();
                }
            }
            
            performCalculation(firstValue, secondValue, operator) {
                switch (operator) {
                    case '+':
                        return firstValue + secondValue;
                    case '-':
                        return firstValue - secondValue;
                    case '×':
                        return firstValue * secondValue;
                    case '÷':
                        return secondValue !== 0 ? firstValue / secondValue : NaN;
                    case '^':
                        return Math.pow(firstValue, secondValue);
                    default:
                        return secondValue;
                }
            }
            
            clearAll() {
                this.currentValue = '0';
                this.previousValue = '';
                this.operator = '';
                this.waitingForValue = false;
                this.updateDisplay();
                this.clearPreviousDisplay();
            }
            
            clearEntry() {
                this.currentValue = '0';
                this.updateDisplay();
            }
            
            backspace() {
                if (this.currentValue.length > 1) {
                    this.currentValue = this.currentValue.slice(0, -1);
                } else {
                    this.currentValue = '0';
                }
                this.updateDisplay();
            }
            
            toggleSign() {
                if (this.currentValue !== '0') {
                    this.currentValue = this.currentValue.charAt(0) === '-' 
                        ? this.currentValue.slice(1) 
                        : '-' + this.currentValue;
                    this.updateDisplay();
                }
            }
            
            // Memory functions
            memoryRecall() {
                this.currentValue = String(this.memory);
                this.updateDisplay();
            }
            
            memoryClear() {
                this.memory = 0;
                this.updateMemoryDisplay();
            }
            
            memoryAdd() {
                this.memory += parseFloat(this.currentValue);
                this.updateMemoryDisplay();
                this.saveToStorage();
            }
            
            memorySubtract() {
                this.memory -= parseFloat(this.currentValue);
                this.updateMemoryDisplay();
                this.saveToStorage();
            }
            
            // Scientific functions
            scientificFunction(func) {
                const value = parseFloat(this.currentValue);
                let result;
                
                switch (func) {
                    case 'sin':
                        result = Math.sin(value * Math.PI / 180);
                        break;
                    case 'cos':
                        result = Math.cos(value * Math.PI / 180);
                        break;
                    case 'tan':
                        result = Math.tan(value * Math.PI / 180);
                        break;
                    case 'log':
                        result = Math.log10(value);
                        break;
                    case 'ln':
                        result = Math.log(value);
                        break;
                    case 'sqrt':
                        result = Math.sqrt(value);
                        break;
                    case 'square':
                        result = value * value;
                        break;
                    case 'power':
                        this.inputOperator('^');
                        return;
                }
                
                if (!isNaN(result) && isFinite(result)) {
                    const calculation = `${func}(${value}) = ${result}`;
                    this.addToHistory(calculation);
                    this.currentValue = String(result);
                    this.updateDisplay();
                    this.saveToStorage();
                }
            }
            
            toggleScientific() {
                this.scientificMode = !this.scientificMode;
                if (this.scientificMode) {
                    this.scientificPanel.classList.remove('hidden');
                    this.scientificToggle.textContent = 'Hide Scientific Functions';
                } else {
                    this.scientificPanel.classList.add('hidden');
                    this.scientificToggle.textContent = 'Show Scientific Functions';
                }
            }
            
            toggleHistory() {
                this.historyVisible = !this.historyVisible;
                if (this.historyVisible) {
                    this.historyPanel.classList.remove('hidden');
                    this.historyToggle.textContent = 'Hide History';
                } else {
                    this.historyPanel.classList.add('hidden');
                    this.historyToggle.textContent = 'Show History';
                }
            }
            
            addToHistory(calculation) {
                this.history.unshift(calculation);
                if (this.history.length > 10) {
                    this.history = this.history.slice(0, 10);
                }
                this.updateHistoryDisplay();
            }
            
            clearHistory() {
                this.history = [];
                this.updateHistoryDisplay();
                this.saveToStorage();
            }
            
            updateDisplay() {
                const value = parseFloat(this.currentValue);
                this.display.textContent = this.formatNumber(value);
            }
            
            updatePreviousDisplay() {
                if (this.previousValue && this.operator) {
                    this.previousDisplay.textContent = `${this.formatNumber(this.previousValue)} ${this.operator}`;
                }
            }
            
            clearPreviousDisplay() {
                this.previousDisplay.textContent = '';
            }
            
            updateMemoryDisplay() {
                if (this.memory !== 0) {
                    this.memoryDisplay.classList.remove('hidden');
                    this.memoryValue.textContent = this.formatNumber(this.memory);
                } else {
                    this.memoryDisplay.classList.add('hidden');
                }
            }
            
            updateHistoryDisplay() {
                if (this.history.length === 0) {
                    this.historyList.innerHTML = '<div class="text-sm text-gray-500 text-center">No calculations yet</div>';
                } else {
                    this.historyList.innerHTML = this.history.map(calc => 
                        `<div class="text-sm text-gray-700 p-1 hover:bg-gray-200 rounded cursor-pointer" onclick="calculator.useHistoryValue('${calc}')">${calc}</div>`
                    ).join('');
                }
            }
            
            useHistoryValue(calculation) {
                const result = calculation.split(' = ')[1];
                if (result) {
                    this.currentValue = result;
                    this.updateDisplay();
                }
            }
            
            formatNumber(num) {
                if (isNaN(num)) return 'Error';
                if (!isFinite(num)) return 'Infinity';
                
                // Handle very large or very small numbers
                if (Math.abs(num) > 1e10 || (Math.abs(num) < 1e-6 && num !== 0)) {
                    return num.toExponential(6);
                }
                
                // Format with appropriate decimal places
                const str = num.toString();
                if (str.length > 12) {
                    return parseFloat(num.toPrecision(10)).toString();
                }
                
                return str;
            }
            
            saveToStorage() {
                const data = {
                    memory: this.memory,
                    history: this.history
                };
                localStorage.setItem('deepblue-calculator', JSON.stringify(data));
            }
            
            loadFromStorage() {
                const saved = localStorage.getItem('deepblue-calculator');
                if (saved) {
                    const data = JSON.parse(saved);
                    this.memory = data.memory || 0;
                    this.history = data.history || [];
                    this.updateMemoryDisplay();
                    this.updateHistoryDisplay();
                }
            }
        }
        
        // Initialize calculator
        const calculator = new Calculator();
        
        // Global functions for button clicks
        function inputNumber(num) { calculator.inputNumber(num); }
        function inputDecimal() { calculator.inputDecimal(); }
        function inputOperator(op) { calculator.inputOperator(op); }
        function calculate() { calculator.calculate(); }
        function clearAll() { calculator.clearAll(); }
        function clearEntry() { calculator.clearEntry(); }
        function backspace() { calculator.backspace(); }
        function toggleSign() { calculator.toggleSign(); }
        function memoryRecall() { calculator.memoryRecall(); }
        function memoryClear() { calculator.memoryClear(); }
        function memoryAdd() { calculator.memoryAdd(); }
        function memorySubtract() { calculator.memorySubtract(); }
        function scientificFunction(func) { calculator.scientificFunction(func); }
        function toggleScientific() { calculator.toggleScientific(); }
        function toggleHistory() { calculator.toggleHistory(); }
        function clearHistory() { calculator.clearHistory(); }
        
        // Keyboard support
        document.addEventListener('keydown', (e) => {
            if (e.key >= '0' && e.key <= '9') {
                calculator.inputNumber(e.key);
            } else if (e.key === '.') {
                calculator.inputDecimal();
            } else if (e.key === '+') {
                calculator.inputOperator('+');
            } else if (e.key === '-') {
                calculator.inputOperator('-');
            } else if (e.key === '*') {
                calculator.inputOperator('×');
            } else if (e.key === '/') {
                e.preventDefault();
                calculator.inputOperator('÷');
            } else if (e.key === 'Enter' || e.key === '=') {
                calculator.calculate();
            } else if (e.key === 'Escape') {
                calculator.clearAll();
            } else if (e.key === 'Backspace') {
                calculator.backspace();
            }
        });

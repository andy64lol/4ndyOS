let numbers = [];
        let points = 0;
        let highScore = localStorage.getItem("highScore") || 0;
        document.getElementById("high-score").innerText = highScore;
        
        function startGame() {
            document.getElementById("start-screen").style.display = "none";
            document.getElementById("game-screen").style.display = "block";
            points = 0; // Reset points when starting a new game
            document.getElementById("points").innerText = points;
            generateCards();
        }

        function generateCards() {
            let numSet = new Set();
            while (numSet.size < 4) {
                numSet.add(Math.floor(Math.random() * 12) + 1);
            }
            numbers = Array.from(numSet);
            selectedCards = [];
            document.getElementById("result").innerText = "";
            renderCards();
        }

        function renderCards() {
            document.getElementById("cards").innerHTML = numbers.map((n, i) => 
                `<div class='card fade-in' onclick='selectCard(${i})' id='card${i}'>${n}</div>`
            ).join('');
            document.getElementById("operator-buttons").style.display = "none";
        }

        let selectedCards = [];
        function selectCard(index) {
            let cardElement = document.getElementById(`card${index}`);
            if (selectedCards.includes(index)) {
                selectedCards = selectedCards.filter(i => i !== index);
                cardElement.classList.remove("selected");
            } else if (selectedCards.length < 2) {
                selectedCards.push(index);
                cardElement.classList.add("selected");
            }
            
            document.getElementById("operator-buttons").style.display = selectedCards.length === 2 ? "block" : "none";
        }

        function resetSelection() {
            selectedCards.forEach(index => document.getElementById(`card${index}`).classList.remove("selected"));
            selectedCards = [];
            document.getElementById("operator-buttons").style.display = "none";
        }

        function performOperation(operator) {
            if (selectedCards.length !== 2) return;
            
            let num1 = numbers[selectedCards[0]];
            let num2 = numbers[selectedCards[1]];
            let result;
            
            switch (operator) {
                case "+": result = num1 + num2; break;
                case "-":
                    let x = Math.max(num1, num2);
                    let y = Math.min(num1, num2);
                    result = x - y;
                    break;
                case "*": result = num1 * num2; break;
                case "/": 
                    if (num2 === 0) {
                        document.getElementById("result").innerText = "Invalid division!";
                        return;
                    }
                    result = num1 / num2;
                    if (!Number.isInteger(result)) {
                        let roundedResult = Math.round(result);
                        if (roundedResult === 0) {
                            document.getElementById("result").innerText = "Invalid division! Rounded result is 0.";
                            return;
                        }
                        result = roundedResult;
                    }
                    break;
                case "ʌ":
                    result = Math.pow(num1, num2);
                    if (!Number.isInteger(result)) {
                        result = Math.round(result);
                    }
                    break;
                case "√": 
                    if (num2 < 0) {
                        document.getElementById("result").innerText = "Invalid square root! Cannot take square root of a negative number.";
                        return;
                    }
                    result = Math.pow(num2, 1 / num1);
                    if (!Number.isInteger(result)) {
                        result = Math.round(result);
                    }
                    break;
            }
            
            numbers.splice(Math.max(...selectedCards), 1);
            numbers.splice(Math.min(...selectedCards), 1, result);
            resetSelection();
            
            if (numbers.length === 1) {
                if (numbers[0] === 24) {
                    points += 10;
                    document.getElementById("result").innerText = "Correct! You made 24!";
                    document.getElementById("points").innerText = points;
                    if (points > highScore) {
                        highScore = points;
                        localStorage.setItem("highScore", highScore);
                        document.getElementById("high-score").innerText = highScore;
                    }
                    setTimeout(generateCards, 2000);
                } else {
                    document.getElementById("result").innerText = "You lost! The last card is not 24.";
                    setTimeout(goBackToMenu, 2000);
                }
            } else {
                renderCards();
            }
        }

        function changeCards() {
            if (points >= 5) {
                points -= 5;
                document.getElementById("points").innerText = points;
                generateCards();
            } else {
                document.getElementById("result").innerText = "Not enough points to change cards!";
            }
        }

        function goBackToMenu() {
            document.getElementById("game-screen").style.display = "none";
            document.getElementById("start-screen").style.display = "block";
            document.getElementById("result").innerText = "";
        }

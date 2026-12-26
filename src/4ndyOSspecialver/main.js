const menu = document.getElementById('menu');
        const menuPanel = document.getElementById('menu-panel');
        const folders = document.querySelectorAll('.folder');
        const messageDiv = document.getElementById('message');

        menu.addEventListener('click', () => {
            menuPanel.style.display = menuPanel.style.display === 'none' || menuPanel.style.display === '' ? 'block' : 'none';
        });

        function showFolder(folderId) {
            folders.forEach(folder => folder.classList.remove('active'));
            document.getElementById(folderId).classList.add('active');
            menuPanel.style.display = 'none';
        }

        function openApp(url) {
            window.open(url, '_blank', 'noopener,noreferrer'); // Open in a new independent window
        }

        const messages = [
            "欢迎来到4ndyOS!",
            "今天是一个美好的日子。",
            "您正在访问新应用。",
            "点击右下角开始您的体验。",
            "系统更新中，请稍等..."
        ];

        function randomMessage() {
            const randomIndex = Math.floor(Math.random() * messages.length);
            messageDiv.textContent = messages[randomIndex];
        }

        setInterval(randomMessage, 5000);

        const canvas = document.getElementById('binaryCanvas');
        const ctx = canvas.getContext('2d');

        function resizeCanvas() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }

        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();

        const binaryCharacters = '01';
        const fontSize = 16;
        const columns = canvas.width / fontSize;
        const drops = Array(Math.floor(columns)).fill(1);

        function draw() {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = '#ff0000';
            ctx.font = `${fontSize}px Arial`;
            drops.forEach((y, index) => {
                const text = binaryCharacters[Math.floor(Math.random() * binaryCharacters.length)];
                ctx.fillText(text, index * fontSize, y * fontSize);
                if (y * fontSize > canvas.height && Math.random() > 0.975) {
                    drops[index] = 0;
                }
                drops[index]++;
            });
        }

        setInterval(draw, 17);

        document.getElementById('askButton').addEventListener('click', async () => {
            const question = document.getElementById('userQuestion').value;
            if (question) {
                const response = await askAI(question);
                messageDiv.textContent = response;
            }
        });

        let userApiKey = '';

        async function askAI(question) {
            if (!userApiKey) {
                userApiKey = (prompt('Enter your Groq API key:') || '').trim();
                if (!userApiKey) {
                    return 'No API key provided. Please enter your own Groq API key to use AI.';
                }
            }
            const apiUrl = 'https://api.groq.com/your-endpoint'; // Replace with the actual endpoint

            try {
                const res = await fetch(apiUrl, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${userApiKey}`
                    },
                    body: JSON.stringify({ question })
                });

                if (!res.ok) {
                    throw new Error('Network response was not ok');
                }

                const data = await res.json();
                return data.answer; // Adjust based on the actual response structure
            } catch (error) {
                console.error('Error:', error);
                return 'Sorry, I could not process your request.';
            }
        }

const canvas = document.getElementById('canvas');
        const ctx = canvas.getContext('2d');
        let isDrawing = false;
        let currentTool = 'brush';
        let undoStack = [];
        let redoStack = [];

        // Initialize canvas
        resetCanvas();
        
        function resetCanvas() {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            saveState();
        }

        function saveState() {
            undoStack.push(canvas.toDataURL());
            redoStack = [];
        }

        function restoreState() {
            if (undoStack.length > 1) {
                redoStack.push(undoStack.pop());
                redrawCanvas();
            }
        }

        function redoState() {
            if (redoStack.length > 0) {
                undoStack.push(redoStack.pop());
                redrawCanvas();
            }
        }

        function redrawCanvas() {
            const img = new Image();
            img.onload = () => {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(img, 0, 0);
            };
            img.src = undoStack[undoStack.length - 1];
        }

        // Drawing functions
        function startDrawing(e) {
            isDrawing = true;
            ctx.beginPath();
            ctx.moveTo(e.offsetX, e.offsetY);
            ctx.strokeStyle = currentTool === 'eraser' ? '#ffffff' : document.getElementById('color').value;
            ctx.lineWidth = document.getElementById('size').value;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
        }

        function draw(e) {
            if (!isDrawing) return;
            ctx.lineTo(e.offsetX, e.offsetY);
            ctx.stroke();
        }

        function endDrawing() {
            if (isDrawing) {
                isDrawing = false;
                saveState();
                ctx.closePath();
            }
        }

        // Save As function
        function saveAs() {
            const link = document.createElement('a');
            link.download = '4ndyPaint.png';
            link.href = canvas.toDataURL();
            link.click();
        }

        // Event listeners
        canvas.addEventListener('mousedown', startDrawing);
        canvas.addEventListener('mousemove', draw);
        canvas.addEventListener('mouseup', endDrawing);
        canvas.addEventListener('mouseout', endDrawing);

        document.querySelectorAll('#toolbar button[data-tool]').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('#toolbar button').forEach(b => 
                    b.classList.remove('active'));
                btn.classList.add('active');
                currentTool = btn.dataset.tool;
            });
        });

        document.getElementById('size').addEventListener('input', (e) => {
            document.getElementById('sizeValue').textContent = `${e.target.value}px`;
        });

        document.getElementById('undo').addEventListener('click', restoreState);
        document.getElementById('redo').addEventListener('click', redoState);
        document.getElementById('clear').addEventListener('click', resetCanvas);
        document.getElementById('save').addEventListener('click', saveAs);

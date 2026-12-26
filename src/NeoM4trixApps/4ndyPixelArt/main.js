let gridSize = { width: 20, height: 20 };
        let selectedColor = '#000000';
        let isMouseDown = false;
        let showGrid = true;
        let currentTool = 'brush';

        createGrid();
        updateColorDisplay();

        function createGrid() {
            const grid = document.getElementById('grid');
            grid.innerHTML = '';
            
            gridSize.width = parseInt(document.getElementById('grid-width').value) || 20;
            gridSize.height = parseInt(document.getElementById('grid-height').value) || 20;

            grid.style.gridTemplateColumns = `repeat(${gridSize.width}, 20px)`;
            
            for(let y = 0; y < gridSize.height; y++) {
                for(let x = 0; x < gridSize.width; x++) {
                    const cell = document.createElement('div');
                    cell.className = 'pixel-cell';
                    cell.dataset.x = x;
                    cell.dataset.y = y;
                    cell.dataset.color = '#FFFFFF';
                    cell.style.backgroundColor = '#FFFFFF';
                    grid.appendChild(cell);
                }
            }

            updateGridCells();
        }

        function clearGrid() {
            document.querySelectorAll('.pixel-cell').forEach(cell => {
                cell.style.backgroundColor = '#FFFFFF';
                cell.dataset.color = '#FFFFFF';
            });
        }

        function updateGridCells() {
            document.querySelectorAll('.pixel-cell').forEach(cell => {
                cell.addEventListener('mousedown', startDrawing);
                cell.addEventListener('mouseover', continueDrawing);
                cell.addEventListener('mouseup', stopDrawing);
            });
        }

        function startDrawing(e) {
            isMouseDown = true;
            handleDrawing(e.target);
        }

        function continueDrawing(e) {
            if(isMouseDown) handleDrawing(e.target);
        }

        function stopDrawing() {
            isMouseDown = false;
        }

        function handleDrawing(cell) {
            if(currentTool === 'brush') {
                cell.style.backgroundColor = selectedColor;
                cell.dataset.color = selectedColor;
            } else if(currentTool === 'eraser') {
                cell.style.backgroundColor = '#FFFFFF';
                cell.dataset.color = '#FFFFFF';
            } else if(currentTool === 'picker') {
                selectedColor = cell.dataset.color;
                updateColorDisplay();
                activateBrush();
            }
        }

        document.querySelectorAll('.color-swatch').forEach(swatch => {
            swatch.addEventListener('click', () => {
                selectedColor = swatch.dataset.color;
                activateBrush();
                updateColorDisplay();
            });
        });

        document.getElementById('custom-color').addEventListener('input', (e) => {
            selectedColor = e.target.value;
            activateBrush();
            updateColorDisplay();
        });

        function updateColorDisplay() {
            document.getElementById('current-color').style.backgroundColor = selectedColor;
            document.querySelectorAll('.color-swatch').forEach(swatch => {
                swatch.classList.toggle('selected', swatch.dataset.color === selectedColor);
            });
        }

        function activateTool(event, tool) {
            currentTool = tool;
            document.querySelectorAll('button').forEach(btn => btn.classList.remove('active'));
            if(event) event.target.classList.add('active');
        }

        function activateEraser(event) {
            activateTool(event, 'eraser');
        }

        function activatePicker(event) {
            activateTool(event, 'picker');
        }

        function activateBrush(event) {
            if(event) activateTool(event, 'brush');
            else {
                currentTool = 'brush';
                document.getElementById('brush-btn').classList.add('active');
            }
        }

        function toggleGrid() {
            showGrid = !showGrid;
            document.querySelectorAll('.pixel-cell').forEach(cell => {
                cell.style.border = showGrid ? '1px solid #eee' : 'none';
            });
            document.getElementById('toggle-grid-btn').classList.toggle('active', showGrid);
        }

        function saveAsPNG() {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const scale = 2;
            
            canvas.width = gridSize.width * 20 * scale;
            canvas.height = gridSize.height * 20 * scale;
            ctx.scale(scale, scale);

            document.querySelectorAll('.pixel-cell').forEach(cell => {
                const x = cell.dataset.x * 20;
                const y = cell.dataset.y * 20;
                ctx.fillStyle = cell.dataset.color;
                ctx.fillRect(x, y, 20, 20);
            });

            const link = document.getElementById('download-link');
            link.href = canvas.toDataURL();
            link.download = `pixel-art-${Date.now()}.png`;
            link.click();
        }

        function saveAsSVG() {
            const xmlns = 'http://www.w3.org/2000/svg';
            const svg = document.createElementNS(xmlns, 'svg');
            
            svg.setAttribute('width', gridSize.width * 20);
            svg.setAttribute('height', gridSize.height * 20);
            svg.setAttribute('viewBox', `0 0 ${gridSize.width * 20} ${gridSize.height * 20}`);
            svg.setAttribute('xmlns', xmlns);

            document.querySelectorAll('.pixel-cell').forEach(cell => {
                if(cell.dataset.color !== '#FFFFFF') {
                    const rect = document.createElementNS(xmlns, 'rect');
                    rect.setAttribute('x', cell.dataset.x * 20);
                    rect.setAttribute('y', cell.dataset.y * 20);
                    rect.setAttribute('width', '20');
                    rect.setAttribute('height', '20');
                    rect.setAttribute('fill', cell.dataset.color);
                    svg.appendChild(rect);
                }
            });

            const serializer = new XMLSerializer();
            const svgBlob = new Blob([serializer.serializeToString(svg)], 
                {type: 'image/svg+xml;charset=utf-8'});
            
            const link = document.getElementById('download-link');
            link.href = URL.createObjectURL(svgBlob);
            link.download = `pixel-art-${Date.now()}.svg`;
            link.click();
        }

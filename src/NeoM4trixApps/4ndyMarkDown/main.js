const converter = new showdown.Converter({
            tables: true,
            tasklists: true,
            strikethrough: true
        });
        
        const editor = document.getElementById('editor');
        const preview = document.getElementById('preview');
        const resizer = document.getElementById('resizer');
        let isResizing = false;

        if (localStorage.getItem('darkMode') === 'enabled') {
            document.body.classList.add('dark-mode');
        }

        function update() {
            const text = editor.value;
            preview.innerHTML = converter.makeHtml(text);
            document.getElementById('charCount').textContent = `Characters: ${text.length}`;
            document.getElementById('wordCount').textContent = `Words: ${text.trim().split(/\s+/).filter(Boolean).length}`;
        }

        resizer.addEventListener('mousedown', startResize);
        document.addEventListener('mousemove', resize);
        document.addEventListener('mouseup', stopResize);

        function startResize(e) {
            isResizing = true;
            document.body.style.cursor = 'col-resize';
            e.preventDefault();
        }

        function resize(e) {
            if (!isResizing) return;
            const container = document.querySelector('.container');
            const leftPane = container.firstElementChild;
            const rightPane = container.lastElementChild;
            
            const containerRect = container.getBoundingClientRect();
            const percentage = (e.clientX - containerRect.left) / containerRect.width * 100;
            leftPane.style.flexBasis = `${percentage}%`;
            rightPane.style.flexBasis = `${100 - percentage}%`;
        }

        function stopResize() {
            isResizing = false;
            document.body.style.cursor = 'default';
        }

        document.getElementById('fileInput').addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    editor.value = e.target.result;
                    update();
                };
                reader.readAsText(file);
            }
        });

        function downloadMD() {
            const text = editor.value;
            const blob = new Blob([text], { type: 'text/markdown' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'document.md';
            a.click();
            URL.revokeObjectURL(url);
        }

        function toggleDarkMode() {
            document.body.classList.toggle('dark-mode');
            localStorage.setItem('darkMode', 
                document.body.classList.contains('dark-mode') ? 'enabled' : 'disabled');
        }

        editor.addEventListener('input', update);
        window.addEventListener('load', update);

        editor.value = `# Welcome to 4ndyMarkDown!

## Features
- **Real-time preview**
- Resizable panes
- Dark/Light theme
- Word/character count
- File import/export
- GitHub-flavored Markdown

\`\`\`javascript
function hello() {
    console.log("Hello, Markdown!");
}
\`\`\`

> A powerful editor for all your Markdown needs
`;
        update();

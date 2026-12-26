class EditorManager {
            constructor() {
                this.modes = {
                    html: { aceMode: 'html', content: '' },
                    css: { aceMode: 'css', content: '' },
                    js: { aceMode: 'javascript', content: '' }
                };
                this.currentMode = 'html';
                this.initEditor();
                this.bindEvents();
                this.initSplitter();
                this.loadDefaults();
            }

            initEditor() {
                this.editor = ace.edit("editor");
                this.editor.setTheme("ace/theme/monokai");
                this.editor.session.setMode(`ace/mode/${this.modes[this.currentMode].aceMode}`);
                this.editor.session.setUseWrapMode(true);
                this.editor.setOptions({
                    enableBasicAutocompletion: true,
                    enableLiveAutocompletion: true,
                    fontSize: "14px",
                    showPrintMargin: false
                });
            }

            bindEvents() {
                this.editor.session.on('change', () => {
                    this.modes[this.currentMode].content = this.editor.getValue();
                    document.getElementById('auto-update').checked && this.debouncedUpdate();
                });

                document.getElementById('run-button').addEventListener('click', () => this.runCode());
                document.querySelectorAll('.mode-btn').forEach(btn => {
                    btn.addEventListener('click', () => {
                        this.currentMode = btn.dataset.mode;
                        document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
                        btn.classList.add('active');
                        this.editor.session.setMode(`ace/mode/${this.modes[this.currentMode].aceMode}`);
                        this.editor.setValue(this.modes[this.currentMode].content);
                    });
                });
            }

            initSplitter() {
                Split(['.editor-pane', '.preview-pane'], {
                    gutterSize: 8,
                    cursor: 'col-resize',
                    gutter: (i, d) => {
                        const g = document.createElement('div');
                        g.className = `gutter gutter-${d}`;
                        return g;
                    }
                });
            }

            debouncedUpdate = _.debounce(() => this.runCode(), 500);

            runCode() {
                const html = `<html><head></head><body>${this.modes.html.content}<script>${this.modes.js.content}<\/script></body></html>`;
                const preview = document.getElementById('preview').contentWindow.document;
                preview.open();
                preview.write(html);
                preview.close();
            }

            loadDefaults() {
                this.modes.html.content = `<!DOCTYPE html>
<html>
<head>
    <title>4ndyHTML</title>
</head>
<body>
    <h1>Hello 4ndyHTML!</h1>
    <p id="demo">Start coding...</p>
    <button onclick="document.getElementById('demo').innerHTML = 'You clicked me!'">Click me!</button>
</body>
</html>`;

                this.modes.css.content = `body {
    font-family: Arial, sans-serif;
    padding: 20px;
    background: #f0f0f0;
}

button {
    padding: 10px 20px;
    background: #4CAF50;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
}`;

                this.modes.js.content = `// JavaScript code here`;
                this.editor.setValue(this.modes.html.content);
            }
        }

        document.addEventListener('DOMContentLoaded', () => new EditorManager());

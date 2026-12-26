const editor = CodeMirror.fromTextArea(document.getElementById('jsCode'), {
            mode: 'javascript',
            theme: 'monokai',
            lineNumbers: true,
            indentUnit: 4,
            autofocus: true,
        });

        function runJavaScript() {
            const code = editor.getValue();
            const outputElement = document.getElementById('output');
            outputElement.innerHTML = '<span style="color: #4caf50;">Running...</span>';

            const originalConsoleLog = console.log;
            let output = '';
            console.log = function (message) {
                output += message + '\n';
                originalConsoleLog(message);
            };

            try {
                const transpiledCode = Babel.transform(code, { presets: ['env'] }).code;
                eval(transpiledCode);
                outputElement.innerHTML = `<pre>${output || "(No output)"}</pre>`;
            } catch (error) {
                outputElement.innerHTML = `<span style="color: #ff5555;">Error: ${error}</span>`;
            } finally {
                console.log = originalConsoleLog;
            }
        }

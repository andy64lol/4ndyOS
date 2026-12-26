const editor = CodeMirror.fromTextArea(document.getElementById('pythonCode'), {
            mode: 'python',
            theme: 'monokai',
            lineNumbers: true,
            indentUnit: 4,
            autofocus: true,
        });

        function runPython() {
            const code = editor.getValue();
            const outputElement = document.getElementById('output');
            outputElement.innerHTML = '<span style="color: #4caf50;">Running...</span>';

            const stdout = [];
            const originalWrite = sys.stdout.write.bind(sys.stdout);
            sys.stdout.write = function (text) {
                stdout.push(text);
                originalWrite(text);
            };

            try {
                eval(code);
                outputElement.innerHTML = `<pre>${stdout.join('') || "(No output)"}</pre>`;
            } catch (error) {
                outputElement.innerHTML = `<span style="color: #ff5555;">Error: ${error}</span>`;
            } finally {
                sys.stdout.write = originalWrite;
            }
        }

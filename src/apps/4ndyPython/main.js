let pyodide;

        async function loadPyodideAndRun() {
            pyodide = await loadPyodide();
            console.log("Pyodide is ready");
        }
        loadPyodideAndRun();

        async function runPython() {
            let code = document.getElementById("pythonCode").value;
            let outputElement = document.getElementById("output");
            
            if (!pyodide) {
                outputElement.value = "Pyodide is still loading. Please wait...";
                return;
            }
            
            try {
                pyodide.runPython(`import sys\nfrom io import StringIO\nsys.stdout = StringIO()`);
                await pyodide.runPythonAsync(code);
                let output = await pyodide.runPython("sys.stdout.getvalue()");
                outputElement.value = output || "(No output)";
            } catch (error) {
                outputElement.value = "Error: " + error;
            }
        }

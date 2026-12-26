const editor = CodeMirror.fromTextArea(document.getElementById('jsCode'), {
  mode: 'javascript',
  theme: 'monokai',
  lineNumbers: true,
  indentUnit: 4,
  autofocus: true,
});

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function runJavaScript() {
  const code = editor.getValue();
  const outputElement = document.getElementById('output');
  outputElement.innerHTML = '<span style="color: #4caf50;">Running...</span>';

  const originalConsoleLog = console.log;
  const originalConsoleError = console.error;
  const originalConsoleWarn = console.warn;
  let output = '';

  function append(line) { output += line + '\n'; }
  console.log = function (...args) { append(args.map(String).join(' ')); originalConsoleLog.apply(console, args); };
  console.error = function (...args) { append(args.map(String).join(' ')); originalConsoleError.apply(console, args); };
  console.warn = function (...args) { append(args.map(String).join(' ')); originalConsoleWarn.apply(console, args); };

  try {
    let runnable = code;
    if (window.Babel && typeof window.Babel.transform === 'function') {
      try {
        runnable = window.Babel.transform(code, { presets: ['env'] }).code;
      } catch (_) {
        // Fall back to running the original code directly
        runnable = code;
      }
    }
    // eslint-disable-next-line no-eval
    const result = eval(runnable);
    if (output === '' && result !== undefined) {
      output = String(result);
    }
    outputElement.innerHTML = `<pre>${output ? escapeHtml(output) : "(No output)"}</pre>`;
  } catch (error) {
    const msg = output ? escapeHtml(output) + '\n' + escapeHtml(String(error)) : escapeHtml(String(error));
    outputElement.innerHTML = `<pre style="color: #ff5555;">${msg}</pre>`;
  } finally {
    console.log = originalConsoleLog;
    console.error = originalConsoleError;
    console.warn = originalConsoleWarn;
  }
}

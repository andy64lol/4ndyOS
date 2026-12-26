const editor = CodeMirror.fromTextArea(document.getElementById('pythonCode'), {
  mode: 'python',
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

function runPython() {
  const code = editor.getValue();
  const outputElement = document.getElementById('output');
  outputElement.innerHTML = '<span style="color: #4caf50;">Running...</span>';

  let output = '';

  try {
    const br = window.__BRYTHON__;
    if (!br) throw new Error('Brython is not loaded.');

    const writer = { write: function (data) { output += String(data); }, flush: function () {} };

    // Support multiple Brython versions
    br.stdout = writer;
    br.stderr = writer;
    if (br.config) {
      br.config.stdout = writer.write.bind(writer);
      br.config.stderr = writer.write.bind(writer);
    }

    // Reset main module namespace for clean reruns
    if (br.modules && br.modules.__main__) {
      br.modules.__main__ = { __file__: '__main__', __name__: '__main__' };
    }

    if (typeof br.runPythonSource === 'function') {
      br.runPythonSource(code, '__main__');
    } else if (typeof br.run_script === 'function') {
      br.run_script(code, '__main__', true);
    } else {
      throw new Error('Unsupported Brython runtime API.');
    }

    outputElement.innerHTML = `<pre>${output ? escapeHtml(output) : "(No output)"}</pre>`;
  } catch (error) {
    const errText = (error && error.__class__ && brGetError(error)) || String(error);
    const msg = output ? escapeHtml(output) + '\n' + escapeHtml(errText) : escapeHtml(errText);
    outputElement.innerHTML = `<pre style="color: #ff5555;">${msg}</pre>`;
  }
}

function brGetError(err) {
  try {
    const br = window.__BRYTHON__;
    if (br && br.get_error_message) return br.get_error_message(err);
  } catch (_) {}
  return String(err);
}

const output = document.getElementById('output');
    const input = document.getElementById('input');
    const timeDateElement = document.getElementById('time-date');
    const userLabel = document.getElementById('user-label'); // Obtener el elemento USER
    let username = "user";
    let currentMode = "dark";

    function updateTimeDate() {
      const now = new Date();
      const time = now.toLocaleTimeString();
      const date = now.toLocaleDateString();
      timeDateElement.textContent = `Fecha: ${date} | Hora: ${time}`;
    }

    setInterval(updateTimeDate, 1000);
    updateTimeDate();

    const commands = {
      h: () =>
        `4ndyOS: Comandos disponibles:
        //h - Ayuda
        //c - Limpiar
        //e [texto] - Escribir texto
        //length [texto] - Contar caracteres
        //cw [texto] - Contar palabras
        //lowercase [texto] - Convertir a minúsculas
        //searchword [texto],[palabra] - Contar ocurrencias
        //a - Info del sistema
        //v - Ver versión
        //s [expr] - Resolver expresión
        //w [URL] - Abrir web
        //r [min] [max] - Random
        //u [texto] - Uppercase
        //mode [light/dark/black-white/rgb] - Cambiar modo de visualización
        //x - Apagar
        //re - Reiniciar`,
      c: () => {
        output.innerHTML = "";
        return "";
      },
      e: (args) => `4ndyOS: ${args.join(" ")}`,
      length: (args) => `4ndyOS: Número de caracteres: ${args.join(" ").length}`,
      cw: (args) => {
        const text = args.join(" ");
        const wordCount = text.split(/\s+/).filter(Boolean).length;
        return `4ndyOS: Número de palabras: ${wordCount}`;
      },
      lowercase: (args) => `4ndyOS: ${args.join(" ").toLowerCase()}`,
      searchword: (args) => {
        const parts = args.join(" ").split(",");
        if (parts.length === 2) {
          const text = parts[0].trim();
          const word = parts[1].trim();
          const count = (text.match(new RegExp(word, 'g')) || []).length;
          return `4ndyOS: La palabra '${word}' aparece ${count} veces.`;
        }
        return "4ndyOS: Error en comando //searchword. Usa //searchword [texto],[palabra].";
      },
      a: () => "4ndyOS: 4ndyOS VER 1.0.0 m4trix, creado por 4ndy64.",
      v: () => "4ndyOS: 4ndyOS VER 1.0.0 m4trix",
      s: (args) => {
        try {
          const expression = args.join(" ");
          const result = math.evaluate(expression);
          return `4ndyOS: Resultado: ${result}`;
        } catch (e) {
          return "4ndyOS: Error: expresión inválida.";
        }
      },
      w: (args) => {
        if (!args[0]) {
          return "4ndyOS: Error: URL requerida. Ej: //w example.com";
        }
        const url = args[0].startsWith("http") ? args[0] : `https://${args[0]}`;
        openWebWindow(url);
        return `4ndyOS: Abriendo ${url}`;
      },
      r: (args) => {
        const min = parseInt(args[0], 10) || 0;
        const max = parseInt(args[1], 10) || 100;
        return `4ndyOS: Random: ${Math.floor(Math.random() * (max - min + 1)) + min}`;
      },
      u: (args) => `4ndyOS: ${args.join(" ").toUpperCase()}`,
      re: () => {
        output.innerHTML = "";
        return "4ndyOS: Terminal reiniciada.";
      },
      "/ch": (args) => {
        if (args[0] === "u" && args[1]) {
          username = args.slice(1).join(" ");
          return `4ndyOS: Usuario cambiado a '${username}'.`;
        }
        return "4ndyOS: Uso: /ch u [nombre]";
      },
      x: () => {
        window.location.href = "../../../index.html";
        return "4ndyOS: Apagado. Redirigiendo...";
      },
      mode: (args) => {
        if (args[0] === "light") {
          document.body.style.backgroundColor = "#ffffff";
          document.body.style.color = "#121212";
          document.getElementById('terminal').style.backgroundColor = "#f0f0f0";
          document.getElementById('input-line').style.backgroundColor = "#e0e0e0";
          document.getElementById('input-line').style.boxShadow = "0 0 20px rgba(0, 0, 0, 0.1)";
          document.getElementById('terminal').style.borderTopColor = "#0000ff";
          document.getElementById('input').style.color = "#121212"; // Cambiar color del texto de entrada
          document.getElementById('input').style.backgroundColor = "#ffffff"; // Cambiar fondo de entrada
          userLabel.style.color = "#121212"; // Cambiar color de USER
          currentMode = "light";
          return "4ndyOS: Modo claro activado.";
        } else if (args[0] === "dark") {
          document.body.style.backgroundColor = "#121212";
          document.body.style.color = "#00ffff";
          document.getElementById('terminal').style.backgroundColor = "#1e1e1e";
          document.getElementById('input-line').style.backgroundColor = "#2e2e2e";
          document.getElementById('input-line').style.boxShadow = "0 0 20px rgba(0, 255, 255, 0.2)";
          document.getElementById('terminal').style.borderTopColor = "#00ffff";
          document.getElementById('input').style.color = "#00ffff"; // Cambiar color del texto de entrada
          document.getElementById('input').style.backgroundColor = "transparent"; // Cambiar fondo de entrada
          userLabel.style.color = "#00ffff"; // Cambiar color de USER
          currentMode = "dark";
          return "4ndyOS: Modo oscuro activado.";
        } else if (args[0] === "black-white") {
          document.body.style.backgroundColor = "#000000";
          document.body.style.color = "#FFFFFF";
          document.getElementById('terminal').style.backgroundColor = "#000000";
          document.getElementById('input-line').style.backgroundColor = "#333333";
          document.getElementById('input-line').style.boxShadow = "0 0 20px rgba(255, 255, 255, 0.2)";
          document.getElementById('terminal').style.borderTopColor = "#FFFFFF";
          document.getElementById('input').style.color = "#FFFFFF"; // Cambiar color del texto de entrada
          document.getElementById('input').style.backgroundColor = "#000000"; // Cambiar fondo de entrada
          userLabel.style.color = "#FFFFFF"; // Cambiar color de USER
          currentMode = "black-white";
          return "4ndyOS: Modo blanco-negro activado.";
        } else if (args[0] === "rgb") {
          document.body.style.backgroundColor = "#FF0000"; // Rojo
          document.body.style.color = "#00FF00"; // Verde
          document.getElementById('terminal').style.backgroundColor = "#0000FF"; // Azul
          document.getElementById('input-line').style.backgroundColor = "#FFFF00"; // Amarillo
          document.getElementById('input-line').style.boxShadow = "0 0 20px rgba(0, 0, 0, 0.5)";
          document.getElementById('terminal').style.borderTopColor = "#FF00FF"; // Magenta
          document.getElementById('input').style.color = "#FFFFFF"; // Cambiar color del texto de entrada
          document.getElementById('input').style.backgroundColor = "#000000"; // Cambiar fondo de entrada
          userLabel.style.color = "#FFFFFF"; // Cambiar color de USER
          currentMode = "rgb";
          return "4ndyOS: Modo RGB activado.";
        }
        return "4ndyOS: Error: Comando inválido para //mode. Usa //mode light, dark o blanco-negro.";
      }
    };

    function openWebWindow(url) {
      const width = 800;
      const height = 600;
      const left = (screen.width - width) / 2;
      const top = (screen.height - height) / 2;

      window.open(
        url,
        "_blank",
        `width=${width},height=${height},left=${left},top=${top},resizable=yes`
      );
    }

    function executeCommand(commandLine) {
      const [command, ...args] = commandLine.split(" ");
      const cmd = commands[command.slice(2)];

      if (/^hola$/i.test(command)) {
        return `4ndyOS: Hola, ${username} ,¿cómo te puedo ayudar hoy?`;
      }

      if (cmd) {
        return cmd(args);
      } else {
        return `4ndyOS: '${command}' no es válido. Usa //h.`;
      }
    }

    function addOutput(text, delay = 30) {
      return new Promise((resolve) => {
        const newLine = document.createElement("div");
        output.appendChild(newLine);
        let index = 0;

        function typeChar() {
          if (index < text.length) {
            newLine.textContent += text[index];
            index++;
            setTimeout(typeChar, Math.max(delay - Math.floor(text .length / 50), 5));
          } else {
            resolve();
          }
        }

        typeChar();
        output.scrollTop = output.scrollHeight;
      });
    }

    input.addEventListener("keydown", async (e) => {
      if (e.key === "Enter") {
        const commandLine = input.value.trim();
        if (commandLine) {
          await addOutput(`4ndyOS: ${commandLine}`);
          const result = executeCommand(commandLine);
          if (result) await addOutput(result);
        }
        input.value = "";
      }
    });

    async function showWelcomeMessage() {
      await addOutput("4ndyOS: Bienvenido a 4ndyOS VER 1.0.0 m4trix.");
      await addOutput("4ndyOS: Escribe '//h' para comandos.");
    }

    window.onload = async () => {
      input.focus();
      await showWelcomeMessage();
    };

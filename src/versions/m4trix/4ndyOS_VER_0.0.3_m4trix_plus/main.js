const output = document.getElementById('output');
    const input = document.getElementById('input');
    const timeDateElement = document.getElementById('time-date');
    let username = "user";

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
        /ch u [nombre] - Cambiar usuario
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
      a: () => "4ndyOS: 4ndyOS VER 0.0.3 m4trix Plus, creado por 4ndy64.",
      v: () => "4ndyOS: 4ndyOS VER 0.0.3 m4trix Plus",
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
      l: (args) => `4ndyOS: ${args.join(" ").toLowerCase()}`,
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
            setTimeout(typeChar, Math.max(delay - Math.floor(text.length / 50), 5));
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
      await addOutput("4ndyOS: Bienvenido a 4ndyOS VER 0.0.3 m4trix.");
      await addOutput("4ndyOS: Escribe '//h' para comandos.");
    }

    window.onload = async () => {
      input.focus();
      await showWelcomeMessage();
    };

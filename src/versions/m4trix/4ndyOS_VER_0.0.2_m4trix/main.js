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
      help: () =>
        `4ndyOS: Comandos disponibles:
        help - Muestra este menú
        clear - Limpia la pantalla
        echo [texto] - Repite el texto ingresado
        *[texto]* [n] - Repite el texto 'n' veces
        about - Muestra información del sistema
        version - Muestra la versión de 4ndyOS
        time GMT - Muestra la hora en formato GMT
        time - Muestra la hora local en formato AM/PM
        date - Muestra la fecha y hora actual
        solve [expresión] - Resuelve una expresión matemática avanzada
        web [URL] - Abre una página web
        random [min] [max] - Genera un número aleatorio
        upper [texto] - Convierte el texto a mayúsculas
        lower [texto] - Convierte el texto a minúsculas
        /change username [nombre] - Cambia el nombre de usuario
        shutdown - Apaga el sistema directamente
        restart - Reinicia la terminal`,
      clear: () => {
        output.innerHTML = "";
        return "";
      },
      echo: (args) => `4ndyOS: ${args.join(" ")}`,
      "*": (args) => {
        const repeatCount = parseInt(args[args.length - 1], 10);
        const text = args.slice(0, -1).join(" ");
        if (isNaN(repeatCount) || repeatCount <= 0) {
          return "4ndyOS: Error: especifica un número válido de repeticiones.";
        }
        const repeatLimit = 50; 
        const limitedCount = Math.min(repeatCount, repeatLimit);
        const result = Array(limitedCount).fill(text).join("\n");
        return `4ndyOS: (Mostrando hasta ${limitedCount} repeticiones)\n${result}`;
      },
      about: () => "4ndyOS: 4ndyOS VER 0.0.2 m4trix, creado por 4ndy64, un sistema operativo basado en comandos.",
      version: () => "4ndyOS: 4ndyOS VER 0.0.2 m4trix",
      time: () => {
        const date = new Date();
        const hours = date.getHours();
        const minutes = date.getMinutes();
        const ampm = hours >= 12 ? "PM" : "AM";
        const localTime = `${hours % 12 || 12}:${minutes < 10 ? "0" + minutes : minutes} ${ampm}`;
        return `4ndyOS: Hora local: ${localTime}`;
      },
      "time GMT": () => {
        const date = new Date();
        const gmtTime = date.toUTCString();
        return `4ndyOS: Hora GMT: ${gmtTime}`;
      },
      date: () => {
        const date = new Date();
        return `4ndyOS: Fecha y hora actual: ${date.toLocaleString()}`;
      },
      solve: (args) => {
        try {
          const expression = args.join(" ");
          const result = math.evaluate(expression);
          return `4ndyOS: Resultado: ${result}`;
        } catch (e) {
          return "4ndyOS: Error: expresión matemática inválida.";
        }
      },
      web: (args) => {
        if (!args[0]) {
          return "4ndyOS: Error: Especifica una URL. Ejemplo: web https://example.com";
        }
        const url = args[0].startsWith("http") ? args[0] : `https://${args[0]}`;
        openWebWindow(url);
        return `4ndyOS: Abriendo: ${url}`;
      },
      random: (args) => {
        const min = parseInt(args[0], 10) || 0;
        const max = parseInt(args[1], 10) || 100;
        return `4ndyOS: Número aleatorio: ${Math.floor(Math.random() * (max - min + 1)) + min}`;
      },
      upper: (args) => `4ndyOS: ${args.join(" ").toUpperCase()}`,
      lower: (args) => `4ndyOS: ${args.join(" ").toLowerCase()}`,
      restart: () => {
        output.innerHTML = "";
        return "4ndyOS: Se ha reiniciado la terminal. Bienvenido.";
      },
      "/change": (args) => {
        if (args[0] === "username" && args[1]) {
          username = args.slice(1).join(" ");
          return `4ndyOS: Nombre de usuario cambiado a '${username}'.`;
        }
        return "4ndyOS: Uso: /change username [nuevo_nombre]";
      },
      shutdown: () => {
        window.location.href = "../../../index.html"; 
        return `4ndyOS: Sistema apagado. Redirigiendo a la página de inicio...`;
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
      const match = commandLine.match(/\*(.*?)\*\s(\d+)$/);
      if (match) {
        return commands["*"](match[1].split(" ").concat(match[2]));
      }

      const [command, ...args] = commandLine.split(" ");
      const cmd = commands[command];

      if (/^hola$/i.test(command)) {
        return `4ndyOS: Hola, ${username} ,¿En qué te puedo ayudar hoy?`;
      }

      if (cmd) {
        return cmd(args);
      } else {
        return `4ndyOS: '${command}' no es un comando reconocido. Escribe 'help' para ver la lista de comandos.`;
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
      await addOutput("4ndyOS: Bienvenido a 4ndyOS VER 0.0.2 m4trix.");
      await addOutput("4ndyOS: Escribe 'help' para ver los comandos disponibles.");
    }

    window.onload = async () => {
      input.focus();
      await showWelcomeMessage();
    };

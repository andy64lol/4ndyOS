const output = document.getElementById('output');
    const input = document.getElementById('input');
    const timeDateElement = document.getElementById('time-date');
    const userLabel = document.getElementById('user-label'); 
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
        `4ndyTerminal: Available commands:
        //h - help
        //c - clear the screen
        //e [text] - write text
        //length [text] - count characters in the input
        //cw [text] - count how many words are in the input
        //lowercase [text] - convert to undercase
        //searchword [text],[word] - get how many times a certain word is repeated
        //a - system info
        //v - version
        //s [math equation] - solve math equation
        //w [URL] - open url
        //r [min] [max] - random number
        //u [texto] - convert to uppercase
        //mode [light/dark/black-white] - change theme
        `,
      c: () => {
        output.innerHTML = "";
        return "";
      },
      e: (args) => `4ndyTerminal: ${args.join(" ")}`,
      length: (args) => `4ndyTerminal: ${args.join(" ").length}`,
      cw: (args) => {
        const text = args.join(" ");
        const wordCount = text.split(/\s+/).filter(Boolean).length;
        return `4ndyTerminal: ${wordCount}`;
      },
      lowercase: (args) => `4ndyTerminal: ${args.join(" ").toLowerCase()}`,
      searchword: (args) => {
        const parts = args.join(" ").split(",");
        if (parts.length === 2) {
          const text = parts[0].trim();
          const word = parts[1].trim();
          const count = (text.match(new RegExp(word, 'g')) || []).length;
          return `4ndyTerminal: word '${word}' is repeated ${count} times.`;
        }
        return "4ndyTerminal: Error in command //searchword. Use //searchword [texto],[palabra].";
      },
      a: () => "4ndyTerminal: 4ndyTerminal VER 1.0.0, created by 4ndy64.",
      v: () => "4ndyTerminal: 4ndyTerminal VER 1.0.0",
      s: (args) => {
        try {
          const expression = args.join(" ");
          const result = math.evaluate(expression);
          return `4ndyTerminal: ${result}`;
        } catch (e) {
          return "4ndyTerminal: Error:invalid";
        }
      },
      w: (args) => {
        if (!args[0]) {
          return "4ndyTerminal: Error: URL required. example: //w example.com";
        }
        const url = args[0].startsWith("http") ? args[0] : `https://${args[0]}`;
        openWebWindow(url);
        return `4ndyTerminal: opening ${url}`;
      },
      r: (args) => {
        const min = parseInt(args[0], 10) || 0;
        const max = parseInt(args[1], 10) || 100;
        return `4ndyTerminal: Random: ${Math.floor(Math.random() * (max - min + 1)) + min}`;
      },
      u: (args) => `4ndyTerminal: ${args.join(" ").toUpperCase()}`,
      mode: (args) => {
        if (args[0] === "light") {
          document.body.style.backgroundColor = "#ffffff";
          document.body.style.color = "#121212";
          document.getElementById('terminal').style.backgroundColor = "#f0f0f0";
          document.getElementById('input-line').style.backgroundColor = "#e0e0e0";
          document.getElementById('input-line').style.boxShadow = "0 0 20px rgba(0, 0, 0, 0.1)";
          document.getElementById('terminal').style.borderTopColor = "#0000ff";
          document.getElementById('input').style.color = "#121212"; 
          document.getElementById('input').style.backgroundColor = "#ffffff"; 
          userLabel.style.color = "#121212"; 
          currentMode = "light";
          return "4ndyTerminal: Changed to light mode.";
        } else if (args[0] === "dark") {
          document.body.style.backgroundColor = "#121212";
          document.body.style.color = "#00ffff";
          document.getElementById('terminal').style.backgroundColor = "#1e1e1e";
          document.getElementById('input-line').style.backgroundColor = "#2e2e2e";
          document.getElementById('input-line').style.boxShadow = "0 0 20px rgba(0, 255, 255, 0.2)";
          document.getElementById('terminal').style.borderTopColor = "#00ffff";
          document.getElementById('input').style.color = "#00ffff"; 
          document.getElementById('input').style.backgroundColor = "transparent"; 
          userLabel.style.color = "#00ffff"; 
          currentMode = "dark";
          return "4ndyTerminal:Changed to dark mode.";
        } else if (args[0] === "black-white") {
          document.body.style.backgroundColor = "#000000";
          document.body.style.color = "#FFFFFF";
          document.getElementById('terminal').style.backgroundColor = "#000000";
          document.getElementById('input-line').style.backgroundColor = "#333333";
          document.getElementById('input-line').style.boxShadow = "0 0 20px rgba(255, 255, 255, 0.2)";
          document.getElementById('terminal').style.borderTopColor = "#FFFFFF";
          document.getElementById('input').style.color = "#FFFFFF"; 
          document.getElementById('input').style.backgroundColor = "#000000"; 
          userLabel.style.color = "#FFFFFF"; 
          currentMode = "black-white";
          return "4ndyTerminal: Changed to black and white.";
        } else if (args[0] === "RGB") {
          document.body.style.backgroundColor = "#FF0000"; 
          document.body.style.color = "#00FF00"; 
          document.getElementById('terminal').style.backgroundColor = "#0000FF"; 
          document.getElementById('input-line').style.backgroundColor = "#FFFF00";
          document.getElementById('input-line').style.boxShadow = "0 0 20px rgba(0, 0, 0, 0.5)";
          document.getElementById('terminal').style.borderTopColor = "#FF00FF";
          document.getElementById('input').style.color = "#FFFFFF"; 
          document.getElementById('input').style.backgroundColor = "#000000";
          userLabel.style.color = "#FFFFFF";
          currentMode = "rgb";
          return "4ndyTerminal: BRO JUST FOUND AN EASTER EGG LOL 9999999999999999999999999999999999999999999999999+ OF AURA.";
        }
        return "4ndyTerminal: Error: Invalid commands,try //mode and add the theme you want to use. Not sure? type //h to see all available themes";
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

      if (/^hi$/i.test(command)) {
        return `4ndyTerminal: Hello, ${username} ,How may I assist you?`;
      }

      if (cmd) {
        return cmd(args);
      } else {
        return `4ndyTerminal: '${command}' is not valid. Try //h.`;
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
          await addOutput(`4ndyTerminal: ${commandLine}`);
          const result = executeCommand(commandLine);
          if (result) await addOutput(result);
        }
        input.value = "";
      }
    });

    async function showWelcomeMessage() {
      await addOutput("4ndyTerminal: Welcome to 4ndyTerminal VER 1.0.0.");
      await addOutput("4ndyTerminal: type '//h' to look the available commands.");
    }

    window.onload = async () => {
      input.focus();
      await showWelcomeMessage();
    };

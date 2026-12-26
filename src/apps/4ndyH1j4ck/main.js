function logMessage(message) {
            const terminal = document.getElementById("terminal");
            const logEntry = document.createElement("div");
            logEntry.className = "log-entry";
            logEntry.innerHTML = `[${new Date().toLocaleTimeString()}] > ${message}`;
            terminal.appendChild(logEntry);
            terminal.scrollTop = terminal.scrollHeight;
        }
        function startHijack() {
            const ip = document.getElementById("serverIp").value;
            const port = document.getElementById("serverPort").value;
            if (!ip || !port) {
                logMessage("ERROR: TARGET COORDINATES REQUIRED!");
                return;
            }
            logMessage(`INITIALIZING CYBER ATTACK SEQUENCE ON ${ip}:${port}`);
            setTimeout(() => logMessage("BYPPASSING FIREWALL... [██████░░░░] 60%"), 1500);
            setTimeout(() => logMessage("EXPLOITING VULNERABILITY CVE-2024-1337..."), 3000);
            setTimeout(() => logMessage("ROOT ACCESS OBTAINED [██████████] 100%"), 4500);
            setTimeout(() => {
                logMessage("<< TARGET COMPROMISED >>");
                document.getElementById("attackOptions").classList.remove("hidden");
            }, 6000);
        }
        function endHijack() {
            logMessage("TERMINATING HIJACKING SEQUENCE...");
            setTimeout(() => logMessage("CLEANING TRACES..."), 1500);
            setTimeout(() => logMessage("DISCONNECTING FROM TARGET..."), 3000);
            setTimeout(() => {
                logMessage("HIJACKING SESSION ENDED.");
                document.getElementById("attackOptions").classList.add("hidden");
            }, 4500);
        }
        function mitmAttack() {
            logMessage("DEPLOYING MITM EXPLOIT...");
            setTimeout(() => logMessage("INTERCEPTING TRAFFIC..."), 1500);
            setTimeout(() => logMessage("MITM ATTACK SUCCESSFUL."), 3000);
        }
        function dnsSpoof() {
            logMessage("INITIATING DNS SPOOFING...");
            setTimeout(() => logMessage("REDIRECTING DNS REQUESTS..."), 1500);
            setTimeout(() => logMessage("DNS SPOOFING SUCCESSFUL."), 3000);
        }
        function ransomwareDeploy() {
            logMessage("DEPLOYING CRYPTOLOCKER PAYLOAD...");
            setTimeout(() => logMessage("ENCRYPTING FILES..."), 1500);
            setTimeout(() => logMessage("RANSOMWARE DEPLOYED."), 3000);
        }
        function zeroDayExploit() {
            logMessage("EXECUTING ZERO-DAY EXPLOIT...");
            setTimeout(() => logMessage("EXPLOITING UNPATCHED VULNERABILITY..."), 1500);
            setTimeout(() => logMessage("ZERO-DAY EXPLOIT SUCCESSFUL."), 3000);
        }
        function phishingCampaign() {
            logMessage("LAUNCHING PHISHING CAMPAIGN...");
            setTimeout(() => logMessage("SENDING MALICIOUS LINKS..."), 1500);
            setTimeout(() => logMessage("PHISHING CAMPAIGN SUCCESSFUL."), 3000);
        }
        function botnetActivate() {
            logMessage("ACTIVATING BOTNET NETWORK...");
            setTimeout(() => logMessage("CONNECTING TO ZOMBIE DEVICES..."), 1500);
            setTimeout(() => logMessage("BOTNET ACTIVATED."), 3000);
        }
        function sslStrip() {
            logMessage("INITIATING SSL STRIPPING...");
            setTimeout(() => logMessage("DOWNGRADING HTTPS CONNECTIONS..."), 1500);
            setTimeout(() => logMessage("SSL STRIPPING SUCCESSFUL."), 3000);
        }
        function bruteForce() {
            logMessage("STARTING BRUTE FORCE ATTACK...");
            setTimeout(() => logMessage("CRACKING CREDENTIALS..."), 1500);
            setTimeout(() => logMessage("BRUTE FORCE SUCCESSFUL."), 3000);
        }
        function credHarvest() {
            logMessage("INITIATING CREDENTIAL HARVEST...");
            setTimeout(() => logMessage("COLLECTING LOGIN DATA..."), 1500);
            setTimeout(() => logMessage("CREDENTIALS HARVESTED."), 3000);
        }
        function iotCompromise() {
            logMessage("COMPROMISING IoT DEVICES...");
            setTimeout(() => logMessage("EXPLOITING WEAK PASSWORDS..."), 1500);
            setTimeout(() => logMessage("IoT DEVICES COMPROMISED."), 3000);
        }

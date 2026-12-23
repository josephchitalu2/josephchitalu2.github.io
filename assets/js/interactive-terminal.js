/* Browser-only Linux shell for the founder panel. No host commands are executed. */
(() => {
  "use strict";
  const form = document.querySelector("#linux-terminal-form");
  const input = document.querySelector("#terminal-input");
  const historyView = document.querySelector("#terminal-history");
  const cwdView = document.querySelector("#terminal-cwd");
  const resetButton = document.querySelector("#terminal-reset");
  if (!form || !input || !historyView || !cwdView) return;

  const home = "/home/joseph";
  const projects = [
    "chitalu-cyber-lab",
    "chitalu-enterprise-network-lab",
    "chitalu-systems-resilience-lab",
    "chitalu-industrial-research",
    "papino-chilenje"
  ];
  const dirs = new Set([
    "/", "/dev", "/etc", "/home", "/proc", "/tmp", "/usr", "/usr/bin",
    home, home + "/projects",
    ...projects.map((name) => home + "/projects/" + name)
  ]);
  const files = {
    "/etc/os-release": 'NAME="EndeavourOS"\nID=endeavouros\nID_LIKE=arch\nPRETTY_NAME="EndeavourOS (simulated demo host)"',
    "/etc/hostname": "chitalu",
    [home + "/README.md"]: "CHITALU SOFTWARE SOLUTIONS\nFounder-led engineering studio · Lusaka, Zambia\n\nPractical software. Secure systems. Resilient infrastructure.\nEvidence over claims. Build what matters.",
    "/proc/cpuinfo": "processor : 0\nmodel name : Demo CPU (virtual)\ncores : 2\n\nSynthetic output for this demonstration.",
    "/proc/meminfo": "MemTotal:       4096000 kB\nMemAvailable:   2048000 kB\n\nSynthetic output for this demonstration."
  };
  const projectReadmes = {
    "chitalu-cyber-lab": "CHITALU CYBER LAB\nSecurity workbench for attack-surface visibility, threat intelligence, TLS posture and telemetry.\nStatus: working toolset.",
    "chitalu-enterprise-network-lab": "CHITALU ENTERPRISE NETWORK LAB\nNetwork engineering lab for subnet planning, policy simulation and reproducible validation.\nStatus: active engineering project.",
    "chitalu-systems-resilience-lab": "CHITALU SYSTEMS RESILIENCE LAB\nPractical lab for backup, recovery, reliability and operational resilience.\nStatus: working project.",
    "chitalu-industrial-research": "CHITALU INDUSTRIAL RESEARCH\nResearch into production systems, industrial IT/OT, automation and operational security.\nResearch status and limitations are documented separately.",
    "papino-chilenje": "PAPINO CHILENJE\nDigital storefront and operational platform shaped around a real family-business workflow.\nStatus: active development."
  };
  let cwd = home;
  let previousCwd = home;
  let commandHistory = [];
  let historyCursor = 0;

  function resolvePath(value) {
    if (!value || value === "~") return home;
    if (value === "-") return previousCwd;
    if (value.startsWith("~/")) return home + value.slice(1);
    if (value.startsWith("/")) return value;
    const parts = cwd.split("/").filter(Boolean);
    value.split("/").forEach((part) => {
      if (!part || part === ".") return;
      if (part === "..") parts.pop();
      else parts.push(part);
    });
    return "/" + parts.join("/");
  }
  function displayPath(path) {
    return path === home ? "~" : path.startsWith(home + "/") ? "~" + path.slice(home.length) : path;
  }
  function appendOutput(command, output, promptPath) {
    const entry = document.createElement("div");
    entry.className = "terminal-command-entry";
    const prompt = document.createElement("p");
    prompt.className = "terminal-command-line";
    prompt.textContent = "joseph@chitalu:" + displayPath(promptPath) + "$ " + command;
    const result = document.createElement("pre");
    result.className = "terminal-command-result";
    result.textContent = output || " ";
    entry.append(prompt, result);
    historyView.append(entry);
    while (historyView.children.length > 18) historyView.firstElementChild.remove();
    historyView.scrollTop = historyView.scrollHeight;
  }
  function listDirectory(path, longFormat) {
    let entries = [];
    if (path === "/") entries = ["dev/", "etc/", "home/", "proc/", "tmp/", "usr/"];
    else if (path === "/etc") entries = ["hostname", "os-release"];
    else if (path === "/proc") entries = ["cpuinfo", "meminfo"];
    else if (path === "/home") entries = ["joseph/"];
    else if (path === home) entries = ["projects/", "README.md"];
    else if (path === home + "/projects") entries = projects.map((name) => name + "/");
    else if (projects.some((name) => path === home + "/projects/" + name)) entries = ["README.md"];
    else if (path === "/usr") entries = ["bin/", "share/"];
    else if (path === "/usr/bin") entries = ["cat", "cd", "clear", "date", "df", "echo", "free", "help", "hostname", "ip", "ls", "man", "neofetch", "ps", "pwd", "uname", "whoami"];
    else return "ls: cannot access '" + path + "': No such directory";
    if (!entries.length) return "(empty)";
    return longFormat
      ? entries.map((name) => (name.endsWith("/") ? "drwxr-xr-x" : "-rw-r--r--") + "  joseph  staff  4.0K  " + name).join("\n")
      : entries.join("  ");
  }
  function run(commandLine) {
    const raw = commandLine.trim();
    if (!raw) return;
    const promptPath = cwd;
    if (!/^[a-zA-Z0-9_./~:-]+(?: +[a-zA-Z0-9_./~:-]+)*$/.test(raw)) {
      appendOutput(raw, "One simple command at a time. Shell operators, pipes and command substitution are disabled in this read-only demo.", promptPath);
      return;
    }
    const tokens = raw.split(/\s+/);
    const command = (tokens.shift() || "").toLowerCase();
    const args = tokens;
    let output = "";
    let nextCwd = cwd;
    if (command === "help") {
      output = [
        "Available demo commands:",
        "  pwd                 show current directory",
        "  ls [-la] [path]     list virtual files and projects",
        "  cd [path]           navigate the virtual filesystem",
        "  cat [file]          read a virtual text file",
        "  uname [-a|-s]       inspect demo kernel",
        "  whoami / hostname   identify demo user and host",
        "  ip -brief addr      sample network interfaces",
        "  free -h / df -h     sample resource usage",
        "  ps / date / echo    demo output",
        "  neofetch            system summary",
        "  history / clear     session controls",
        "",
        "Try: ls ~/projects"
      ].join("\n");
    } else if (command === "pwd") output = cwd;
    else if (command === "whoami") output = "joseph";
    else if (command === "hostname") output = "chitalu";
    else if (command === "uname") output = args.includes("-a") ? "Linux chitalu 6.x-demo #1 SMP x86_64 GNU/Linux (simulated)" : "Linux";
    else if (command === "ls") {
      const target = args.find((arg) => !arg.startsWith("-")) || cwd;
      output = listDirectory(resolvePath(target), args.some((arg) => arg.includes("l")));
    } else if (command === "cd") {
      const target = args[0] || "~";
      const destination = resolvePath(target);
      if (dirs.has(destination)) {
        previousCwd = cwd;
        nextCwd = destination;
      } else output = "bash: cd: " + target + ": No such directory";
    } else if (command === "cat") {
      const target = args[0] || "";
      const path = resolvePath(target);
      output = files[path] || "";
      if (!output && path.endsWith("/README.md")) output = projectReadmes[path.split("/").slice(-2, -1)[0]] || "";
      if (!output) output = "cat: " + target + ": No such file or directory";
    } else if (command === "ip") {
      output = args[0] === "-brief" && args[1] === "addr"
        ? "lo         UNKNOWN   127.0.0.1/8 ::1/128\neth0       UP        192.0.2.10/24\n\nSample documentation addresses only."
        : "Usage: ip -brief addr";
    } else if (command === "free") {
      output = "               total        used        free\nMem:           4.0Gi       2.1Gi       1.9Gi\nSwap:          8.0Gi       0.4Gi       7.6Gi\nSynthetic resource figures.";
    } else if (command === "df") {
      output = "Filesystem      Size  Used Avail Use% Mounted on\n/dev/demo-root    48G   18G   28G  40% /\n/dev/demo-home   120G   36G   84G  30% /home\nSynthetic disk figures.";
    } else if (command === "ps") {
      output = "PID  TTY      STAT  COMMAND\n  1  pts/0    S     /usr/bin/demo-session\n  2  pts/0    R+    terminal-simulator\nSynthetic process list.";
    } else if (command === "date") output = new Intl.DateTimeFormat(undefined, { dateStyle: "full", timeStyle: "medium" }).format(new Date());
    else if (command === "echo") output = args.join(" ");
    else if (command === "history") output = commandHistory.slice(-12).map((item, index) => String(index + 1).padStart(3, " ") + "  " + item).join("\n") || "No commands in this session.";
    else if (command === "clear") {
      historyView.replaceChildren();
      return;
    } else if (command === "man") {
      output = args.join(" ") === "7 linux"
        ? "LINUX(7) — OVERVIEW\nLinux is an open-source, Unix-like kernel used across servers, desktops and embedded devices.\n\nExplore processes, filesystems, networking, permissions and system interfaces.\n\nShort educational summary; not the host's installed manual page."
        : "Demo manual: man 7 linux, man ls, man uname.";
    } else if (command === "sudo") output = "sudo: disabled — this read-only demo has no elevated commands.";
    else if (command === "neofetch") output = "CHITALU / SYSTEM SUMMARY\nOS: EndeavourOS (demo)\nKernel: Linux 6.x-demo\nShell: browser simulator\nProjects: 5\nLocation: Lusaka, Zambia";
    else output = "bash: " + command + ": command not found in this demo. Type 'help' for available commands.";

    commandHistory.push(raw);
    if (commandHistory.length > 40) commandHistory.shift();
    cwd = nextCwd;
    cwdView.textContent = displayPath(cwd);
    appendOutput(raw, output, promptPath);
  }
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const value = input.value;
    input.value = "";
    historyCursor = commandHistory.length;
    run(value);
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "ArrowUp" && commandHistory.length) {
      event.preventDefault();
      historyCursor = Math.max(0, historyCursor - 1);
      input.value = commandHistory[historyCursor] || "";
    } else if (event.key === "ArrowDown" && commandHistory.length) {
      event.preventDefault();
      historyCursor = Math.min(commandHistory.length, historyCursor + 1);
      input.value = commandHistory[historyCursor] || "";
    } else if (event.ctrlKey && event.key.toLowerCase() === "l") {
      event.preventDefault();
      historyView.replaceChildren();
    } else if (event.key === "Escape") input.value = "";
  });
  if (resetButton) resetButton.addEventListener("click", () => {
    cwd = home;
    previousCwd = home;
    commandHistory = [];
    historyCursor = 0;
    cwdView.textContent = "~";
    historyView.innerHTML = '<p class="terminal-welcome">Session reset. Type <kbd>help</kbd> to explore.</p>';
    input.value = "";
    input.focus();
  });
  document.querySelectorAll("[data-terminal-command]").forEach((button) => {
    button.addEventListener("click", () => {
      input.value = button.dataset.terminalCommand || "";
      input.focus();
    });
  });
})();
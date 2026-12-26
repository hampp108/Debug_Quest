
/* DEBUG QUEST — PLAYGROUND COMPILER CONTROLLER */

document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  const languageSelect = document.getElementById("codeLanguage");
  const editor = document.getElementById("codeInput");
  const runButton = document.getElementById("runCode");
  const resetButton = document.getElementById("resetCode");
  const output = document.getElementById("codeOutput");

  if (!languageSelect || !editor || !runButton || !output) {
    console.warn("Debug Quest Playground: Required HTML elements are missing.");
    return;
  }

  const starterCode = {
    javascript:
`// JavaScript Playground
const name = "Adventurer";
console.log("Welcome to Debug Quest, " + name + "!");

for (let i = 1; i <= 5; i++) {
  console.log("Quest " + i);
}`,

    python:
`# Python Playground
name = "Adventurer"
print("Welcome to Debug Quest,", name)

for i in range(1, 6):
    print("Quest", i)`,

    java:
`// Java Playground
public class Main {
    public static void main(String[] args) {
        String name = "Adventurer";
        System.out.println("Welcome to Debug Quest, " + name);

        for (int i = 1; i <= 5; i++) {
            System.out.println("Quest " + i);
        }
    }
}`,

    html:
`<!DOCTYPE html>
<html>
<head>
  <title>My Quest</title>
</head>
<body>
  <h1>Welcome, Adventurer!</h1>
  <p>Your coding journey begins here.</p>
  <button onclick="alert('Quest started!')">
    Start Quest
  </button>
</body>
</html>`,

    css:
`/* CSS Playground */
body {
  font-family: Arial, sans-serif;
  background: #f3e8ff;
  text-align: center;
  padding: 40px;
}

h1 {
  color: #7045a5;
}

button {
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}`
  };

  let worker = null;
  let runId = 0;

  function getLanguage() {
    return (languageSelect.value || "javascript").toLowerCase();
  }

  function showOutput(message, type = "normal") {
    output.textContent = message;
    output.classList.remove("error", "success", "loading");

    if (type !== "normal") {
      output.classList.add(type);
    }
  }

  function setRunning(running) {
    runButton.disabled = running;
    runButton.textContent = running ? "RUNNING..." : "▶ RUN CODE";
  }

  function terminateWorker() {
    if (worker) {
      worker.terminate();
      worker = null;
    }
  }

  function runJavaScript(code) {
    terminateWorker();

    const currentRun = ++runId;

    showOutput("Running JavaScript...", "loading");
    setRunning(true);

    const workerCode = `
      self.onmessage = function(event) {
        const logs = [];

        const safeConsole = {
          log: (...args) => logs.push(args.map(String).join(" ")),
          info: (...args) => logs.push(args.map(String).join(" ")),
          warn: (...args) => logs.push("WARNING: " + args.map(String).join(" ")),
          error: (...args) => logs.push("ERROR: " + args.map(String).join(" "))
        };

        try {
          const execute = new Function("console", event.data.code);
          execute(safeConsole);

          self.postMessage({
            success: true,
            output: logs.length ? logs.join("\\\\n") : "Code executed successfully. No output."
          });
        } catch(error) {
          self.postMessage({
            success: false,
            output: error.name + ": " + error.message
          });
        }
      };
    `;

    try {
      const blob = new Blob([workerCode], {
        type: "application/javascript"
      });

      const url = URL.createObjectURL(blob);
      worker = new Worker(url);

      worker.onmessage = event => {
        if (currentRun !== runId) return;

        const result = event.data;

        showOutput(
          result.output,
          result.success ? "success" : "error"
        );

        terminateWorker();
        URL.revokeObjectURL(url);
        setRunning(false);
      };

      worker.onerror = event => {
        if (currentRun !== runId) return;

        showOutput("Execution error: " + event.message, "error");
        terminateWorker();
        URL.revokeObjectURL(url);
        setRunning(false);
      };

      worker.postMessage({ code });

      setTimeout(() => {
        if (currentRun !== runId || !worker) return;

        terminateWorker();
        URL.revokeObjectURL(url);
        showOutput(
          "Execution timed out. Check for an infinite loop.",
          "error"
        );
        setRunning(false);
      }, 2500);

    } catch(error) {
      showOutput("Could not start JavaScript runner: " + error.message, "error");
      setRunning(false);
    }
  }

  function runHTML(code) {
    showOutput("HTML preview is ready.", "success");

    const preview = document.getElementById("codePreview");

    if (preview) {
      preview.srcdoc = code;
      return;
    }

    const container = document.createElement("div");
    container.id = "codePreview";
    container.style.cssText =
      "width:100%;min-height:240px;background:white;border:1px solid #ddd;border-radius:10px;margin-top:15px;overflow:hidden;";

    const iframe = document.createElement("iframe");
    iframe.title = "HTML code preview";
    iframe.style.cssText = "width:100%;height:300px;border:0;";
    iframe.setAttribute("sandbox", "allow-scripts");

    container.appendChild(iframe);
    iframe.srcdoc = code;

    output.insertAdjacentElement("afterend", container);
  }

  function runCSS(code) {
    const preview = document.getElementById("codePreview");

    if (preview) preview.remove();

    const previewBox = document.createElement("div");
    previewBox.id = "codePreview";
    previewBox.style.cssText =
      "background:white;color:#222;padding:25px;margin-top:15px;border-radius:10px;min-height:150px;";

    const style = document.createElement("style");
    style.textContent = code;

    const heading = document.createElement("h2");
    heading.textContent = "CSS Preview";

    const paragraph = document.createElement("p");
    paragraph.textContent = "Your CSS styles are being previewed here.";

    previewBox.append(style, heading, paragraph);
    output.insertAdjacentElement("afterend", previewBox);

    showOutput("CSS applied to the preview.", "success");
  }

  function runCode() {
    const language = getLanguage();
    const code = editor.value;

    if (!code.trim()) {
      showOutput("Write some code first!", "error");
      return;
    }

    if (language === "javascript" || language === "js") {
      runJavaScript(code);
      return;
    }

    if (language === "html") {
      runHTML(code);
      return;
    }

    if (language === "css") {
      runCSS(code);
      return;
    }

    if (language === "python" || language === "java") {
      showOutput(
        `${language.toUpperCase()} compiler is not connected yet.\n\n` +
        "Your code is ready, but this language needs a compiler backend.\n" +
        "Connect a Python/Java execution API to run it.",
        "error"
      );
      return;
    }

    showOutput("Unsupported language selected.", "error");
  }

  function resetCode() {
    terminateWorker();
    runId++;

    const language = getLanguage();

    editor.value = starterCode[language] || "";

    showOutput("Editor reset. Ready for a new quest.");

    const preview = document.getElementById("codePreview");
    if (preview) preview.remove();

    setRunning(false);
  }

  function changeLanguage() {
    const language = getLanguage();

    if (starterCode[language]) {
      editor.value = starterCode[language];
    }

    terminateWorker();
    runId++;
    setRunning(false);
    showOutput(`${language.toUpperCase()} editor is ready.`);
  }

  runButton.addEventListener("click", runCode);

  resetButton?.addEventListener("click", resetCode);

  languageSelect.addEventListener("change", changeLanguage);

  // Load initial starter code only if the editor is empty.
  if (!editor.value.trim()) {
    editor.value = starterCode[getLanguage()] || starterCode.javascript;
  }

  showOutput("Playground ready. Write your code and press Run.");

  console.log("Debug Quest Playground initialised.");
});

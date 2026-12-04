function loadProgramScript(scriptName) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    const timeoutId = setTimeout(() => {
      cleanup();
      script.remove();
      reject(new Error(`Timed out loading script ${scriptName}`));
    }, 10000);

    function cleanup() {
      clearTimeout(timeoutId);
      script.onload = null;
      script.onerror = null;
    }

    script.src = scriptName;
    script.onload = () => {
      cleanup();
      resolve(window.Module);
    };
    script.onerror = () => {
      cleanup();
      script.remove();
      reject(new Error(`Failed to load script: ${scriptName}`));
    };
    document.head.append(script);
  });
}

async function scriptExists(scriptName) {
  try {
    const response = await fetch(scriptName, { method: "HEAD", cache: "no-store" });
    return response.ok;
  } catch {
    return false;
  }
}

export async function startPDCursesShell({ catalog, onLaunch, onError }) {
  const root = document.getElementById("pdc-shell");
  const errorElement = document.getElementById("pdc-shell-error");
  const controls = document.createElement("main");
  root?.append(controls);

  const modules = new Map();
  const availability = await Promise.all(catalog.map((entry) => scriptExists(entry.script)));

  for (const [index, entry] of catalog.entries()) {
    const button = document.createElement("button");
    button.textContent = entry.name;
    button.type = "button";
    button.dataset.script = entry.script;
    if (entry.args?.length) {
      button.dataset.args = entry.args.join(" ");
    }
    if (!availability[index]) {
      button.disabled = true;
    }
    controls.append(button);
  }

  controls.addEventListener("click", async (event) => {
    if (!(event.target instanceof HTMLButtonElement)) {
      return;
    }

    const scriptName = event.target.dataset.script;
    if (!scriptName) {
      return;
    }

    try {
      if (!modules.has(scriptName)) {
        modules.set(scriptName, await loadProgramScript(scriptName));
      }

      const moduleFactory = modules.get(scriptName);
      const args = event.target.dataset.args?.split(" ");

      onLaunch?.(event.target.textContent ?? scriptName);
      if (typeof moduleFactory === "function") {
        moduleFactory(args?.length ? { arguments: args } : undefined);
      } else {
        throw new Error(`Module factory missing for ${scriptName}`);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (errorElement) {
        errorElement.textContent = message;
      }
      console.error(message);
      onError?.(message);
    }
  });
}

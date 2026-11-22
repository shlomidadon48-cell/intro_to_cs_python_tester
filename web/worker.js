// Browser-side Python runtime and grading orchestration.
importScripts("https://cdn.jsdelivr.net/pyodide/v0.24.1/full/pyodide.js");

const pyodideReadyPromise = loadPyodide();
const APP_BASE = self.location.pathname.endsWith("/web/worker.js")
    ? new URL("../", self.location.href)
    : new URL("./", self.location.href);

function appUrl(path) {
    return new URL(path, APP_BASE).toString();
}

async function fetchText(path) {
    const response = await fetch(`${appUrl(path)}?t=${Date.now()}`);
    if (!response.ok) {
        throw new Error(`Could not load ${path}: HTTP ${response.status}`);
    }
    return response.text();
}

self.onmessage = async (event) => {
    const { zipBuffer, exerciseId, fileName } = event.data;

    try {
        const pyodide = await pyodideReadyPromise;
        if (exerciseId === "ex5") {
            self.postMessage({ type: "stdout", text: "טוען ספריית pytest..." });
            await pyodide.loadPackage("pytest");
        }

        pyodide.setStdout({ batched: (text) => self.postMessage({ type: "stdout", text }) });
        pyodide.setStderr({ batched: (text) => self.postMessage({ type: "stdout", text }) });

        const zipPath = "submission.zip";
        pyodide.FS.writeFile(zipPath, new Uint8Array(zipBuffer));

        const [configText, graderText] = await Promise.all([
            fetchText("config.json"),
            fetchText("grader.py"),
        ]);
        pyodide.FS.writeFile("config.json", configText);
        pyodide.FS.writeFile("grader.py", graderText);

        if (exerciseId === "ex1") {
            pyodide.FS.writeFile("karel.py", await fetchText("karel.py"));
        }

        pyodide.globals.set("SUBMISSION_EX_ID", exerciseId);
        pyodide.globals.set("SUBMISSION_ORIG_NAME", fileName);
        pyodide.globals.set("SUBMISSION_ZIP_PATH", zipPath);

        await pyodide.runPythonAsync(`
import grader
try:
    config_db = grader.load_config()
    grader.process_submission(
        SUBMISSION_EX_ID,
        SUBMISSION_ZIP_PATH,
        config_db,
        display_name=SUBMISSION_ORIG_NAME,
    )
except Exception as error:
    print(f"[!] System Error: {error}")
`);
        self.postMessage({ type: "done" });
    } catch (error) {
        self.postMessage({
            type: "stdout",
            text: "\n[!] 💥 קריסה פנימית של הבודק:\n" + String(error),
        });
        self.postMessage({ type: "done" });
    }
};

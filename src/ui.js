import { evaluate } from "./engine.js";

const patternInput = document.querySelector("#pattern");
const flagsInput = document.querySelector("#flags");
const textInput = document.querySelector("#text");
const runButton = document.querySelector("#run");
const statusEl = document.querySelector("#status");
const outputEl = document.querySelector("#output");

function render() {
  const result = evaluate({
    pattern: patternInput.value,
    flags: flagsInput.value,
    text: textInput.value,
  });

  if (!result.ok) {
    statusEl.textContent = result.error;
    statusEl.dataset.state = "error";
    outputEl.textContent = "";
    return;
  }

  statusEl.dataset.state = result.matched ? "match" : "nomatch";
  statusEl.textContent = result.matched
    ? `${result.matches.length} ocorrência(s) encontrada(s).`
    : "Nenhuma ocorrência encontrada.";
  outputEl.textContent = JSON.stringify(result.matches, null, 2);
}

runButton.addEventListener("click", render);
patternInput.addEventListener("input", render);
flagsInput.addEventListener("input", render);
textInput.addEventListener("input", render);
render();

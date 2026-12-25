"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  const links = document.querySelectorAll(".nav-item");
  links.forEach((link) => link.addEventListener("click", () => {
    links.forEach((item) => item.classList.remove("active"));
    link.classList.add("active");
  }));

  const taskInput = document.getElementById("task-input");
  const planButton = document.getElementById("plan-button");
  const taskPlan = document.getElementById("task-plan");
  const planStatus = document.getElementById("plan-status");
  if (planButton) planButton.addEventListener("click", () => {
    const request = taskInput.value.trim();
    taskPlan.replaceChildren();
    if (!request) {
      planStatus.textContent = "Andika kwanza hitaji la programu.";
      taskInput.focus();
      return;
    }
    const steps = [
      "Fafanua lengo, watumiaji na matokeo yanayotakiwa.",
      "Tambua mafaili na vipengele vitakavyohusika.",
      "Panga utekelezaji katika mabadiliko madogo yanayoweza kukaguliwa.",
      "Andaa vipimo vya kuthibitisha kuwa kazi imekamilika.",
      "Kagua usalama, makosa na athari kabla ya kuidhinisha mabadiliko."
    ];
    steps.forEach((step) => {
      const item = document.createElement("li");
      item.textContent = step;
      taskPlan.appendChild(item);
    });
    planStatus.textContent = "Mpango wa msingi umetengenezwa. Huu ni mwongozo wa kanuni, si majibu ya AI.";
  });

  const editor = document.getElementById("code-editor");
  const picker = document.getElementById("file-picker");
  const fileName = document.getElementById("file-name");
  const editorStatus = document.getElementById("editor-status");
  const saveButton = document.getElementById("save-draft");
  const downloadButton = document.getElementById("download-file");
  let currentName = "rasimu.txt";
  if (picker) picker.addEventListener("change", async () => {
    const file = picker.files && picker.files[0];
    if (!file) return;
    currentName = file.name;
    editor.value = await file.text();
    fileName.textContent = currentName;
    editorStatus.textContent = "Faili limesomwa kwenye kivinjari.";
  });
  if (saveButton) saveButton.addEventListener("click", () => {
    try {
      localStorage.setItem("kts-draft:" + currentName, editor.value);
      editorStatus.textContent = "Rasimu imehifadhiwa kwenye kifaa hiki.";
    } catch (error) {
      editorStatus.textContent = "Imeshindikana kuhifadhi. Pakua faili badala yake.";
    }
  });
  if (downloadButton) downloadButton.addEventListener("click", () => {
    const blob = new Blob([editor.value], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = currentName;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    editorStatus.textContent = "Upakuaji wa faili umeanzishwa.";
  });
});

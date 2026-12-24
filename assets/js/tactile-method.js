/* Tactile, touch-reactive engineering method map. */
(() => {
  "use strict";
  const steps = Array.from(document.querySelectorAll("[data-method-step]"));
  if (!steps.length) return;
  const number = document.querySelector("#method-active-number");
  const position = document.querySelector("#method-active-position");
  const verb = document.querySelector("#method-active-verb");
  const title = document.querySelector("#method-active-title");
  const copy = document.querySelector("#method-active-copy");
  const fill = document.querySelector("#method-progress-fill");
  const diagram = document.querySelector("#method-diagram");
  const details = [
    {verb:"DISCOVER",title:"Start with the real problem.",copy:"Understand the people, operating context and constraints before choosing a tool or writing a line of code. A good definition prevents the team from solving the wrong problem beautifully."},
    {verb:"MAP",title:"Make the system visible.",copy:"Translate the need into user journeys, architecture and trust boundaries. Map dependencies, risks, failure states and the decisions that will shape the build."},
    {verb:"CREATE",title:"Build the smallest useful system.",copy:"Turn the design into a working, understandable implementation. Keep security in the design, make trade-offs explicit and build in small pieces that can be inspected."},
    {verb:"PROVE",title:"Let evidence do the talking.",copy:"Test expected behaviour, probe failure paths, inspect changes and record what the checks actually prove. Separate verified results from assumptions and remaining limitations."},
    {verb:"SUSTAIN",title:"Release with a way back.",copy:"Deploy deliberately, observe the system in use and keep recovery paths understandable. Operation is part of engineering, not an afterthought once the code ships."}
  ];
  function activate(index) {
    const i = Math.max(0, Math.min(steps.length - 1, index));
    const item = details[i];
    steps.forEach((step, n) => {
      const active = n === i;
      step.classList.toggle("is-active", active);
      step.setAttribute("aria-pressed", String(active));
    });
    if (number) number.textContent = String(i + 1).padStart(2, "0");
    if (position) position.textContent = String(i + 1).padStart(2, "0") + " OF 05";
    if (verb) verb.textContent = item.verb;
    if (title) title.textContent = item.title;
    if (copy) copy.textContent = item.copy;
    const progress = (i / (steps.length - 1)) * 100;
    if (fill) fill.style.width = progress + "%";
    if (diagram) diagram.style.setProperty("--method-progress", progress + "%");
  }
  steps.forEach((step, index) => {
    step.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse" || event.pointerType === "pen") activate(index);
    });
    step.addEventListener("pointerdown", () => activate(index));
    step.addEventListener("focus", () => activate(index));
    step.addEventListener("keydown", (event) => {
      if (event.key === " " || event.key === "Enter") {
        event.preventDefault();
        activate(index);
        return;
      }
      let target = index;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") target = Math.min(steps.length - 1, index + 1);
      else if (event.key === "ArrowLeft" || event.key === "ArrowUp") target = Math.max(0, index - 1);
      else if (event.key === "Home") target = 0;
      else if (event.key === "End") target = steps.length - 1;
      else return;
      event.preventDefault();
      steps[target].focus();
    });
  });
  activate(0);
})();
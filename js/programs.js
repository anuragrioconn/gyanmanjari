
/* =========================================
   ACADEMIC PROGRAM EXPLORER
========================================= */

document.addEventListener("DOMContentLoaded", () => {

  const explorer = document.querySelector(".program-explorer");

  if (!explorer) return;

  const tabs = [...explorer.querySelectorAll(".pe-option")];
  const panels = [...explorer.querySelectorAll(".pe-panel")];

  function activateProgram(program, moveFocus = false) {

    const selectedTab = tabs.find(
      tab => tab.dataset.program === program
    );

    const selectedPanel = panels.find(
      panel => panel.dataset.panel === program
    );

    if (!selectedTab || !selectedPanel) return;

    // Update selector states
    tabs.forEach(tab => {

      const isActive = tab === selectedTab;

      tab.classList.toggle("is-active", isActive);
      tab.setAttribute("aria-selected", String(isActive));
      tab.setAttribute("tabindex", isActive ? "0" : "-1");

    });

    // Switch content panels
    panels.forEach(panel => {

      const isActive = panel === selectedPanel;

      if (isActive) {

        panel.hidden = false;
        panel.classList.remove("is-active");

        // Restart entrance animation
        void panel.offsetWidth;

        panel.classList.add("is-active");

      } else {

        panel.hidden = true;
        panel.classList.remove("is-active");

      }

    });

    if (moveFocus) {
      selectedTab.focus();
    }

  }

  // Click interaction
  tabs.forEach(tab => {

    tab.addEventListener("click", () => {
      activateProgram(tab.dataset.program);
    });

  });

  // Keyboard accessibility: left/right arrows
  tabs.forEach((tab, index) => {

    tab.addEventListener("keydown", event => {

      let nextIndex = index;

      if (event.key === "ArrowRight") {
        nextIndex = (index + 1) % tabs.length;
      }

      else if (event.key === "ArrowLeft") {
        nextIndex = (index - 1 + tabs.length) % tabs.length;
      }

      else if (event.key === "Home") {
        nextIndex = 0;
      }

      else if (event.key === "End") {
        nextIndex = tabs.length - 1;
      }

      else {
        return;
      }

      event.preventDefault();

      activateProgram(
        tabs[nextIndex].dataset.program,
        true
      );

    });

  });

});

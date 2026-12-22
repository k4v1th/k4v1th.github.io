import mermaid from "https://cdn.jsdelivr.net/npm/mermaid@11.12.2/dist/mermaid.esm.min.mjs";

const blocks = Array.from(document.querySelectorAll("#post-content .language-mermaid"))
  .map((wrapper) => {
    const code = wrapper.querySelector("code");
    return { wrapper, source: (code ? code.textContent : wrapper.textContent).trim() };
  })
  .filter((block) => block.source.length > 0);

if (blocks.length) {
  let renderSeq = 0;
  let themeTimer = null;

  const readVar = (styles, name, fallback) => {
    const value = styles.getPropertyValue(name);
    return (value && value.trim()) || fallback;
  };

  async function renderAll() {
    const seq = ++renderSeq;
    const dark = document.documentElement.dataset.theme === "dark";
    const styles = getComputedStyle(document.documentElement);
    const ink = readVar(styles, "--ink", dark ? "#ece9e1" : "#17140f");
    const diagramBg = readVar(styles, "--diagram-bg", dark ? "#161821" : "#f7f4ec");

    mermaid.initialize({
      startOnLoad: false,
      securityLevel: "loose",
      suppressErrorRendering: true,
      theme: "base",
      fontFamily: '"IBM Plex Sans", "Segoe UI", system-ui, sans-serif',
      themeVariables: {
        darkMode: dark,
        background: diagramBg,
        primaryColor: dark ? "#2b3554" : "#e6eefb",
        primaryTextColor: ink,
        primaryBorderColor: dark ? "#7ba7f5" : "#1c4fa1",
        secondaryColor: dark ? "#263d35" : "#e7f3e2",
        secondaryTextColor: ink,
        secondaryBorderColor: dark ? "#58c98a" : "#1c7439",
        tertiaryColor: dark ? "#3b2f1c" : "#fbf0d5",
        tertiaryTextColor: ink,
        tertiaryBorderColor: dark ? "#e5b454" : "#8f5c0c",
        lineColor: dark ? "#9fb0d0" : "#1f2937",
        textColor: ink,
        edgeLabelBackground: diagramBg,
        clusterBkg: dark ? "#1e2230" : "#f1ecdf",
        clusterBorder: dark ? "#5c6074" : "#6e6659",
        actorBkg: dark ? "#2b3554" : "#e6eefb",
        actorBorder: dark ? "#7ba7f5" : "#1c4fa1",
        actorTextColor: ink,
        actorLineColor: dark ? "#9fb0d0" : "#1f2937",
        signalColor: dark ? "#c7d1e6" : "#1f2937",
        signalTextColor: ink,
        labelBoxBkgColor: dark ? "#263d35" : "#e7f3e2",
        labelBoxBorderColor: dark ? "#58c98a" : "#1c7439",
        labelTextColor: ink,
        loopTextColor: ink,
        noteBkgColor: dark ? "#3b2f1c" : "#fbf0d5",
        noteBorderColor: dark ? "#e5b454" : "#8f5c0c",
        noteTextColor: ink,
        activationBkgColor: dark ? "#2b3554" : "#e6eefb",
        activationBorderColor: dark ? "#7ba7f5" : "#1c4fa1",
        sequenceNumberColor: dark ? "#08111a" : "#ffffff",
        fontSize: "15px"
      },
      flowchart: { htmlLabels: true, curve: "linear", useMaxWidth: false, padding: 14 },
      sequence: { useMaxWidth: true, wrap: true, actorMargin: 34, mirrorActors: false, messageMargin: 34 },
      state: { useMaxWidth: false }
    });

    for (let i = 0; i < blocks.length; i++) {
      if (seq !== renderSeq) return;
      const { wrapper, source } = blocks[i];
      const id = "retro-mermaid-" + seq + "-" + i;
      try {
        const { svg } = await mermaid.render(id, source);
        if (seq !== renderSeq) return;

        let host = wrapper.nextElementSibling;
        if (!host || !host.classList.contains("mermaid-diagram")) {
          host = document.createElement("div");
          host.className = "mermaid-diagram";
          wrapper.parentNode.insertBefore(host, wrapper.nextSibling);
        }
        host.innerHTML = svg;
        host.setAttribute("role", "img");
        host.setAttribute("aria-label", "Mermaid diagram");
        host.setAttribute("tabindex", "0");
        wrapper.hidden = true;
      } catch (error) {
        console.error("Mermaid failed to render a diagram:", error);
        wrapper.hidden = false;
        const stale = document.getElementById("d" + id);
        if (stale) stale.remove();
      }
    }
  }

  renderAll();

  document.addEventListener("retro:themechange", () => {
    window.clearTimeout(themeTimer);
    themeTimer = window.setTimeout(renderAll, 140);
  });
}

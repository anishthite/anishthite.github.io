(function () {
  const projects = window.siteProjects || [];

  const kinds = [
    {id: "tools", title: "tools", blurb: "Agent workflows, extensions and small utilities."},
    {id: "experiments", title: "experiments", blurb: "Games, web toys, simulations and explainers."},
    {id: "research", title: "research", blurb: "Language models, evaluation and AutoML."}
  ];

  const esc = value => String(value).replace(/[&<>"]/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;"
  }[character]));

  // Set `kind` on a project to override the keyword guess.
  const projectKind = project => {
    if (project.kind) {
      return project.kind;
    }

    const text = `${project.type} ${project.tags.join(" ")}`.toLowerCase();

    if (["research", "automl", "language models", "gtri"].some(word => text.includes(word))) {
      return "research";
    }

    if (["agent", "tool", "extension", "bot", "status", "terminal", "desktop", "shipping"].some(word => text.includes(word))) {
      return "tools";
    }

    return "experiments";
  };

  const projectYear = project => {
    const years = String(project.period).match(/\d{4}/g) || [];
    return years.length ? Math.max(...years.map(Number)) : 0;
  };

  // Homepage: one line per project, grouped by kind.
  const compactRow = project => `
    <a class="row" href="${esc(project.url)}">
      <span class="label">${esc(project.title)}</span>
      <span class="note">${esc(project.summary)}</span>
    </a>`;

  // Projects page: full details and related links, grouped by year.
  const fullRow = project => {
    const links = (project.relatedLinks || []).filter(link => link && link.url && link.label);

    return `
      <article class="row">
        <h3 class="label"><a href="${esc(project.url)}">${esc(project.title)}</a></h3>
        <div class="note">
          <p class="lead">${esc(project.summary)}</p>
          ${project.details ? `<p>${esc(project.details)}</p>` : ""}
          ${links.length ? `<div class="links">${links.map(link => `<a href="${esc(link.url)}">${esc(link.label)}</a>`).join("")}</div>` : ""}
          <p class="meta">${esc(project.period)} · ${esc(project.type)} · ${project.tags.map(esc).join(", ")}</p>
        </div>
      </article>`;
  };

  class ProjectsSection extends HTMLElement {
    connectedCallback() {
      if (this.hasAttribute("embedded")) {
        this.renderByKind();
        return;
      }

      this.innerHTML = `
        <header class="page-head">
          <h1 class="page-title">projects</h1>
          <p class="blurb">Small tools, agent workflows, explainers, research artifacts, and web experiments.</p>
          <div class="filters" role="group" aria-label="Project filters">
            ${[{id: "all", title: "all"}, ...kinds].map(kind => `<button type="button" data-filter="${kind.id}">${kind.title}</button>`).join("")}
          </div>
        </header>
        <div class="years"></div>
      `;

      this.querySelectorAll("[data-filter]").forEach(button => {
        button.addEventListener("click", () => this.renderByYear(button.dataset.filter));
      });
      this.renderByYear("all");
    }

    renderByKind() {
      const only = this.getAttribute("only");
      this.innerHTML = kinds.filter(kind => !only || kind.id === only).map(kind => `
        <section id="${kind.id}" aria-labelledby="${kind.id}-title">
          <h2 id="${kind.id}-title">${kind.title}</h2>
          <p class="blurb">${kind.blurb}</p>
          <div class="rows">${projects.filter(project => projectKind(project) === kind.id).map(compactRow).join("")}</div>
        </section>
      `).join("");
    }

    renderByYear(filter) {
      const visible = projects.filter(project => filter === "all" || projectKind(project) === filter);
      const years = [...new Set(visible.map(projectYear))].sort((first, second) => second - first);

      this.querySelectorAll("[data-filter]").forEach(button => {
        button.setAttribute("aria-pressed", String(button.dataset.filter === filter));
      });
      this.querySelector(".years").innerHTML = years.map(year => `
        <section aria-labelledby="year-${year}">
          <h2 id="year-${year}">${year || "undated"}</h2>
          <div class="rows">${visible.filter(project => projectYear(project) === year).map(fullRow).join("")}</div>
        </section>
      `).join("");
    }
  }

  customElements.define("projects-section", ProjectsSection);
}());

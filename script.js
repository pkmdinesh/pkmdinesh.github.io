(() => {
  const STORAGE_KEY = "pkmdinesh-theme";
  const GITHUB_USER = "pkmdinesh";

  // Theme initialization and toggle
  const root = document.documentElement;
  const themeToggle = document.getElementById("theme-toggle");
  const sunIcon = document.getElementById("icon-sun");
  const moonIcon = document.getElementById("icon-moon");

  function getPreferredTheme() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
    return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  }

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (sunIcon && moonIcon) {
      sunIcon.style.display = theme === "dark" ? "block" : "none";
      moonIcon.style.display = theme === "light" ? "block" : "none";
    }
    if (themeToggle) {
      themeToggle.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} theme`);
    }
  }

  applyTheme(getPreferredTheme());

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      localStorage.setItem(STORAGE_KEY, next);
      applyTheme(next);
    });
  }

  // Category filtering
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterButtons.forEach((b) => {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-pressed", String(b === btn));
      });

      projectCards.forEach((card) => {
        const categories = (card.dataset.category || "").split(/\s+/);
        const visible = filter === "all" || categories.includes(filter);
        card.hidden = !visible;
      });
    });
  });

  // Live GitHub star hydration (non-blocking, keeps static fallback values on error/rate-limit)
  async function hydrateGitHubStats() {
    try {
      const res = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos?per_page=30`, {
        headers: { Accept: "application/vnd.github+json" },
      });
      if (!res.ok) return;
      const repos = await res.json();
      if (!Array.isArray(repos)) return;

      let totalStars = 0;
      const byName = new Map();
      for (const repo of repos) {
        totalStars += Number(repo.stargazers_count || 0);
        byName.set(repo.name.toLowerCase(), repo);
      }

      document.querySelectorAll("[data-repo]").forEach((el) => {
        const key = (el.dataset.repo || "").toLowerCase();
        const repo = byName.get(key);
        if (repo) {
          el.textContent = String(repo.stargazers_count ?? 0);
        }
      });

      const totalStarsEl = document.getElementById("total-stars");
      if (totalStarsEl && totalStars > 0) {
        totalStarsEl.textContent = String(totalStars);
      }

      const publicReposEl = document.getElementById("public-repos");
      if (publicReposEl && repos.length > 0) {
        publicReposEl.textContent = String(repos.length);
      }
    } catch {
      // Gracefully keep static fallback counts
    }
  }

  hydrateGitHubStats();
})();

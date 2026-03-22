(function () {
  document.documentElement.classList.add("js");

  var STORAGE_KEY = "donworry-theme";
  var root = document.documentElement;

  function getSavedTheme() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      return null;
    }
  }

  function saveTheme(theme) {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (error) {
      // Ignore storage failures.
    }
  }

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);

    document.querySelectorAll("[data-theme-toggle]").forEach(function (button) {
      var isDark = theme === "dark";
      var label = isDark ? "라이트 모드" : "다크 모드";
      var ariaLabel = isDark ? "라이트 모드로 전환" : "다크 모드로 전환";

      button.setAttribute("aria-pressed", String(isDark));
      button.setAttribute("aria-label", ariaLabel);

      if (button.querySelector("[data-theme-label]")) {
        button.querySelector("[data-theme-label]").textContent = label;
      }
    });
  }

  function initialTheme() {
    var savedTheme = getSavedTheme();

    if (savedTheme === "dark" || savedTheme === "light") {
      return savedTheme;
    }

    return "dark";
  }

  window.DONWORRY_THEME = {
    applyTheme: applyTheme,
    toggleTheme: function () {
      var nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(nextTheme);
      saveTheme(nextTheme);
    }
  };

  applyTheme(initialTheme());

  document.addEventListener("click", function (event) {
    var toggle = event.target.closest("[data-theme-toggle]");

    if (!toggle) {
      return;
    }

    window.DONWORRY_THEME.toggleTheme();
  });
})();

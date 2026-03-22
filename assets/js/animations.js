(function () {
  var reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  function markPageReady() {
    window.requestAnimationFrame(function () {
      document.body.classList.add("page-ready");
    });
  }

  function revealAllImmediately(elements) {
    elements.forEach(function (element) {
      element.classList.add("is-visible");
      element.style.transitionDelay = "0ms";
    });
  }

  function initReveals() {
    var revealElements = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));

    revealElements.forEach(function (element, index) {
      element.classList.add("reveal");
      var customDelay = Number(element.getAttribute("data-reveal-delay") || 0);
      var stagger = (index % 4) * 55;
      element.style.transitionDelay = customDelay + stagger + "ms";
    });

    if (!revealElements.length || reduceMotionQuery.matches) {
      revealAllImmediately(revealElements);
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) {
            return;
          }
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.18,
        rootMargin: "0px 0px -8% 0px"
      }
    );

    revealElements.forEach(function (element) {
      observer.observe(element);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      markPageReady();
      initReveals();
    });
  } else {
    markPageReady();
    initReveals();
  }
})();

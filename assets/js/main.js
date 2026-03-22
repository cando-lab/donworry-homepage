(function () {
  var content = window.DONWORRY_CONTENT;
  var page = document.body.getAttribute("data-page");
  var pageRoot = document.querySelector("[data-page-root]");
  var navRoot = document.querySelector("[data-nav]");
  var footerRoot = document.querySelector("[data-footer]");

  if (!content || !pageRoot || !navRoot || !footerRoot) {
    return;
  }

  function linkAttrs(url) {
    if (!url) {
      return "";
    }

    if (/^https?:/i.test(url)) {
      return ' href="' + url + '" target="_blank" rel="noopener noreferrer"';
    }

    return ' href="' + url + '"';
  }

  function normalizeDate(value) {
    if (!value) {
      return null;
    }

    var parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  function isVisibleItem(item) {
    var visibility = item.visibility || "published";
    var publishAt = normalizeDate(item.publishAt);
    var now = new Date();

    if (visibility === "draft") {
      return false;
    }

    if (visibility === "scheduled") {
      return !!publishAt && publishAt.getTime() <= now.getTime();
    }

    return true;
  }

  function sortByCreatedAt(items) {
    return items.slice().sort(function (a, b) {
      var aTime = normalizeDate(a.createdAt);
      var bTime = normalizeDate(b.createdAt);
      return (bTime ? bTime.getTime() : 0) - (aTime ? aTime.getTime() : 0);
    });
  }

  function withNewBadge(items) {
    var sorted = sortByCreatedAt(items);
    var newestIds = sorted
      .filter(function (item) {
        return (item.visibility || "published") === "published";
      })
      .slice(0, 4)
      .map(function (item) {
        return item.id;
      });

    return sorted.map(function (item) {
      return Object.assign({}, item, {
        _isNew: newestIds.indexOf(item.id) >= 0
      });
    });
  }

  function getVisibleCalculators() {
    var visible = withNewBadge(
      (content.calculators || []).filter(function (item) {
        return isVisibleItem(item);
      })
    );
    var preferred = content.home.calculatorPreviewIds || [];
    var ordered = preferred
      .map(function (id) {
        return visible.filter(function (item) {
          return item.id === id;
        })[0];
      })
      .filter(Boolean);
    var used = ordered.map(function (item) {
      return item.id;
    });

    return ordered.concat(
      visible.filter(function (item) {
        return used.indexOf(item.id) === -1;
      })
    );
  }

  function getVisibleResources() {
    return withNewBadge(
      (content.resources || []).filter(function (item) {
        return isVisibleItem(item);
      })
    );
  }

  function getFeaturedResources() {
    var visible = getVisibleResources();
    var preferred = content.home.featuredResourceIds || [];
    var ordered = preferred
      .map(function (id) {
        return visible.filter(function (item) {
          return item.id === id;
        })[0];
      })
      .filter(Boolean);
    var used = ordered.map(function (item) {
      return item.id;
    });

    return ordered.concat(
      visible.filter(function (item) {
        return used.indexOf(item.id) === -1;
      })
    );
  }

  function badgeLabel(status) {
    return status === "paid" ? "유료" : "무료";
  }

  function badgesMarkup(item) {
    var badges = [
      '<span class="status-badge status-' + item.status + '">' + badgeLabel(item.status) + "</span>"
    ];

    if (item._isNew || item.isNew) {
      badges.push('<span class="new-badge">NEW!</span>');
    }

    return badges.join("");
  }

  function mediaMarkup(path, fallbackText) {
    if (!path) {
      return '<span>' + fallbackText + "</span>";
    }

    if (/\.(mp4|webm|ogg)$/i.test(path)) {
      return (
        '<video class="preview-media-asset" autoplay muted loop playsinline>' +
        '<source src="' + path + '" />' +
        "</video>"
      );
    }

    return '<img class="preview-media-asset" src="' + path + '" alt="" aria-hidden="true" />';
  }

  function calculatorCard(item) {
    return (
      '<a class="catalog-card calculator-card calculator-card-link card-link" href="' +
      item.pageLink +
      '" aria-label="' +
      item.title +
      ' 상세 페이지로 이동" data-status="' +
      item.status +
      '" data-reveal><div class="catalog-card-head"><div class="badge-row">' +
      badgesMarkup(item) +
      "</div><h3>" +
      item.title +
      '</h3></div><p>' +
      item.description +
      '</p><div class="preview-media preview-media-card" aria-hidden="true">' +
      mediaMarkup(item.previewMedia, item.previewText || "미리보기") +
      "</div></a>"
    );
  }

  function resourceCard(item, compact) {
    var priceMeta = item.priceLabel
      ? '<div class="catalog-price-meta"><strong>' +
        item.priceLabel +
        "</strong>" +
        (item.originalPriceLabel
          ? '<span class="catalog-price-original">' + item.originalPriceLabel + "</span>"
          : "") +
        "</div>"
      : "";

    return (
      '<a class="catalog-card card-link' +
      (compact ? " is-compact" : "") +
      '" data-status="' +
      item.status +
      '" data-category="' +
      item.category +
      '"' +
      linkAttrs(item.link) +
      ' aria-label="' +
      item.title +
      ' 페이지로 이동" data-reveal><div class="catalog-card-head"><div class="badge-row">' +
      badgesMarkup(item) +
      "</div><h3>" +
      item.title +
      '</h3></div><p class="catalog-category">' +
      item.category +
      "</p>" +
      priceMeta +
      "</a>"
    );
  }

  function filterTabsMarkup(filters) {
    if ((filters || []).length === 1) {
      return (
        '<div class="filter-tabs" role="presentation">' +
        '<span class="filter-tab is-active is-static">' +
        filters[0].label +
        "</span></div>"
      );
    }

    return (
      '<div class="filter-tabs" role="tablist">' +
      filters
        .map(function (filter, index) {
          return (
            '<button class="filter-tab' +
            (index === 0 ? " is-active" : "") +
            '" type="button" aria-selected="' +
            String(index === 0) +
            '" data-filter-key="' +
            filter.id +
            '">' +
            filter.label +
            "</button>"
          );
        })
        .join("") +
      "</div>"
    );
  }

  function categoryFiltersMarkup(categories) {
    return (
      '<div class="filter-chips"><button class="filter-chip is-active" type="button" data-category-filter="all">전체 카테고리</button>' +
      categories
        .map(function (item) {
          return '<button class="filter-chip" type="button" data-category-filter="' + item + '">' + item + "</button>";
        })
        .join("") +
      "</div>"
    );
  }

  function emptyStateMarkup(text) {
    return '<div class="empty-state"><p>' + text + "</p></div>";
  }

  function renderNavigation() {
    var navLinks = content.site.nav
      .map(function (item) {
        return '<a href="' + item.href + '">' + item.label + "</a>";
      })
      .join("");

    navRoot.innerHTML =
      '<div class="shell nav-shell">' +
      '<a class="brand" href="index.html" aria-label="돈워리 홈으로 이동">' +
      '<img class="brand-logo" src="' + content.site.logoSrc + '" alt="" aria-hidden="true" />' +
      '<span class="brand-name">' + content.site.koreanName + "</span></a>" +
      '<nav class="nav-links" aria-label="주요 메뉴">' + navLinks + "</nav>" +
      '<div class="nav-actions"><a class="button button-cta button-header-cta" href="contact.html">문의하기</a></div>' +
      "</div>";
    if (window.DONWORRY_THEME && typeof window.DONWORRY_THEME.applyTheme === "function") {
      window.DONWORRY_THEME.applyTheme(
        document.documentElement.getAttribute("data-theme") || "dark"
      );
    }
  }

  function renderFooter() {
    footerRoot.innerHTML =
      '<div class="shell footer-shell"><div class="footer-grid">' +
      '<div class="footer-block"><span class="footer-label">E-mail</span><a class="footer-link" href="mailto:' +
      content.contact.email +
      '">' +
      content.contact.email +
      '</a></div><div class="footer-block"><span class="footer-label">SNS</span><div class="footer-social-list">' +
      [
        content.contact.instagram,
        content.contact.threads,
        content.contact.kakao,
        content.contact.youtube
      ]
        .map(function (item) {
          return '<a class="footer-social-link"' + linkAttrs(item.url) + ">" + item.label + "</a>";
        })
        .join("") +
      "</div></div></div><p class=\"footer-disclaimer\">" +
      content.home.footerDisclaimer +
      "</p></div>";
  }

  function renderHomePage() {
    var calculators = getVisibleCalculators().slice(0, 3);
    var resources = getFeaturedResources().slice(0, 3);

    pageRoot.innerHTML =
      '<section class="hero section"><div class="shell hero-shell"><div class="hero-copy" data-reveal><h1>' +
      content.home.hero.title +
      '</h1><p class="hero-description">' +
      String(content.home.hero.description).replace(/\n/g, "<br />") +
      '</p><div class="button-row hero-actions"><a class="button button-cta" href="' +
      content.home.hero.primaryCta.href +
      '">' +
      content.home.hero.primaryCta.label +
      '</a><a class="button button-basic" href="' +
      content.home.hero.secondaryCta.href +
      '">' +
      content.home.hero.secondaryCta.label +
      "</a></div></div></div></section>" +
      '<section class="section section-centered"><div class="shell section-shell"><div class="section-heading-row home-section-heading-row"><div class="section-header home-section-header" data-reveal><h2>' +
      content.home.calculatorIntro.title +
      '</h2><p>' +
      String(content.home.calculatorIntro.description).replace(/\n/g, "<br />") +
      '</p></div><div class="section-actions section-actions-inline"><a class="button button-ghost button-small" href="' +
      content.home.calculatorMoreCta.href +
      '">' +
      content.home.calculatorMoreCta.label +
      '</a></div></div><div class="catalog-grid catalog-grid-home calculator-home-grid">' +
      calculators.map(calculatorCard).join("") +
      '</div></div></section><section class="section section-centered"><div class="shell section-shell"><div class="section-heading-row home-section-heading-row"><div class="section-header home-section-header" data-reveal><h2>' +
      content.home.libraryIntro.title +
      '</h2><p>' +
      content.home.libraryIntro.description +
      '</p></div><div class="section-actions section-actions-inline"><a class="button button-ghost button-small" href="' +
      content.home.moreContentCta.href +
      '">' +
      content.home.moreContentCta.label +
      '</a></div></div><div class="catalog-grid catalog-grid-home">' +
      resources
        .map(function (item) {
          return resourceCard(item, true);
        })
        .join("") +
      "</div></div></section>";
  }

  function renderCalculatorsPage() {
    pageRoot.innerHTML =
      '<section class="section section-centered"><div class="shell section-shell"><div class="section-header" data-reveal><h1>' +
      content.calculatorsPage.title +
      '</h1><p>' +
      content.calculatorsPage.description +
      '</p></div>' +
      filterTabsMarkup(content.calculatorsPage.statusFilters) +
      '<div class="catalog-grid" data-calculator-list></div></div></section>';
    bindCalculatorFilters();
  }

  function bindCalculatorFilters() {
    var list = pageRoot.querySelector("[data-calculator-list]");
    var buttons = Array.prototype.slice.call(pageRoot.querySelectorAll("[data-filter-key]"));
    var state = { status: "all" };

    if (!list) {
      return;
    }

    function render() {
      var items = getVisibleCalculators();

      list.innerHTML = items.length
        ? items.map(calculatorCard).join("")
        : emptyStateMarkup("선택한 조건에 맞는 계산기가 아직 없어요.");
    }

    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        state.status = button.getAttribute("data-filter-key");
        buttons.forEach(function (node) {
          var active = node === button;
          node.classList.toggle("is-active", active);
          node.setAttribute("aria-selected", String(active));
        });
        render();
      });
    });

    render();
  }

  function renderTipsPage() {
    var categories = content.libraryPage.categories || [];

    pageRoot.innerHTML =
      '<section class="section section-centered"><div class="shell section-shell"><div class="section-header" data-reveal><h1>' +
      content.libraryPage.title +
      '</h1><p>' +
      content.libraryPage.description +
      '</p></div>' +
      filterTabsMarkup(content.libraryPage.filters) +
      categoryFiltersMarkup(categories) +
      '<div class="catalog-grid" data-library-list></div></div></section>';
    bindLibraryFilters();
  }

  function bindLibraryFilters() {
    var list = pageRoot.querySelector("[data-library-list]");
    var filterButtons = Array.prototype.slice.call(pageRoot.querySelectorAll("[data-filter-key]"));
    var categoryButtons = Array.prototype.slice.call(pageRoot.querySelectorAll("[data-category-filter]"));
    var state = {
      filter: "all",
      category: "all"
    };

    if (!list) {
      return;
    }

    function render() {
      var items = getVisibleResources().filter(function (item) {
        var matchesStatus = state.filter === "all" ? true : item.status === state.filter;
        var matchesCategory = state.category === "all" ? true : item.category === state.category;
        return matchesStatus && matchesCategory;
      });

      list.innerHTML = items.length
        ? items
            .map(function (item) {
              return resourceCard(item, false);
            })
            .join("")
        : emptyStateMarkup("선택한 조건에 맞는 자료가 아직 없어요.");
    }

    filterButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        state.filter = button.getAttribute("data-filter-key");
        filterButtons.forEach(function (node) {
          var active = node === button;
          node.classList.toggle("is-active", active);
          node.setAttribute("aria-selected", String(active));
        });
        render();
      });
    });

    categoryButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        state.category = button.getAttribute("data-category-filter");
        categoryButtons.forEach(function (node) {
          node.classList.toggle("is-active", node === button);
        });
        render();
      });
    });

    render();
  }

  function renderContactPage() {
    pageRoot.innerHTML =
      '<section class="section section-centered"><div class="shell section-shell"><div class="section-header" data-reveal><h1>문의</h1><p>이메일과 SNS로 편하게 문의해 주세요.</p></div><div class="contact-grid">' +
      '<a class="catalog-card card-link" href="mailto:' +
      content.contact.email +
      '"><h3>E-mail</h3><p>' +
      content.contact.email +
      '</p></a>' +
      '<a class="catalog-card card-link"' +
      linkAttrs(content.contact.instagram.url) +
      '><h3>Instagram</h3><p>' +
      content.contact.instagram.label +
      "</p></a></div></div></section>";
  }

  function renderPricingPage() {
    pageRoot.innerHTML =
      '<section class="section section-centered"><div class="shell section-shell"><div class="section-header" data-reveal><h1>준비 중</h1><p>요금제 페이지는 다음 단계에서 연결할 예정이에요.</p></div></div></section>';
  }

  renderNavigation();
  renderFooter();

  if (page === "home") {
    renderHomePage();
    return;
  }

  if (page === "calculators") {
    renderCalculatorsPage();
    return;
  }

  if (page === "tips") {
    renderTipsPage();
    return;
  }

  if (page === "contact") {
    renderContactPage();
    return;
  }

  if (page === "pricing") {
    renderPricingPage();
  }
})();

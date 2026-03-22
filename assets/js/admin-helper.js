(function () {
  var STORAGE_KEY = "donworry-admin-helper-draft-v1";
  var baseContent = window.DONWORRY_CONTENT || null;
  var form = document.querySelector("[data-admin-form]");
  var listRoot = document.querySelector("[data-admin-list]");
  var previewRoot = document.querySelector("[data-admin-preview]");
  var output = document.querySelector("[data-admin-output]");
  var copyButton = document.querySelector("[data-admin-copy]");
  var resetButton = document.querySelector("[data-admin-reset]");
  var createButton = document.querySelector("[data-admin-create]");
  var deleteButton = document.querySelector("[data-admin-delete]");
  var downloadButton = document.querySelector("[data-admin-download]");
  var importInput = document.querySelector("[data-admin-import]");
  var kindTabs = Array.prototype.slice.call(document.querySelectorAll("[data-admin-kind]"));
  var loadSiteButtons = Array.prototype.slice.call(document.querySelectorAll("[data-admin-load-site]"));
  var startBlankButton = document.querySelector("[data-admin-start-blank]");
  var formTitle = document.querySelector("[data-admin-form-title]");
  var categoryDatalist = document.querySelector("#helper-categories");
  var workspace = document.querySelector("[data-admin-workspace]");
  var modeBadge = document.querySelector("[data-admin-mode-badge]");
  var modeTitle = document.querySelector("[data-admin-mode-title]");
  var modeDescription = document.querySelector("[data-admin-mode-description]");

  if (
    !form ||
    !listRoot ||
    !previewRoot ||
    !output ||
    !copyButton ||
    !resetButton ||
    !createButton ||
    !deleteButton ||
    !downloadButton ||
    !importInput ||
    !formTitle ||
    !categoryDatalist ||
    !workspace ||
    !modeBadge ||
    !modeTitle ||
    !modeDescription
  ) {
    return;
  }

  function deepClone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function slugify(text) {
    return String(text || "")
      .toLowerCase()
      .trim()
      .replace(/[^\w\s\-가-힣]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
  }

  function nowIsoString() {
    return new Date().toISOString();
  }

  function parseDate(value) {
    if (!value) {
      return null;
    }

    var parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  function localDatetimeValue(isoString) {
    var parsed = parseDate(isoString);
    var offset;
    var local;

    if (!parsed) {
      return "";
    }

    offset = parsed.getTimezoneOffset();
    local = new Date(parsed.getTime() - offset * 60000);
    return local.toISOString().slice(0, 16);
  }

  function toIsoFromLocal(value) {
    if (!value) {
      return "";
    }

    return new Date(value).toISOString();
  }

  function sortLatest(items) {
    return items.slice().sort(function (a, b) {
      var aDate = parseDate(a.createdAt);
      var bDate = parseDate(b.createdAt);
      return (bDate ? bDate.getTime() : 0) - (aDate ? aDate.getTime() : 0);
    });
  }

  function unique(values) {
    return values.filter(function (value, index, array) {
      return value && array.indexOf(value) === index;
    });
  }

  function isVisibleNow(item) {
    var visibility = item.visibility || "published";
    var publishAt = parseDate(item.publishAt);
    var now = new Date();

    if (visibility === "draft") {
      return false;
    }

    if (visibility === "scheduled") {
      return !!publishAt && publishAt.getTime() <= now.getTime();
    }

    return true;
  }

  function badgeLabel(status) {
    return status === "paid" ? "유료" : "무료";
  }

  function ctaLabelFor(kind, status) {
    if (kind === "calculator") {
      return status === "paid" ? "전체 버전 보기" : "계산기 사용하기";
    }

    return status === "paid" ? "시트 보기" : "자료 보기";
  }

  function ensureId(kind, title, collection, currentId) {
    var prefix = kind === "calculator" ? "calculator-" : "resource-";
    var baseId = currentId || prefix + slugify(title || "item");
    var nextId = baseId;
    var count = 1;

    while (
      collection.some(function (item) {
        return item.id === nextId && item.id !== currentId;
      })
    ) {
      nextId = baseId + "-" + count;
      count += 1;
    }

    return nextId;
  }

  function createEmptyShell() {
    return {
      site: {
        name: "DonWorry",
        koreanName: "돈워리",
        logoSrc: "assets/img/logo.svg/icon_money.svg",
        nav: [
          { label: "계산기", href: "calculators.html" },
          { label: "자료", href: "tips.html" }
        ]
      },
      home: {
        featuredResourceIds: [],
        calculatorPreviewIds: []
      },
      calculatorsPage: {
        title: "계산기",
        description: "",
        statusFilters: [
          { id: "all", label: "전체" },
          { id: "free", label: "무료 계산기" },
          { id: "paid", label: "유료 계산기" }
        ]
      },
      libraryPage: {
        title: "자료 라이브러리",
        description: "",
        categories: [],
        filters: [
          { id: "all", label: "전체" },
          { id: "free", label: "무료" },
          { id: "paid", label: "유료" }
        ]
      },
      resources: [],
      calculators: [],
      references: {},
      calculatorPages: {},
      adminHelper: {
        title: "콘텐츠 관리 도우미",
        description: "",
        resourceCategories: [],
        calculatorCategories: [],
        visibilityOptions: [
          { value: "draft", label: "draft" },
          { value: "scheduled", label: "scheduled" },
          { value: "published", label: "published" }
        ]
      },
      STEP2_TODO: {}
    };
  }

  function normalizeContent(raw) {
    var normalized = deepClone(raw);

    normalized.site = normalized.site || createEmptyShell().site;
    normalized.home = normalized.home || {};
    normalized.home.featuredResourceIds = normalized.home.featuredResourceIds || normalized.home.featuredLibraryIds || [];
    normalized.home.calculatorPreviewIds = normalized.home.calculatorPreviewIds || [];
    normalized.calculatorsPage = normalized.calculatorsPage || createEmptyShell().calculatorsPage;
    normalized.libraryPage = normalized.libraryPage || createEmptyShell().libraryPage;
    normalized.resources = normalized.resources || normalized.libraryItems || [];
    normalized.calculators = normalized.calculators || [];
    normalized.references = normalized.references || {};
    normalized.calculatorPages = normalized.calculatorPages || {};
    normalized.adminHelper = Object.assign({}, createEmptyShell().adminHelper, normalized.adminHelper || {});
    normalized.STEP2_TODO = normalized.STEP2_TODO || {};

    normalized.resources = normalized.resources.map(function (item) {
      return Object.assign(
        {
          id: "",
          title: "",
          category: "",
          image: "",
          link: "",
          status: "free",
          visibility: "published",
          publishAt: "",
          createdAt: nowIsoString(),
          ctaLabel: ctaLabelFor("resource", item.status || "free")
        },
        item
      );
    });

    normalized.calculators = normalized.calculators.map(function (item) {
      return Object.assign(
        {
          id: "",
          title: "",
          description: "",
          category: "",
          image: "",
          pageLink: "",
          status: "free",
          visibility: "published",
          publishAt: "",
          createdAt: nowIsoString(),
          previewMedia: "",
          previewText: "",
          ctaLabel: ctaLabelFor("calculator", item.status || "free")
        },
        item
      );
    });

    normalized.libraryPage.categories =
      normalized.libraryPage.categories ||
      unique(
        normalized.resources.map(function (item) {
          return item.category;
        })
      );

    delete normalized.libraryItems;
    delete normalized.home.featuredLibraryIds;

    return normalized;
  }

  function loadDraft() {
    var raw = null;
    var parsed;

    try {
      raw = localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      return null;
    }

    if (!raw) {
      return null;
    }

    try {
      parsed = JSON.parse(raw);
    } catch (error) {
      return null;
    }

    if (!parsed || !parsed.content) {
      return null;
    }

    return {
      content: normalizeContent(parsed.content),
      activeKind: parsed.activeKind === "calculator" ? "calculator" : "resource",
      editingId: parsed.editingId || null,
      mode: parsed.mode || "site"
    };
  }

  var savedDraft = loadDraft();
  var state = savedDraft || {
    content: normalizeContent(baseContent || createEmptyShell()),
    activeKind: "resource",
    editingId: null,
    mode: baseContent ? "site" : "blank"
  };

  function buildBlankContent(base) {
    var blank = normalizeContent(base || createEmptyShell());
    blank.resources = [];
    blank.calculators = [];
    blank.home.featuredResourceIds = [];
    blank.home.calculatorPreviewIds = [];
    blank.libraryPage.categories = [];
    return blank;
  }

  function collectionFor(kind) {
    return kind === "calculator" ? state.content.calculators : state.content.resources;
  }

  function setCollection(kind, items) {
    if (kind === "calculator") {
      state.content.calculators = items;
      return;
    }

    state.content.resources = items;
  }

  function updateFeaturedIds() {
    var visibleResources = sortLatest(state.content.resources).filter(isVisibleNow);
    var visibleCalculators = sortLatest(state.content.calculators).filter(isVisibleNow);

    state.content.home.featuredResourceIds = visibleResources.slice(0, 2).map(function (item) {
      return item.id;
    });
    state.content.home.calculatorPreviewIds = visibleCalculators.slice(0, 2).map(function (item) {
      return item.id;
    });
    state.content.libraryPage.categories = unique(
      sortLatest(state.content.resources).map(function (item) {
        return item.category;
      })
    );
  }

  function getNewIds(kind) {
    return sortLatest(collectionFor(kind))
      .filter(function (item) {
        return item.visibility === "published";
      })
      .slice(0, 4)
      .map(function (item) {
        return item.id;
      });
  }

  function visibilityLabel(item) {
    if (item.visibility === "scheduled") {
      return item.publishAt ? "scheduled" : "scheduled(날짜 없음)";
    }

    return item.visibility || "published";
  }

  function currentFormValues() {
    return Object.fromEntries(new FormData(form).entries());
  }

  function validate(values) {
    if (!values.title.trim()) {
      alert("제목을 입력해 주세요.");
      return false;
    }

    if (!values.category.trim()) {
      alert("카테고리를 입력해 주세요.");
      return false;
    }

    if (!values.link.trim()) {
      alert("링크를 입력해 주세요.");
      return false;
    }

    if (values.visibility === "scheduled" && !values.publishAt) {
      alert("scheduled 상태라면 공개 예정일을 넣어 주세요.");
      return false;
    }

    return true;
  }

  function previewMarkup(kind, values) {
    var badgeText = values.status === "paid" ? "유료" : "무료";
    var visibility = values.visibility || "draft";
    var cta = ctaLabelFor(kind, values.status || "free");
    var newBadge = visibility === "published" ? '<span class="new-badge">NEW!</span>' : "";
    var subText = kind === "calculator" ? (values.category || "계산기") : (values.category || "자료");

    return (
      '<article class="catalog-card admin-preview-card"><div class="catalog-card-head"><div class="badge-row"><span class="status-badge status-' +
      (values.status || "free") +
      '">' +
      badgeText +
      '</span><span class="type-badge">' +
      visibility +
      "</span>" +
      newBadge +
      '</div><h3>' +
      (values.title || "제목 미리보기") +
      '</h3></div><p class="catalog-category">' +
      subText +
      '</p><div class="catalog-actions"><span class="button button-small button-ghost" aria-disabled="true">' +
      cta +
      "</span></div></article>"
    );
  }

  function exportContentString() {
    var exported = deepClone(state.content);

    updateFeaturedIds();
    exported.home.featuredResourceIds = state.content.home.featuredResourceIds.slice();
    exported.home.calculatorPreviewIds = state.content.home.calculatorPreviewIds.slice();
    exported.libraryPage.categories = state.content.libraryPage.categories.slice();
    exported.resources = sortLatest(state.content.resources).map(function (item) {
      return Object.assign({}, item, {
        ctaLabel: ctaLabelFor("resource", item.status)
      });
    });
    exported.calculators = sortLatest(state.content.calculators).map(function (item) {
      return Object.assign({}, item, {
        ctaLabel: ctaLabelFor("calculator", item.status)
      });
    });

    return (
      "/* =========================================\n" +
      "   여기만 바꾸면 되는 DonWorry content data\n" +
      "========================================= */\n\n" +
      "window.DONWORRY_CONTENT = " +
      JSON.stringify(exported, null, 2) +
      ";\n"
    );
  }

  function persistDraft() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          content: state.content,
          activeKind: state.activeKind,
          editingId: state.editingId,
          mode: state.mode
        })
      );
    } catch (error) {
      return;
    }
  }

  function renderOutput() {
    output.value = exportContentString();
  }

  function renderCategoryOptions() {
    var baseOptions =
      state.activeKind === "calculator"
        ? state.content.adminHelper.calculatorCategories || []
        : state.content.adminHelper.resourceCategories || [];
    var itemOptions = collectionFor(state.activeKind).map(function (item) {
      return item.category;
    });

    categoryDatalist.innerHTML = unique(baseOptions.concat(itemOptions))
      .map(function (value) {
        return '<option value="' + value + '"></option>';
      })
      .join("");
  }

  function renderEditorMode() {
    kindTabs.forEach(function (button) {
      var active = button.getAttribute("data-admin-kind") === state.activeKind;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-selected", String(active));
    });

    formTitle.textContent = state.editingId ? "3. 항목 수정" : "3. 새 항목 추가";
    deleteButton.disabled = !state.editingId;
    renderCategoryOptions();
  }

  function renderList() {
    var items = sortLatest(collectionFor(state.activeKind));
    var newIds = getNewIds(state.activeKind);

    listRoot.innerHTML = items.length
      ? items
          .map(function (item) {
            return (
              '<article class="admin-list-item' +
              (state.editingId === item.id ? " is-active" : "") +
              '"><div class="admin-list-item-copy"><strong>' +
              item.title +
              '</strong><p>' +
              item.category +
              '</p><div class="badge-row"><span class="status-badge status-' +
              item.status +
              '">' +
              badgeLabel(item.status) +
              '</span><span class="type-badge">' +
              visibilityLabel(item) +
              "</span>" +
              (newIds.indexOf(item.id) >= 0 ? '<span class="new-badge">NEW!</span>' : "") +
              '</div></div><div class="admin-list-item-actions"><button class="button button-ghost button-small" type="button" data-admin-edit="' +
              item.id +
              '">수정</button></div></article>'
            );
          })
          .join("")
      : '<div class="empty-state"><p>아직 등록된 항목이 없어요.</p></div>';

    Array.prototype.slice.call(listRoot.querySelectorAll("[data-admin-edit]")).forEach(function (button) {
      button.addEventListener("click", function () {
        loadIntoForm(button.getAttribute("data-admin-edit"));
      });
    });
  }

  function renderPreview() {
    previewRoot.innerHTML = previewMarkup(state.activeKind, currentFormValues());
  }

  function updateModeUi() {
    var badge = "현재 데이터 편집 중";
    var title = "현재 데이터 편집 중";
    var description = "현재 프로젝트의 data/content.js를 기준으로 목록과 입력 폼이 채워졌어요.";

    if (state.mode === "file") {
      badge = "현재 데이터 편집 중";
      title = "파일에서 불러온 데이터 편집 중";
      description = "저장해둔 content.js 파일을 불러와 수정하고 있어요.";
    }

    if (state.mode === "blank") {
      badge = "새로 시작 모드";
      title = "새로 시작 모드";
      description = "빈 상태에서 resources 또는 calculators를 직접 추가하고 있어요.";
    }

    modeBadge.textContent = badge;
    modeTitle.textContent = title;
    modeDescription.innerHTML = description;
  }

  function renderAll() {
    workspace.hidden = false;
    renderEditorMode();
    renderList();
    renderPreview();
    renderOutput();
    updateModeUi();
    persistDraft();
  }

  function fillForm(kind, item) {
    state.activeKind = kind;
    state.editingId = item ? item.id : null;
    form.elements.title.value = item ? item.title : "";
    form.elements.category.value = item ? item.category : "";
    form.elements.image.value = item ? item.image || "" : "";
    form.elements.link.value = item ? (kind === "calculator" ? item.pageLink || "" : item.link || "") : "";
    form.elements.status.value = item ? item.status : "free";
    form.elements.visibility.value = item ? item.visibility || "draft" : "draft";
    form.elements.publishAt.value = item ? localDatetimeValue(item.publishAt) : "";
    renderAll();
  }

  function resetForm(keepKind) {
    form.reset();
    if (!keepKind) {
      state.activeKind = "resource";
    }
    state.editingId = null;
    form.elements.status.value = "free";
    form.elements.visibility.value = "draft";
    form.elements.publishAt.value = "";
    renderAll();
  }

  function loadIntoForm(id) {
    var item = collectionFor(state.activeKind).filter(function (entry) {
      return entry.id === id;
    })[0];

    if (!item) {
      return;
    }

    fillForm(state.activeKind, item);
  }

  function upsertCurrentItem() {
    var values = currentFormValues();
    var items = collectionFor(state.activeKind).slice();
    var current = state.editingId
      ? items.filter(function (item) {
          return item.id === state.editingId;
        })[0]
      : null;
    var nextId;
    var item;

    if (!validate(values)) {
      return;
    }

    nextId = ensureId(state.activeKind, values.title, items, current ? current.id : "");
    item = {
      id: nextId,
      title: values.title.trim(),
      category: values.category.trim(),
      image: values.image.trim(),
      status: values.status,
      visibility: values.visibility,
      publishAt: values.visibility === "scheduled" ? toIsoFromLocal(values.publishAt) : "",
      createdAt: current ? current.createdAt : nowIsoString(),
      ctaLabel: ctaLabelFor(state.activeKind, values.status)
    };

    if (state.activeKind === "calculator") {
      item.description = current ? current.description || "" : "";
      item.pageLink = values.link.trim();
      item.previewMedia = current ? current.previewMedia || "" : "";
      item.previewText = current ? current.previewText || "" : "";
    } else {
      item.link = values.link.trim();
    }

    if (current) {
      items = items.map(function (entry) {
        return entry.id === current.id ? item : entry;
      });
    } else {
      items.unshift(item);
    }

    setCollection(state.activeKind, items);
    updateFeaturedIds();
    state.editingId = item.id;
    renderAll();
  }

  function deleteCurrentItem() {
    if (!state.editingId) {
      return;
    }

    setCollection(
      state.activeKind,
      collectionFor(state.activeKind).filter(function (item) {
        return item.id !== state.editingId;
      })
    );

    updateFeaturedIds();
    resetForm(true);
  }

  function downloadCurrentContent() {
    var blob = new Blob([output.value], { type: "text/javascript;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");

    link.href = url;
    link.download = "content.js";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function parseImportedContent(text) {
    return new Function("var window = {}; " + text + "; return window.DONWORRY_CONTENT;")();
  }

  function loadContent(content, mode) {
    state.content = normalizeContent(content);
    state.activeKind = "resource";
    state.editingId = null;
    state.mode = mode;
    updateFeaturedIds();
    resetForm(true);
  }

  function importContentFile(file) {
    var reader = new FileReader();

    reader.onload = function () {
      var parsed;

      try {
        parsed = parseImportedContent(String(reader.result || ""));
      } catch (error) {
        alert("content.js 파일을 읽지 못했어요. 기존 돈워리 content.js 형식인지 확인해 주세요.");
        return;
      }

      loadContent(parsed, "file");
    };

    reader.readAsText(file, "utf-8");
  }

  function bindFormPreview() {
    Array.prototype.slice.call(form.querySelectorAll("input, select")).forEach(function (field) {
      field.addEventListener("input", renderPreview);
      field.addEventListener("change", renderPreview);
    });
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    upsertCurrentItem();
  });

  bindFormPreview();

  kindTabs.forEach(function (button) {
    button.addEventListener("click", function () {
      state.activeKind = button.getAttribute("data-admin-kind");
      state.editingId = null;
      resetForm(true);
    });
  });

  createButton.addEventListener("click", function () {
    resetForm(true);
  });

  resetButton.addEventListener("click", function () {
    resetForm(true);
  });

  deleteButton.addEventListener("click", function () {
    deleteCurrentItem();
  });

  downloadButton.addEventListener("click", function () {
    renderOutput();
    downloadCurrentContent();
  });

  copyButton.addEventListener("click", function () {
    if (!output.value) {
      return;
    }

    output.select();
    output.setSelectionRange(0, output.value.length);

    try {
      document.execCommand("copy");
      copyButton.textContent = "복사됨";
      window.setTimeout(function () {
        copyButton.textContent = "코드 복사";
      }, 1200);
    } catch (error) {
      copyButton.textContent = "복사 실패";
    }
  });

  loadSiteButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      loadContent(baseContent || createEmptyShell(), "site");
    });
  });

  if (startBlankButton) {
    startBlankButton.addEventListener("click", function () {
      loadContent(buildBlankContent(baseContent), "blank");
      state.activeKind = "resource";
      resetForm(true);
    });
  }

  importInput.addEventListener("change", function () {
    var file = importInput.files && importInput.files[0];

    if (!file) {
      return;
    }

    importContentFile(file);
    importInput.value = "";
  });

  updateFeaturedIds();
  resetForm(true);
})();

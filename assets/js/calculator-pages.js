(function () {
  var content = window.DONWORRY_CONTENT;
  var page = document.body.getAttribute("data-page");
  var root = document.querySelector("[data-page-root]");
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!content || !root) {
    return;
  }

  function smoothScrollTo(element) {
    if (!element || typeof element.scrollIntoView !== "function") {
      return;
    }

    element.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start"
    });
  }

  function parseNumber(value) {
    if (typeof value === "number") {
      return value;
    }

    var normalized = String(value || "")
      .replace(/[^\d.-]/g, "")
      .replace(/(?!^)-/g, "");

    if (normalized === "" || normalized === "-" || normalized === ".") {
      return 0;
    }

    return Number(normalized);
  }

  function formatWithCommas(value) {
    return new Intl.NumberFormat("ko-KR", {
      maximumFractionDigits: 0
    }).format(Math.round(value || 0));
  }

  function formatKrw(value) {
    return window.DONWORRY_FREEDOM
      ? window.DONWORRY_FREEDOM.formatKrw(value)
      : formatWithCommas(value) + "원";
  }

  function formatPercent(value) {
    return Number(value || 0).toFixed(1) + "%";
  }

  function chevronIcon() {
    return (
      '<span class="accordion-icon" aria-hidden="true">' +
      '<svg viewBox="0 0 24 24"><path d="M6 9L12 15L18 9"></path></svg>' +
      "</span>"
    );
  }

  function backLinkMarkup() {
    return (
      '<a class="calculator-back-link" href="calculators.html">' +
      '<span aria-hidden="true">‹</span>계산기 목록으로 돌아가기</a>'
    );
  }

  function helperText(field) {
    if (field.helpTemplate && content.references) {
      return field.helpTemplate.replace(
        "{livingCostManwon}",
        String(content.references.singleLivingCostManwon2026 || "")
      );
    }

    return field.help || "";
  }

  function helperMarkup(field) {
    var text = helperText(field);
    var links = "";

    if (field.helpLinks && field.helpLinks.length && content.references) {
      links =
        '<div class="field-help-actions">' +
        field.helpLinks
          .map(function (item) {
            var href = content.references[item.hrefKey] || content.references.nationalPensionLookupUrl || "#";
            return (
              '<a class="field-help field-help-link" href="' +
              href +
              '" target="_blank" rel="noopener noreferrer">' +
              item.label +
              "</a>"
            );
          })
          .join("") +
        "</div>";
    }

    if (!text && !links) {
      return "";
    }

    return (text ? '<p class="field-help">' + text + "</p>" : "") + links;
  }

  function retirementFieldMarkup(field) {
    return (
      '<div class="field-group"><label for="' +
      field.key +
      '">' +
      field.label +
      '</label><input class="field" id="' +
      field.key +
      '" name="' +
      field.key +
      '" type="text" inputmode="decimal" autocomplete="off" placeholder="' +
      field.placeholder +
      '" />' +
      helperMarkup(field) +
      '<span class="field-error" data-error-for="' +
      field.key +
      '" aria-live="polite"></span></div>'
    );
  }

  function readRetirementValues(form, fields) {
    var values = {};

    fields.forEach(function (field) {
      var input = form.querySelector('[name="' + field.key + '"]');
      var parsed = parseNumber(input ? input.value : "");
      values[field.key] = field.type === "ratio" ? parsed / 100 : parsed;
    });

    return values;
  }

  function setRetirementValues(form, fields, values) {
    fields.forEach(function (field) {
      var input = form.querySelector('[name="' + field.key + '"]');
      if (!input) {
        return;
      }

      if (field.type === "currency") {
        input.value = formatWithCommas(values[field.key]);
      } else if (field.type === "ratio") {
        input.value = ((values[field.key] || 0) * 100).toFixed(1);
      } else {
        input.value = String(values[field.key] || "");
      }
    });
  }

  function clearRetirementValues(form, fields) {
    fields.forEach(function (field) {
      var input = form.querySelector('[name="' + field.key + '"]');
      if (input) {
        input.value = "";
      }
    });
  }

  function setRetirementErrors(form, fields, errors) {
    fields.forEach(function (field) {
      var node = form.querySelector('[data-error-for="' + field.key + '"]');
      if (node) {
        node.textContent = errors[field.key] || "";
      }
    });
  }

  function requiredErrors(form, fields) {
    var errors = {};

    fields.forEach(function (field) {
      var input = form.querySelector('[name="' + field.key + '"]');
      if (input && input.value.trim() === "") {
        errors[field.key] = "값을 입력해 주세요.";
      }
    });

    return errors;
  }

  function retirementCtaRowMarkup(cta) {
    return (
      '<div class="retirement-cta-row"><a class="button button-ghost" href="' +
      cta.secondaryHref +
      '">' +
      cta.secondaryLabel +
      '</a><a class="button button-cta" href="' +
      cta.primaryHref +
      '" target="_blank" rel="noopener noreferrer">' +
      cta.primaryLabel +
      "</a></div>"
    );
  }

  function retirementAccordionMarkup(notes) {
    return (
      '<div class="result-panel"><div class="retirement-block-head"><h4>짧은 설명</h4><p>필요한 부분만 열어서 가볍게 확인해보세요.</p></div><div class="accordion-list">' +
      notes
        .map(function (note) {
          return (
            '<details class="accordion-item"><summary><span>' +
            note.title +
            "</span>" +
            chevronIcon() +
            "</summary><p>" +
            note.body +
            "</p></details>"
          );
        })
        .join("") +
      "</div></div>"
    );
  }

  function retirementEmptyPanelMarkup(cta, notes) {
    return (
      '<div class="result-panel retirement-summary-card"><strong>구간 비교표</strong><p>계산 후 개인연금만 받는 구간과 국민연금이 더해지는 구간을 비교해볼 수 있어요.</p></div>' +
      retirementCtaRowMarkup(cta) +
      retirementAccordionMarkup(notes)
    );
  }

  function retirementComparisonMarkup(result, cta) {
    var target = Math.max(result.values.targetMonthlyNetReal || 0, 0);
    var additional = Math.max(result.miniCalculator.additionalMonthlyContribution || 0, 0);
    var summaryMessage =
      additional > 0
        ? '원하는 월 현금흐름 <strong>' +
          formatKrw(target) +
          '</strong>원을 만들기 위해서는 월 <strong>' +
          formatKrw(additional) +
          "</strong>원을 더 저축해야 해요."
        : '원하는 월 현금흐름 <strong>' +
          formatKrw(target) +
          "</strong>원을 달성할 수 있어요.";
    var rows = [
      ["구간", result.stages.stage1.periodLabel, result.stages.stage1.periodLabel, result.stages.stage2.periodLabel, result.stages.stage2.periodLabel],
      ["개인연금 월 실수령", formatKrw(result.stages.stage1.privateMonthlyNetNominal), formatKrw(result.stages.stage1.privateMonthlyNetReal), formatKrw(result.stages.stage2.privateMonthlyNetNominal), formatKrw(result.stages.stage2.privateMonthlyNetReal)],
      ["국민연금 월수령액", formatKrw(result.stages.stage1.nationalMonthlyNominal), formatKrw(result.stages.stage1.nationalMonthlyReal), formatKrw(result.stages.stage2.nationalMonthlyNominal), formatKrw(result.stages.stage2.nationalMonthlyReal)],
      ["총 월 실수령", formatKrw(result.stages.stage1.totalMonthlyNominal), formatKrw(result.stages.stage1.totalMonthlyReal), formatKrw(result.stages.stage2.totalMonthlyNominal), formatKrw(result.stages.stage2.totalMonthlyReal)],
      ["총 연 실수령", formatKrw(result.stages.stage1.totalAnnualNominal), formatKrw(result.stages.stage1.totalAnnualReal), formatKrw(result.stages.stage2.totalAnnualNominal), formatKrw(result.stages.stage2.totalAnnualReal)],
      ["개인연금 적용세율", formatPercent(result.stages.stage1.privateTaxRate * 100), formatPercent(result.stages.stage1.privateTaxRate * 100), formatPercent(result.stages.stage2.privateTaxRate * 100), formatPercent(result.stages.stage2.privateTaxRate * 100)]
    ];

    return (
      '<div class="result-panel"><div class="retirement-block-head"><h4>구간 비교표</h4><p>개인연금 개시 구간과 만 65세 이후 구간을 나눠서 보여드리고, 아래 목표 문장은 만 65세 기준으로 안내해요.</p></div><div class="retirement-table-wrap"><table class="retirement-table"><thead><tr><th>항목</th><th>1단계 명목금액</th><th>1단계 물가 반영된 실질 가치</th><th>2단계 명목금액</th><th>2단계 물가 반영된 실질 가치</th></tr></thead><tbody>' +
      rows
        .map(function (row, index) {
          var emphasis = index === 3 ? ' class="is-emphasis"' : "";
          return (
            "<tr><th>" +
            row[0] +
            "</th><td" +
            emphasis +
            ">" +
            row[1] +
            "</td><td" +
            emphasis +
            ">" +
            row[2] +
            "</td><td" +
            emphasis +
            ">" +
            row[3] +
            "</td><td" +
            emphasis +
            ">" +
            row[4] +
            "</td></tr>"
          );
        })
        .join("") +
      '</tbody></table></div><p class="retirement-summary-message">' +
      summaryMessage +
      "</p>" +
      retirementCtaRowMarkup(cta) +
      "</div>"
    );
  }

  function renderRetirementPage() {
    var config = content.calculatorPages.retirement;
    var form;
    var bottomRoot;

    if (!config || !window.DONWORRY_RETIREMENT) {
      return;
    }

    root.innerHTML =
      '<section class="section"><div class="shell section-shell calculator-detail-shell"><div class="section-header" data-reveal>' +
      backLinkMarkup() +
      "<h1>" +
      config.title +
      "</h1><p>" +
      config.description +
      '</p></div><article class="calculator-panel calculator-panel-retirement" data-reveal><div class="retirement-top-grid"><form class="retirement-form" data-retirement-form novalidate><div class="retirement-form-header-row"><div class="retirement-form-head"><strong>입력</strong><p>지금 숫자를 넣고 월 실수령 흐름을 바로 확인해보세요.</p></div><div class="retirement-form-top-actions"><button class="button button-ghost button-mini" type="button" data-retirement-sample>예시값 넣기</button><button class="button button-ghost button-mini" type="button" data-retirement-reset>초기화</button></div></div><div class="retirement-input-grid">' +
      config.fields.map(retirementFieldMarkup).join("") +
      '</div><div class="form-actions"><button class="button button-basic" type="submit">결과 보기</button></div></form></div><div class="retirement-bottom-block" data-retirement-bottom></div></article></div></section>';

    form = root.querySelector("[data-retirement-form]");
    bottomRoot = root.querySelector("[data-retirement-bottom]");

    function renderEmpty() {
      bottomRoot.innerHTML = retirementEmptyPanelMarkup(config.cta, config.notes);
    }

    function renderResults(result) {
      bottomRoot.innerHTML =
        retirementComparisonMarkup(result, config.cta) + retirementAccordionMarkup(config.notes);
    }

    function calculateAndRender(scrollResult) {
      var missing = requiredErrors(form, config.fields);
      var result;

      if (Object.keys(missing).length) {
        setRetirementErrors(form, config.fields, missing);
        renderEmpty();
        return;
      }

      result = window.DONWORRY_RETIREMENT.calculate(readRetirementValues(form, config.fields));
      setRetirementErrors(form, config.fields, result.errors || {});

      if (!result.isValid) {
        renderEmpty();
        return;
      }

      renderResults(result);

      if (scrollResult) {
        smoothScrollTo(bottomRoot);
      }
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      calculateAndRender(true);
    });

    form.querySelector("[data-retirement-sample]").addEventListener("click", function () {
      setRetirementValues(form, config.fields, config.sampleValues);
      setRetirementErrors(form, config.fields, {});
      renderEmpty();
    });

    form.querySelector("[data-retirement-reset]").addEventListener("click", function () {
      clearRetirementValues(form, config.fields);
      setRetirementErrors(form, config.fields, {});
      renderEmpty();
    });

    Array.prototype.slice.call(form.querySelectorAll(".field")).forEach(function (input) {
      input.addEventListener("blur", function () {
        var field = config.fields.filter(function (item) {
          return item.key === input.name;
        })[0];
        var parsed = parseNumber(input.value);

        if (input.value.trim() === "") {
          input.value = "";
          return;
        }

        if (field.type === "ratio") {
          input.value = parsed.toFixed(1);
        } else if (field.type === "currency") {
          input.value = formatWithCommas(parsed);
        } else {
          input.value = String(Math.round(parsed));
        }
      });
    });

    renderEmpty();
  }

  function freedomFieldMarkup(field, value, error) {
    return (
      '<div class="field-group freedom-field-group"><label for="' +
      field.key +
      '">' +
      field.label +
      '</label><input class="field" id="' +
      field.key +
      '" name="' +
      field.key +
      '" type="text" inputmode="decimal" autocomplete="off" placeholder="' +
      field.placeholder +
      '" value="' +
      value +
      '" />' +
      helperMarkup(field) +
      '<span class="field-error" data-error-for="' +
      field.key +
      '" aria-live="polite">' +
      (error || "") +
      "</span></div>"
    );
  }

  function normalizeFreedomValues(mode, rawValues) {
    var normalized = {};

    mode.inputs.forEach(function (field) {
      var raw = rawValues[field.key];
      normalized[field.key] =
        raw === "" || raw === null || raw === undefined
          ? 0
          : window.DONWORRY_FREEDOM.parseNumber(raw);
      if (field.type === "integer") {
        normalized[field.key] = Math.round(normalized[field.key]);
      }
    });

    return normalized;
  }

  function freedomSummaryCard(label, value, emphasis) {
    return (
      '<article class="result-panel freedom-summary-card' +
      (emphasis ? " is-emphasis" : "") +
      '"><span class="freedom-summary-label">' +
      label +
      '</span><strong class="freedom-summary-value">' +
      value +
      "</strong></article>"
    );
  }

  function freedomProjectionMarkup(result, mode) {
    var summary = result.data.summaryRow;
    var message = mode.summaryMessage.replace(
      "{value}",
      '<strong class="freedom-result-number">' +
        window.DONWORRY_FREEDOM.formatKrw(summary.monthlyCashflowReal) +
        "</strong>"
    );

    return (
      '<div class="freedom-result-column" data-freedom-result-anchor><div class="freedom-summary-grid">' +
      freedomSummaryCard("만 65세 기준 미래 자산(명목)", window.DONWORRY_FREEDOM.formatKrw(summary.futureValueNominal), false) +
      freedomSummaryCard("만 65세 기준 미래 자산(실질)", window.DONWORRY_FREEDOM.formatKrw(summary.futureValueReal), false) +
      freedomSummaryCard("만 65세 기준 월 현금흐름(명목)", window.DONWORRY_FREEDOM.formatKrw(summary.monthlyCashflowNominal), false) +
      freedomSummaryCard("만 65세 기준 월 현금흐름(실질)", window.DONWORRY_FREEDOM.formatKrw(summary.monthlyCashflowReal), true) +
      '</div><div class="result-panel freedom-table-panel"><div class="freedom-result-message-wrap" aria-live="polite"><p class="freedom-result-message">' +
      message +
      '</p><p class="freedom-result-submessage">물가 반영 후 실질 월 현금흐름을 가장 먼저 보세요.</p></div><div class="freedom-table-wrap"><table class="freedom-table"><thead><tr><th>시점</th><th>예상 나이</th><th>누적 원금</th><th>미래 자산(명목)</th><th>미래 자산(실질)</th><th>월 현금흐름(명목)</th><th>월 현금흐름(실질)</th></tr></thead><tbody>' +
      result.data.rows
        .map(function (row) {
          return (
            "<tr><th>" +
            row.label +
            "</th><td>" +
            row.futureAge +
            "세</td><td>" +
            window.DONWORRY_FREEDOM.formatKrw(row.principal) +
            "</td><td>" +
            window.DONWORRY_FREEDOM.formatKrw(row.futureValueNominal) +
            "</td><td>" +
            window.DONWORRY_FREEDOM.formatKrw(row.futureValueReal) +
            "</td><td>" +
            window.DONWORRY_FREEDOM.formatKrw(row.monthlyCashflowNominal) +
            '</td><td class="is-emphasis">' +
            window.DONWORRY_FREEDOM.formatKrw(row.monthlyCashflowReal) +
            "</td></tr>"
          );
        })
        .join("") +
      "</tbody></table></div></div></div>"
    );
  }

  function freedomTargetMarkup(result, mode) {
    var message = mode.summaryMessage.replace(
      "{value}",
      '<strong class="freedom-result-number">' +
        window.DONWORRY_FREEDOM.formatKrw(result.data.requiredMonthlySaving) +
        "</strong>"
    );
    var gapMessage =
      result.data.assetGap <= 0
        ? "현재 씨드만으로도 목표에 도달할 가능성이 있어요. 추가 적립액은 0원으로 계산됩니다."
        : "목표 시점을 늘리거나 목표 생활비를 조정하면 필요한 월 적립액이 낮아질 수 있어요.";
    var detailItems = [
      ["은퇴 시 예상 나이", result.data.retirementAge + "세"],
      ["목표 월 생활비(오늘 가치)", window.DONWORRY_FREEDOM.formatKrw(result.data.targetMonthlyExpenseToday)],
      ["은퇴 시 필요한 월 생활비(명목)", window.DONWORRY_FREEDOM.formatKrw(result.data.targetMonthlyExpenseNominal)],
      ["필요한 자산 규모(은퇴 시점 명목)", window.DONWORRY_FREEDOM.formatKrw(result.data.requiredAssetAtRetirement)],
      ["필요한 자산 규모(현재 가치 환산)", window.DONWORRY_FREEDOM.formatKrw(result.data.requiredAssetPresentValue)],
      ["현재 씨드의 은퇴 시점 예상 가치", window.DONWORRY_FREEDOM.formatKrw(result.data.currentSeedFutureValue)],
      ["현재 씨드만으로 가능한 월 현금흐름", window.DONWORRY_FREEDOM.formatKrw(result.data.seedOnlyMonthlyCashflow)],
      ["부족한 미래 자산 규모", window.DONWORRY_FREEDOM.formatKrw(result.data.assetGap)],
      ["매달 모아야 할 금액", window.DONWORRY_FREEDOM.formatKrw(result.data.requiredMonthlySaving)],
      ["예상 누적 원금", window.DONWORRY_FREEDOM.formatKrw(result.data.estimatedPrincipal)]
    ];

    return (
      '<div class="freedom-result-column" data-freedom-result-anchor><div class="freedom-summary-grid">' +
      freedomSummaryCard("은퇴 시 필요한 월 생활비(명목)", window.DONWORRY_FREEDOM.formatKrw(result.data.targetMonthlyExpenseNominal), false) +
      freedomSummaryCard("목표 달성에 필요한 자산 규모", window.DONWORRY_FREEDOM.formatKrw(result.data.requiredAssetAtRetirement), false) +
      freedomSummaryCard("현재 씨드의 미래 예상 가치", window.DONWORRY_FREEDOM.formatKrw(result.data.currentSeedFutureValue), false) +
      freedomSummaryCard("매달 모아야 할 금액", window.DONWORRY_FREEDOM.formatKrw(result.data.requiredMonthlySaving), true) +
      '</div><div class="result-panel freedom-detail-panel"><div class="freedom-result-message-wrap" aria-live="polite"><p class="freedom-result-message">' +
      message +
      '</p><p class="freedom-result-submessage">' +
      gapMessage +
      '</p></div><div class="freedom-detail-list">' +
      detailItems
        .map(function (item) {
          return '<div class="freedom-detail-item"><span>' + item[0] + "</span><strong>" + item[1] + "</strong></div>";
        })
        .join("") +
      "</div></div></div>"
    );
  }

  function freedomNoticeAndCtaMarkup(config) {
    var actions = [];
    var secondaryAttrs = /^https?:/i.test(config.cta.secondaryHref || "")
      ? ' target="_blank" rel="noopener noreferrer"'
      : "";
    var primaryAttrs = /^https?:/i.test(config.cta.primaryHref || "")
      ? ' target="_blank" rel="noopener noreferrer"'
      : "";

    if (config.cta.secondaryLabel && config.cta.secondaryHref) {
      actions.push(
        '<a class="button button-ghost" href="' +
          config.cta.secondaryHref +
          '"' +
          secondaryAttrs +
          ">" +
          config.cta.secondaryLabel +
          "</a>"
      );
    }

    if (config.cta.primaryLabel && config.cta.primaryHref) {
      actions.push(
        '<a class="button button-cta" href="' +
          config.cta.primaryHref +
          '"' +
          primaryAttrs +
          ">" +
          config.cta.primaryLabel +
          "</a>"
      );
    }

    return (
      '<div class="result-panel freedom-notice-card"><p class="freedom-trust-note">' +
      config.taxNotice +
      '</p><div class="accordion-list"><details class="accordion-item" open><summary><span>' +
      config.noticeTitle +
      "</span>" +
      chevronIcon() +
      '</summary><ul class="freedom-notice-list">' +
      config.notices
        .map(function (item) {
          return "<li>" + item + "</li>";
        })
        .join("") +
      '</ul></details></div></div><div class="result-panel freedom-cta-card">' +
      (config.cta.title ? "<strong>" + config.cta.title + "</strong>" : "") +
      (config.cta.description ? "<p>" + config.cta.description + "</p>" : "") +
      '<div class="freedom-cta-actions">' +
      actions.join("") +
      "</div></div>"
    );
  }

  function freedomEmptyMarkup() {
    return (
      '<div class="freedom-result-column"><div class="result-panel freedom-empty-card"><strong>결과 영역</strong><p>숫자를 입력하고 계산하면 미래 자산과 물가 반영 후 월 현금흐름을 바로 보여드릴게요.</p></div></div>'
    );
  }

  function renderFreedomPage() {
    var config = content.calculatorPages.freedom;
    var freedomConfig;
    var tabModes;
    var state;
    var results = {};

    if (!config || !window.DONWORRY_FREEDOM) {
      return;
    }

    freedomConfig = Object.assign({}, config, {
      description:
        '물가상승률은 반영된 계산입니다<br /><strong>세금은 반영되지 않은 참고용 계산입니다.</strong><br />실제 수령액은 투자 방식과 계좌에 따라 달라질 수 있어요',
      taxNotice:
        '물가상승률은 반영된 계산입니다. <strong>세금은 반영되지 않은 참고용 계산입니다.</strong> 실제 수령액은 투자 방식과 계좌에 따라 달라질 수 있어요.'
    });
    tabModes = config.tabModes.slice();
    state = window.DONWORRY_FREEDOM.loadState(tabModes);

    root.innerHTML =
      '<section class="section"><div class="shell section-shell calculator-detail-shell"><article class="calculator-panel calculator-panel-freedom" data-reveal><div class="freedom-calculator-header">' +
      backLinkMarkup() +
      "<h1>" +
      freedomConfig.title +
      '</h1><p class="freedom-calculator-subcopy">' +
      freedomConfig.description +
      '</p><p class="freedom-trust-note freedom-header-note">' +
      freedomConfig.taxNotice +
      '</p><div class="freedom-mode-tabs" role="tablist" data-freedom-tabs></div></div><div class="freedom-mode-stage" data-freedom-stage></div></article></div></section>';

    function computeResult(modeId) {
      var mode = tabModes.filter(function (item) {
        return item.id === modeId;
      })[0];
      var normalized = normalizeFreedomValues(mode, state.values[mode.id]);
      var validation = window.DONWORRY_FREEDOM.validateInputs(mode.id, normalized);

      if (!validation.isValid) {
        return {
          isValid: false,
          errors: validation.errors,
          values: normalized
        };
      }

      return {
        isValid: true,
        errors: {},
        values: normalized,
        data:
          mode.id === "projection"
            ? window.DONWORRY_FREEDOM.calculateFutureProjection(normalized)
            : window.DONWORRY_FREEDOM.calculateRequiredMonthlySaving(normalized)
      };
    }

    function renderTabs() {
      var tabsRoot = root.querySelector("[data-freedom-tabs]");

      tabsRoot.innerHTML = tabModes
        .map(function (mode) {
          var active = state.activeTab === mode.id;
          return (
            '<button class="freedom-mode-tab' +
            (active ? " is-active" : "") +
            '" type="button" role="tab" aria-selected="' +
            String(active) +
            '" data-freedom-tab="' +
            mode.id +
            '">' +
            mode.label +
            "</button>"
          );
        })
        .join("");

      Array.prototype.slice.call(tabsRoot.querySelectorAll("[data-freedom-tab]")).forEach(function (button) {
        button.addEventListener("click", function () {
          state.activeTab = button.getAttribute("data-freedom-tab");
          window.DONWORRY_FREEDOM.saveState(state);
          renderTabs();
          renderStage();
        });
      });
    }

    function syncModeValues(mode) {
      var form = root.querySelector("[data-freedom-form]");

      if (!form) {
        return;
      }

      mode.inputs.forEach(function (field) {
        var input = form.querySelector('[name="' + field.key + '"]');
        state.values[mode.id][field.key] =
          input && input.value.trim() !== ""
            ? window.DONWORRY_FREEDOM.parseNumber(input.value)
            : "";
      });

      window.DONWORRY_FREEDOM.saveState(state);
    }

    function renderStage() {
      var stage = root.querySelector("[data-freedom-stage]");
      var mode = tabModes.filter(function (item) {
        return item.id === state.activeTab;
      })[0];
      var result = results[mode.id];
      var values = state.values[mode.id];
      var resultMarkup = freedomEmptyMarkup();

      if (result && result.isValid) {
        resultMarkup =
          mode.id === "projection"
            ? freedomProjectionMarkup(result, mode)
            : freedomTargetMarkup(result, mode);
      } else if (result && !result.isValid) {
        resultMarkup =
          '<div class="freedom-result-column"><div class="result-panel freedom-empty-card"><strong>입력을 다시 확인해 주세요.</strong><p>각 항목 아래 안내를 참고해서 숫자를 조금만 조정해보세요.</p></div></div>';
      }

      stage.innerHTML =
        '<div class="freedom-layout"><form class="freedom-input-card" data-freedom-form novalidate><div class="freedom-form-header-row"><div class="freedom-input-card-head"><strong>' +
        mode.title +
        "</strong><p>" +
        mode.description +
        '</p><p class="freedom-trust-note">' +
        freedomConfig.taxNotice +
        '</p></div><div class="freedom-form-top-actions"><button class="button button-ghost button-mini" type="button" data-freedom-sample>예시값 넣기</button><button class="button button-ghost button-mini" type="button" data-freedom-reset>초기화</button></div></div><div class="freedom-input-grid">' +
        mode.inputs
          .map(function (field) {
            return freedomFieldMarkup(
              field,
              window.DONWORRY_FREEDOM.formatInputValue(field.type, values[field.key]),
              result && !result.isValid ? result.errors[field.key] : ""
            );
          })
          .join("") +
        '</div><div class="freedom-form-actions"><button class="button button-basic" type="submit">결과 보기</button></div></form>' +
        resultMarkup +
        '</div><div class="freedom-result-column">' +
        freedomNoticeAndCtaMarkup(freedomConfig) +
        "</div>";

      bindStage(mode);
    }

    function bindStage(mode) {
      var form = root.querySelector("[data-freedom-form]");
      var sampleButton = root.querySelector("[data-freedom-sample]");
      var resetButton = root.querySelector("[data-freedom-reset]");

      if (!form) {
        return;
      }

      form.addEventListener("submit", function (event) {
        var anchor;

        event.preventDefault();
        syncModeValues(mode);
        results[mode.id] = computeResult(mode.id);
        renderStage();
        anchor = root.querySelector("[data-freedom-result-anchor]");
        if (results[mode.id].isValid) {
          smoothScrollTo(anchor);
        }
      });

      sampleButton.addEventListener("click", function () {
        state.values[mode.id] = Object.assign({}, mode.sampleValues);
        results[mode.id] = null;
        window.DONWORRY_FREEDOM.saveState(state);
        renderStage();
      });

      resetButton.addEventListener("click", function () {
        state.values[mode.id] = {};
        mode.inputs.forEach(function (field) {
          state.values[mode.id][field.key] = field.defaultValue;
        });
        results[mode.id] = null;
        window.DONWORRY_FREEDOM.saveState(state);
        renderStage();
      });

      Array.prototype.slice.call(form.querySelectorAll(".field")).forEach(function (input) {
        input.addEventListener("blur", function () {
          syncModeValues(mode);
          input.value = window.DONWORRY_FREEDOM.formatInputValue(
            mode.inputs.filter(function (field) {
              return field.key === input.name;
            })[0].type,
            state.values[mode.id][input.name]
          );
        });
      });
    }

    renderTabs();
    renderStage();
  }

  if (page === "retirement-calculator") {
    renderRetirementPage();
    return;
  }

  if (page === "freedom-calculator") {
    renderFreedomPage();
  }
})();

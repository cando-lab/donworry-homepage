(function () {
  var page = document.body.getAttribute("data-page");
  var root = document.querySelector("[data-page-root]");
  var content = window.DONWORRY_CONTENT;
  var config = window.DONWORRY_LOAN_CONFIG;
  var loanApi = window.DONWORRY_LOAN;

  if (page !== "loan-capacity" || !root || !content || !config || !loanApi) {
    return;
  }

  var state = loanApi.loadState(config);

  function smoothScrollTo(element) {
    if (!element || typeof element.scrollIntoView !== "function") {
      return;
    }

    element.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start"
    });
  }

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function policyBadge(isModified) {
    return isModified ? '<span class="loan-override-badge">직접 수정</span>' : "";
  }

  function getCurrentProduct() {
    return config.loanProducts.filter(function (item) {
      return item.id === state.form.loanProductId;
    })[0];
  }

  function renderFieldError(key, errors) {
    return (
      '<span class="field-error" data-error-for="' +
      key +
      '" aria-live="polite">' +
      escapeHtml(errors[key] || "") +
      "</span>"
    );
  }

  function renderAssetRows() {
    return config.assetRows
      .map(function (row) {
        var current = state.form.assets[row.id];
        return (
          '<div class="loan-asset-row">' +
          '<div class="loan-asset-label-wrap"><label class="loan-asset-label" for="asset-' +
          row.id +
          '">' +
          row.label +
          "</label></div>" +
          '<input class="field loan-input-field" id="asset-' +
          row.id +
          '" name="asset-' +
          row.id +
          '" type="text" inputmode="numeric" autocomplete="off" placeholder="' +
          row.placeholder +
          '" value="' +
          loanApi.formatInputValue("currency", current.amount) +
          '" />' +
          '<select class="field loan-select" name="asset-available-' +
          row.id +
          '" aria-label="' +
          row.label +
          ' 활용 가능 여부" title="활용 가능 여부">' +
          ['yes', 'no']
            .map(function (value) {
              return (
                '<option value="' +
                value +
                '"' +
                (current.available === value ? " selected" : "") +
                ">" +
                (value === "yes" ? "가능" : "불가") +
                "</option>"
              );
            })
            .join("") +
          "</select></div>"
        );
      })
      .join("");
  }

  function renderSelectField(key, label, value, options, errors, helperText) {
    return (
      '<div class="field-group">' +
      '<label for="' +
      key +
      '">' +
      label +
      "</label>" +
      '<select class="field loan-select" id="' +
      key +
      '" name="' +
      key +
      '">' +
      options
        .map(function (option) {
          return (
            '<option value="' +
            option.id +
            '"' +
            (option.id === value ? " selected" : "") +
            ">" +
            option.label +
            "</option>"
          );
        })
        .join("") +
      "</select>" +
      (helperText ? '<p class="field-help">' + helperText + "</p>" : "") +
      renderFieldError(key, errors) +
      "</div>"
    );
  }

  function renderTextField(field) {
    return (
      '<div class="field-group">' +
      '<label for="' +
      field.key +
      '">' +
      field.label +
      "</label>" +
      '<input class="field loan-input-field" id="' +
      field.key +
      '" name="' +
      field.key +
      '" type="text" inputmode="decimal" autocomplete="off" placeholder="' +
      field.placeholder +
      '" value="' +
      loanApi.formatInputValue(field.type, state.form[field.key]) +
      '" />' +
      (field.help ? '<p class="field-help">' + field.help + "</p>" : "") +
      renderFieldError(field.key, field.errors) +
      "</div>"
    );
  }

  function renderAdvancedSettings(errors) {
    var product = getCurrentProduct();
    var modifiedKeys = loanApi.getModifiedPolicyKeys(state.policy, config, product.id);
    var hasOverrides = loanApi.hasPolicyOverrides(state.policy, config);
    var regionsMarkup = config.regions
      .map(function (region) {
        var key = "ltv-" + product.id + "-" + region.id;
        var currentValue = state.policy.loanProducts[product.id].ltvByRegion[region.id];

        return (
          '<div class="field-group">' +
          '<label for="' +
          key +
          '">' +
          region.label +
          " LTV" +
          policyBadge(modifiedKeys.indexOf(key) >= 0) +
          "</label>" +
          '<input class="field loan-policy-field" id="' +
          key +
          '" name="' +
          key +
          '" type="text" inputmode="decimal" autocomplete="off" placeholder="예: 70" value="' +
          loanApi.formatPolicyValue(currentValue, "percent") +
          '" />' +
          '<p class="field-help">현재 선택한 상품 기준 LTV를 직접 조정할 수 있어요.</p>' +
          renderFieldError(key, errors) +
          "</div>"
        );
      })
      .join("");

    var ratioKey = "ratio-" + product.ratioSettingKey;
    var productMaxKey = "product-max-loan-" + product.id;
    var priceCapKey = "property-price-cap-" + product.id;
    var stressKey = "stress-rate-buffer";

    return (
      '<details class="loan-advanced-settings" data-loan-advanced' +
      (hasOverrides ? " open" : "") +
      '><summary><span>고급 설정 직접 수정</span><span class="loan-advanced-summary">' +
      (hasOverrides ? "일부 값을 직접 수정 중" : "기본값 사용 중") +
      '</span></summary><div class="loan-advanced-body">' +
      '<div class="loan-advanced-toolbar">' +
      '<p class="loan-advanced-note">' +
      config.policyNotice +
      ' 예상 금리, 상환기간, 남겨둘 예비자금, 총 취득부대비용률은 위 입력란에서 바로 바꿀 수 있어요.' +
      '</p><button class="button button-ghost button-mini" type="button" data-loan-policy-reset>기본값으로 되돌리기</button></div>' +
      (hasOverrides
        ? '<div class="loan-inline-warning">현재 결과는 일부 정책값을 직접 수정해 계산 중입니다.</div>'
        : "") +
      '<div class="loan-advanced-grid">' +
      regionsMarkup +
      '<div class="field-group"><label for="' +
      ratioKey +
      '">' +
      (product.evaluationMode === "DSR" ? product.label + " DSR" : product.label + " DTI") +
      policyBadge(modifiedKeys.indexOf(ratioKey) >= 0) +
      '</label><input class="field loan-policy-field" id="' +
      ratioKey +
      '" name="' +
      ratioKey +
      '" type="text" inputmode="decimal" autocomplete="off" placeholder="예: 40" value="' +
      loanApi.formatPolicyValue(state.policy.ratioDefaults[product.ratioSettingKey], "percent") +
      '" /><p class="field-help">상환 부담 기준을 직접 조정할 때만 바꿔 주세요.</p>' +
      renderFieldError(ratioKey, errors) +
      '</div><div class="field-group"><label for="' +
      productMaxKey +
      '">' +
      product.label +
      " 상품 최대 대출한도" +
      policyBadge(modifiedKeys.indexOf(productMaxKey) >= 0) +
      '</label><input class="field loan-policy-field" id="' +
      productMaxKey +
      '" name="' +
      productMaxKey +
      '" type="text" inputmode="numeric" autocomplete="off" placeholder="없으면 비워둘 수 있어요" value="' +
      loanApi.formatPolicyValue(state.policy.loanProducts[product.id].productMaxLoanCap, "currency") +
      '" /><p class="field-help">상품 자체 한도가 있다면 여기에 반영해 주세요.</p>' +
      renderFieldError(productMaxKey, errors) +
      '</div><div class="field-group"><label for="' +
      priceCapKey +
      '">' +
      product.label +
      " 주택가격 상한" +
      policyBadge(modifiedKeys.indexOf(priceCapKey) >= 0) +
      '</label><input class="field loan-policy-field" id="' +
      priceCapKey +
      '" name="' +
      priceCapKey +
      '" type="text" inputmode="numeric" autocomplete="off" placeholder="없으면 비워둘 수 있어요" value="' +
      loanApi.formatPolicyValue(state.policy.loanProducts[product.id].propertyPriceCap, "currency") +
      '" /><p class="field-help">상품별 집값 제한이 있다면 여기에 반영해 주세요.</p>' +
      renderFieldError(priceCapKey, errors) +
      '</div><div class="field-group"><label for="' +
      stressKey +
      '">스트레스 금리/버퍼' +
      policyBadge(modifiedKeys.indexOf(stressKey) >= 0) +
      '</label><input class="field loan-policy-field" id="' +
      stressKey +
      '" name="' +
      stressKey +
      '" type="text" inputmode="decimal" autocomplete="off" placeholder="예: 1.5" value="' +
      loanApi.formatPolicyValue(state.policy.stressRateBuffer, "percent") +
      '" /><p class="field-help">심사 시 더 보수적으로 볼 때 더해볼 수 있어요.</p>' +
      renderFieldError(stressKey, errors) +
      "</div></div>" +
      '<div class="loan-advanced-region-caps">' +
      config.regions
        .map(function (region) {
          var previousMax = null;
          return (
            '<div class="loan-region-cap-group"><h4>' +
            region.label +
            " 지역별 대출 상한</h4>" +
            state.policy.regionLoanCaps[region.id]
              .map(function (band, index) {
                var bandKey = "region-cap-" + region.id + "-" + index;
                var label = loanApi.getRangeLabel(previousMax, band.maxPropertyPrice);
                previousMax = band.maxPropertyPrice;
                return (
                  '<div class="field-group"><label for="' +
                  bandKey +
                  '">' +
                  label +
                  policyBadge(modifiedKeys.indexOf(bandKey) >= 0) +
                  '</label><input class="field loan-policy-field" id="' +
                  bandKey +
                  '" name="' +
                  bandKey +
                  '" type="text" inputmode="numeric" autocomplete="off" placeholder="대출 상한 입력" value="' +
                  loanApi.formatPolicyValue(band.loanCap, "currency") +
                  '" />' +
                  renderFieldError(bandKey, errors) +
                  "</div>"
                );
              })
              .join("") +
            "</div>"
          );
        })
        .join("") +
      "</div></div></details>"
    );
  }

  function renderInputPanel(errors) {
    var basicFields = [
      {
        key: "annualIncomeGross",
        label: "연 소득 (세전)",
        type: "currency",
        placeholder: "연 소득을 입력해 주세요",
        errors: errors
      },
      {
        key: "existingMonthlyDebtPayment",
        label: "기존 월 원리금 상환액",
        type: "currency",
        placeholder: "월 상환액을 입력해 주세요",
        errors: errors
      },
      {
        key: "annualInterestRate",
        label: "예상 금리(연)",
        type: "percent",
        placeholder: "예: 4.2",
        help: "운영자 기본값이 먼저 들어가 있어요.",
        errors: errors
      },
      {
        key: "loanTermYears",
        label: "상환기간(년)",
        type: "integer",
        placeholder: "예: 30",
        help: "몇 년 동안 갚을지 입력해 주세요.",
        errors: errors
      },
      {
        key: "reserveFund",
        label: "남겨둘 예비자금",
        type: "currency",
        placeholder: "남겨둘 금액을 입력해 주세요",
        errors: errors
      },
      {
        key: "acquisitionCostRate",
        label: "총 취득부대비용률",
        type: "percent",
        placeholder: "예: 4.6",
        help: "취득세, 중개비 같은 비용을 함께 잡아요.",
        errors: errors
      }
    ];

    return (
      '<form class="loan-input-panel result-panel" data-loan-form novalidate>' +
      '<div class="retirement-form-header-row"><div class="retirement-form-head"><strong>내 정보 입력</strong><p>직접 넣는 값은 노란색으로, 자동 계산은 오른쪽에서 바로 확인할 수 있어요.</p></div><div class="retirement-form-top-actions"><button class="button button-ghost button-mini" type="button" data-loan-sample>예시값 넣기</button><button class="button button-ghost button-mini" type="button" data-loan-reset>초기화</button></div></div>' +
      '<div class="loan-section-block"><div class="loan-section-label">나의 자금 및 현황</div><div class="loan-asset-head"><span>자산 항목</span><span>금액(원)</span><span>활용 가능 여부</span></div><div class="loan-asset-grid">' +
      renderAssetRows() +
      "</div></div>" +
      '<div class="loan-section-block"><div class="loan-section-label">현재 상태</div><div class="loan-inline-grid">' +
      renderSelectField("currentHomeCount", "현재 주택 수", state.form.currentHomeCount, config.homeStatusOptions, errors) +
      renderSelectField("disposalCondition", "기존주택 처분조건", state.form.disposalCondition, config.yesNoOptions, errors) +
      renderSelectField("firstHomeEligible", "생애최초 해당", state.form.firstHomeEligible, config.yesNoOptions, errors) +
      renderSelectField("newbornEligible", "신생아 특례 해당", state.form.newbornEligible, config.yesNoOptions, errors) +
      "</div></div>" +
      '<div class="loan-section-block"><div class="loan-section-label">대출여력표</div><div class="loan-inline-grid">' +
      renderSelectField(
        "loanProductId",
        "대출 종류",
        state.form.loanProductId,
        config.loanProducts.map(function (item) {
          return { id: item.id, label: item.label };
        }),
        errors
      ) +
      renderSelectField(
        "institutionType",
        "대출기관",
        state.form.institutionType,
        config.institutions.map(function (item) {
          return { id: item.id, label: item.label };
        }),
        errors
      ) +
      basicFields.map(renderTextField).join("") +
      "</div>" +
      renderAdvancedSettings(errors) +
      "</div><div class=\"form-actions\"><button class=\"button button-basic\" type=\"submit\">결과 보기</button></div></form>"
    );
  }

  function renderStatusPanel(result) {
    return (
      '<section class="result-panel loan-status-panel"><div class="loan-section-label">현재 상태</div><div class="loan-status-grid">' +
      '<div class="loan-stat-card"><span>총 순자산</span><strong>' +
      loanApi.formatCombinedKrw(result.statusSummary.totalNetWorth) +
      '</strong></div><div class="loan-stat-card"><span>활용 가능 자산</span><strong>' +
      loanApi.formatCombinedKrw(result.statusSummary.usableAssets) +
      '</strong></div><div class="loan-stat-card"><span>구매 가능 자기자본</span><strong>' +
      loanApi.formatCombinedKrw(result.statusSummary.availableOwnCapital) +
      '</strong></div><div class="loan-stat-card"><span>현재 주택 수</span><strong>' +
      result.statusSummary.currentHomeCount +
      '</strong></div><div class="loan-stat-card"><span>선택한 대출 종류</span><strong>' +
      result.statusSummary.selectedProduct +
      '</strong></div><div class="loan-stat-card"><span>적용 상환 기준</span><strong>' +
      result.statusSummary.evaluationMode +
      "</strong></div></div>" +
      (result.statusSummary.eligibilityNote
        ? '<p class="loan-inline-warning">' + result.statusSummary.eligibilityNote + "</p>"
        : "") +
      "</section>"
    );
  }

  function renderSummaryPanel(result) {
    return (
      '<section class="loan-summary-grid"><article class="result-panel loan-summary-card is-primary"><span>내가 볼 수 있는 집 최고가</span><strong>' +
      loanApi.formatCombinedKrw(result.bestRegion.maxPropertyPrice) +
      '</strong><p>' +
      result.bestRegion.regionLabel +
      " 기준으로 가장 높게 볼 수 있어요.</p></article><article class=\"result-panel loan-summary-card\"><span>최종 최대 대출액</span><strong>" +
      loanApi.formatCombinedKrw(result.bestRegion.finalMaxLoanAmount) +
      '</strong><p>월 상환 부담과 정책 상한을 함께 반영했어요.</p></article><article class="result-panel loan-summary-card"><span>월 원리금 상환액</span><strong>' +
      loanApi.formatCombinedKrw(result.bestRegion.monthlyPayment) +
      '</strong><p>' +
      result.loanSummary.repaymentRatioLabel +
      " 기준으로 본 월 부담이에요.</p></article></section>"
    );
  }

  function renderRegionCards(result) {
    return (
      '<section class="result-panel loan-results-panel"><div class="loan-section-label">내가 볼 수 있는 집 가격</div><div class="loan-region-grid">' +
      result.regionResults
        .map(function (item) {
          var isBest = result.bestRegion && result.bestRegion.regionId === item.regionId;
          return (
            '<article class="loan-region-card' +
            (isBest ? " is-best" : "") +
            '"><div class="loan-region-head"><h3>' +
            item.regionLabel +
            '</h3>' +
            (isBest ? '<span class="status-badge status-free">가장 높음</span>' : "") +
            "</div><div class=\"loan-region-rows\">" +
            [
              ["적용 LTV", item.appliedLtv + "%"],
              ["적용 상환비율", item.repaymentRatioLabel],
              ["DSR/DTI 기준 최대 대출액", loanApi.formatCombinedKrw(item.repaymentCapAmount)],
              ["최종 최대 대출액", loanApi.formatCombinedKrw(item.finalMaxLoanAmount)],
              ["월 원리금 상환액", loanApi.formatCombinedKrw(item.monthlyPayment)],
              ["구매 가능 자기자본", loanApi.formatCombinedKrw(item.availableOwnCapital)],
              ["총 취득부대비용률", item.acquisitionCostRate.toFixed(1) + "%"],
              ["내가 볼 수 있는 집 최고가", loanApi.formatCombinedKrw(item.maxPropertyPrice)],
              ["병목요인", item.bottleneckReason]
            ]
              .map(function (row) {
                return (
                  '<div class="loan-region-row"><span>' +
                  row[0] +
                  '</span><strong' +
                  (row[0] === "내가 볼 수 있는 집 최고가" ? ' class="loan-price-emphasis"' : "") +
                  ">" +
                  row[1] +
                  "</strong></div>"
                );
              })
              .join("") +
            "</div></article>"
          );
        })
        .join("") +
      "</div></section>"
    );
  }

  function renderGuidePanel(result) {
    return (
      '<section class="result-panel loan-guide-panel"><div class="loan-section-label">계산 기준/안내</div><div class="accordion-list"><details class="accordion-item" open><summary><span>계산 전 꼭 알아두세요</span><span class="accordion-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 9L12 15L18 9"></path></svg></span></summary><ul class="freedom-notice-list">' +
      config.cautions
        .map(function (item) {
          return "<li>" + item + "</li>";
        })
        .join("") +
      '</ul></details><details class="accordion-item"><summary><span>대출 계산에 적용된 기준</span><span class="accordion-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 9L12 15L18 9"></path></svg></span></summary><p>연 소득과 기존 상환액, 선택한 상품의 DSR/DTI, 지역별 LTV와 대출 상한, 취득부대비용률을 함께 반영했어요. 집 가격은 이분 탐색으로 조건을 모두 만족하는 최대값을 찾습니다.</p></details></div><div class="loan-soft-cta"><strong>지금 계산해봤다면, 이제 내 숫자를 저장하고 여러 시나리오를 비교해보세요.</strong><p>한 번 계산한 결과를 바탕으로 금리, 자기자본, 지역 조건을 바꿔가며 더 차분하게 계획할 수 있어요.</p><div class="loan-cta-actions"><a class="button button-ghost" href="calculators.html">목록으로 돌아가기</a><a class="button button-cta" href="mailto:' +
      content.contact.email +
      '?subject=%EB%8C%80%EC%B6%9C%EC%97%AC%EB%A0%A5%20%EC%97%91%EC%85%80%20%EC%8B%9C%ED%8A%B8%20%EB%AC%B8%EC%9D%98">엑셀 시트 받기</a></div></div><p class="loan-disclaimer">' +
      config.disclaimer +
      "</p></section>"
    );
  }

  function renderEmptyResult() {
    return (
      '<section class="result-panel loan-empty-panel"><div class="loan-section-label">내가 볼 수 있는 집 가격</div><strong>입력을 마치고 결과 보기를 눌러주세요.</strong><p>총 순자산, 활용 가능 자산, 대출 상환 부담을 함께 계산해서 지역별로 비교해드릴게요.</p></section>'
    );
  }

  function renderCalculatorTab() {
    var result = state.hasCalculated
      ? loanApi.calculateLoanCapacity(state.form, {
          baseConfig: config,
          policy: state.policy
        })
      : null;
    var errors = result && !result.isValid ? result.errors : {};

    return (
      '<div class="loan-page-layout"><div class="loan-calc-grid">' +
      renderInputPanel(errors) +
      '<div class="loan-results-column">' +
      (result && result.isValid
        ? renderStatusPanel(result) + renderSummaryPanel(result) + renderRegionCards(result)
        : renderEmptyResult()) +
      "</div></div>" +
      renderGuidePanel(result) +
      "</div>"
    );
  }

  function renderSourcesTab() {
    return (
      '<section class="result-panel loan-sources-panel"><div class="loan-section-label">출처</div><div class="loan-source-meta"><div><span>계산 기준 버전</span><strong>' +
      config.version +
      '</strong></div><div><span>마지막 업데이트</span><strong>' +
      config.lastUpdated +
      "</strong></div></div><p class=\"loan-source-notice\">" +
      config.policyNotice +
      '</p><div class="loan-source-list">' +
      config.sources
        .map(function (source) {
          return (
            '<a class="loan-source-item" href="' +
            source.url +
            '" target="_blank" rel="noopener noreferrer"><span>' +
            source.category +
            "</span><strong>" +
            source.title +
            "</strong></a>"
          );
        })
        .join("") +
      '</div><div class="accordion-list"><details class="accordion-item" open><summary><span>계산 유의사항</span><span class="accordion-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 9L12 15L18 9"></path></svg></span></summary><ul class="freedom-notice-list">' +
      config.cautions
        .map(function (item) {
          return "<li>" + item + "</li>";
        })
        .join("") +
      "</ul></details></div><p class=\"loan-disclaimer\">" +
      config.disclaimer +
      "</p></section>"
    );
  }

  function renderTabs() {
    var tabs = [
      { id: "calculator", label: "대출여력 계산기" },
      { id: "sources", label: "출처" }
    ];

    return (
      '<div class="tab-list loan-tab-list" role="tablist" aria-label="대출여력 계산기 탭">' +
      tabs
        .map(function (tab) {
          var active = state.activeTab === tab.id;
          return (
            '<button class="tab-button' +
            (active ? " is-active" : "") +
            '" type="button" role="tab" aria-selected="' +
            String(active) +
            '" data-loan-tab="' +
            tab.id +
            '">' +
            tab.label +
            "</button>"
          );
        })
        .join("") +
      "</div>"
    );
  }

  function renderPage() {
    root.innerHTML =
      '<section class="section"><div class="shell section-shell calculator-detail-shell"><article class="calculator-panel calculator-panel-loan" data-reveal><div class="freedom-calculator-header">' +
      '<a class="calculator-back-link" href="calculators.html"><span aria-hidden="true">‹</span>계산기 목록으로 돌아가기</a>' +
      '<h1>대출여력 계산기</h1><p class="freedom-calculator-subcopy">내 자금, 대출 가능 금액, 월 원리금 상환 부담을 함께 보고 내가 볼 수 있는 집 최고가를 지역별로 비교해보세요.</p>' +
      renderTabs() +
      '</div><div class="loan-tab-stage">' +
      (state.activeTab === "calculator" ? renderCalculatorTab() : renderSourcesTab()) +
      "</div></article></div></section>";

    bindPage();
  }

  function syncFormState(form) {
    config.assetRows.forEach(function (row) {
      var amountInput = form.querySelector('[name="asset-' + row.id + '"]');
      var availableSelect = form.querySelector('[name="asset-available-' + row.id + '"]');
      state.form.assets[row.id].amount = amountInput ? loanApi.parseNumber(amountInput.value) : "";
      state.form.assets[row.id].available = availableSelect ? availableSelect.value : "yes";
    });

    [
      "currentHomeCount",
      "disposalCondition",
      "firstHomeEligible",
      "newbornEligible",
      "loanProductId",
      "institutionType"
    ].forEach(function (key) {
      var select = form.querySelector('[name="' + key + '"]');
      if (select) {
        state.form[key] = select.value;
      }
    });

    [
      "annualIncomeGross",
      "existingMonthlyDebtPayment",
      "annualInterestRate",
      "loanTermYears",
      "reserveFund",
      "acquisitionCostRate"
    ].forEach(function (key) {
      var input = form.querySelector('[name="' + key + '"]');
      if (input) {
        state.form[key] = loanApi.parseNumber(input.value);
      }
    });
  }

  function syncPolicyState(form) {
    var product = getCurrentProduct();

    config.regions.forEach(function (region) {
      var ltvKey = "ltv-" + product.id + "-" + region.id;
      var ltvInput = form.querySelector('[name="' + ltvKey + '"]');
      if (ltvInput) {
        state.policy.loanProducts[product.id].ltvByRegion[region.id] =
          loanApi.parsePolicyValue(ltvInput.value, "percent");
      }
    });

    state.policy.ratioDefaults[product.ratioSettingKey] = loanApi.parsePolicyValue(
      form.querySelector('[name="ratio-' + product.ratioSettingKey + '"]').value,
      "percent"
    );

    state.policy.loanProducts[product.id].productMaxLoanCap = loanApi.parsePolicyValue(
      form.querySelector('[name="product-max-loan-' + product.id + '"]').value,
      "currency"
    );

    state.policy.loanProducts[product.id].propertyPriceCap = loanApi.parsePolicyValue(
      form.querySelector('[name="property-price-cap-' + product.id + '"]').value,
      "currency"
    );

    state.policy.stressRateBuffer = loanApi.parsePolicyValue(
      form.querySelector('[name="stress-rate-buffer"]').value,
      "percent"
    );

    config.regions.forEach(function (region) {
      state.policy.regionLoanCaps[region.id] = state.policy.regionLoanCaps[region.id].map(function (band, index) {
        var key = "region-cap-" + region.id + "-" + index;
        var input = form.querySelector('[name="' + key + '"]');
        return {
          maxPropertyPrice: band.maxPropertyPrice,
          loanCap: input ? loanApi.parsePolicyValue(input.value, "currency") : band.loanCap
        };
      });
    });
  }

  function formatInputs(form) {
    config.assetRows.forEach(function (row) {
      var input = form.querySelector('[name="asset-' + row.id + '"]');
      if (input) {
        input.value = loanApi.formatInputValue("currency", state.form.assets[row.id].amount);
      }
    });

    [
      ["annualIncomeGross", "currency"],
      ["existingMonthlyDebtPayment", "currency"],
      ["annualInterestRate", "percent"],
      ["loanTermYears", "integer"],
      ["reserveFund", "currency"],
      ["acquisitionCostRate", "percent"]
    ].forEach(function (pair) {
      var input = form.querySelector('[name="' + pair[0] + '"]');
      if (input) {
        input.value = loanApi.formatInputValue(pair[1], state.form[pair[0]]);
      }
    });
  }

  function resetStateWithDefaults() {
    state = loanApi.getDefaultState(config);
    loanApi.saveState(state);
  }

  function applySampleScenario() {
    var nextState = loanApi.getDefaultState(config);
    nextState.form.assets = JSON.parse(JSON.stringify(config.sampleScenario.assets));
    nextState.form.currentHomeCount = config.sampleScenario.status.currentHomeCount;
    nextState.form.disposalCondition = config.sampleScenario.status.disposalCondition;
    nextState.form.firstHomeEligible = config.sampleScenario.status.firstHomeEligible;
    nextState.form.newbornEligible = config.sampleScenario.status.newbornEligible;
    nextState.form.loanProductId = config.sampleScenario.loan.loanProductId;
    nextState.form.annualIncomeGross = config.sampleScenario.loan.annualIncomeGross;
    nextState.form.existingMonthlyDebtPayment = config.sampleScenario.loan.existingMonthlyDebtPayment;
    nextState.form.institutionType = config.sampleScenario.loan.institutionType;
    nextState.form.annualInterestRate = config.sampleScenario.loan.annualInterestRate;
    nextState.form.loanTermYears = config.sampleScenario.loan.loanTermYears;
    nextState.form.reserveFund = config.sampleScenario.loan.reserveFund;
    nextState.form.acquisitionCostRate = config.sampleScenario.loan.acquisitionCostRate;
      nextState.hasCalculated = false;
      state = nextState;
      loanApi.saveState(state);
  }

  function bindPage() {
    Array.prototype.slice
      .call(root.querySelectorAll("[data-loan-tab]"))
      .forEach(function (button) {
        button.addEventListener("click", function () {
          state.activeTab = button.getAttribute("data-loan-tab");
          loanApi.saveState(state);
          renderPage();
        });
      });

    if (state.activeTab !== "calculator") {
      return;
    }

    var form = root.querySelector("[data-loan-form]");
    var sampleButton = root.querySelector("[data-loan-sample]");
    var resetButton = root.querySelector("[data-loan-reset]");
    var policyResetButton = root.querySelector("[data-loan-policy-reset]");

    if (!form) {
      return;
    }

    form.addEventListener("submit", function (event) {
      var anchor;
      event.preventDefault();
      syncFormState(form);
      syncPolicyState(form);
      state.hasCalculated = true;
      loanApi.saveState(state);
      renderPage();
      anchor = root.querySelector(".loan-results-column");
      smoothScrollTo(anchor);
    });

    sampleButton.addEventListener("click", function () {
      applySampleScenario();
      renderPage();
    });

    resetButton.addEventListener("click", function () {
      resetStateWithDefaults();
      renderPage();
    });

    if (policyResetButton) {
      policyResetButton.addEventListener("click", function () {
        state.policy = loanApi.clonePolicyConfig(config);
        loanApi.saveState(state);
        renderPage();
      });
    }

    Array.prototype.slice.call(form.querySelectorAll(".loan-input-field")).forEach(function (input) {
      input.addEventListener("change", function () {
        syncFormState(form);
        loanApi.saveState(state);
      });

      input.addEventListener("blur", function () {
        syncFormState(form);
        formatInputs(form);
        loanApi.saveState(state);
      });
    });

    Array.prototype.slice.call(form.querySelectorAll(".loan-select")).forEach(function (select) {
      select.addEventListener("change", function () {
        syncFormState(form);
        loanApi.saveState(state);
        if (select.name === "loanProductId") {
          renderPage();
        }
      });
    });

    Array.prototype.slice.call(form.querySelectorAll(".loan-policy-field")).forEach(function (input) {
      input.addEventListener("change", function () {
        syncPolicyState(form);
        loanApi.saveState(state);
      });

      input.addEventListener("blur", function () {
        syncPolicyState(form);
        renderPage();
      });
    });
  }

  renderPage();
})();

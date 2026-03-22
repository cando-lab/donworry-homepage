(function () {
  var STORAGE_KEY = "donworry-loan-capacity";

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

  function formatKoreanLargeNumber(value) {
    var absolute = Math.round(Math.abs(value || 0));
    var sign = value < 0 ? "-" : "";
    var eok = Math.floor(absolute / 100000000);
    var remainder = absolute % 100000000;
    var man = Math.floor(remainder / 10000);
    var won = remainder % 10000;
    var parts = [];

    if (absolute < 10000000) {
      return sign + formatWithCommas(absolute) + "원";
    }

    if (eok > 0) {
      parts.push(eok + "억");
    }

    if (man > 0) {
      parts.push(formatWithCommas(man) + "만");
    }

    if (won > 0 && parts.length === 0) {
      parts.push(formatWithCommas(won));
    }

    if (!parts.length) {
      parts.push("0");
    }

    return sign + parts.join(" ") + "원";
  }

  function formatCombinedKrw(value) {
    var amount = Math.max(Math.round(value || 0), 0);
    return formatWithCommas(amount) + "원 (약 " + (amount / 100000000).toFixed(2) + "억)";
  }

  function formatInputValue(type, value) {
    if (value === "" || value === null || value === undefined) {
      return "";
    }

    if (type === "currency") {
      return formatWithCommas(value);
    }

    if (type === "percent") {
      return Number(value).toFixed(1);
    }

    return String(Math.round(value));
  }

  function formatPolicyValue(value, type) {
    if (value === null || value === undefined || value === "") {
      return "";
    }

    if (type === "percent") {
      return Number(value).toFixed(1);
    }

    return formatWithCommas(value);
  }

  function parsePolicyValue(value, type) {
    if (value === "" || value === null || value === undefined) {
      return type === "percent" ? 0 : null;
    }

    return Math.max(parseNumber(value), 0);
  }

  function toRatio(value) {
    return Math.max(parseNumber(value), 0) / 100;
  }

  function roundWon(value) {
    return Math.max(Math.round(value || 0), 0);
  }

  function getPresentValue(ratePerMonth, months, monthlyPayment) {
    if (months <= 0 || monthlyPayment <= 0) {
      return 0;
    }

    if (ratePerMonth === 0) {
      return monthlyPayment * months;
    }

    return monthlyPayment * (1 - Math.pow(1 + ratePerMonth, -months)) / ratePerMonth;
  }

  function getMonthlyPayment(principal, ratePerMonth, months) {
    if (principal <= 0 || months <= 0) {
      return 0;
    }

    if (ratePerMonth === 0) {
      return principal / months;
    }

    return principal * ratePerMonth / (1 - Math.pow(1 + ratePerMonth, -months));
  }

  function getLoanProduct(config, productId) {
    return config.loanProducts.filter(function (item) {
      return item.id === productId;
    })[0];
  }

  function getInstitution(config, institutionId) {
    return config.institutions.filter(function (item) {
      return item.id === institutionId;
    })[0];
  }

  function clonePolicyConfig(config) {
    var policy = {
      ratioDefaults: Object.assign({}, config.ratioDefaults),
      loanProducts: {},
      regionLoanCaps: {},
      stressRateBuffer: config.defaults.stressRateBuffer
    };

    config.loanProducts.forEach(function (product) {
      policy.loanProducts[product.id] = {
        ltvByRegion: Object.assign({}, product.ltvByRegion),
        productMaxLoanCap: product.productMaxLoanCap,
        propertyPriceCap: product.propertyPriceCap
      };
    });

    Object.keys(config.regionLoanCaps).forEach(function (regionId) {
      policy.regionLoanCaps[regionId] = config.regionLoanCaps[regionId].map(function (band) {
        return {
          maxPropertyPrice: band.maxPropertyPrice,
          loanCap: band.loanCap
        };
      });
    });

    return policy;
  }

  function createDefaultForm(config) {
    var assets = {};

    config.assetRows.forEach(function (row) {
      assets[row.id] = {
        amount: "",
        available: "yes"
      };
    });

    return {
      assets: assets,
      currentHomeCount: "none",
      disposalCondition: "no",
      firstHomeEligible: "no",
      newbornEligible: "no",
      loanProductId: config.loanProducts[0].id,
      annualIncomeGross: "",
      existingMonthlyDebtPayment: "",
      institutionType: config.institutions[0].id,
      annualInterestRate: config.defaults.annualInterestRate,
      loanTermYears: config.defaults.loanTermYears,
      reserveFund: config.defaults.reserveFund,
      acquisitionCostRate: config.defaults.acquisitionCostRate
    };
  }

  function getDefaultState(config) {
    return {
      activeTab: "calculator",
      hasCalculated: false,
      form: createDefaultForm(config),
      policy: clonePolicyConfig(config)
    };
  }

  function mergeAssetValues(config, defaults, savedAssets) {
    var merged = {};

    config.assetRows.forEach(function (row) {
      var saved = savedAssets && savedAssets[row.id] ? savedAssets[row.id] : {};
      merged[row.id] = {
        amount: saved.amount === undefined ? defaults[row.id].amount : saved.amount,
        available: saved.available || defaults[row.id].available
      };
    });

    return merged;
  }

  function mergeForm(config, defaultForm, savedForm) {
    var merged = Object.assign({}, defaultForm, savedForm || {});
    merged.assets = mergeAssetValues(config, defaultForm.assets, savedForm && savedForm.assets);
    return merged;
  }

  function mergePolicy(config, defaultPolicy, savedPolicy) {
    var merged = clonePolicyConfig(config);
    var saved = savedPolicy || {};

    merged.ratioDefaults = Object.assign({}, defaultPolicy.ratioDefaults, saved.ratioDefaults || {});
    merged.stressRateBuffer =
      saved.stressRateBuffer === undefined ? defaultPolicy.stressRateBuffer : saved.stressRateBuffer;

    Object.keys(merged.loanProducts).forEach(function (productId) {
      var savedProduct = saved.loanProducts && saved.loanProducts[productId] ? saved.loanProducts[productId] : {};
      merged.loanProducts[productId] = {
        ltvByRegion: Object.assign(
          {},
          defaultPolicy.loanProducts[productId].ltvByRegion,
          savedProduct.ltvByRegion || {}
        ),
        productMaxLoanCap:
          savedProduct.productMaxLoanCap === undefined
            ? defaultPolicy.loanProducts[productId].productMaxLoanCap
            : savedProduct.productMaxLoanCap,
        propertyPriceCap:
          savedProduct.propertyPriceCap === undefined
            ? defaultPolicy.loanProducts[productId].propertyPriceCap
            : savedProduct.propertyPriceCap
      };
    });

    Object.keys(merged.regionLoanCaps).forEach(function (regionId) {
      if (!saved.regionLoanCaps || !saved.regionLoanCaps[regionId]) {
        return;
      }

      merged.regionLoanCaps[regionId] = merged.regionLoanCaps[regionId].map(function (band, index) {
        var savedBand = saved.regionLoanCaps[regionId][index] || {};
        return {
          maxPropertyPrice:
            savedBand.maxPropertyPrice === undefined ? band.maxPropertyPrice : savedBand.maxPropertyPrice,
          loanCap: savedBand.loanCap === undefined ? band.loanCap : savedBand.loanCap
        };
      });
    });

    return merged;
  }

  function loadState(config) {
    var fallback = getDefaultState(config);
    var raw = null;
    var parsed;

    try {
      raw = localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      return fallback;
    }

    if (!raw) {
      return fallback;
    }

    try {
      parsed = JSON.parse(raw);
    } catch (error) {
      return fallback;
    }

    return {
      activeTab: parsed.activeTab || fallback.activeTab,
      hasCalculated: !!parsed.hasCalculated,
      form: mergeForm(config, fallback.form, parsed.form),
      policy: mergePolicy(config, fallback.policy, parsed.policy)
    };
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      // Ignore storage failures.
    }
  }

  function normalizeFormValues(form, config) {
    var values = {
      assets: {},
      currentHomeCount: form.currentHomeCount,
      disposalCondition: form.disposalCondition,
      firstHomeEligible: form.firstHomeEligible,
      newbornEligible: form.newbornEligible,
      loanProductId: form.loanProductId,
      annualIncomeGross: Math.max(parseNumber(form.annualIncomeGross), 0),
      existingMonthlyDebtPayment: Math.max(parseNumber(form.existingMonthlyDebtPayment), 0),
      institutionType: form.institutionType,
      annualInterestRate: Math.max(parseNumber(form.annualInterestRate), 0),
      loanTermYears: Math.max(parseNumber(form.loanTermYears), 0),
      reserveFund: Math.max(parseNumber(form.reserveFund), 0),
      acquisitionCostRate: Math.max(parseNumber(form.acquisitionCostRate), 0)
    };

    config.assetRows.forEach(function (row) {
      var asset = form.assets[row.id] || {};
      values.assets[row.id] = {
        amount: Math.max(parseNumber(asset.amount), 0),
        available: asset.available === "no" ? "no" : "yes"
      };
    });

    return values;
  }

  function validateInputs(formValues, config, policy) {
    var values = normalizeFormValues(formValues, config);
    var product = getLoanProduct(config, values.loanProductId);
    var errors = {};

    function setError(key, message) {
      errors[key] = message;
    }

    if (!product) {
      setError("loanProductId", "대출 종류를 다시 선택해 주세요.");
    }

    if (values.loanTermYears <= 0) {
      setError("loanTermYears", "상환기간은 1년 이상으로 입력해 주세요.");
    }

    if (values.loanTermYears > 40) {
      setError("loanTermYears", "상환기간은 40년 이하로 입력해 주세요.");
    }

    if (values.annualInterestRate < 0 || values.annualInterestRate > 20) {
      setError("annualInterestRate", "예상 금리는 0%에서 20% 사이로 입력해 주세요.");
    }

    if (values.acquisitionCostRate < 0 || values.acquisitionCostRate > 20) {
      setError("acquisitionCostRate", "총 취득부대비용률은 0%에서 20% 사이로 입력해 주세요.");
    }

    if (values.loanProductId === "firstHome" && values.firstHomeEligible !== "yes") {
      setError("loanProductId", "생애최초 대출을 보려면 생애최초 해당 여부를 먼저 확인해 주세요.");
    }

    if (values.loanProductId === "newborn" && values.newbornEligible !== "yes") {
      setError("loanProductId", "신생아 특례를 보려면 신생아 특례 해당 여부를 먼저 확인해 주세요.");
    }

    if (
      values.currentHomeCount === "one" &&
      values.loanProductId !== "general" &&
      values.disposalCondition !== "yes"
    ) {
      setError("disposalCondition", "기존주택 처분조건을 먼저 확인해 주세요.");
    }

    if (values.currentHomeCount === "multi") {
      setError("currentHomeCount", "2주택 이상은 실제 적용 조건이 크게 달라질 수 있어요.");
    }

    if (!policy || !policy.loanProducts || !policy.loanProducts[values.loanProductId]) {
      setError("policy", "정책 설정을 다시 확인해 주세요.");
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors: errors,
      values: values
    };
  }

  function getRangeLabel(previousMax, currentMax) {
    var start = previousMax === null ? "0원부터" : formatKoreanLargeNumber(previousMax + 1) + "부터";
    if (currentMax === null) {
      return start + " 제한 없음";
    }
    return start + " " + formatKoreanLargeNumber(currentMax) + "까지";
  }

  function getRegionLoanCapForPrice(policy, regionId, propertyPrice) {
    var bands = policy.regionLoanCaps[regionId] || [];
    var selected = bands.filter(function (band) {
      return band.maxPropertyPrice === null || propertyPrice <= band.maxPropertyPrice;
    })[0];

    return selected ? Math.max(selected.loanCap || 0, 0) : 0;
  }

  function getMaxRegionLoanCap(policy, regionId) {
    return (policy.regionLoanCaps[regionId] || []).reduce(function (maxValue, band) {
      return Math.max(maxValue, Math.max(band.loanCap || 0, 0));
    }, 0);
  }

  function hasReachedCap(currentValue, targetValue) {
    if (targetValue === null || targetValue === undefined) {
      return false;
    }

    return Math.abs(currentValue - targetValue) <= Math.max(targetValue * 0.002, 1000000);
  }

  function getBottleneckReason(context) {
    if (context.productPropertyCap && hasReachedCap(context.propertyPrice, context.productPropertyCap)) {
      return "주택가격 상한";
    }

    if (hasReachedCap(context.finalLoanAmount, context.regionLoanCapAtPrice)) {
      return "지역별 대출 상한";
    }

    if (hasReachedCap(context.finalLoanAmount, context.ltvLoanCap)) {
      return "LTV 한도";
    }

    if (context.productMaxLoanCap !== null && hasReachedCap(context.finalLoanAmount, context.productMaxLoanCap)) {
      return "상품 최대 대출한도";
    }

    if (hasReachedCap(context.finalLoanAmount, context.repaymentLoanCap)) {
      return context.evaluationMode === "DSR" ? "DSR 한도" : "DTI 한도";
    }

    if (context.availableOwnCapital <= 0) {
      return "자기자본 부족";
    }

    if (context.acquisitionCostRate > 0.04) {
      return "취득부대비용 부담";
    }

    return "자기자본 부족";
  }

  function solveAffordablePrice(context, regionId) {
    var availableOwnCapital = context.availableOwnCapital;
    var ltv = Math.max((context.product.ltvByRegion[regionId] || 0) / 100, 0);
    var productPropertyCap = context.product.propertyPriceCap;
    var regionMaxLoanCap = getMaxRegionLoanCap(context.policy, regionId);
    var upperLimit = productPropertyCap || 20000000000;
    var low = 0;
    var high = 100000000;
    var i;

    function isAffordable(propertyPrice) {
      var regionLoanCapAtPrice = getRegionLoanCapForPrice(context.policy, regionId, propertyPrice);
      var ltvLoanCap = propertyPrice * ltv;
      var allowedLoan = Math.min(
        context.repaymentLoanCap,
        context.product.productMaxLoanCap === null ? Number.MAX_SAFE_INTEGER : context.product.productMaxLoanCap,
        regionLoanCapAtPrice,
        ltvLoanCap
      );
      var totalNeed = propertyPrice * (1 + context.acquisitionCostRate);

      if (productPropertyCap !== null && propertyPrice > productPropertyCap) {
        return false;
      }

      return availableOwnCapital + allowedLoan >= totalNeed;
    }

    if (context.repaymentLoanCap <= 0 && availableOwnCapital <= 0) {
      return {
        propertyPrice: 0,
        finalLoanAmount: 0,
        monthlyPayment: 0,
        regionLoanCapAtPrice: 0,
        ltvLoanCap: 0,
        productPropertyCap: productPropertyCap,
        productMaxLoanCap: context.product.productMaxLoanCap,
        repaymentLoanCap: 0,
        evaluationMode: context.product.evaluationMode,
        acquisitionCostRate: context.acquisitionCostRate,
        availableOwnCapital: availableOwnCapital,
        bottleneckReason: "자기자본 부족"
      };
    }

    while (high < upperLimit && isAffordable(high)) {
      high *= 2;
    }

    if (high > upperLimit) {
      high = upperLimit;
    }

    for (i = 0; i < 60; i += 1) {
      var mid = Math.floor((low + high + 1) / 2);
      if (isAffordable(mid)) {
        low = mid;
      } else {
        high = mid - 1;
      }
    }

    var propertyPrice = Math.max(low, 0);
    var regionLoanCapAtPrice = getRegionLoanCapForPrice(context.policy, regionId, propertyPrice);
    var ltvLoanCap = propertyPrice * ltv;
    var finalLoanAmount = Math.min(
      context.repaymentLoanCap,
      context.product.productMaxLoanCap === null ? Number.MAX_SAFE_INTEGER : context.product.productMaxLoanCap,
      regionLoanCapAtPrice,
      ltvLoanCap
    );
    var result = {
      propertyPrice: roundWon(propertyPrice),
      finalLoanAmount: roundWon(finalLoanAmount),
      monthlyPayment: roundWon(getMonthlyPayment(finalLoanAmount, context.monthlyInterestRate, context.totalMonths)),
      regionLoanCapAtPrice: roundWon(regionLoanCapAtPrice),
      ltvLoanCap: roundWon(ltvLoanCap),
      productPropertyCap: productPropertyCap,
      productMaxLoanCap: context.product.productMaxLoanCap,
      repaymentLoanCap: roundWon(context.repaymentLoanCap),
      evaluationMode: context.product.evaluationMode,
      acquisitionCostRate: context.acquisitionCostRate,
      availableOwnCapital: roundWon(availableOwnCapital)
    };

    result.bottleneckReason = getBottleneckReason(result);
    return result;
  }

  function calculateLoanCapacity(formValues, runtimeConfig) {
    var validation = validateInputs(formValues, runtimeConfig.baseConfig, runtimeConfig.policy);
    var values = validation.values;
    var product;
    var institution;
    var ratioPercent;
    var totalNetWorth = 0;
    var usableAssets = 0;
    var effectiveRate;
    var monthlyInterestRate;
    var totalMonths;
    var annualDebtCapacity;
    var monthlyDebtCapacity;
    var repaymentLoanCap;
    var regionResults;
    var bestRegion;
    var statusLabel;
    var eligibilityNote = "";

    if (!validation.isValid) {
      return {
        isValid: false,
        errors: validation.errors,
        values: values
      };
    }

    product = getLoanProduct(runtimeConfig.baseConfig, values.loanProductId);
    institution = getInstitution(runtimeConfig.baseConfig, values.institutionType);
    ratioPercent = runtimeConfig.policy.ratioDefaults[product.ratioSettingKey] || 0;

    Object.keys(values.assets).forEach(function (key) {
      totalNetWorth += values.assets[key].amount;
      if (values.assets[key].available === "yes") {
        usableAssets += values.assets[key].amount;
      }
    });

    effectiveRate =
      toRatio(values.annualInterestRate) +
      toRatio(runtimeConfig.policy.stressRateBuffer) +
      toRatio(institution ? institution.rateAdjustment : 0);
    monthlyInterestRate = effectiveRate / 12;
    totalMonths = Math.max(Math.round(values.loanTermYears * 12), 0);
    annualDebtCapacity = Math.max(
      values.annualIncomeGross * (ratioPercent / 100) - values.existingMonthlyDebtPayment * 12,
      0
    );
    monthlyDebtCapacity = annualDebtCapacity / 12;
    repaymentLoanCap = getPresentValue(monthlyInterestRate, totalMonths, monthlyDebtCapacity);

    if (values.loanProductId === "firstHome" && values.firstHomeEligible !== "yes") {
      eligibilityNote = "생애최초 해당 여부를 먼저 확인해 주세요.";
    }

    if (values.loanProductId === "newborn" && values.newbornEligible !== "yes") {
      eligibilityNote = "신생아 특례 해당 여부를 먼저 확인해 주세요.";
    }

    regionResults = runtimeConfig.baseConfig.regions.map(function (region) {
      var solved = solveAffordablePrice(
        {
          policy: runtimeConfig.policy,
          product: runtimeConfig.policy.loanProducts[product.id],
          repaymentLoanCap: repaymentLoanCap,
          availableOwnCapital: Math.max(usableAssets - values.reserveFund, 0),
          acquisitionCostRate: values.acquisitionCostRate / 100,
          monthlyInterestRate: monthlyInterestRate,
          totalMonths: totalMonths
        },
        region.id
      );

      return {
        regionId: region.id,
        regionLabel: region.label,
        appliedLtv: runtimeConfig.policy.loanProducts[product.id].ltvByRegion[region.id] || 0,
        repaymentRatioLabel: product.evaluationMode + " " + ratioPercent + "%",
        repaymentCapAmount: roundWon(repaymentLoanCap),
        finalMaxLoanAmount: solved.finalLoanAmount,
        monthlyPayment: solved.monthlyPayment,
        availableOwnCapital: Math.max(roundWon(usableAssets - values.reserveFund), 0),
        acquisitionCostRate: values.acquisitionCostRate,
        maxPropertyPrice: solved.propertyPrice,
        bottleneckReason: solved.bottleneckReason
      };
    });

    bestRegion = regionResults.reduce(function (best, current) {
      if (!best || current.maxPropertyPrice > best.maxPropertyPrice) {
        return current;
      }
      return best;
    }, null);

    statusLabel = runtimeConfig.baseConfig.homeStatusOptions.filter(function (item) {
      return item.id === values.currentHomeCount;
    })[0];

    return {
      isValid: true,
      errors: {},
      values: values,
      statusSummary: {
        totalNetWorth: roundWon(totalNetWorth),
        usableAssets: roundWon(usableAssets),
        availableOwnCapital: Math.max(roundWon(usableAssets - values.reserveFund), 0),
        currentHomeCount: statusLabel ? statusLabel.label : "무주택",
        selectedProduct: product.label,
        evaluationMode: product.evaluationMode,
        eligibilityNote: eligibilityNote
      },
      loanSummary: {
        annualIncomeGross: roundWon(values.annualIncomeGross),
        existingMonthlyDebtPayment: roundWon(values.existingMonthlyDebtPayment),
        annualInterestRate: values.annualInterestRate,
        effectiveAnnualRate: effectiveRate * 100,
        loanTermYears: values.loanTermYears,
        reserveFund: roundWon(values.reserveFund),
        acquisitionCostRate: values.acquisitionCostRate,
        repaymentRatioLabel: product.evaluationMode + " " + ratioPercent + "%",
        repaymentLoanCap: roundWon(repaymentLoanCap),
        monthlyDebtCapacity: roundWon(monthlyDebtCapacity)
      },
      regionResults: regionResults,
      bestRegion: bestRegion
    };
  }

  function hasPolicyOverrides(policy, config) {
    return JSON.stringify(policy) !== JSON.stringify(clonePolicyConfig(config));
  }

  function getModifiedPolicyKeys(policy, config, selectedProductId) {
    var base = clonePolicyConfig(config);
    var modified = [];

    config.regions.forEach(function (region) {
      var key = "ltv-" + selectedProductId + "-" + region.id;
      if (policy.loanProducts[selectedProductId].ltvByRegion[region.id] !== base.loanProducts[selectedProductId].ltvByRegion[region.id]) {
        modified.push(key);
      }
    });

    Object.keys(policy.ratioDefaults).forEach(function (key) {
      if (policy.ratioDefaults[key] !== base.ratioDefaults[key]) {
        modified.push("ratio-" + key);
      }
    });

    if (policy.loanProducts[selectedProductId].productMaxLoanCap !== base.loanProducts[selectedProductId].productMaxLoanCap) {
      modified.push("product-max-loan-" + selectedProductId);
    }

    if (policy.loanProducts[selectedProductId].propertyPriceCap !== base.loanProducts[selectedProductId].propertyPriceCap) {
      modified.push("property-price-cap-" + selectedProductId);
    }

    if (policy.stressRateBuffer !== base.stressRateBuffer) {
      modified.push("stress-rate-buffer");
    }

    config.regions.forEach(function (region) {
      policy.regionLoanCaps[region.id].forEach(function (band, index) {
        if (band.loanCap !== base.regionLoanCaps[region.id][index].loanCap) {
          modified.push("region-cap-" + region.id + "-" + index);
        }
      });
    });

    return modified;
  }

  window.DONWORRY_LOAN = {
    STORAGE_KEY: STORAGE_KEY,
    parseNumber: parseNumber,
    formatWithCommas: formatWithCommas,
    formatKoreanLargeNumber: formatKoreanLargeNumber,
    formatCombinedKrw: formatCombinedKrw,
    formatInputValue: formatInputValue,
    formatPolicyValue: formatPolicyValue,
    parsePolicyValue: parsePolicyValue,
    getPresentValue: getPresentValue,
    getMonthlyPayment: getMonthlyPayment,
    getRangeLabel: getRangeLabel,
    getDefaultState: getDefaultState,
    loadState: loadState,
    saveState: saveState,
    normalizeFormValues: normalizeFormValues,
    validateInputs: validateInputs,
    calculateLoanCapacity: calculateLoanCapacity,
    solveAffordablePrice: solveAffordablePrice,
    getBottleneckReason: getBottleneckReason,
    clonePolicyConfig: clonePolicyConfig,
    hasPolicyOverrides: hasPolicyOverrides,
    getModifiedPolicyKeys: getModifiedPolicyKeys
  };
})();

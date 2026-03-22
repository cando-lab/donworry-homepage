(function () {
  var STORAGE_KEY = "donworry-freedom-calculator";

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

    if (parts.length === 0) {
      parts.push("0");
    }

    return sign + parts.join(" ") + "원";
  }

  function formatKrw(value) {
    return formatKoreanLargeNumber(value);
  }

  function formatPercent(value) {
    return Number(value || 0).toFixed(1) + "%";
  }

  function formatInputValue(type, value) {
    if (value === null || value === undefined || value === "") {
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

  function calculateFutureProjection(values) {
    var annualReturn = values.annualReturnRate / 100;
    var annualInflation = values.inflationRate / 100;
    var annualDividendYield = values.dividendYield / 100;
    var growthEngine = window.DONWORRY_GROWTH;
    var yearsTo65 = Math.max(65 - values.currentAge, 0);
    var checkpoints = [5, 10, 15, 20, 25, 30, 35, 40, 45];
    var summaryYear = yearsTo65;

    function createRow(years) {
      var months = years * 12;
      var inflationMultiplier = growthEngine.inflationFactor(annualInflation, years);
      var principal = values.currentSeed + values.monthlySaving * months;
      var growth = growthEngine.futureValueBreakdown(
        values.currentSeed,
        values.monthlySaving,
        annualReturn,
        months
      );
      var futureValueNominal = growth.totalFutureValue;
      var futureValueReal = growthEngine.applyInflation(futureValueNominal, annualInflation, years);
      var monthlyCashflowNominal = growthEngine.monthlyCashflowFromAsset(
        futureValueNominal,
        annualDividendYield
      );
      var monthlyCashflowReal = monthlyCashflowNominal / inflationMultiplier;

      return {
        years: years,
        label: years <= 0 ? "만 65세 기준" : years + "년 뒤",
        futureAge: values.currentAge + years,
        principal: principal,
        futureValueNominal: futureValueNominal,
        futureValueReal: futureValueReal,
        monthlyCashflowNominal: monthlyCashflowNominal,
        monthlyCashflowReal: monthlyCashflowReal
      };
    }

    var rows = checkpoints.map(createRow);
    var summaryRow = createRow(summaryYear);

    return {
      summaryYear: summaryYear,
      yearsTo65: yearsTo65,
      targetAge: 65,
      summaryRow: summaryRow,
      rows: rows
    };
  }

  function calculateRequiredMonthlySaving(values) {
    var annualReturn = values.annualReturnRate / 100;
    var annualInflation = values.inflationRate / 100;
    var annualDividendYield = values.dividendYield / 100;
    var growthEngine = window.DONWORRY_GROWTH;
    var months = values.yearsToRetire * 12;
    var targetMonthlyExpenseNominal = growthEngine.toNominalValue(
      values.desiredMonthlyExpenseToday,
      annualInflation,
      values.yearsToRetire
    );
    var requiredAssetAtRetirement = growthEngine.assetFromMonthlyCashflow(
      targetMonthlyExpenseNominal,
      annualDividendYield
    );
    var requiredAssetPresentValue = growthEngine.applyInflation(
      requiredAssetAtRetirement,
      annualInflation,
      values.yearsToRetire
    );
    var currentSeedFutureValue = growthEngine.futureValueBreakdown(
      values.currentSeed,
      0,
      annualReturn,
      months
    ).seedFutureValue;
    var seedOnlyMonthlyCashflow = growthEngine.monthlyCashflowFromAsset(
      currentSeedFutureValue,
      annualDividendYield
    );
    var assetGap = Math.max(requiredAssetAtRetirement - currentSeedFutureValue, 0);
    var requiredMonthlySaving = growthEngine.solveMonthlyContribution(
      requiredAssetAtRetirement,
      values.currentSeed,
      annualReturn,
      months
    );

    return {
      retirementAge: values.currentAge + values.yearsToRetire,
      targetMonthlyExpenseToday: values.desiredMonthlyExpenseToday,
      targetMonthlyExpenseNominal: targetMonthlyExpenseNominal,
      requiredAssetAtRetirement: requiredAssetAtRetirement,
      requiredAssetPresentValue: requiredAssetPresentValue,
      currentSeedFutureValue: currentSeedFutureValue,
      seedOnlyMonthlyCashflow: seedOnlyMonthlyCashflow,
      assetGap: assetGap,
      requiredMonthlySaving: requiredMonthlySaving,
      estimatedPrincipal: values.currentSeed + requiredMonthlySaving * months
    };
  }

  function validateInputs(mode, values) {
    var errors = {};

    function setError(key, message) {
      errors[key] = message;
    }

    if (!Number.isInteger(values.currentAge) || values.currentAge < 18 || values.currentAge > 80) {
      setError("currentAge", "현재 나이는 18세에서 80세 사이로 입력해 주세요.");
    }

    if (values.currentSeed < 0) {
      setError("currentSeed", "현재 씨드는 0원 이상으로 입력해 주세요.");
    }

    if (values.annualReturnRate < 0 || values.annualReturnRate > 20) {
      setError("annualReturnRate", "연 수익률은 0%에서 20% 사이로 입력해 주세요.");
    }

    if (values.inflationRate < 0 || values.inflationRate > 15) {
      setError("inflationRate", "물가상승률은 0%에서 15% 사이로 입력해 주세요.");
    }

    if (values.dividendYield < 0.1 || values.dividendYield > 15) {
      setError("dividendYield", "배당·분배수익률은 0.1%에서 15% 사이로 입력해 주세요.");
    }

    if (mode === "projection" && values.monthlySaving < 0) {
      setError("monthlySaving", "월 적립액은 0원 이상으로 입력해 주세요.");
    }

    if (mode === "target") {
      if (values.desiredMonthlyExpenseToday < 0) {
        setError("desiredMonthlyExpenseToday", "목표 월 생활비는 0원 이상으로 입력해 주세요.");
      }

      if (!Number.isInteger(values.yearsToRetire) || values.yearsToRetire < 1 || values.yearsToRetire > 60) {
        setError("yearsToRetire", "은퇴까지 남은 기간은 1년에서 60년 사이로 입력해 주세요.");
      }
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors: errors
    };
  }

  function getDefaultState(tabModes) {
    var values = {};

    tabModes.forEach(function (mode) {
      values[mode.id] = {};
      mode.inputs.forEach(function (input) {
        values[mode.id][input.key] = input.defaultValue;
      });
    });

    return {
      activeTab: tabModes[0].id,
      values: values
    };
  }

  function mergeValues(tabModes, parsedValues) {
    var merged = {};

    tabModes.forEach(function (mode) {
      merged[mode.id] = {};
      mode.inputs.forEach(function (input) {
        var hasParsedValue =
          parsedValues &&
          parsedValues[mode.id] &&
          Object.prototype.hasOwnProperty.call(parsedValues[mode.id], input.key);

        merged[mode.id][input.key] = hasParsedValue
          ? parsedValues[mode.id][input.key]
          : input.defaultValue;
      });
    });

    return merged;
  }

  function loadState(tabModes) {
    var fallback = getDefaultState(tabModes);
    var raw;
    var parsed;

    try {
      raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return fallback;
      }

      parsed = JSON.parse(raw);
    } catch (error) {
      return fallback;
    }

    if (!parsed || typeof parsed !== "object") {
      return fallback;
    }

    return {
      activeTab: parsed.activeTab || fallback.activeTab,
      values: mergeValues(tabModes, parsed.values || {})
    };
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      // Ignore storage failures.
    }
  }

  window.DONWORRY_FREEDOM = {
    STORAGE_KEY: STORAGE_KEY,
    parseNumber: parseNumber,
    formatKrw: formatKrw,
    formatKoreanLargeNumber: formatKoreanLargeNumber,
    formatPercent: formatPercent,
    formatInputValue: formatInputValue,
    calculateFutureProjection: calculateFutureProjection,
    calculateRequiredMonthlySaving: calculateRequiredMonthlySaving,
    validateInputs: validateInputs,
    loadState: loadState,
    saveState: saveState,
    getDefaultState: getDefaultState
  };
})();

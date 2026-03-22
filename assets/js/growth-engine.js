(function () {
  function monthlyReturnRate(annualReturnRate) {
    return Math.pow(1 + annualReturnRate, 1 / 12) - 1;
  }

  function inflationFactor(annualInflationRate, years) {
    return Math.pow(1 + annualInflationRate, Math.max(years, 0));
  }

  function futureValueBreakdown(seed, monthlyContribution, annualReturnRate, months) {
    var monthlyReturn = monthlyReturnRate(annualReturnRate);
    var seedFutureValue = seed;
    var contributionFutureValue = 0;

    if (months > 0) {
      seedFutureValue = seed * Math.pow(1 + monthlyReturn, months);

      if (monthlyReturn > 0) {
        contributionFutureValue =
          monthlyContribution * ((Math.pow(1 + monthlyReturn, months) - 1) / monthlyReturn);
      } else {
        contributionFutureValue = monthlyContribution * months;
      }
    }

    return {
      months: months,
      monthlyReturn: monthlyReturn,
      seedFutureValue: seedFutureValue,
      contributionFutureValue: contributionFutureValue,
      totalFutureValue: seedFutureValue + contributionFutureValue
    };
  }

  function applyInflation(value, annualInflationRate, years) {
    return value / inflationFactor(annualInflationRate, years);
  }

  function toNominalValue(realValue, annualInflationRate, years) {
    return realValue * inflationFactor(annualInflationRate, years);
  }

  function monthlyCashflowFromAsset(assetValue, annualDividendYield) {
    return assetValue * annualDividendYield / 12;
  }

  function assetFromMonthlyCashflow(monthlyCashflowNominal, annualDividendYield) {
    if (annualDividendYield <= 0) {
      return 0;
    }

    return monthlyCashflowNominal * 12 / annualDividendYield;
  }

  function solveMonthlyContribution(targetFutureValue, currentSeed, annualReturnRate, months) {
    var growth = futureValueBreakdown(currentSeed, 0, annualReturnRate, months);
    var monthlyReturn = growth.monthlyReturn;
    var seedGrowth = growth.seedFutureValue;
    var numerator;
    var denominator;

    if (months <= 0) {
      return targetFutureValue <= currentSeed ? 0 : null;
    }

    if (targetFutureValue <= seedGrowth) {
      return 0;
    }

    if (monthlyReturn === 0) {
      return (targetFutureValue - currentSeed) / months;
    }

    numerator = (targetFutureValue - seedGrowth) * monthlyReturn;
    denominator = Math.pow(1 + monthlyReturn, months) - 1;

    return denominator === 0 ? null : numerator / denominator;
  }

  window.DONWORRY_GROWTH = {
    monthlyReturnRate: monthlyReturnRate,
    inflationFactor: inflationFactor,
    futureValueBreakdown: futureValueBreakdown,
    applyInflation: applyInflation,
    toNominalValue: toNominalValue,
    monthlyCashflowFromAsset: monthlyCashflowFromAsset,
    assetFromMonthlyCashflow: assetFromMonthlyCashflow,
    solveMonthlyContribution: solveMonthlyContribution
  };
})();

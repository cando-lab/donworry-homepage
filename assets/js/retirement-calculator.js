(function () {
  function toNumber(value) {
    return Number(value || 0);
  }

  function taxRateForAge(age) {
    if (age >= 80) {
      return 0.033;
    }

    if (age >= 70) {
      return 0.044;
    }

    return 0.055;
  }

  function validate(values) {
    var errors = {};

    Object.keys(values).forEach(function (key) {
      if (values[key] < 0) {
        errors[key] = "음수는 입력할 수 없어요.";
      }
    });

    if (values.privatePensionStartAge < values.currentAge) {
      errors.privatePensionStartAge = "개인연금 개시 나이는 현재 나이 이상이어야 해요.";
    }

    if (values.nationalPensionStartAge < values.currentAge) {
      errors.nationalPensionStartAge = "국민연금 개시 나이는 현재 나이 이상이어야 해요.";
    }

    if (values.privatePensionStartAge > values.nationalPensionStartAge) {
      errors.privatePensionStartAge = "개인연금 개시 나이는 국민연금 개시 나이보다 늦을 수 없어요.";
      errors.nationalPensionStartAge = "국민연금 개시 나이는 개인연금 개시 나이 이상이어야 해요.";
    }

    return errors;
  }

  function calculate(rawValues) {
    var values = {
      currentAge: toNumber(rawValues.currentAge),
      currentSeed: toNumber(rawValues.currentSeed),
      monthlyContribution: toNumber(rawValues.monthlyContribution),
      nationalPensionMonthlyReal: toNumber(rawValues.nationalPensionMonthlyReal),
      privatePensionStartAge: toNumber(rawValues.privatePensionStartAge),
      nationalPensionStartAge: toNumber(rawValues.nationalPensionStartAge),
      inflationRateAnnual: toNumber(rawValues.inflationRateAnnual),
      annualReturnRate: toNumber(rawValues.annualReturnRate),
      dividendYieldAnnual: toNumber(rawValues.dividendYieldAnnual),
      targetMonthlyNetReal: toNumber(rawValues.targetMonthlyNetReal)
    };
    var errors = validate(values);
    var growthEngine = window.DONWORRY_GROWTH;
    var yearsToPrivate = values.privatePensionStartAge - values.currentAge;
    var yearsToNational = values.nationalPensionStartAge - values.currentAge;
    var yearsToAge65 = Math.max(65 - values.currentAge, 0);
    var monthsToPrivate = yearsToPrivate * 12;
    var monthsToNational = yearsToNational * 12;
    var monthsToAge65 = yearsToAge65 * 12;
    var privateInflationFactor = growthEngine.inflationFactor(values.inflationRateAnnual, yearsToPrivate);
    var nationalInflationFactor = growthEngine.inflationFactor(values.inflationRateAnnual, yearsToNational);
    var age65InflationFactor = growthEngine.inflationFactor(values.inflationRateAnnual, yearsToAge65);
    var privateGrowth;
    var nationalGrowth;
    var age65Growth;
    var expectedBalanceNominal;
    var expectedBalanceAtNationalNominal;
    var expectedBalanceAtAge65Nominal;
    var contributionPrincipal;
    var totalPrincipal;
    var grossMonthlyStage1;
    var grossMonthlyStage2;
    var privateTaxRateStage1;
    var privateTaxRateStage2;
    var privateTaxRateAt65;
    var privateMonthlyNetStage1Nominal;
    var privateMonthlyNetStage2Nominal;
    var privateMonthlyNetStage1Real;
    var privateMonthlyNetStage2Real;
    var nationalMonthlyNominal;
    var targetMonthlyNetNominal;
    var targetPrivateMonthlyNetRealAt65;
    var targetPrivateMonthlyNetNominalAt65;
    var requiredGrossMonthly;
    var targetAssetAtAge65Nominal;
    var targetAssetAtAge65Real;
    var requiredMonthlyContribution;
    var additionalMonthlyContribution;

    if (Object.keys(errors).length > 0) {
      return {
        isValid: false,
        errors: errors,
        values: values
      };
    }

    privateGrowth = growthEngine.futureValueBreakdown(
      values.currentSeed,
      values.monthlyContribution,
      values.annualReturnRate,
      monthsToPrivate
    );
    nationalGrowth = growthEngine.futureValueBreakdown(
      values.currentSeed,
      values.monthlyContribution,
      values.annualReturnRate,
      monthsToNational
    );
    age65Growth = growthEngine.futureValueBreakdown(
      values.currentSeed,
      values.monthlyContribution,
      values.annualReturnRate,
      monthsToAge65
    );

    expectedBalanceNominal = privateGrowth.totalFutureValue;
    expectedBalanceAtNationalNominal = nationalGrowth.totalFutureValue;
    expectedBalanceAtAge65Nominal = age65Growth.totalFutureValue;

    contributionPrincipal = values.monthlyContribution * monthsToPrivate;
    totalPrincipal = values.currentSeed + contributionPrincipal;
    grossMonthlyStage1 = growthEngine.monthlyCashflowFromAsset(
      expectedBalanceNominal,
      values.dividendYieldAnnual
    );
    grossMonthlyStage2 = growthEngine.monthlyCashflowFromAsset(
      expectedBalanceAtNationalNominal,
      values.dividendYieldAnnual
    );
    privateTaxRateStage1 = taxRateForAge(values.privatePensionStartAge);
    privateTaxRateStage2 = taxRateForAge(values.nationalPensionStartAge);
    privateTaxRateAt65 = taxRateForAge(65);
    privateMonthlyNetStage1Nominal = grossMonthlyStage1 * (1 - privateTaxRateStage1);
    privateMonthlyNetStage2Nominal = grossMonthlyStage2 * (1 - privateTaxRateStage2);
    privateMonthlyNetStage1Real = privateMonthlyNetStage1Nominal / privateInflationFactor;
    privateMonthlyNetStage2Real = privateMonthlyNetStage2Nominal / nationalInflationFactor;
    nationalMonthlyNominal = values.nationalPensionMonthlyReal * nationalInflationFactor;

    targetMonthlyNetNominal = values.targetMonthlyNetReal * age65InflationFactor;
    targetPrivateMonthlyNetRealAt65 = Math.max(values.targetMonthlyNetReal - values.nationalPensionMonthlyReal, 0);
    targetPrivateMonthlyNetNominalAt65 = targetPrivateMonthlyNetRealAt65 * age65InflationFactor;
    requiredGrossMonthly = targetPrivateMonthlyNetNominalAt65 / (1 - privateTaxRateAt65);
    targetAssetAtAge65Nominal = growthEngine.assetFromMonthlyCashflow(
      requiredGrossMonthly,
      values.dividendYieldAnnual
    );
    targetAssetAtAge65Real = targetAssetAtAge65Nominal / age65InflationFactor;
    requiredMonthlyContribution = growthEngine.solveMonthlyContribution(
      targetAssetAtAge65Nominal,
      values.currentSeed,
      values.annualReturnRate,
      monthsToAge65
    );
    additionalMonthlyContribution =
      requiredMonthlyContribution === null
        ? null
        : Math.max(requiredMonthlyContribution - values.monthlyContribution, 0);

    return {
      isValid: true,
      errors: {},
      values: values,
      keyMetrics: {
        currentSeed: values.currentSeed,
        contributionPrincipal: contributionPrincipal,
        totalPrincipal: totalPrincipal,
        expectedBalanceNominal: expectedBalanceNominal,
        expectedBalanceAtNationalNominal: expectedBalanceAtNationalNominal,
        expectedBalanceAtAge65Nominal: expectedBalanceAtAge65Nominal,
        grossMonthly: grossMonthlyStage1,
        privateMonthlyNet: privateMonthlyNetStage1Nominal,
        privateAnnualNet: privateMonthlyNetStage1Nominal * 12,
        taxRate: privateTaxRateStage1
      },
      stages: {
        stage1: {
          periodLabel:
            values.privatePensionStartAge === values.nationalPensionStartAge
              ? "개인연금만 받는 구간 (" + values.privatePensionStartAge + "세)"
              : "개인연금만 받는 구간 (" +
                values.privatePensionStartAge +
                "세~" +
                (values.nationalPensionStartAge - 1) +
                "세)",
          privateTaxRate: privateTaxRateStage1,
          privateMonthlyNetNominal: privateMonthlyNetStage1Nominal,
          privateMonthlyNetReal: privateMonthlyNetStage1Real,
          nationalMonthlyNominal: 0,
          nationalMonthlyReal: 0,
          totalMonthlyNominal: privateMonthlyNetStage1Nominal,
          totalMonthlyReal: privateMonthlyNetStage1Real,
          totalAnnualNominal: privateMonthlyNetStage1Nominal * 12,
          totalAnnualReal: privateMonthlyNetStage1Real * 12
        },
        stage2: {
          periodLabel: "국민연금 + 개인연금 구간 (" + values.nationalPensionStartAge + "세 이후)",
          privateTaxRate: privateTaxRateStage2,
          privateMonthlyNetNominal: privateMonthlyNetStage2Nominal,
          privateMonthlyNetReal: privateMonthlyNetStage2Real,
          nationalMonthlyNominal: nationalMonthlyNominal,
          nationalMonthlyReal: values.nationalPensionMonthlyReal,
          totalMonthlyNominal: privateMonthlyNetStage2Nominal + nationalMonthlyNominal,
          totalMonthlyReal: privateMonthlyNetStage2Real + values.nationalPensionMonthlyReal,
          totalAnnualNominal: (privateMonthlyNetStage2Nominal + nationalMonthlyNominal) * 12,
          totalAnnualReal: (privateMonthlyNetStage2Real + values.nationalPensionMonthlyReal) * 12
        }
      },
      miniCalculator: {
        targetMonthlyNetNominal: targetMonthlyNetNominal,
        targetPrivateMonthlyNetNominalAt65: targetPrivateMonthlyNetNominalAt65,
        targetAssetAtAge65Nominal: targetAssetAtAge65Nominal,
        targetAssetAtAge65Real: targetAssetAtAge65Real,
        requiredSeedNominal: targetAssetAtAge65Nominal,
        requiredSeedReal: targetAssetAtAge65Real,
        requiredMonthlyContribution: requiredMonthlyContribution,
        additionalMonthlyContribution: additionalMonthlyContribution
      }
    };
  }

  window.DONWORRY_RETIREMENT = {
    calculate: calculate,
    validate: validate,
    taxRateForAge: taxRateForAge
  };
})();

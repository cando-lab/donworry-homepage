(function () {
  window.DONWORRY_LOAN_CONFIG = {
    version: "operator-sample-v1",
    lastUpdated: "2026-03-20",
    policyModeLabel: "운영자 설정 예시값",
    policyNotice:
      "아래 정책 숫자는 운영자가 나중에 바꿀 수 있는 예시 설정값입니다. 실제 사용 전 최신 기준을 꼭 확인해 주세요.",
    defaults: {
      annualInterestRate: 4.2,
      loanTermYears: 30,
      acquisitionCostRate: 4.6,
      reserveFund: 30000000,
      stressRateBuffer: 1.5
    },
    institutions: [
      { id: "bank", label: "은행", rateAdjustment: 0 },
      { id: "nonBank", label: "비은행", rateAdjustment: 0.7 }
    ],
    regions: [
      { id: "regulated", label: "규제지역" },
      { id: "nonRegMetro", label: "비규제(수도권)" },
      { id: "nonRegLocal", label: "비규제(지방)" }
    ],
    homeStatusOptions: [
      { id: "none", label: "무주택" },
      { id: "one", label: "1주택" },
      { id: "multi", label: "2주택 이상" }
    ],
    yesNoOptions: [
      { id: "yes", label: "예" },
      { id: "no", label: "아니오" }
    ],
    assetRows: [
      { id: "cash", label: "현금", placeholder: "금액 입력" },
      { id: "deposit", label: "예·적금", placeholder: "금액 입력" },
      { id: "jeonseRefund", label: "전세보증금 회수분", placeholder: "금액 입력" },
      { id: "stocks", label: "주식/ETF", placeholder: "금액 입력" },
      { id: "funds", label: "펀드", placeholder: "금액 입력" },
      { id: "crypto", label: "코인", placeholder: "금액 입력" },
      { id: "other1", label: "기타 1", placeholder: "금액 입력" },
      { id: "other2", label: "기타 2", placeholder: "금액 입력" }
    ],
    ratioDefaults: {
      generalDsr: 40,
      firstHomeDsr: 50,
      newbornDti: 60
    },
    loanProducts: [
      {
        id: "general",
        label: "일반 주택담보대출",
        evaluationMode: "DSR",
        ratioSettingKey: "generalDsr",
        ltvByRegion: {
          regulated: 50,
          nonRegMetro: 70,
          nonRegLocal: 70
        },
        productMaxLoanCap: 600000000,
        propertyPriceCap: null,
        allowUserOverride: true
      },
      {
        id: "firstHome",
        label: "생애최초 주택구입 대출",
        evaluationMode: "DSR",
        ratioSettingKey: "firstHomeDsr",
        ltvByRegion: {
          regulated: 80,
          nonRegMetro: 80,
          nonRegLocal: 80
        },
        productMaxLoanCap: 600000000,
        propertyPriceCap: 1200000000,
        allowUserOverride: true
      },
      {
        id: "newborn",
        label: "신생아 특례 대출",
        evaluationMode: "DTI",
        ratioSettingKey: "newbornDti",
        ltvByRegion: {
          regulated: 70,
          nonRegMetro: 70,
          nonRegLocal: 70
        },
        productMaxLoanCap: 500000000,
        propertyPriceCap: 900000000,
        allowUserOverride: true
      }
    ],
    regionLoanCaps: {
      regulated: [
        { maxPropertyPrice: 600000000, loanCap: 300000000 },
        { maxPropertyPrice: 900000000, loanCap: 450000000 },
        { maxPropertyPrice: null, loanCap: 600000000 }
      ],
      nonRegMetro: [
        { maxPropertyPrice: 600000000, loanCap: 360000000 },
        { maxPropertyPrice: 900000000, loanCap: 540000000 },
        { maxPropertyPrice: null, loanCap: 700000000 }
      ],
      nonRegLocal: [
        { maxPropertyPrice: 600000000, loanCap: 420000000 },
        { maxPropertyPrice: 900000000, loanCap: 630000000 },
        { maxPropertyPrice: null, loanCap: 800000000 }
      ]
    },
    sampleScenario: {
      assets: {
        cash: { amount: 18000000, available: "yes" },
        deposit: { amount: 22000000, available: "yes" },
        jeonseRefund: { amount: 70000000, available: "yes" },
        stocks: { amount: 9000000, available: "no" },
        funds: { amount: 3000000, available: "no" },
        crypto: { amount: 0, available: "no" },
        other1: { amount: 0, available: "no" },
        other2: { amount: 0, available: "no" }
      },
      status: {
        currentHomeCount: "none",
        disposalCondition: "no",
        firstHomeEligible: "yes",
        newbornEligible: "no"
      },
      loan: {
        loanProductId: "firstHome",
        annualIncomeGross: 72000000,
        existingMonthlyDebtPayment: 350000,
        institutionType: "bank",
        annualInterestRate: 4.2,
        loanTermYears: 30,
        reserveFund: 30000000,
        acquisitionCostRate: 4.6
      }
    },
    sourceOverview: {
      title: "출처",
      description:
        "정책 숫자는 운영자가 쉽게 수정할 수 있도록 별도 설정으로 분리해두었습니다. 아래 링크와 업데이트 정보를 함께 확인해 주세요."
    },
    cautions: [
      "본 계산기는 참고용 추정치입니다.",
      "실제 대출 승인 여부와 한도는 금융기관 심사, 신용도, 담보물, 신청 시점에 따라 달라질 수 있습니다.",
      "최신 정책 변경이 있을 수 있으므로 필요 시 고급 설정에서 직접 수정하거나 출처 탭의 공식 링크를 확인하세요."
    ],
    disclaimer:
      "정책 숫자는 예시 운영값으로 구성되어 있습니다. 서비스 운영 전에는 실제 상품 조건과 최신 규정을 다시 확인해 주세요.",
    sources: [
      {
        category: "정책 확인",
        title: "금융위원회 보도자료 및 정책 안내",
        url: "https://www.fsc.go.kr/"
      },
      {
        category: "정책 확인",
        title: "국토교통부 주택 정책 자료",
        url: "https://www.molit.go.kr/"
      },
      {
        category: "실행 참고",
        title: "주택도시기금 상품 안내",
        url: "https://nhuf.molit.go.kr/"
      },
      {
        category: "실행 참고",
        title: "한국주택금융공사 보금자리론 안내",
        url: "https://www.hf.go.kr/"
      }
    ]
  };
})();

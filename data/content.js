window.DONWORRY_CONTENT = {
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
    hero: {
      title: "평범하게 부자되기",
      description:
        "누구나 할 수 있는\n덜 쓰고 더 벌고 잘 굴리는 방법을 나눠요",
      primaryCta: {
        label: "계산기 >",
        href: "calculators.html"
      },
      secondaryCta: {
        label: "자료 보기",
        href: "tips.html"
      }
    },
    calculatorIntro: {
      title: "계산기",
      description:
        "지금 바로 써볼 수 있는 계산기부터 먼저 보여드리고,\n자세한 흐름은 각 계산기 페이지에서 이어서 볼 수 있게 구성했어요."
    },
    calculatorMoreCta: {
      label: "더보기",
      href: "calculators.html"
    },
    calculatorPreviewIds: ["retirement", "freedom", "loan-capacity"],
    libraryIntro: {
      title: "자료",
      description: "지금 바로 열어볼 수 있는 자료만 먼저 모았어요."
    },
    featuredResourceIds: [
      "resource-blog-experience",
      "resource-blog-links",
      "resource-wedding-budget-sheet"
    ],
    moreContentCta: {
      label: "더보기",
      href: "tips.html"
    },
    footerDisclaimer:
      "이 페이지의 콘텐츠와 계산 결과는 정보 제공 목적의 참고 자료이며, 개인 맞춤 자문이나 투자 권유를 의미하지 않습니다."
  },

  calculatorsPage: {
    title: "계산기",
    description:
      "지금 공개된 계산기부터 먼저 사용해보세요. 각 계산기 페이지에서 입력과 결과를 바로 확인할 수 있어요.",
    statusFilters: [{ id: "all", label: "계산기" }]
  },

  calculators: [
    {
      id: "retirement",
      title: "노후준비 계산기",
      description:
        "개인연금과 국민연금 흐름을 나눠 보고, 목표 월 현금흐름에 맞는 적립액을 확인해보세요.",
      category: "연금",
      image: "",
      pageLink: "retirement-calculator.html",
      status: "free",
      visibility: "published",
      publishAt: "",
      createdAt: "2026-03-20T12:00:00+09:00",
      previewMedia: "",
      previewText: "노후준비 계산기 미리보기"
    },
    {
      id: "freedom",
      title: "경제적 자유 계산기",
      description:
        "지금처럼 모으면 나중에 얼마를 받을 수 있는지, 목표를 위해 얼마나 모아야 하는지 확인해보세요.",
      category: "현금흐름",
      image: "",
      pageLink: "freedom-calculator.html",
      status: "free",
      visibility: "published",
      publishAt: "",
      createdAt: "2026-03-20T11:30:00+09:00",
      previewMedia: "",
      previewText: "경제적 자유 계산기 미리보기"
    },
    {
      id: "loan-capacity",
      title: "대출여력 계산기",
      description:
        "내 자금, 대출 가능 금액, 월 상환 부담을 함께 보고 내가 볼 수 있는 집 최고가를 비교해보세요.",
      category: "부동산",
      image: "",
      pageLink: "loan-capacity.html",
      status: "free",
      visibility: "published",
      publishAt: "",
      createdAt: "2026-03-20T14:30:00+09:00",
      previewMedia: "",
      previewText: "대출여력 계산기 미리보기"
    }
  ],

  libraryPage: {
    title: "자료 라이브러리",
    description:
      "지금 공개된 무료 자료만 먼저 모았어요. 필요한 자료를 가볍게 찾아보세요.",
    categories: ["블로그 수익화"],
    filters: [
      { id: "all", label: "전체" },
      { id: "free", label: "무료" }
    ]
  },

  resources: [
    {
      id: "resource-blog-experience",
      title: "블로그 체험단 리스트",
      category: "블로그 수익화",
      image: "",
      link: "https://www.notion.so/30f339657ad28089a187dea29905c454?source=copy_link",
      status: "free",
      visibility: "published",
      publishAt: "",
      createdAt: "2026-03-20T10:00:00+09:00",
      ctaLabel: "더보기"
    },
    {
      id: "resource-blog-links",
      title: "블로그 수익화 링크 모음",
      category: "블로그 수익화",
      image: "",
      link: "https://www.notion.so/322339657ad280a69929e858c9fc4a18?source=copy_link",
      status: "free",
      visibility: "published",
      publishAt: "",
      createdAt: "2026-03-20T09:00:00+09:00",
      ctaLabel: "더보기"
    },
    {
      id: "resource-wedding-budget-sheet",
      title: "결혼 예산 관리 시트",
      category: "결혼",
      image: "",
      link: "https://www.latpeed.com/products/OQUeS",
      status: "paid",
      visibility: "published",
      publishAt: "",
      createdAt: "2026-03-22T09:00:00+09:00",
      ctaLabel: "더보기",
      priceLabel: "할인 3,900원",
      originalPriceLabel: "정가 7,800원"
    }
  ],

  references: {
    singleLivingCostManwon2026: 200,
    nationalPensionLookupUrl: "https://www.nps.or.kr/",
    nationalPensionSimulationUrl: "https://www.nps.or.kr/",
    nationalPensionMyPensionUrl: "https://www.nps.or.kr/"
  },

  calculatorPages: {
    loanCapacity: {
      title: "대출여력 계산기",
      description:
        "대출여력 계산기는 준비 중입니다. 현재는 계산기 골격과 입력 구조를 먼저 확인할 수 있어요.",
      bullets: [
        "소득과 기존 상환액을 중심으로 대출여력을 계산합니다.",
        "지역별 비교와 병목 요인을 보기 쉽게 보여줄 예정입니다.",
        "지금은 계산기 진입과 기본 구조만 먼저 열어두었습니다."
      ]
    },
    retirement: {
      title: "노후준비 계산기",
      description:
        "개인연금만 받는 구간과 국민연금이 더해지는 구간을 나눠서 월 실수령 흐름을 바로 확인해보세요.",
      sampleValues: {
        currentAge: 31,
        currentSeed: 20000000,
        monthlyContribution: 500000,
        nationalPensionMonthlyReal: 700000,
        privatePensionStartAge: 55,
        nationalPensionStartAge: 65,
        inflationRateAnnual: 0.023,
        annualReturnRate: 0.07,
        dividendYieldAnnual: 0.05,
        targetMonthlyNetReal: 2000000
      },
      fields: [
        { key: "currentAge", label: "만 나이", placeholder: "만 나이를 입력해 주세요", type: "integer" },
        { key: "currentSeed", label: "현재 개인연금 잔액(씨드)", placeholder: "현재 자산을 입력해 주세요", type: "currency" },
        { key: "monthlyContribution", label: "현재 월 개인연금 적립액", placeholder: "월 적립액을 입력해 주세요", type: "currency" },
        {
          key: "nationalPensionMonthlyReal",
          label: "예상 국민연금 월수령액(물가 반영된 실질 가치)",
          placeholder: "월 수령액을 입력해 주세요",
          type: "currency",
          help: "국민연금공단에서 예상연금을 조회해볼 수 있어요",
          helpLinks: [
            { label: "예상연금 조회", hrefKey: "nationalPensionSimulationUrl" },
            { label: "내연금 알아보기", hrefKey: "nationalPensionMyPensionUrl" }
          ]
        },
        {
          key: "privatePensionStartAge",
          label: "개인연금 개시 나이",
          placeholder: "개시 나이를 입력해 주세요",
          type: "integer",
          help: "보통 만 55세부터 개시할 수 있어요."
        },
        {
          key: "nationalPensionStartAge",
          label: "국민연금 개시 나이",
          placeholder: "개시 나이를 입력해 주세요",
          type: "integer",
          help: "보통 만 65세부터 개시할 수 있어요."
        },
        {
          key: "inflationRateAnnual",
          label: "물가상승률(연)",
          placeholder: "예: 2.3",
          type: "ratio",
          help: "보통 2~3% 정도로 잡아요."
        },
        {
          key: "annualReturnRate",
          label: "연 수익률(연)",
          placeholder: "예: 7.0",
          type: "ratio",
          help: "S&P500 장기 평균 수익률은 7% 수준으로 많이 참고해요."
        },
        {
          key: "dividendYieldAnnual",
          label: "배당수익률(연)",
          placeholder: "예: 5.0",
          type: "ratio",
          help: "안정적으로는 3~5% 수준을 많이 참고해요."
        },
        {
          key: "targetMonthlyNetReal",
          label: "희망 월 실수령(물가 반영된 실질 가치)",
          placeholder: "희망 월 실수령을 입력해 주세요",
          type: "currency",
          helpTemplate: "2026년 1인 기준 생활비는 {livingCostManwon}만원 정도로 많이 참고해요."
        }
      ],
      notes: [
        {
          title: "계산 설명",
          body: "적립기는 연 수익률로 복리 운용하고, 수령기는 연 5% 배당수익률을 기준으로 월 지급액을 계산해요."
        },
        {
          title: "세금 메모",
          body: "개인연금은 연금 수령 나이에 따라 55~69세 5.5%, 70~79세 4.4%, 80세 이상 3.3% 세율을 적용해요."
        },
        {
          title: "연금 늘리는 팁",
          body: "목표와 차이가 있다면 개시 시점을 늦추거나 월 적립액을 조금 더 늘리는 방식으로 다시 계산해보세요."
        },
        {
          title: "출처",
          body: "이 계산기는 입력값과 고정 가정값을 바탕으로 참고용 결과를 보여줘요. 실제 세금과 수익률은 상품과 계좌 조건에 따라 달라질 수 있어요."
        }
      ],
      cta: {
        secondaryLabel: "목록으로 돌아가기",
        secondaryHref: "calculators.html",
        primaryLabel: "실전 시트 보기 >",
        primaryHref: "https://www.latpeed.com/products/PNiy2"
      }
    },
    freedom: {
      title: "경제적 자유 계산기",
      description:
        "현재 씨드와 월 적립액만 넣으면 미래 자산과 물가 반영 후 실제 현금흐름까지 바로 확인할 수 있어요.",
      taxNotice: "이 계산기는 세금이 반영되지 않은 참고용 계산입니다.",
      tabModes: [
        {
          id: "projection",
          label: "얼마 받을 수 있을까?",
          title: "얼마 받을 수 있을까?",
          description:
            "현재 씨드와 월 적립액으로 미래 자산과 월 현금흐름을 가볍게 계산해요.",
          summaryMessage:
            "지금 속도로 계속 모으면, 만 65세 기준 물가 반영 후 월 약 {value}의 현금흐름을 기대해볼 수 있어요.",
          sampleValues: {
            currentAge: 31,
            currentSeed: 20000000,
            monthlySaving: 500000,
            inflationRate: 2.3,
            annualReturnRate: 7.0,
            dividendYield: 5.0
          },
          inputs: [
            { key: "currentAge", label: "현재 나이(만 나이)", type: "integer", defaultValue: "", placeholder: "만 나이를 입력해 주세요" },
            { key: "currentSeed", label: "현재 씨드", type: "currency", defaultValue: "", placeholder: "현재 자산을 입력해 주세요" },
            { key: "monthlySaving", label: "월 적립액", type: "currency", defaultValue: "", placeholder: "월 적립액을 입력해 주세요" },
            { key: "inflationRate", label: "물가상승률(연 %)", type: "percent", defaultValue: "", placeholder: "예: 2.3", help: "보통 2~3% 정도로 잡아요." },
            { key: "annualReturnRate", label: "연 수익률(연 %)", type: "percent", defaultValue: "", placeholder: "예: 7.0", help: "S&P500 장기 평균 수익률은 7% 수준으로 많이 참고해요." },
            { key: "dividendYield", label: "배당·분배수익률(연 %)", type: "percent", defaultValue: "", placeholder: "예: 5.0", help: "안정적으로는 3~5% 수준을 많이 참고해요." }
          ]
        },
        {
          id: "target",
          label: "얼마씩 모을까?",
          title: "얼마씩 모을까?",
          description:
            "원하는 생활비를 기준으로 앞으로 얼마를 더 모아야 하는지 계산해요.",
          summaryMessage:
            "원하는 수준의 현금흐름을 만들려면, 지금부터 매달 약 {value}을 모아야 해요.",
          sampleValues: {
            currentAge: 31,
            currentSeed: 20000000,
            desiredMonthlyExpenseToday: 2000000,
            yearsToRetire: 34,
            inflationRate: 2.3,
            annualReturnRate: 7.0,
            dividendYield: 5.0
          },
          inputs: [
            { key: "currentAge", label: "현재 나이(만 나이)", type: "integer", defaultValue: "", placeholder: "만 나이를 입력해 주세요" },
            { key: "currentSeed", label: "현재 씨드", type: "currency", defaultValue: "", placeholder: "현재 자산을 입력해 주세요" },
            { key: "desiredMonthlyExpenseToday", label: "나중에 받고 싶은 월 생활비", type: "currency", defaultValue: "", placeholder: "목표 월 생활비를 입력해 주세요", helpTemplate: "2026년 1인 기준 생활비는 {livingCostManwon}만원 정도로 많이 참고해요." },
            { key: "yearsToRetire", label: "은퇴까지 남은 기간(년)", type: "integer", defaultValue: "", placeholder: "예: 34", help: "몇 년 뒤부터 자산의 현금흐름으로 생활하고 싶은지 입력해 주세요." },
            { key: "inflationRate", label: "물가상승률(연 %)", type: "percent", defaultValue: "", placeholder: "예: 2.3", help: "보통 2~3% 정도로 잡아요." },
            { key: "annualReturnRate", label: "연 수익률(연 %)", type: "percent", defaultValue: "", placeholder: "예: 7.0", help: "S&P500 장기 평균 수익률은 7% 수준으로 많이 참고해요." },
            { key: "dividendYield", label: "배당·분배수익률(연 %)", type: "percent", defaultValue: "", placeholder: "예: 5.0", help: "안정적으로는 3~5% 수준을 많이 참고해요." }
          ]
        }
      ],
      noticeTitle: "계산 전 꼭 알아두세요",
      notices: [
        "이 계산기는 계획을 돕기 위한 참고 도구입니다.",
        "세금, 수수료, 환율, 배당 삭감, 손실 구간은 반영하지 않았습니다.",
        "어떤 계좌를 쓰는지에 따라 실제 수령액은 달라질 수 있습니다.",
        "연 수익률과 배당·분배수익률은 고정된 값이 아니며, 실제 결과는 시장 상황에 따라 달라집니다."
      ],
      cta: {
        title: "",
        description: "",
        secondaryLabel: "목록으로 돌아가기",
        secondaryHref: "calculators.html",
        primaryLabel: "내 숫자로 관리하기 >",
        primaryHref: "https://www.latpeed.com/products/Jknbt"
      }
    }
  },

  contact: {
    email: "donworrycommunity@gmail.com",
    instagram: {
      label: "Instagram",
      url: "https://www.instagram.com/donworry_community?igsh=MXQ3NzdseWdkZzh2bg%3D%3D&utm_source=qr"
    },
    threads: {
      label: "Threads",
      url: "https://www.threads.com/@donworry_community?igshid=NTc4MTIwNjQ2YQ=="
    },
    kakao: {
      label: "KakaoTalk",
      url: "https://pf.kakao.com/_vxoqIX"
    },
    youtube: {
      label: "YouTube",
      url: "https://youtube.com/@donworry.community?si=bVPIM0RPgmq3UY_b"
    }
  },

  adminHelper: {
    title: "콘텐츠 관리 도우미",
    description:
      "자료와 계산기를 한 페이지에서 관리하고 data/content.js 파일로 내려받아 교체할 수 있어요.",
    resourceCategories: ["블로그 수익화", "가계/자산관리", "절세/연금", "임신/출산/지원금", "생활비 절약"],
    calculatorCategories: ["연금", "현금흐름", "대출", "지출관리"],
    visibilityOptions: [
      { value: "draft", label: "draft" },
      { value: "scheduled", label: "scheduled" },
      { value: "published", label: "published" }
    ]
  },

  STEP2_TODO: {
    pricing: ["멤버십 구조 정의", "Free / Plus 상세 혜택 정리", "결제 흐름 연결"],
    account: ["로그인과 회원가입 흐름 설계", "저장된 계산 결과 구조 설계"],
    payments: ["결제 수단 정리", "구독 상태 관리 정책 정리"]
  }
};

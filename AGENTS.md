# DonWorry Agent Rules

이 프로젝트는 항상 Local mode 기준으로 작업한다.

## Core Rules
- 기존 스택, 라우팅, 폴더 구조를 유지한다.
- React, Next, Tailwind로 갈아엎지 않는다. 명시적으로 요청된 경우만 예외로 한다.
- patch-style edits를 우선하고, 전체 rewrite는 지양한다.
- `assets/css/tokens.css`와 [`docs/DESIGN_SYSTEM.md`](/C:/Users/dlsxk/OneDrive/Desktop/도리%20킴/donworry_homepage/docs/DESIGN_SYSTEM.md) 기준을 따른다.
- 모바일 우선으로 설계한다.
- 하드코딩을 최소화하고, 설정값과 콘텐츠는 분리한다.
- 콘텐츠는 `data/content.js` 기준으로 관리한다.
- `resources`와 `calculators`는 분리 유지한다.
- 기본 노출은 `published`만 허용하고, `draft` / `scheduled` 규칙이 있으면 그대로 유지한다.
- placeholder와 helper text는 중복되지 않게 작성한다.
- `예시값 넣기`는 값만 채우고 자동 결과 이동을 하지 않는다.
- 결과 영역 이동은 `결과 보기`를 눌렀을 때만 한다.
- 계산기 상세 페이지에는 항상 계산기 목록으로 돌아가기 링크를 둔다.

## Reference Docs
- 디자인 시스템: [`docs/DESIGN_SYSTEM.md`](/C:/Users/dlsxk/OneDrive/Desktop/도리%20킴/donworry_homepage/docs/DESIGN_SYSTEM.md)
- 제품 구조/정보 구조: [`docs/PRODUCT_RULES.md`](/C:/Users/dlsxk/OneDrive/Desktop/도리%20킴/donworry_homepage/docs/PRODUCT_RULES.md)
- 콘텐츠 운영 규칙: [`docs/CONTENT_RULES.md`](/C:/Users/dlsxk/OneDrive/Desktop/도리%20킴/donworry_homepage/docs/CONTENT_RULES.md)
- 계산기 스펙:
  - [`docs/CALCULATORS/retirement-calculator.md`](/C:/Users/dlsxk/OneDrive/Desktop/도리%20킴/donworry_homepage/docs/CALCULATORS/retirement-calculator.md)
  - [`docs/CALCULATORS/freedom-calculator.md`](/C:/Users/dlsxk/OneDrive/Desktop/도리%20킴/donworry_homepage/docs/CALCULATORS/freedom-calculator.md)
  - [`docs/CALCULATORS/loan-capacity-calculator.md`](/C:/Users/dlsxk/OneDrive/Desktop/도리%20킴/donworry_homepage/docs/CALCULATORS/loan-capacity-calculator.md)

## Completion Checklist
- changed files
- affected pages
- follow-up needed

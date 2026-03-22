# DonWorry Content Rules

## 1. Source of Truth
- 콘텐츠와 계산기 메타데이터는 `data/content.js` 한 곳에서 관리한다.
- 운영자는 가능하면 HTML을 직접 수정하지 않고 `data/content.js` 또는 `admin-helper.html`을 통해 관리한다.
- `admin-helper.html`은 진짜 CMS가 아니라 `content.js` 편집 보조 도구다.

## 2. Data Groups
- `resources`: 자료 라이브러리 항목
- `calculators`: 계산기 허브 항목

두 그룹은 분리 유지한다.

## 3. Minimum Input Fields

### 자료 항목 최소 필드
- 제목
- 카테고리
- 이미지 경로
- 링크
- 상태(`free` / `paid`)
- 공개 상태(`draft` / `scheduled` / `published`)
- 공개 예정일(`publishAt`, 선택)

### 계산기 항목 최소 필드
- 제목
- 카테고리 또는 설명용 분류
- 이미지 또는 미리보기 미디어 경로
- 링크 또는 `pageLink`
- 상태(`free` / `paid`)
- 공개 상태(`draft` / `scheduled` / `published`)
- 공개 예정일(`publishAt`, 선택)

## 4. Recommended Fields

### resources
- `id`
- `title`
- `category`
- `image`
- `link`
- `status`
- `visibility`
- `publishAt`
- `createdAt`
- `ctaLabel`

### calculators
- `id`
- `title`
- `description`
- `category`
- `image`
- `pageLink`
- `status`
- `visibility`
- `publishAt`
- `createdAt`
- `previewMedia`
- `previewText`

## 5. Automatic Rules
- `createdAt`은 자동 생성한다.
- `NEW` 배지는 `published` 상태 항목 중 최신순 상위 4개만 자동 적용한다.
- CTA 문구는 상태에 따라 자동 분기한다.
  - 무료 자료: `자료 보기`
  - 유료 자료: `전체 버전 보기` 또는 `시트 보기`
  - 무료 계산기: `계산기 사용하기`
  - 유료 계산기: `전체 버전 보기`

## 6. Visibility Rules
- `published`: 사이트에 즉시 표시
- `draft`: 사이트에 표시하지 않음
- `scheduled`: `publishAt` 이후에만 표시

정적 사이트 특성상 `scheduled` 항목은 소스 파일에 포함되면 링크나 텍스트가 노출될 수 있다. 민감한 링크는 `draft`로 관리한다.

## 7. Home Exposure Rules
- 홈은 전체 목록이 아니라 큐레이션된 항목만 보여준다.
- 홈에서는 무료/유료 필터를 노출하지 않는다.
- 홈 노출은 `featuredResourceIds`, `calculatorPreviewIds`처럼 별도 큐레이션 키로 제어한다.
- 홈에서는 무료와 유료를 섞어 보여줄 수 있지만, 실제 공개 완료 항목만 노출한다.

## 8. Resources vs Calculators
- 자료는 라이브러리 성격으로 관리한다.
- 계산기는 상세 페이지 진입이 있는 제품형 항목으로 관리한다.
- 계산기와 자료는 같은 느낌의 카드 시스템을 쓰더라도 데이터 그룹은 섞지 않는다.

## 9. admin-helper Usage
- `admin-helper.html`에서 기존 `content.js`를 불러와 수정한다.
- 수정 후 “사이트 반영용 파일 만들기”로 새 `content.js`를 내려받는다.
- 내려받은 파일로 기존 `data/content.js`를 교체한다.
- 서버 저장 기능은 없다.
- 운영 실수 방지를 위해, 실제 공개 전에는 `draft` 또는 `scheduled` 상태를 먼저 사용한다.

## 10. Operational Checklist
- 실제 링크가 있는가
- 상태(`free` / `paid`)가 올바른가
- 공개 상태가 올바른가
- 공개 예정일이 필요한가
- 홈에 큐레이션할지 여부를 따로 정했는가
- 새 항목이 자동 `NEW` 표시 대상인지 확인했는가

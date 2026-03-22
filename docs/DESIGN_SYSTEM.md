# DonWorry Design System

## 1. Brand Core
복잡한 돈 문제를 쉽게 이해하고, 가볍게 시작해, 꾸준히 이어갈 수 있게 만든다.

## 2. Design Principles
1. Make it Effortless
2. Reduce Cognitive Load
3. Show, Don’t Explain
4. Lightweight, Not Cheap
5. Build Trust Through Clarity
6. Encourage Continuity
7. Consistency Over Creativity
8. Calm Financial UX

## 3. Style Interpretation
- border 중심
- 그림자 최소
- 여백 넉넉
- 타이포 계층 명확
- 컬러 포인트 절제
- 제품형 UI지만 부담 없고 친절한 톤
- 설명보다 결과와 행동을 먼저 보여주는 구조

## 4. Color System

### Base Palette
- `GRAY-50` `#F9FAFB`
- `GRAY-100` `#F3F4F6`
- `GRAY-200` `#E5E7EB`
- `GRAY-300` `#D1D5DB`
- `GRAY-400` `#B1B1B1`
- `GRAY-500` `#6B7280`
- `GRAY-600` `#4B5563`
- `GRAY-700` `#374151`
- `GRAY-800` `#1F2937`
- `GRAY-900` `#111827`
- `PRIMARY` `#89A4FF`
- `PRIMARY-600` `#6F8CFF`
- `PRIMARY-700` `#4F6EFF`
- `PRIMARY-800` `#3553D6`
- `PRIMARY-SUBTLE` `rgba(137,164,255,0.12)`
- `PRIMARY-BG` `#EDF4FF`
- `SUCCESS` `#BFFF94`
- `WARNING` `#F59E0B`
- `ERROR` `#EE635C`

### Light Mode
- `--bg: #FFFFFF`
- `--surface: #F9FAFB`
- `--surface-soft: #F9FAFB`
- `--surface-2: #EDF4FF`
- `--text-primary: #2D2D2E`
- `--text-secondary: #4B5563`
- `--text-muted: #B1B1B1`
- `--border: rgba(0,0,0,0.08)`
- `--divider: rgba(0,0,0,0.04)`
- `--primary: #89A4FF`
- `--primary-hover: #6F8CFF`
- `--primary-active: #4F6EFF`
- `--primary-subtle: rgba(137,164,255,0.12)`
- `--cta: #081239`
- `--cta-text: #FFFFFF`
- `--success: #BFFF94`
- `--warning: #F59E0B`
- `--error: #EE635C`

### Dark Mode
- `--bg: #0B0F17`
- `--surface: #121826`
- `--surface-soft: #121826`
- `--surface-2: #1A2235`
- `--text-primary: #E6ECFF`
- `--text-secondary: #AAB3C5`
- `--text-muted: #6B7280`
- `--border: rgba(255,255,255,0.10)`
- `--divider: rgba(255,255,255,0.06)`
- `--primary: #A6BBFF`
- `--primary-hover: #89A4FF`
- `--primary-active: #6F8CFF`
- `--primary-subtle: rgba(166,187,255,0.12)`
- `--cta: #89A4FF`
- `--cta-text: #081239`
- `--success: #9FE870`
- `--warning: #FBBF24`
- `--error: #F87171`

## 5. Typography
- `H1: 40px / 1.2 / 700`
- `H2: 20px / 1.3 / 600`
- `H3: 16px / 1.4 / 600`
- `Body Large: 18px / 1.6 / 500`
- `Body: 16px / 1.6 / 400`
- `Small: 14px / 1.5 / 400`
- `Caption: 12px / 1.4 / 500`

### Rules
- 제목은 짧고 강하게 쓴다.
- 본문은 넉넉한 line-height를 유지한다.
- 본문 기본 텍스트는 16px 이상으로 유지한다.
- 15px 이하 텍스트는 helper, caption, 보조 정보에만 사용한다.
- 숫자 UI는 필요 시 monospace를 보조적으로 사용할 수 있다.

## 6. Spacing
- 기본 스케일: `4 / 8 / 12 / 16 / 20 / 24 / 32 / 40 / 48 / 64`
- 섹션 간격은 모바일에서 더 촘촘하게, 데스크톱에서 더 넉넉하게 유지한다.
- 계산기 UI는 배경보다 간격으로 블록을 구분한다.

## 7. Layout
- 기본 컨테이너: `1100px`
- 기본 그리드: `12 columns`
- 기본 gap: `16px`
- 섹션 패딩:
  - Desktop: `64px` 이상
  - Mobile: `32px` 이상
- 모바일 우선을 기준으로 1열 레이아웃을 먼저 잡고, 데스크톱에서 확장한다.

## 8. Component Rules

### Buttons
- 공통 높이: `44px`
- 작은 버튼: `30~32px`
- radius: `10~12px`
- variant:
  - 기본 버튼
  - ghost 버튼
  - 작은 버튼
  - CTA 버튼
- hover는 과하지 않게, border보다 배경과 미세한 이동으로 반응한다.
- focus-visible은 단일 보더 위주로 처리한다.

### Tabs
- 버튼처럼 보이지 않고 정보 구조처럼 보여야 한다.
- 활성 상태는 글자 두께와 포인트 컬러로 강조한다.
- 하단 보더는 최소화하고, 필요 시 subtle indicator만 허용한다.
- 비활성 상태는 그레이 텍스트를 사용한다.

### Cards
- 기본 상태는 과한 배경과 그림자를 쓰지 않는다.
- 카드 구분은 배경보다 spacing, radius, divider로 처리한다.
- hover는 `translateY(-1px)` 또는 `translateY(-2px)` 정도로 최소화한다.

### Inputs
- 기본 배경은 흰색 또는 배경색과 자연스럽게 이어지는 단색을 사용한다.
- 얇은 border를 기본으로 한다.
- focus 시 이중선처럼 보이지 않도록 `outline`, `box-shadow`, `border`를 정리한다.
- placeholder는 짧고 직관적으로 쓴다.

### Dropdowns
- white background
- thin border
- input과 동일한 radius
- inline SVG chevron 사용 가능
- hover/focus는 과하지 않게 유지한다.

## 9. Motion
- duration: `150~250ms`
- easing: `ease-out`
- hover: 미세한 `translateY`
- reveal: fade + translateY
- 페이지 전환/토글은 과하지 않게
- `prefers-reduced-motion`를 항상 존중한다.

## 10. Accessibility
- AA 대비 이상 유지
- 본문 16px 이상 유지
- 최소 클릭 영역 44px 권장
- `focus-visible` 지원
- 키보드 이동 가능
- 모바일에서 hover가 없다는 점을 고려
- 색상만으로 상태를 전달하지 않는다.

## 11. Calculator UI Rules
- 계산기 전체 외곽 배경은 두지 않는다.
- 입력 영역 / 결과 영역 / 설명 영역만 논리적 블록으로 구분한다.
- 입력 → 결과 → 설명 순서를 유지한다.
- 결과가 먼저 눈에 들어오고, 설명은 그 다음에 보이게 한다.
- placeholder와 helper text는 중복하지 않는다.
- `예시값 넣기`는 값만 채우고 자동 스크롤하지 않는다.
- `결과 보기`를 눌렀을 때만 결과 영역으로 이동한다.
- 계산기 상세 페이지에는 항상 목록으로 돌아가기 링크를 둔다.

## 12. Content Visibility Rules
- 기본 노출은 `published`만 허용한다.
- `draft`는 표시하지 않는다.
- `scheduled`는 `publishAt` 이후에만 표시한다.
- 홈은 큐레이션 노출만 담당하고, 전체 탐색은 내부 목록 페이지에서 한다.
- 준비중 배지는 현재 사용하지 않는다.

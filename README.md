# DonWorry 정적 웹사이트

돈워리(DonWorry)는 생활 재무 초보를 위한 꿀팁 라이브러리와 계산기 허브를 담은 가벼운 정적 웹사이트입니다.

## 파일 구조

- `index.html`
- `tips.html`
- `calculators.html`
- `pricing.html`
- `contact.html`
- `assets/css/styles.css`
- `assets/js/main.js`
- `assets/js/animations.js`
- `assets/js/theme.js`
- `data/content.js`

## 실행 방법

1. 프로젝트 폴더에서 `index.html`을 직접 엽니다.
2. 또는 정적 서버가 있다면 프로젝트 루트를 서비스합니다.
3. 콘텐츠 수정은 `data/content.js` 파일만 바꾸면 됩니다.

## 콘텐츠 수정

- 사이트 이름, 문구, 메뉴: `data/content.js`
- 카테고리, 꿀팁 더미 데이터: `data/content.js`
- 계산기 입력 항목과 설명: `data/content.js`
- 요금제와 문의 정보: `data/content.js`

## GitHub Pages 배포 방법

1. 이 프로젝트를 GitHub 저장소에 올립니다.
2. 저장소의 `Settings`로 이동합니다.
3. `Pages` 메뉴를 엽니다.
4. `Build and deployment`에서 `Deploy from a branch`를 선택합니다.
5. 브랜치를 `main` 또는 원하는 배포 브랜치로 선택합니다.
6. 폴더는 `/ (root)`를 선택합니다.
7. 저장 후 잠시 기다리면 GitHub Pages 주소가 생성됩니다.

## 주의

- 외부 폰트, 외부 라이브러리, 프레임워크를 사용하지 않았습니다.
- 다크모드 기본 설정과 토글은 로컬스토리지에 저장됩니다.
- 계산기 결과와 콘텐츠는 일반적인 생활 재무 참고 정보이며 투자 권유가 아닙니다.

# Zoom 회의 만들기

Cloudflare Pages에 배포할 수 있는 간단한 Zoom 회의 생성 웹 애플리케이션입니다.

## 기능

- 메인 페이지에서 "회의 만들기" 버튼 클릭
- Zoom API를 통해 즉시 회의 생성
- 생성된 회의 URL 표시 및 링크 제공

## 배포 방법

### 1. GitHub에 프로젝트 푸시

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin <your-github-repo-url>
git push -u origin main
```

### 2. Cloudflare Pages 설정

1. [Cloudflare Dashboard](https://dash.cloudflare.com/)에 로그인
2. Pages 섹션으로 이동
3. "Create a project" 클릭
4. GitHub 저장소 연결
5. 빌드 설정:
   - **Framework preset**: None
   - **Build command**: (비워두기)
   - **Build output directory**: (비워두기)

### 3. 환경 변수 설정

Cloudflare Pages 프로젝트 설정에서 다음 환경 변수를 추가하세요:

- `ZOOM_ACCOUNT_ID`: Zoom Account ID
- `ZOOM_CLIENT_ID`: Zoom OAuth App의 Client ID
- `ZOOM_CLIENT_SECRET`: Zoom OAuth App의 Client Secret

### 4. Zoom API 설정

1. [Zoom Marketplace](https://marketplace.zoom.us/)에 로그인
2. "Develop" > "Build App" 클릭
3. "Server-to-Server OAuth" 앱 타입 선택
4. 앱 정보 입력 후 생성
5. Account ID, Client ID, Client Secret을 복사하여 Cloudflare Pages 환경 변수에 설정
6. 앱 활성화 및 필요한 권한(Scopes) 설정:
   - `meeting:write:admin` - 회의 생성 권한
   - `user:read:admin` - 사용자 정보 읽기 권한

## 로컬 개발

Cloudflare Pages Functions는 로컬에서 테스트하기 위해 Wrangler가 필요합니다:

```bash
npm install -g wrangler
wrangler pages dev
```

## 프로젝트 구조

```
.
├── index.html              # 메인 페이지
├── style.css              # 스타일시트
├── script.js              # 프론트엔드 JavaScript
├── functions/
│   └── api/
│       └── create-meeting.js  # Cloudflare Pages Function (Zoom API 연동)
├── .gitignore
└── README.md
```

## 주의사항

- Server-to-Server OAuth 방식을 사용하여 안전하게 Zoom API를 호출합니다.
- Account ID, Client ID, Client Secret은 절대 클라이언트 코드에 노출하지 마세요.
- Cloudflare Pages Functions를 통해 서버리스 함수로 API 호출을 처리합니다.
- Access Token은 자동으로 획득되며, 필요시 캐싱을 고려할 수 있습니다.

## 라이선스

MIT


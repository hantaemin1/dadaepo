# 다대포특별시 · PWA (설치형 웹앱)

`../game-dadaepo/` 의 게임을 **홈 화면에 앱 아이콘으로 설치**할 수 있는 PWA로 패키징한 폴더입니다.
원본 폴더는 건드리지 않고, 이 폴더만 통째로 웹에 올리면 됩니다.

```
index.html                게임 본체 (원본 + PWA head 태그·서비스워커 등록 주입)
manifest.webmanifest      앱 이름·아이콘·standalone(주소창 없는 전체화면) 설정
sw.js                     서비스 워커 (오프라인 실행 / 재방문 즉시 로딩)
icon-192.png              192×192 아이콘
icon-512.png              512×512 아이콘
icon-512-maskable.png     안드로이드 마스크(원·스쿼클) 대응 512 아이콘
apple-touch-icon.png      iOS 홈 화면 아이콘 180×180
assets/                   게임 이미지 18개 (원본 그대로 복사)
build_pwa.py              원본 → 이 폴더로 다시 패키징하는 스크립트
test_pwa.py               실제 브라우저 검증 스크립트
.nojekyll                 GitHub Pages Jekyll 처리 생략
```

## 배포 (GitHub Pages)

1. 이 폴더의 **내용물 전체**를 새 저장소 루트에 올린다(`index.html` 이 저장소 최상위에 오게).
2. 저장소 → Settings → Pages → Source: `Deploy from a branch` → Branch `main`, Folder `/ (root)` → Save.
3. 1~2분 뒤 `https://<아이디>.github.io/<레포명>/` 로 접속.

모든 경로가 상대경로(`./`)라서 **저장소 이름이 무엇이든** `/레포명/` 하위에서 그대로 동작합니다.
Netlify·Vercel·Cloudflare Pages 에 폴더를 드래그해도 동일하게 동작합니다.

> PWA 설치(홈 화면 추가)는 **HTTPS** 에서만 동작합니다. `http://` 로 열면 그냥 웹사이트로 뜹니다.
> GitHub Pages·Netlify 등은 기본이 HTTPS라 따로 설정할 것이 없습니다.

## 폰에 앱으로 설치

- **안드로이드(Chrome)**: 주소창 오른쪽 `⋮` → **앱 설치** / **홈 화면에 추가** → 설치.
  설치되면 주소창 없이 전체화면으로 뜨고, 앱 서랍에 다대포특별시 아이콘이 생깁니다.
- **아이폰(Safari)**: 공유 버튼 → **홈 화면에 추가**.
  (iOS는 Safari로 열어야만 홈 화면 추가가 됩니다. Chrome for iOS 는 안 됨)
- 한 번 접속한 뒤에는 **비행기 모드/오프라인에서도 실행**됩니다(서비스 워커 캐시).
  저장 데이터는 브라우저 localStorage 라서 앱을 지우면 같이 지워집니다.

## 게임을 고친 뒤 다시 패키징

```bash
cd work/game-dadaepo && python3 build.py        # 원본 빌드 (index.html 갱신)
cd ../game-dadaepo-pwa && python3 build_pwa.py  # PWA 폴더로 복사 + 주입 + 아이콘 + sw.js 재생성
```

`build_pwa.py` 는 몇 번을 돌려도 같은 결과가 나옵니다(주입부에 `PWA:begin/end` 마커를 써서 중복 주입 없음).
`assets/` 에 이미지가 늘거나 줄면 `sw.js` 프리캐시 목록이 자동으로 다시 만들어집니다.

**업데이트가 폰에 안 보일 때**: `sw.js` 의 `VERSION` 을 `v2`, `v3` … 로 올리고 다시 올리면
이전 캐시가 지워지고 새 파일로 갈아끼워집니다. (`sw.js` 의 `const VERSION = 'v1';`)

## 검증

```bash
cd work/game-dadaepo-pwa && python3 test_pwa.py
```

로컬 서버를 띄우고 Chromium(Playwright)으로 **서브패스 URL**(`/game-dadaepo-pwa/`)에서 실제 로드해
콘솔 에러, manifest 인식, 서비스 워커 등록, 프리캐시, 이미지 로드, 오프라인 재접속까지 확인합니다.

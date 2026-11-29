# 페이지 사이, 우리의 시간

독서회에서 함께 읽은 18권을 모아 보는 반응형 웹사이트입니다. React와 Vite로 만들었고, 투표 결과는 Firebase Firestore에서 실시간으로 읽습니다.

## 내 PC에서 미리보기

1. Node.js를 설치합니다. [nodejs.org](https://nodejs.org/)에 접속해 LTS 버전을 내려받고 설치하세요. 설치 중에는 기본 설정을 그대로 선택하면 됩니다.
2. 이 프로젝트 폴더를 엽니다. 파일 탐색기에서 폴더 안 빈 곳을 마우스 오른쪽 버튼으로 누르고 **터미널에서 열기**를 선택합니다.
3. PowerShell을 사용 중이라면 아래처럼 `npm.cmd`를 입력하고 Enter를 누릅니다. (`npm`만 입력하면 PowerShell 보안 설정 때문에 실행이 막힐 수 있습니다.) 필요한 프로그램을 한 번 내려받는 단계입니다.

   ```bash
   npm.cmd install
   ```

4. 설치가 끝나면 다음 명령을 입력합니다.

   ```bash
   npm.cmd run dev
   ```

5. 터미널에 표시된 `http://localhost:5173` 주소를 Ctrl 키를 누른 채 클릭하거나, 브라우저 주소창에 복사해 엽니다.
6. 미리보기를 끝낼 때는 터미널을 클릭한 뒤 `Ctrl + C`를 누릅니다.

## 표지 이미지 바꾸기

`src/books.js` 파일을 메모장이나 VS Code로 엽니다. 원하는 책의 `cover` 값에 이미지 주소를 붙여 넣으세요. 현재 요청하신 표지 주소가 입력되어 있습니다. 주소가 비어 있거나 이미지 서버에서 불러오지 못하면 자체 디자인 카드가 표시됩니다. 실제 표지는 원본 비율을 유지해 잘리거나 늘어나지 않게 표시합니다.

```js
{ id: 'mickey7', date: '2025-02', title: '미키7', author: '에드워드 애슈턴', cover: 'https://이미지주소.jpg' },
```

이미지 주소가 비어 있으면 기본 플레이스홀더가 표시됩니다. 직접 넣는 이미지는 인터넷에서 접속 가능한 이미지 주소여야 합니다.

## Firebase 투표 설정

Firebase 설정은 `src/firebase.js`에 이미 입력되어 있습니다. 이 설정은 웹사이트 코드에 들어가는 공개 식별 정보입니다. 아래 규칙이 무단 수정·삭제를 제한합니다.

1. [Firebase Console](https://console.firebase.google.com/)에서 `reading-8c6af` 프로젝트를 엽니다.
2. **빌드 → Firestore Database**로 들어갑니다. 아직 데이터베이스가 없다면 **데이터베이스 만들기**를 누르고, 위치를 선택해 생성합니다.
3. Firestore의 **규칙** 탭으로 이동합니다.
4. 이 프로젝트의 `firestore.rules` 파일 내용을 전부 복사해 규칙 편집기에 붙여 넣고 **게시**를 누릅니다.
5. 웹사이트의 투표 섹션에서 투표해 결과가 표시되는지 확인합니다. 컬렉션 `readingVotes`는 첫 투표 때 자동으로 만들어집니다.

투표 횟수에는 제한이 없습니다. 같은 브라우저에서 같은 책에 반복 투표하거나, 투표할 때마다 다른 책을 골라도 됩니다. 각 투표는 Firestore에 별도 기록으로 저장되고 결과에 실시간 반영됩니다.

## 타임라인 배경음악 넣기

원하는 MP3 파일을 프로젝트의 `public` 폴더에 `bgm.mp3`라는 이름으로 넣으면 타임라인 재생과 함께 반복 재생됩니다. 음악 파일 없이도 타임라인은 정상 작동합니다. 다른 파일명이나 경로를 사용하려면 `src/bgm.js`의 `BGM_SOURCE` 값을 바꾸세요. 브라우저에서 다른 탭으로 이동하면 타임라인과 음악이 함께 멈춥니다.

## GitHub에 올리기

GitHub 계정이 없다면 [github.com](https://github.com/)에서 가입합니다. GitHub에서 **New repository**를 눌러 저장소를 만들고 이름을 `reading-club-retrospective`처럼 정하세요. 처음에는 **README, .gitignore 파일을 추가하지 않는 빈 저장소**로 만들면 편합니다.

프로젝트 폴더에서 터미널을 열고, 아래 명령을 한 줄씩 실행합니다. `내-GitHub-이름`은 본인의 GitHub 사용자 이름으로 바꾸세요.

```bash
git init
git add .
git commit -m "독서회 회고 웹페이지 만들기"
git branch -M main
git remote add origin https://github.com/내-GitHub-이름/reading-club-retrospective.git
git push -u origin main
```

GitHub 로그인 창이 뜨면 로그인합니다. `git`을 찾을 수 없다는 메시지가 나오면 [Git for Windows](https://git-scm.com/download/win)를 설치한 뒤 터미널을 닫았다 다시 열고 명령을 실행하세요.

## Vercel에 배포하기

1. [vercel.com](https://vercel.com/)에서 **Sign Up**을 누르고 GitHub 계정으로 가입 또는 로그인합니다.
2. **Add New → Project**를 누릅니다.
3. 방금 만든 `reading-club-retrospective` 저장소 옆의 **Import**를 누릅니다.
4. 설정 화면은 기본값 그대로 두고 **Deploy**를 누릅니다. Vercel이 자동으로 사이트를 만들고 인터넷 주소를 보여줍니다.
5. 이후 코드를 바꾸고 위의 GitHub 명령(`git add .`, `git commit ...`, `git push`)을 실행하면 Vercel 사이트도 자동으로 갱신됩니다.

## 확인 명령

배포 전에 빌드가 되는지 확인하려면 다음을 실행합니다.

```bash
npm.cmd run build
```

완성 파일은 `dist` 폴더에 생깁니다. 이 폴더는 GitHub에 올릴 필요가 없습니다.

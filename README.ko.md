<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme-header-dark.svg">
    <img src="docs/assets/readme-header-light.svg" alt="System Design Coach. 시스템을 그리면, Claude가 빨간 펜으로 표시합니다." width="640">
  </picture>
</p>

<p align="center">
  <a href="SKILL.md"><img alt="Claude Code skill" src="https://img.shields.io/badge/claude_code-skill-FFC94D?style=for-the-badge&labelColor=0B0B0C"></a>
  <a href="scripts/server.py"><img alt="Python 3.8+" src="https://img.shields.io/badge/python-3.8+-3A78FF?style=for-the-badge&logo=python&logoColor=white&labelColor=0B0B0C"></a>
  <a href="#development"><img alt="No dependencies" src="https://img.shields.io/badge/dependencies-none-3DDC97?style=for-the-badge&labelColor=0B0B0C"></a>
  <a href="assets/board/"><img alt="No build step" src="https://img.shields.io/badge/build_step-none-FF5A5F?style=for-the-badge&labelColor=0B0B0C"></a>
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-8FA6C1?style=for-the-badge&labelColor=0B0B0C"></a>
</p>

<p align="center"><a href="README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <b>한국어</b> · <a href="README.fr.md">Français</a> · <a href="README.es.md">Español</a> · <a href="README.hi.md">हिन्दी</a></p>

# System Design Coach

**실시간 화이트보드가 있는 시스템 디자인 코치. Claude Code 스킬로 동작합니다.**

브라우저 캔버스에 아키텍처를 그리면, Claude가 이를 구조화된 JSON으로 읽고 평가 기준에 따라 리뷰한 뒤 피드백을 보드에 다시 적어 줍니다. 컴포넌트에 붙는 코멘트, 문제 부분을 감싸는 빨간 펜 동그라미, 1–4점 점수표, 그리고 미리 보고(초록은 추가, 빨강은 삭제) 클릭 한 번으로 적용할 수 있는 수정 제안입니다. 적용한 내용은 되돌릴 수 있습니다.

**먼저 그리고, 그다음에 물어보세요.** 코치는 그리려고 했던 것이 아니라 보드에 실제로 그려진 것을 리뷰합니다. 설계를 확정하고 빨간 펜을 받아들일수록 효과가 큽니다. 적어 넣은 내용(용량 추정, API, 데이터 모델)이 많을수록 리뷰가 날카로워집니다.

[빠른 시작](#quick-start) · [아이디어](#the-idea) · [보드](#the-board) · [동작 방식](#how-it-works) ·
[문제 모음](#problem-bank) · [보안](#security) · [로드맵](#roadmap) · [변경 기록](CHANGELOG.md)

> 초기 버전입니다. **보드는 로컬**인 `127.0.0.1`에서 실행되며, 모든 세션을 일반 JSON 파일로 `~/.system-design-coach/`에 저장합니다. 보드, 문제 모음, 리뷰 형식은 앞으로도 바뀔 수 있습니다.

<p align="center">
  <img src="docs/assets/board-review.png" width="900" alt="블루프린트 보드에서 URL 단축 서비스 설계를 리뷰하는 중. 링크 데이터베이스에 빨간 동그라미와 문제 배지가 있고, 제안된 Redis 캐시가 초록 점선으로 미리 보이며, 삭제될 데이터베이스 직접 연결이 빨간색으로 표시됨. 오른쪽 코치 패널에는 리뷰, 다음 단계, 다섯 줄짜리 점수표가 보임.">
  <br>
  <sub>리뷰 진행 중: 빨간 펜 한 곳, 질문 하나, 잘한 점 두 가지, 점수표, 미리 보는 캐시 제안.</sub>
</p>

<a id="news"></a>
## 소식

- **[2026.12]** 첫 공개 릴리스: 학습 모드와 면접 모드, 빨간 펜 표시, 클릭 한 번으로 적용하는 수정 제안, 클라우드 보기.

<a id="install"></a>
## 설치

Claude Code가 실행되는 곳이면 어디서든 동작합니다(**macOS, Linux, Windows**). [Claude Code](https://claude.com/claude-code), Python 3.8 이상, 브라우저만 있으면 됩니다. Python 표준 라이브러리만 사용하므로 npm도, 빌드 과정도 필요 없습니다.

Claude Code의 skills 폴더에 클론하세요:

```bash
git clone https://github.com/kb019/system-design-coach.git ~/.claude/skills/system-design-coach
```

나중에 업데이트하려면:

```bash
git -C ~/.claude/skills/system-design-coach pull
```

<a id="uninstall"></a>
### 제거

Claude에게 **"system design coach 제거해 줘"** 라고 말하세요. 저장된 세션과 진행 기록을 남길지 삭제할지 먼저 물어본 뒤, 실행 중인 보드를 멈추고 스킬을 제거합니다. 직접 실행할 수도 있습니다:

```bash
python3 ~/.claude/skills/system-design-coach/scripts/uninstall.py                    # 물어봄
python3 ~/.claude/skills/system-design-coach/scripts/uninstall.py --delete-sessions  # 또는 --keep-sessions
```

세션은 스킬 폴더 밖의 `~/.system-design-coach/`에 있으므로, 스킬 폴더를 직접 지워도 세션은 남습니다. 클론 대신 링크로 설치했다면 제거할 때 링크만 지워집니다.

<a id="quick-start"></a>
## 빠른 시작

<a id="start-a-session"></a>
### 세션 시작하기

아무 곳에서나 Claude Code를 실행하고 이렇게 요청하세요:

```text
> 시스템 디자인 모의 면접 해 줘
> URL 단축 서비스 설계를 연습하고 싶어, 미드 레벨로
> 지금 그릴 알림 서비스 아키텍처를 리뷰해 줘
```

Claude가 문제, 레벨(주니어부터 스태프까지), 모드를 함께 정하고, `http://127.0.0.1:8765`에서 보드를 연 뒤 기다립니다. 예전에 연습한 적이 있다면 진행 기록을 읽고 약한 부분 쪽으로 이끌어 줍니다.

<a id="draw-and-submit"></a>
### 그리고 제출하기

아래쪽 독에서 컴포넌트를 위로 끌어오고(또는 보드를 더블 클릭), 컴포넌트 오른쪽 끝의 노란 점에서 끌어 연결하고, 더블 클릭으로 이름을 바꿉니다. 요구 사항, 용량 추정, API, 데이터 모델은 **Notes**(메모) 탭에 적습니다. 그다음 세 버튼 중 하나를 누르세요:

| 버튼 | 받는 것 |
|---|---|
| **Hint**(힌트) | 힌트 단계에 따른 한 번의 귀띔. 점수도 정답도 없음. |
| **Request review**(리뷰 요청) | 지금 단계에 맞춘 코멘트, 빨간 펜, 점수, 수정 제안. |
| **Finish**(마치기) | 최종 점수표, 강점, 다음에 공부할 세 가지, 참고 구성도. |

버튼 옆 메시지 칸에 질문을 쓰거나, 평소처럼 터미널에서 Claude와 대화해도 됩니다.

<a id="the-idea"></a>
## 아이디어

시스템 디자인 연습은 대개 읽기만 하는 글이거나 화상 통화로 하는 모의 면접이고, 피드백은 끝난 뒤에 글 한 덩어리로 옵니다. 시니어 엔지니어와 화이트보드 앞에서 하는 리뷰가 더 효과적입니다. 잘못된 박스를 짚고, 왜 거기 있는지 묻고, 바로 옆에 고친 모습을 그려 주니까요. **이 스킬이 하는 일이 바로 그 리뷰입니다.** Claude는 다이어그램을 이미지가 아니라 데이터로 읽기 때문에, 모든 코멘트는 실제 컴포넌트나 연결에 붙고, 모든 수정은 다이어그램에 대한 편집이라 미리 보고, 적용하거나 무시할 수 있습니다.

| | 흔한 연습 방식 | System Design Coach |
|---|---|---|
| 피드백 위치 | 마지막에 적힌 글 한 덩어리 | 해당 컴포넌트에 붙고, 문제에는 빨간 동그라미 |
| 수정 | "큐를 추가해야 합니다" | 미리 볼 수 있는 변경(초록은 추가, 빨강은 삭제), 클릭 한 번으로 적용, 되돌리기 가능 |
| 채점 | 감에 의존 | 여덟 가지 기준으로 1–4점, 점수별 기준 포함 |
| 코칭 방식 | 한 가지로 고정 | **학습 모드**는 설명보다 질문을 먼저 하고 힌트를 줌. **면접 모드**는 면접관처럼 파고들고 제안은 끝까지 아껴 둠 |
| 꾸준한 성장 | 매번 처음부터 | `progress.md`에 점수와 약점을 기록하고, 다음 세션에서 집중적으로 다룸 |

<a id="the-board"></a>
## 보드

보드는 흔한 다이어그램 편집기가 아니라 기술 도면처럼 보이도록 디자인했습니다. 제도용 파란색의 **blueprint**(블루프린트) 테마, 이동과 확대가 되는 격자, 선 아이콘이 들어간 흰 종이 타일, 곡선 연결선. 비동기 연결은 흐르는 점선으로 움직입니다. 노란색은 선택, 빨간색은 빨간 펜 표시입니다.

<p align="center">
  <img src="docs/assets/board-paper.png" width="900" alt="같은 설계를 밝은 페이퍼 테마로 표시. Brief 탭이 열려 있고 문제, 기능 요구 사항, 비기능 요구 사항, 규모, 범위 밖, 면접 단계 체크리스트가 보임.">
  <br>
  <sub>페이퍼 테마. 문제 설명과 면접 단계 체크리스트.</sub>
</p>

- **표제란.** 프로젝트, 리비전, 날짜, 타이머, 리뷰어, 상태(Draft 초안, In review 리뷰 중, Redlined 빨간 펜 있음, Approved 승인). 공학 도면의 표제란과 같습니다.
- **컴포넌트 독.** 18가지 유형: 클라이언트, 모바일, DNS, CDN, 로드 밸런서, API 게이트웨이, 서비스, 워커, 크론, 캐시, SQL, NoSQL, 오브젝트 스토리지, 검색, 큐, 스트림, 외부 서비스, 메모.
- **코치 패널.** **Brief**(문제와 면접 단계 체크리스트), **Notes**(메모), **Selected**(선택 항목), **Coach**(피드백), 그리고 요청할 때만 나타나는 **Cloud**(클라우드).
- **접근성.** 어디서나 키보드 포커스, 44 px 터치 영역, `prefers-reduced-motion`이 켜져 있으면 움직임 없음.

<a id="cloud-view"></a>
### 클라우드 보기

<p align="center">
  <img src="docs/assets/board-cloud.png" width="900" alt="AWS로 전환한 설계. 각 컴포넌트가 Application Load Balancer, ECS Fargate, Aurora PostgreSQL, SQS, Lambda 같은 AWS 서비스 이름으로 바뀌고 원래 이름은 아래에 표시됨. Cloud 탭은 AWS, Google Cloud, Azure의 월 예상 비용을 비교하고 서비스별 비용을 나열하며, Aurora에 빨간 펜이 있음.">
  <br>
  <sub>같은 설계를 AWS에서. Google Cloud, Azure와 비교.</sub>
</p>

이 설계를 AWS, Google Cloud, Azure에서 돌리면 어떨지 물어보면 보드 위에 전환 스위치가 나타납니다. 각 컴포넌트가 해당 클라우드의 관리형 서비스 이름으로 바뀌고, 대략적인 월 비용, 비교 막대, 그 클라우드에 특화된 빨간 펜 표시가 함께 나옵니다. Claude는 저장소에 시작용 인프라 코드(기본은 Terraform)를 작성해 줄 수도 있습니다. **요청하지 않는 한 클라우드 리소스를 절대 만들지 않습니다.**

<a id="how-it-works"></a>
## 동작 방식

```text
 browser canvas ──autosave──▶ draft.json
       │                                       wait_for_submission.py
       └──Hint / Review / Finish──▶ submission.json ─────────────▶ Claude reads the diagram as text
                                                                         │
       canvas polls every 2 s ◀────────── review.json ◀──validate── Claude writes the review
```

`scripts/server.py`가 `127.0.0.1`에서 캔버스와 작은 JSON API를 제공합니다. 모든 세션은 `~/.system-design-coach/<날짜>-<이름>/`에 있는 일반 JSON 파일 폴더라서, 언제든 읽고, 비교하고, 보관할 수 있습니다.

| 파일 | 작성 주체 | 내용 |
|---|---|---|
| `problem.json` | Claude | 문제 설명: 요구 사항, 규모, 제한 시간 |
| `draft.json` | 캔버스 | 작업 중인 그림, 자동 저장 |
| `submission.json` | 캔버스 | Hint, Review, Finish를 누를 때마다의 제출. 버전이 매겨지고 모든 버전이 `history/`에 저장됨 |
| `review.json` | Claude | 주석, 점수, 수정 제안, 마지막에는 참고 구성도 |
| `cloud.json` | Claude | 선택 사항: 클라우드별 서비스 매핑, 비용, 주석 |
| `progress.md` | Claude | Finish 후 작성: 이번 세션의 점수, 약점, 다음에 연습할 것 |

Claude가 리뷰하기 전에 `wait_for_submission.py`가 간단한 휴리스틱 검사를 합니다. 고립된 컴포넌트, 클라이언트에서 데이터베이스로의 직접 연결, 어디서도 도달할 수 없는 컴포넌트, 복제 언급이 없는 데이터베이스 등입니다. Claude는 이를 결론이 아니라 확인할 단서로 다룹니다. 리뷰를 작성한 뒤에는 `validate_review.py`가 모든 ID, 심각도, 점수, 변경 작업을 확인한 다음에야 보드에 표시됩니다.

<a id="rubric"></a>
### 평가 기준

각 리뷰는 여덟 가지 기준을 1점(없음)부터 4점(탁월)까지 채점합니다: 요구 사항과 범위, 용량 추정, API와 데이터 모델, 상위 수준 아키텍처, 확장성, 신뢰성, 데이터와 일관성, 트레이드오프와 설명. 기대치는 레벨에 맞춥니다. 주니어는 처음부터 끝까지 동작하는 경로면 충분하지만, 시니어는 병목, 장애 상황, 일관성 선택까지 다뤄야 합니다. 전체 평가 기준, 흔한 실수, 힌트 단계는 [references/rubric.md](references/rubric.md)에 있습니다.

<a id="problem-bank"></a>
## 문제 모음

| 문제 | 레벨 |
|---|---|
| URL 단축 서비스 | 주니어, 미드 |
| 레이트 리미터 | 미드 |
| 알림 시스템 | 미드 |
| 검색어 자동 완성 | 미드 |
| 채팅 / 메시징 | 미드, 시니어 |
| 뉴스 피드 | 미드, 시니어 |
| 웹 크롤러 | 미드, 시니어 |
| 티켓 예매 / 호텔 예약 | 미드, 시니어 |
| 동영상 플랫폼(YouTube 같은) | 시니어 |
| 차량 호출(Uber 같은) | 시니어 |
| 분산 키-값 저장소 | 시니어 |
| 직접 가져온 문제 | 모두 |

각 문제에는 규모 수치와 좋은 답이 다뤄야 할 내용이 적혀 있습니다: [references/problems.md](references/problems.md).

<a id="security"></a>
## 보안

보드는 로컬 도구입니다. `127.0.0.1`에만 바인딩하고, 자기 세션 파일만 읽고 씁니다.

- `Host` 헤더가 로컬이 아닌 요청은 거부해, 다른 웹사이트의 DNS 리바인딩 공격을 막습니다.
- 세션 데이터는 내 컴퓨터의 `~/.system-design-coach/`에 남습니다. 다이어그램이 Claude에게 전달되는 방식은 Claude Code 대화의 다른 내용과 같습니다.
- 텔레메트리가 없습니다. 캔버스는 Google Fonts에서 글꼴(IBM Plex)만 불러오고, 그 밖의 외부 요청은 하지 않습니다.
- 클라우드 보기에서 Claude는 요청할 때만 저장소에 시작용 코드를 쓰며, 클라우드 리소스를 스스로 만들거나 바꾸지 않습니다.

취약점 신고는 [SECURITY.md](SECURITY.md)를 참고하세요.

<a id="development"></a>
## 개발

```bash
git clone https://github.com/kb019/system-design-coach.git && cd system-design-coach
python3 scripts/server.py --dir /tmp/sdc-test --open                   # 임시 폴더로 보드 열기
python3 scripts/wait_for_submission.py --dir /tmp/sdc-test --current   # 현재 초안을 텍스트로 출력
python3 scripts/validate_review.py --dir /tmp/sdc-test                 # 직접 쓴 review.json 확인
python3 scripts/server.py --dir /tmp/sdc-test --stop
```

| 경로 | 역할 |
|---|---|
| `SKILL.md` | Claude가 세션을 진행할 때 따르는 지침 |
| `assets/board/` | 보드: `index.html`, `css/`의 스타일, `js/`의 스크립트(안의 README 참고) |
| `scripts/server.py` | 로컬 서버와 JSON API |
| `scripts/wait_for_submission.py` | 제출을 기다렸다가 텍스트로 출력 |
| `scripts/validate_review.py` | `review.json` 검사 |
| `scripts/sdlib.py` | 공용 함수와 컴포넌트 유형 목록 |
| `scripts/uninstall.py` | 저장된 세션을 남기거나 지운 뒤 스킬 제거 |
| `references/` | 평가 기준, 문제 모음, `review.json`과 `cloud.json` 형식 |

보드 변경을 테스트하려면 Playwright(헤드리스 Chromium)로 캔버스를 조작하고, 세션 폴더에 예시 `review.json`을 쓰고, 두 테마의 스크린샷을 찍은 뒤 페이지에 오류가 없는지 확인하세요. 컴포넌트 유형을 추가할 때는 `scripts/sdlib.py`의 `NODE_TYPES`와 `assets/board/js/catalog.js`의 `TYPES` 양쪽에 추가해야 합니다. 두 목록은 항상 같아야 합니다.

<a id="roadmap"></a>
## 로드맵

- **저장소 모드.** Claude가 실제 코드베이스를 다이어그램으로 만들고, 모든 컴포넌트에 `file:line` 참조를 답니다. 내가 기억만으로 시스템을 그리면, Claude가 코드와 다른 부분에 빨간 펜을 칩니다.
- **실제 클라우드 가격.** 대략적인 추정 대신 AWS Pricing MCP 서버나 Infracost를 사용합니다.

<a id="contributing"></a>
## 기여하기

새 연습 문제를 포함해 이슈와 풀 리퀘스트를 환영합니다. 환경 설정, 기본 규칙, 변경 테스트 방법은 [CONTRIBUTING.md](CONTRIBUTING.md)(영어)를 참고하세요. 보안 문제를 비공개로 신고하려면 [SECURITY.md](SECURITY.md)를 참고하세요.

<a id="license"></a>
## 라이선스

MIT. [LICENSE](LICENSE)를 참고하세요.

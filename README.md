# project-soldesk

Spring Boot + React + FastAPI로 만든 게시판·챗봇 웹입니다.
Docker Compose로 한 번에 띄우고, Jenkins로 CI/CD를 붙이는 실습에 사용합니다.

## 구성

```
브라우저 → localhost:3000 (nginx)
            ├ /        → React 화면
            ├ /api/... → backend  (Spring Boot, 8080) → mysql (3306)
            └ /ai/...  → python   (FastAPI, 8000)    → LLM (Ollama 또는 OpenAI)
```

| 폴더 | 내용 | 기술 |
|---|---|---|
| `backend/` | 회원·게시판 REST API, 로그인 | Java 17, Spring Boot 4, Gradle, Spring Security, JPA |
| `frontend/` | 화면 7개 + nginx 설정 | React, Vite, React Router |
| `python/` | 챗봇 API | Python 3.12, FastAPI, LangChain |
| `docker-compose.yml` | 4개 컨테이너를 한 번에 실행 | MySQL 8.4 |

### 화면

| 주소 | 화면 | 로그인 필요 |
|---|---|---|
| `/` | 메인 (최근 글 5개) | |
| `/login` | 로그인 | |
| `/signup` | 회원가입 | |
| `/boards` | 게시글 목록 (10개씩 페이지) | |
| `/boards/:id` | 게시글 상세 (작성자는 삭제 가능) | |
| `/boards/write` | 글쓰기 | ✔ |
| `/chat` | 챗봇 | |

### 테이블

```
member: id, username(로그인 아이디, UNIQUE), password(BCrypt), nickname, role, created_at
board : id, title, content, member_id(→ member.id), view_count, created_at, updated_at
```
테이블은 JPA가 자동으로 만듭니다 (`ddl-auto: update`).

## 실행 방법

준비물: Docker Desktop

```
copy .env.example .env
docker compose up -d --build
```

1. `.env`를 열어 값을 채웁니다. 챗봇을 쓰려면 `OLLAMA_BASE_URL`, `OLLAMA_MODEL`을 GPU 서버에 맞게 바꿉니다.
2. 처음 빌드는 Gradle·npm·pip 라이브러리를 내려받느라 몇 분 걸립니다.
3. 브라우저에서 http://localhost:3000 에 접속합니다.

상태 확인과 종료:

```
docker compose ps              # 4개 모두 Up 인지 확인
docker compose logs -f backend # 백엔드 로그 보기
docker compose down            # 종료 (데이터는 남음)
docker compose down -v         # 종료 + DB 데이터까지 삭제
```

## 챗봇 LLM 바꾸기 (Ollama ↔ GPT)

`.env`의 `LLM_PROVIDER` 값만 바꾸고 python 컨테이너를 다시 띄웁니다.

```
LLM_PROVIDER=openai
OPENAI_API_KEY=sk-...
OPENAI_MODEL=사용할 모델 이름
```
```
docker compose up -d python
```

LLM 서버가 꺼져 있어도 게시판은 정상 동작하고, 챗봇 화면에만 "연결할 수 없습니다"가 표시됩니다.

## 포트

| 포트 | 용도 |
|---|---|
| 3000 | 웹 (nginx) — 유일하게 PC 쪽으로 열린 포트 |
| 8080 | Jenkins (이 프로젝트와 별도) |

backend, python, mysql은 컨테이너끼리만 통신하므로 PC 쪽 포트를 열지 않습니다.
그래서 PC에 MySQL이 설치되어 있어도 3306 충돌이 없습니다.

## CI/CD (Jenkins)

`Jenkinsfile`이 Chapter 02의 손 배포를 그대로 자동화합니다.

| stage | 하는 일 |
|---|---|
| Checkout | GitHub에서 코드 받기 |
| Prepare .env | Jenkins Credentials(Secret file, ID `soldesk-env`)의 .env를 작업 폴더로 복사 |
| Build & Test | `docker compose build` (backend 테스트 포함, 실패하면 중단) |
| Deploy | `docker compose up -d` |
| Health Check | `http://host.docker.internal:3000/api/health` 응답 확인 |

- 트리거: Poll SCM으로 2분마다 GitHub 확인 (GitHub webhook은 내 PC의 Jenkins까지 닿지 않음)
- 필요 조건: Jenkins 컨테이너에 Docker CLI · compose 플러그인 설치, docker.sock 연결 (Chapter 01 jenkins-lab 참고)

## 실습용 설정 (실제 서비스에서는 바꿀 것)

- **CSRF 보호 꺼짐** — `backend/.../config/SecurityConfig.java`
- **로그인은 세션 방식** — 나중에 JWT로 바꿀 때는 `SecurityConfig.java`와 `auth` 패키지만 고치면 됩니다.
- **테이블 자동 생성** (`ddl-auto: update`) — 운영에서는 `validate` 또는 `none`
- **DB 비밀번호가 .env 평문** — Jenkins에서는 Credentials로 관리합니다.

## 테스트

빌드할 때 자동으로 실행됩니다. 테스트가 하나라도 실패하면 이미지가 만들어지지 않아 배포도 되지 않습니다.

- backend: `backend/src/test` — H2 메모리 DB 사용 (MySQL 없이 실행)
- python: `python/tests` — 직접 실행하려면 `pip install -r requirements-dev.txt` 후 `pytest`

## 로컬 개발 (선택)

Docker 없이 코드를 고치며 개발할 때:

```
# 1) MySQL만 Docker로 띄우거나 PC의 MySQL 사용
# 2) backend: Jenkins가 8080을 쓰므로 8081로 실행
cd backend
set SERVER_PORT=8081
gradlew bootRun

# 3) python
cd python
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000

# 4) frontend: http://localhost:5173 (vite가 /api→8081, /ai→8000 으로 넘겨줌)
cd frontend
npm install
npm run dev
```

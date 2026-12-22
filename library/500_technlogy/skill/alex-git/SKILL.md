---
name: alex-git
description: 커밋 메시지를 자동 생성하고 GitHub에 업로드한다.
disable-model-invocation: true
---

현재 작업 맥락과 변경 사항을 분석해 커밋 메시지를 자동 생성하고 GitHub에 업로드한다.

## 필수 규칙 (MUST)

1. **변경 내용 선확인 (MUST)**
   - 커밋 전에 `git status`와 `git diff`(`git diff --cached` 포함)를 실행해 실제 변경 파일과 내용을 확인한다.
   - 커밋할 변경 사항이 없으면 커밋·푸시를 진행하지 않고 사용자에게 알린다.

2. **`$message` 맥락 기반 자동 생성 및 치환 (MUST)**
   - `"$message"` 리터럴 문자열이나 의미 없는 일반 메시지(`update`, `fix` 단독 등)를 그대로 사용하면 안 된다.
   - `git diff` 결과와 현재 대화 맥락을 반영해 Claude가 직접 한국어 커밋 메시지를 생성하여 `$message` 자리에 치환한다.
   - 메시지 형식은 `타입: 핵심 요약` 형태로 간결하게 작성한다. (예: `feat: 타이타닉 요약 API 및 화면 추가`, `fix: 프론트엔드 CORS GET 허용 추가`)

3. **민감 파일 제외 확인 (MUST)**
   - `.env`, 인증 키, `node_modules`, `__pycache__` 등 민감 정보나 불필요한 산출물이 스테이징되지 않도록 확인한 뒤 `git add` 한다.

4. **커밋 및 푸시 실행 (MUST)**
   - 위에서 생성한 메시지로 `$message`를 치환해 아래 명령을 순서대로 반드시 실행한다:
     ```text
     git add .
     git commit -m "$message"
     git push
     ```
   - `git push`가 원격 브랜치 미설정·충돌 등으로 실패하면 임의로 `--force` 하지 말고 원인을 보고한다.
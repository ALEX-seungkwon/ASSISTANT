---
name: taylor-clean
description: Hexagonal + Clean Architecture + DDD(titanic·seoul 구조 기반) 패턴으로 기존 기능 폴더에 패키지·모듈 스캐폴드를 생성한다.
argument-hint: backend/spokes/<feature>
---

사용자가 미리 생성해 둔 기능 폴더에 **Hexagonal + Clean Architecture + DDD** 패턴에 맞춰 하위 폴더, `__init__.py`, 기본 클래스 골격 파일을 생성한다.

## 사용법

```text
/taylor-clean backend/spokes/abc
```

## 필수 실행 절차 (MUST)

1. **대상 경로 확인 (`$ARGUMENTS`)**
   - `$ARGUMENTS`가 비어 있으면 사용자에게 대상 폴더 경로(예: `backend/spokes/abc`)를 먼저 물어본다.
   - 사용자가 대상 기능 폴더를 직접 생성한 뒤 실행하는 것이 전제이므로, 대상 폴더가 존재하지 않으면 임의로 생성하지 않고 오류를 그대로 알린다.

2. **스캐폴드 스크립트 실행 (MUST)**
   - 아래 Python 스크립트를 실행해 폴더와 파일을 일괄 생성한다.
   - `assistant` 루트에서 실행 시:
     ```bash
     python .claude/skills/taylor-clean/scripts/scaffold.py --target "$ARGUMENTS"
     ```
   - 상위 `PROJECT` 워크스페이스 루트에서 실행 시:
     ```bash
     python assistant/.claude/skills/taylor-clean/scripts/scaffold.py --target "$ARGUMENTS"
     ```
   - `backend/spokes/abc`, `assistant/backend/spokes/abc`, VS Code Copy Path(절대 경로), 고유 폴더명 모두 지원한다.

3. **생성 규칙 확인**
   - **모든 폴더에 `__init__.py` 필수 생성**: 대상 폴더 자체와 모든 중간/하위 폴더에 `__init__.py`를 무조건 생성한다.
   - **기본 클래스 골격 자동 작성**: 생성되는 모든 모듈 파일에는 파일명(`snake_case`)을 `PascalCase`로 변환한 `class`와 `def __init__(self): pass` 생성자를 기본으로 작성한다.
     - 예: `abc_dto.py` → `class AbcDto:`
     - 예: `abc_input_dto.py` → `class AbcInputDto:`
     - 예: `abc_router.py` → `class AbcRouter:`
   - **기존 파일 보존**: 이미 존재하는 파일은 절대 덮어쓰거나 수정하지 않고 `SKIPPED`로 건너뛴다.

4. **결과 보고**
   - 스크립트 출력의 대상 경로(`Target`), 새로 생성된 파일 수(`CREATED`), 보존된 기존 파일 수(`SKIPPED`)를 요약해 보고한다. 오류 발생 시 원인(`ERROR: ...`)을 그대로 안내한다.

## 생성되는 아키텍처 패턴 (Hexagonal + Clean + DDD)

`titanic`·`seoul` 기능 구조와 `alex-clean` 레퍼런스를 통합한 표준 레이아웃이다 (`{name}` = 대상 기능 폴더명, 소문자 `snake_case`).

```text
{name}/
├── __init__.py
├── adapter/
│   ├── __init__.py
│   ├── inbound/
│   │   ├── __init__.py
│   │   ├── agent/
│   │   │   ├── __init__.py
│   │   │   ├── {name}_agent_controller.py
│   │   │   └── {name}_agent_presenter.py
│   │   └── api/
│   │       ├── __init__.py
│   │       └── v1/
│   │           ├── __init__.py
│   │           ├── presenter/
│   │           │   ├── __init__.py
│   │           │   └── {name}_presenter.py
│   │           ├── router/
│   │           │   ├── __init__.py
│   │           │   └── {name}_router.py
│   │           ├── schema/
│   │           │   ├── __init__.py
│   │           │   └── {name}_schema.py
│   │           └── view_model/
│   │               ├── __init__.py
│   │               └── {name}_view_model.py
│   └── outbound/
│       ├── __init__.py
│       ├── mappers/
│       │   ├── __init__.py
│       │   └── {name}_mapper.py
│       ├── orm/
│       │   ├── __init__.py
│       │   └── {name}_orm.py
│       └── repositories/
│           ├── __init__.py
│           └── {name}_repository.py
├── domain/
│   ├── __init__.py
│   ├── constants/
│   │   ├── __init__.py
│   │   └── {name}_constants.py
│   ├── entities/
│   │   ├── __init__.py
│   │   └── {name}_entity.py
│   └── vos/
│       ├── __init__.py
│       └── {name}_vo.py
└── use_cases/
    ├── __init__.py
    ├── dtos/
    │   ├── __init__.py
    │   ├── {name}_input_dto.py
    │   └── {name}_output_dto.py
    ├── interactors/
    │   ├── __init__.py
    │   └── {name}_interactor.py
    ├── ports/
    │   ├── __init__.py
    │   ├── {name}_input_port.py
    │   ├── {name}_output_port.py
    │   └── {name}_repository_port.py
    └── services/
        └── __init__.py
```

- `tests/`, `data/` 폴더는 모든 기능에 공통 필수 요소가 아니므로 스캐폴드에서 제외하며 필요할 때 별도 생성한다.

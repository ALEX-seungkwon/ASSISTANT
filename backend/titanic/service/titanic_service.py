import csv
import logging
from bisect import bisect_left, bisect_right
from pathlib import Path

logger = logging.getLogger(__name__)
if not logger.handlers:
    _handler = logging.StreamHandler()
    _handler.setFormatter(logging.Formatter("%(asctime)s [%(levelname)s] %(name)s: %(message)s"))
    logger.addHandler(_handler)
    logger.setLevel(logging.INFO)
    logger.propagate = False

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
TRAIN_PATH = DATA_DIR / "train.csv"
TEST_PATH = DATA_DIR / "test.csv"

# 1 유아(0~6세), 2 소년(7~12세), 3 청소년(13~18세), 4 청년(19~34세), 5 중년(35~59세), 6 노년(60세 이상)
AGE_GROUP_STARTS = [7, 13, 19, 35, 60]

# train.csv 운임의 3분위 경계: 3 저가(8.6625 이하), 2 중가(26 이하), 1 고가(26 초과)
FARE_TIER_LIMITS = [8.6625, 26]

GENDER_CODES = {"male": 1, "female": 2}
EMBARKED_CODES = {"S": 1, "C": 2, "Q": 3}

# 1 Mr, 2 Miss, 3 Mrs, 4 Master, 그 외 희귀 호칭은 5
TITLE_CODES = {"Mr": 1, "Miss": 2, "Mlle": 2, "Ms": 2, "Mrs": 3, "Mme": 3, "Master": 4}
RARE_TITLE_CODE = 5


class TitanicService:
    def __init__(self, model=None):
        self.model = model

    @staticmethod
    def _read_csv(path: Path) -> list[dict]:
        """CSV 파일을 행(dict) 리스트로 읽는다. 파일이 없거나 비어 있으면 빈 리스트."""
        if not path.exists():
            logger.warning("파일이 없습니다: %s", path)
            return []
        with path.open(encoding="utf-8-sig", newline="") as f:
            rows = list(csv.DictReader(f))
        if not rows:
            logger.warning("데이터가 비어 있습니다: %s", path)
        return rows

    @staticmethod
    def _encode_age(age: str) -> int | None:
        """나이를 연령대 코드(1~6)로 변환한다. 나이가 비어 있으면 None."""
        return bisect_right(AGE_GROUP_STARTS, float(age)) + 1 if age else None

    @staticmethod
    def _encode_fare(fare: str) -> int:
        """운임을 등급 코드(1 고가 ~ 3 저가)로 변환한다. 운임이 비어 있으면 가장 싼 3."""
        return 3 - bisect_left(FARE_TIER_LIMITS, float(fare)) if fare else 3

    @staticmethod
    def _encode_title(name: str) -> int:
        """'성, 호칭. 이름' 형식에서 호칭을 꺼내 코드(1~5)로 변환한다."""
        title = name.split(", ", 1)[1].split(".", 1)[0]
        return TITLE_CODES.get(title, RARE_TITLE_CODE)

    def extract_train_data(self) -> dict:
        train_data = self._read_csv(TRAIN_PATH)
        test_data = self._read_csv(TEST_PATH)
        for row in train_data + test_data:
            row["Age"] = self._encode_age(row["Age"])
            row["Fare"] = self._encode_fare(row["Fare"])
            row["Embarked"] = EMBARKED_CODES[row["Embarked"] or "S"]
            row["Sex"] = GENDER_CODES[row["Sex"]]
            row["Title"] = self._encode_title(row["Name"])

        training_count = len(train_data)
        test_count = len(test_data)
        train_survivors = [row for row in train_data if row.get("Survived", "").strip() == "1"]
        survivor_count = len(train_survivors)
        train_survival_rate = round(survivor_count / training_count * 100, 2) if training_count else 0.0

        logger.info("학습 데이터 수: %d", training_count)
        logger.info("테스트 데이터 수: %d", test_count)
        logger.info("학습 데이터 생존자 수: %d", survivor_count)
        logger.info("사망자 수: %d", training_count - survivor_count)
        logger.info("학습 데이터 생존율: %.2f%%", train_survival_rate)

        return {
            "train_data": train_data,
            "test_data": test_data,
            "training_count": training_count,
            "test_count": test_count,
            "train_survivors": train_survivors,
            "survivor_count": survivor_count,
            "train_survival_rate": train_survival_rate,
            "survival_rate": train_survival_rate,
        }

    def get_train_passengers(self) -> list[dict]:
        return self.extract_train_data()["train_data"]

    def get_test_passengers(self) -> list[dict]:
        return self.extract_train_data()["test_data"]

    def get_survivors(self) -> list[dict]:
        return self.extract_train_data()["train_survivors"]


if __name__ == "__main__":
    summary = TitanicService().extract_train_data()
    logger.info("반환 딕셔너리 키: %s", list(summary.keys()))

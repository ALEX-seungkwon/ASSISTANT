import csv
import logging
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

    def extract_train_data(self) -> dict:
        train_data = self._read_csv(TRAIN_PATH)
        test_data = self._read_csv(TEST_PATH)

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


if __name__ == "__main__":
    summary = TitanicService().extract_train_data()
    logger.info("반환 딕셔너리 키: %s", list(summary.keys()))

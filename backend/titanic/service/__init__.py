import csv
import logging
from pathlib import Path
logger = logging.getLogger(__name__)
class TitanicService():
    def __init__(self):
        pass
    def extract_train_data():
        pass
    @staticmethod
    def extract_train_data() -> list[dict[str,str]]:
        train_path = Path(__file__).resolve().parents[1] / "data" / "test.csv"
        with train_path.open(encoding="utf-8", newline="") as train_file:
            train_data=list(csv.DictReader(train_file))
        logger.info("타이타닉 학습 데이터 행 수 : %d", len(train_data))
        return train_data
if __name__ == "__main__":
    data = TitanicService.extract_train_data()
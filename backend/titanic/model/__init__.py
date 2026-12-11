from pydantic import BaseModel


class Passenger(BaseModel):
    PassengerId: int
    Survived: int | None = None  # test.csv에는 없는 컬럼
    Pclass: int
    Name: str
    Sex: int
    Age: int | None
    SibSp: int
    Parch: int
    Ticket: str
    Fare: int
    Cabin: str
    Embarked: int
    Title: int

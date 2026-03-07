from sqlalchemy import (
    Column,
    String,
    Integer,
    Text,
    DateTime,
    Float,
    Boolean,
    ForeignKey,
    JSON,
)
from sqlalchemy.orm import relationship, DeclarativeBase
from datetime import datetime,timezone
import uuid


class Base(DeclarativeBase):
    pass


class TestSuite(Base):
    """Test suite containing multiple test cases."""

    __tablename__ = "test_suites"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    rubric = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate= datetime.now(timezone.utc))

    test_cases = relationship(
        "TestCase", back_populates="suite", cascade="all, delete-orphan"
    )
    evaluation_runs = relationship(
        "EvaluationRun", back_populates="suite", cascade="all, delete-orphan"
    )


class TestCase(Base):
    """Individual test case with prompt and expected output."""

    __tablename__ = "test_cases"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    suite_id = Column(String, ForeignKey("test_suites.id"), nullable=False)
    prompt = Column(Text, nullable=False)
    expected_output = Column(Text, nullable=True)
    tags = Column(JSON, default=[])
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))


    suite = relationship("TestSuite", back_populates="test_cases")
    results = relationship(
        "EvaluationResult", back_populates="test_case", cascade="all, delete-orphan"
    )


class EvaluationRun(Base):
    """A single evaluation run of all test cases."""

    __tablename__ = "evaluation_runs"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    suite_id = Column(String, ForeignKey("test_suites.id"), nullable=False)
    model_name = Column(String, nullable=False)
    status = Column(String, default="pending")
    total_cases = Column(Integer, default=0)
    completed_cases = Column(Integer, default=0)
    passed_cases = Column(Integer, default=0)
    average_score = Column(Float, nullable=True)
    started_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    completed_at = Column(DateTime, nullable=True)
    extra_data = Column(JSON, default={}) 

    suite = relationship("TestSuite", back_populates="evaluation_runs")
    results = relationship(
        "EvaluationResult", back_populates="run", cascade="all, delete-orphan"
    )


class EvaluationResult(Base):
    """Result of evaluating a single test case."""

    __tablename__ = "evaluation_results"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    run_id = Column(String, ForeignKey("evaluation_runs.id"), nullable=False)
    test_case_id = Column(String, ForeignKey("test_cases.id"), nullable=False)
    output = Column(Text, nullable=False)
    score = Column(Float, nullable=True)  
    passed = Column(Boolean, nullable=True)  
    score_reason = Column(Text, nullable=True)  
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    extra_data = Column(JSON, default={})  


    run = relationship("EvaluationRun", back_populates="results")
    test_case = relationship("TestCase", back_populates="results")

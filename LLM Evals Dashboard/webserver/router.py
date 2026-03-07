from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
    File,
    BackgroundTasks,
    status,
)
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import Integer, select, func, desc
from pydantic import BaseModel
from typing import List
import csv
import io
from datetime import datetime

from database.connect_db import get_db
from database.models import TestSuite, TestCase, EvaluationRun, EvaluationResult
from services.evaluation import evaluation_service
from config import logger
from database.connect_db import db_manager

router = APIRouter()


class TestSuiteCreate(BaseModel):
    name: str
    description: str | None = None
    rubric: str | None = None


class TestSuiteResponse(BaseModel):
    id: str
    name: str
    description: str | None
    test_case_count: int


class TestCaseCreate(BaseModel):
    prompt: str
    expected_output: str | None = None


class TestCaseResponse(BaseModel):
    id: str
    prompt: str
    expected_output: str | None

    class Config:
        from_attributes = True


class EvaluationRunResponse(BaseModel):
    id: str
    suite_id: str
    model_name: str
    status: str
    total_cases: int
    completed_cases: int
    passed_cases: int
    average_score: float | None


class EvaluationResultResponse(BaseModel):
    """Individual test case evaluation result"""

    test_case_id: str
    prompt: str
    output: str
    expected_output: str | None
    score: float | None
    passed: bool | None
    score_reason: str | None


@router.post("/suites", response_model=TestSuiteResponse)
async def create_suite(suite: TestSuiteCreate, db: AsyncSession = Depends(get_db)):
    new_suite = TestSuite(
        name=suite.name,
        description=suite.description,
        rubric=suite.rubric,
    )
    db.add(new_suite)
    await db.commit()
    await db.refresh(new_suite)

    return {
        "id": new_suite.id,
        "name": new_suite.name,
        "description": new_suite.description,
        "test_case_count": 0,
    }


@router.get("/suites", response_model=List[TestSuiteResponse])
async def list_suites(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(TestSuite))
    suites = result.scalars().all()

    response = []
    for suite in suites:
        count_result = await db.execute(
            select(func.count(TestCase.id)).where(TestCase.suite_id == suite.id)
        )
        count = count_result.scalar()

        response.append(
            {
                "id": suite.id,
                "name": suite.name,
                "description": suite.description,
                "test_case_count": count,
            }
        )

    return response


@router.get("/suites/{suite_id}", response_model=TestSuiteResponse)
async def get_suite(suite_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(TestSuite).where(TestSuite.id == suite_id))
    suite = result.scalar_one_or_none()

    if not suite:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Suite not found")

    count_result = await db.execute(
        select(func.count(TestCase.id)).where(TestCase.suite_id == suite_id)
    )
    count = count_result.scalar()

    return {
        "id": suite.id,
        "name": suite.name,
        "description": suite.description,
        "test_case_count": count,
    }


@router.post("/suites/{suite_id}/test-cases", response_model=TestCaseResponse)
async def add_test_case(
    suite_id: str, test_case: TestCaseCreate, db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(TestSuite).where(TestSuite.id == suite_id))
    if not result.scalar_one_or_none():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Suite not found")

    new_case = TestCase(
        suite_id=suite_id,
        prompt=test_case.prompt,
        expected_output=test_case.expected_output,
    )
    db.add(new_case)
    await db.commit()
    await db.refresh(new_case)

    return new_case


@router.post("/suites/{suite_id}/upload-csv")
async def upload_test_cases(
    suite_id: str, file: UploadFile = File(...), db: AsyncSession = Depends(get_db)
):
    if file.content_type != "text/csv":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid file type. Please upload a CSV file."
        )
    result = await db.execute(select(TestSuite).where(TestSuite.id == suite_id))
    if not result.scalar_one_or_none():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Suite not found")

    try:
        contents = await file.read()
        reader = csv.DictReader(io.StringIO(contents.decode("utf-8")))

        test_cases = []
        for row in reader:
            if "prompt" not in row:
                raise ValueError("CSV must have 'prompt' column")

            test_case = TestCase(
                suite_id=suite_id,
                prompt=row["prompt"],
                expected_output=row.get("expected_output"),
            )
            test_cases.append(test_case)

        db.add_all(test_cases)
        await db.commit()

        return {"message": "Test cases uploaded successfully", "count": len(test_cases)}
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Error processing CSV: {str(e)}")


@router.get("/suites/{suite_id}/test-cases", response_model=List[TestCaseResponse])
async def list_test_cases(suite_id: str, db: AsyncSession = Depends(get_db)):
    """
    **List Test Cases in Suite**

    Why: Users need to see all test cases in a suite to verify the dataset
    before running evaluations.
    """
    # Verify suite exists
    result = await db.execute(select(TestSuite).where(TestSuite.id == suite_id))
    if not result.scalar_one_or_none():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Suite not found")

    result = await db.execute(select(TestCase).where(TestCase.suite_id == suite_id))
    return result.scalars().all()


@router.get("/suites/{suite_id}/latest-run", response_model=dict)
async def get_latest_run(suite_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(TestSuite).where(TestSuite.id == suite_id))
    if not result.scalar_one_or_none():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Suite not found")

    latest_run_result = await db.execute(
        select(EvaluationRun)
        .where(EvaluationRun.suite_id == suite_id)
        .order_by(desc(EvaluationRun.started_at))
        .limit(1)
    )
    run = latest_run_result.scalar_one_or_none()

    if not run:
        return {"run": None}

    return {
        "run": {
            "id": run.id,
            "suite_id": run.suite_id,
            "model_name": run.model_name,
            "status": run.status,
            "total_cases": run.total_cases,
            "completed_cases": run.completed_cases,
            "passed_cases": run.passed_cases,
            "average_score": run.average_score,
            "started_at": run.started_at,
            "completed_at": run.completed_at,
        }
    }


async def _run_evaluation_task(run_id: str, suite_id: str):
    """Background task to execute evaluation"""
    run = None
    async with db_manager.async_session_maker() as db:
        try:
            logger.info(f"Starting evaluation run {run_id}")

            run_result = await db.execute(
                select(EvaluationRun).where(EvaluationRun.id == run_id)
            )
            run = run_result.scalar_one()

            cases_result = await db.execute(
                select(TestCase).where(TestCase.suite_id == suite_id)
            )
            test_cases = cases_result.scalars().all()

            run.status = "running"
            await db.commit()

            evaluated_results = await evaluation_service.run_evaluation(
                run_id=run_id,
                test_cases=test_cases,
                model_name=run.model_name,
            )

            result_rows = [
                EvaluationResult(
                    run_id=run_id,
                    test_case_id=result["test_case_id"],
                    output=result["output"],
                    score=result["score"],
                    passed=result["passed"],
                    score_reason=result["score_reason"],
                )
                for result in evaluated_results
            ]
            db.add_all(result_rows)
            await db.commit()

            run.status = "completed"
            run.completed_at = datetime.now()

            stats_result = await db.execute(
                select(
                    func.count(EvaluationResult.id),
                    func.sum(EvaluationResult.passed.cast(Integer)),
                    func.avg(EvaluationResult.score),
                ).where(EvaluationResult.run_id == run_id)
            )
            total, passed, avg_score = stats_result.one()

            run.completed_cases = total or 0
            run.passed_cases = passed or 0
            run.average_score = float(avg_score) if avg_score else None

            await db.commit()
            logger.info(f"Completed evaluation run {run_id}")

        except Exception as e:
            logger.error(f"Error in evaluation run {run_id}: {e}")
            if run is not None:
                run.status = "failed"
                await db.commit()


@router.post("/evaluations/run", response_model=EvaluationRunResponse)
async def run_evaluation(
    suite_id: str,
    model_name: str = "gpt-4",
    background_tasks: BackgroundTasks = BackgroundTasks(),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(TestSuite).where(TestSuite.id == suite_id))
    if not result.scalar_one_or_none():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Suite not found")

    count_result = await db.execute(
        select(func.count(TestCase.id)).where(TestCase.suite_id == suite_id)
    )
    total_cases = count_result.scalar()

    if total_cases == 0:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Suite has no test cases")

    # Create evaluation run
    run = EvaluationRun(
        suite_id=suite_id,
        model_name=model_name,
        status="pending",
        total_cases=total_cases,
    )
    db.add(run)
    await db.commit()
    await db.refresh(run)

    # Start background evaluation
    background_tasks.add_task(_run_evaluation_task, run.id, suite_id)

    return run


@router.get("/evaluations/{run_id}", response_model=dict)
async def get_evaluation_results(run_id: str, db: AsyncSession = Depends(get_db)):
    run_result = await db.execute(
        select(EvaluationRun).where(EvaluationRun.id == run_id)
    )
    run = run_result.scalar_one_or_none()

    if not run:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Evaluation run not found")

    # Get all results with test case details
    results_query = await db.execute(
        select(EvaluationResult, TestCase)
        .join(TestCase, EvaluationResult.test_case_id == TestCase.id)
        .where(EvaluationResult.run_id == run_id)
    )
    results = results_query.all()

    return {
        "run": {
            "id": run.id,
            "suite_id": run.suite_id,
            "model_name": run.model_name,
            "status": run.status,
            "total_cases": run.total_cases,
            "completed_cases": run.completed_cases,
            "passed_cases": run.passed_cases,
            "average_score": run.average_score,
            "started_at": run.started_at,
            "completed_at": run.completed_at,
        },
        "results": [
            {
                "test_case_id": result.TestCase.id,
                "prompt": result.TestCase.prompt,
                "expected_output": result.TestCase.expected_output,
                "output": result.EvaluationResult.output,
                "score": result.EvaluationResult.score,
                "passed": result.EvaluationResult.passed,
                "score_reason": result.EvaluationResult.score_reason,
            }
            for result in results
        ],
    }


@router.get("/evaluations/{run_id}/diff/{case_id}")
async def get_diff_view(run_id: str, case_id: str, db: AsyncSession = Depends(get_db)):
    case_result = await db.execute(select(TestCase).where(TestCase.id == case_id))
    test_case = case_result.scalar_one_or_none()

    if not test_case:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Test case not found")

    result_query = await db.execute(
        select(EvaluationResult)
        .where(EvaluationResult.run_id == run_id)
        .where(EvaluationResult.test_case_id == case_id)
    )
    result = result_query.scalar_one_or_none()

    if not result:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Result not found for this test case"
        )

    return {
        "test_case_id": case_id,
        "prompt": test_case.prompt,
        "expected": test_case.expected_output,
        "actual": result.output,
        "score": result.score,
        "passed": result.passed,
        "reason": result.score_reason,
    }

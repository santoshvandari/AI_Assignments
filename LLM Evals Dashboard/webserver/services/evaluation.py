import asyncio
import re
from typing import Optional

from config import logger, llm
from database.models import TestCase
from config.env_config import settings


class EvaluationService:

    def __init__(self, max_concurrent: int = None):
        self.max_concurrent = max_concurrent or settings.MAX_PARALLEL_EVALS
        self.semaphore = asyncio.Semaphore(self.max_concurrent)

    async def run_evaluation(
        self,
        run_id: str,
        test_cases: list[TestCase],
        model_name: str,
    ) -> list[dict]:
        tasks = []
        for test_case in test_cases:
            task = self._evaluate_test_case(
                test_case=test_case,
            )
            tasks.append(task)

        raw_results = await asyncio.gather(*tasks, return_exceptions=True)

        normalized_results: list[dict] = []
        for i, result in enumerate(raw_results):
            if isinstance(result, Exception):
                logger.error(f"Error evaluating test case {test_cases[i].id}: {result}")
                normalized_results.append(
                    {
                        "test_case_id": test_cases[i].id,
                        "output": f"ERROR: {str(result)}",
                        "score": 0.0,
                        "passed": False,
                        "score_reason": f"Evaluation failed: {str(result)}",
                    }
                )
            else:
                normalized_results.append(result)

        return normalized_results

    async def _evaluate_test_case(
        self,
        test_case: TestCase,
    ) -> dict:
        """Evaluate a single test case - semaphore ensures max 3 run at once."""
        async with self.semaphore:
            try:
                output = await self._generate_output(test_case.prompt)

                score, passed, reason = self._score_output(
                    output=output,
                    expected=test_case.expected_output,
                )

                logger.info(
                    f"Test case {test_case.id[:8]}: score={score}, passed={passed}"
                )
                return {
                    "test_case_id": test_case.id,
                    "output": output,
                    "score": score,
                    "passed": passed,
                    "score_reason": reason,
                }

            except Exception as e:
                logger.error(f"Error evaluating test case {test_case.id}: {e}")
                return {
                    "test_case_id": test_case.id,
                    "output": f"ERROR: {str(e)}",
                    "score": 0.0,
                    "passed": False,
                    "score_reason": f"Evaluation failed: {str(e)}",
                }

    async def _generate_output(self, prompt: str) -> str:
        max_retries = 3
        for attempt in range(max_retries):
            try:
                response = await llm.ainvoke(prompt)
                return response.content
            except Exception as e:
                if attempt < max_retries - 1:
                    logger.warning(
                        f"API error (attempt {attempt + 1}/{max_retries}): {e}"
                    )
                    await asyncio.sleep(1)
                else:
                    raise

    def _score_output(
        self,
        output: str,
        expected: Optional[str],
    ) -> tuple[float, bool, str]:
        if not expected:
            return None, None, "No expected output provided - manual review needed"

        expected_normalized = self._normalize_for_match(expected)
        output_normalized = self._normalize_for_match(output)

        if expected_normalized and expected_normalized in output_normalized:
            return 1.0, True, "Output matches expected text (normalized comparison)"
        else:
            return 0.0, False, "Output does not match expected text"

    def _normalize_for_match(self, text: str) -> str:
        """Normalize text for rule-based contains checks.

        Handles differences like markdown markers, punctuation, comma-separated numbers,
        and extra whitespace so semantically equivalent outputs still pass.
        """
        if not text:
            return ""

        normalized = text.lower().strip()
        normalized = re.sub(r"[*_`#>]", "", normalized)
        normalized = re.sub(r"(?<=\d),(?=\d)", "", normalized)
        normalized = re.sub(r"[^a-z0-9\s]", " ", normalized)
        normalized = re.sub(r"\s+", " ", normalized).strip()

        return normalized


evaluation_service = EvaluationService()

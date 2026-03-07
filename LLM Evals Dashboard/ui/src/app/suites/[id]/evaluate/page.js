"use client";

import {useState, useEffect, useCallback} from "react";
import {useParams} from "next/navigation";
import Link from "next/link";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

export default function EvaluatePage() {
  const params = useParams();
  const suiteId = params.id;

  const [testCaseCount, setTestCaseCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [evaluating, setEvaluating] = useState(false);
  const [run, setRun] = useState(null);
  const [error, setError] = useState(null);

  const isRunActive = run && ["pending", "running"].includes(run.status);
  const hasPreviousCompletedRun = run && run.status === "completed";

  const fetchSuiteAndLatestRun = useCallback(async () => {
    try {
      const suiteRes = await fetch(`${API_URL}/suites/${suiteId}`);
      if (!suiteRes.ok) throw new Error("Failed to fetch suite");
      const suiteData = await suiteRes.json();
      setTestCaseCount(suiteData.test_case_count);

      const latestRunRes = await fetch(`${API_URL}/suites/${suiteId}/latest-run`);
      if (latestRunRes.ok) {
        const latestRunData = await latestRunRes.json();
        if (latestRunData?.run) {
          setRun(latestRunData.run);
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [suiteId]);

  const handleStartEvaluation = async () => {
    try {
      setEvaluating(true);
      setError(null);

      const res = await fetch(
        `${API_URL}/evaluations/run?suite_id=${suiteId}`,
        {method: "POST"},
      );

      if (!res.ok) throw new Error("Failed to start evaluation");
      const data = await res.json();
      setRun(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setEvaluating(false);
    }
  };

  const fetchRunStatus = useCallback(async () => {
    if (!run) return;

    try {
      const res = await fetch(`${API_URL}/evaluations/${run.id}`);
      if (!res.ok) return;
      const data = await res.json();
      setRun(data.run);
    } catch (err) {
      console.error("Error fetching status:", err);
    }
  }, [run]);

  useEffect(() => {
    fetchSuiteAndLatestRun();
  }, [fetchSuiteAndLatestRun]);

  useEffect(() => {
    if (isRunActive) {
      const interval = setInterval(fetchRunStatus, 2000);
      return () => clearInterval(interval);
    }
  }, [isRunActive, fetchRunStatus]);

  if (loading)
    return <div className="text-center py-12 text-gray-500">Loading...</div>;

  const failedCases = run
    ? Math.max(0, (run.completed_cases ?? 0) - (run.passed_cases ?? 0))
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-6 border-b border-slate-200">
        <Link
          href={`/suites/${suiteId}`}
          className="text-blue-600 hover:text-blue-700 text-sm font-medium mb-3 inline-block"
        >
          ← Back to suite
        </Link>
        <h1 className="text-3xl font-bold text-gray-900 mb-1">Run Evaluation</h1>
        <p className="text-gray-600 text-sm">{testCaseCount} test cases ready</p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Evaluation Setup */}
      {(!run || hasPreviousCompletedRun) && (
        <div className="bg-white p-6 rounded border border-slate-200 space-y-4 max-w-md">
          <p className="text-sm text-gray-600">
            {hasPreviousCompletedRun
              ? "Previous evaluation found. You can view existing results or run again."
              : "Using the default backend model."}
          </p>

          <div className="flex gap-2">
            <button
              onClick={handleStartEvaluation}
              disabled={evaluating || testCaseCount === 0}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 transition-colors text-sm"
            >
              {evaluating ? "Starting..." : hasPreviousCompletedRun ? "Run Again" : "Start Evaluation"}
            </button>

            {hasPreviousCompletedRun && (
              <Link
                href={`/suites/${suiteId}/results/${run.id}`}
                className="inline-flex items-center justify-center px-4 py-2 bg-white border border-blue-200 text-blue-700 rounded-md text-sm font-medium hover:bg-blue-50"
              >
                View Previous Results
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Evaluation Progress */}
      {isRunActive && (
        <div className="bg-white p-6 rounded border border-slate-200 space-y-6">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-gray-700 font-medium">Progress</span>
              <span className={`text-sm font-medium ${
                run.status === 'completed' ? 'text-green-600' : 'text-blue-600'
              }`}>
                {run.completed_cases} / {run.total_cases}
              </span>
            </div>
            <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
              <div
                className="bg-blue-600 h-full transition-all duration-300"
                style={{
                  width: `${run.total_cases ? (run.completed_cases / run.total_cases) * 100 : 0}%`,
                }}
              />
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-4 bg-red-50 rounded border border-red-200">
              <div className="text-xs text-gray-600 mb-1 font-medium">Failed</div>
              <div className="text-2xl font-bold text-red-600">
                {failedCases}
              </div>
            </div>
            <div className="p-4 bg-green-50 rounded border border-green-200">
              <div className="text-xs text-gray-600 mb-1 font-medium">Passed</div>
              <div className="text-2xl font-bold text-green-600">
                {run.passed_cases}
              </div>
            </div>
            <div className="p-4 bg-blue-50 rounded border border-blue-200">
              <div className="text-xs text-gray-600 mb-1 font-medium">Avg Score</div>
              <div className="text-2xl font-bold text-blue-600">
                {run.average_score ? (run.average_score * 100).toFixed(0) : '-'}%
              </div>
            </div>
          </div>
        </div>
      )}

      {run && run.status === "failed" && (
        <div className="bg-red-50 border border-red-200 rounded p-4 max-w-md">
          <p className="text-sm text-red-700 mb-3">
            This evaluation run failed. You can try running it again.
          </p>
          <button
            onClick={handleStartEvaluation}
            disabled={evaluating || testCaseCount === 0}
            className="px-4 py-2 bg-white border border-red-200 text-red-700 rounded-md text-sm font-medium hover:bg-red-100"
          >
            {evaluating ? "Starting..." : "Run Again"}
          </button>
        </div>
      )}
    </div>
  );
}

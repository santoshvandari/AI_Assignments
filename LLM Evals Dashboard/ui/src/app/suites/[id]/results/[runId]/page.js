'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import DiffView from '@/components/DiffView';

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

export default function ResultsPage() {
  const params = useParams();
  const suiteId = params.id;
  const runId = params.runId;

  const [run, setRun] = useState(null);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedResult, setSelectedResult] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchResults();
  }, [runId]);

  const fetchResults = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/evaluations/${runId}`);
      if (!res.ok) throw new Error('Failed to fetch results');
      const data = await res.json();
      setRun(data.run);
      setResults(data.results);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="text-center py-12 text-gray-500">Loading results...</div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-6 border-b border-slate-200">
        <Link href={`/suites/${suiteId}`} className="text-blue-600 hover:text-blue-700 text-sm font-medium mb-3 inline-block">
          ← Back to suite
        </Link>
        <h1 className="text-3xl font-bold text-gray-900">Evaluation Results</h1>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Summary Stats */}
      {run && (
        <div className="bg-white p-6 rounded border border-slate-200">
          <div className="grid grid-cols-4 gap-4">
            <div className="p-4 bg-slate-50 rounded border border-slate-200">
              <div className="text-xs text-gray-600 mb-1 font-medium">Total</div>
              <div className="text-3xl font-bold text-gray-900">{run.total_cases}</div>
            </div>
            <div className="p-4 bg-red-50 rounded border border-red-200">
              <div className="text-xs text-gray-600 mb-1 font-medium">Failed</div>
              <div className="text-3xl font-bold text-red-600">
                {run.total_cases - run.passed_cases}
              </div>
            </div>
            <div className="p-4 bg-green-50 rounded border border-green-200">
              <div className="text-xs text-gray-600 mb-1 font-medium">Passed</div>
              <div className="text-3xl font-bold text-green-600">{run.passed_cases}</div>
            </div>
            <div className="p-4 bg-blue-50 rounded border border-blue-200">
              <div className="text-xs text-gray-600 mb-1 font-medium">Pass Rate</div>
              <div className="text-3xl font-bold text-blue-600">
                {run.total_cases ? ((run.passed_cases / run.total_cases) * 100).toFixed(0) : 0}%
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Results Table */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-4">Test Case Results</h2>

        {selectedResult ? (
          <div className="mb-6">
            <button
              onClick={() => setSelectedResult(null)}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium mb-4"
            >
              ← Back to results
            </button>
            <DiffView result={selectedResult} suiteId={suiteId} runId={runId} />
          </div>
        ) : (
          <div className="space-y-2">
            {[...results]
              .sort((a, b) => Number(a.passed) - Number(b.passed))
              .map((result) => (
              <button
                key={result.test_case_id}
                onClick={() => setSelectedResult(result)}
                className="w-full text-left p-4 bg-white rounded border border-slate-200 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900 font-medium line-clamp-2">
                      {result.prompt}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 whitespace-nowrap">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      result.passed
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {result.passed ? '✓ Pass' : '✗ Fail'}
                    </span>
                    {result.score !== null && (
                      <span className="text-sm font-bold text-gray-900 min-w-[40px] text-right">
                        {(result.score * 100).toFixed(0)}%
                      </span>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

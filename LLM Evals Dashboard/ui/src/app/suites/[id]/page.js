'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

export default function SuiteDetail() {
  const params = useParams();
  const suiteId = params.id;

  const [suite, setSuite] = useState(null);
  const [testCases, setTestCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newPrompt, setNewPrompt] = useState('');
  const [newExpectedOutput, setNewExpectedOutput] = useState('');
  const [showUpload, setShowUpload] = useState(false);
  const [uploadFile, setUploadFile] = useState(null);

  useEffect(() => {
    fetchSuiteData();
  }, [suiteId]);

  const fetchSuiteData = async () => {
    try {
      setLoading(true);
      const suiteRes = await fetch(`${API_URL}/suites/${suiteId}`);
      if (!suiteRes.ok) throw new Error('Failed to fetch suite');
      setSuite(await suiteRes.json());

      const casesRes = await fetch(`${API_URL}/suites/${suiteId}/test-cases`);
      if (!casesRes.ok) throw new Error('Failed to fetch test cases');
      setTestCases(await casesRes.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!uploadFile) return;

    try {
      const formData = new FormData();
      formData.append('file', uploadFile);

      const res = await fetch(`${API_URL}/suites/${suiteId}/upload-csv`, {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) throw new Error('Upload failed');

      setShowUpload(false);
      setUploadFile(null);
      fetchSuiteData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddTestCase = async (e) => {
    e.preventDefault();
    if (!newPrompt.trim()) return;

    try {
      const payload = {
        prompt: newPrompt.trim(),
        expected_output: newExpectedOutput.trim() || null,
      };

      const res = await fetch(`${API_URL}/suites/${suiteId}/test-cases`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error('Failed to add test case');

      setNewPrompt('');
      setNewExpectedOutput('');
      setShowAddForm(false);
      fetchSuiteData();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return (
    <div className="text-center py-12 text-gray-500">Loading...</div>
  );

  if (!suite) return (
    <div className="text-center py-12 text-red-600">Suite not found</div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-end justify-between pb-6 border-b border-slate-200">
        <div className="flex-1">
          <Link href="/" className="text-blue-600 hover:text-blue-700 text-sm font-medium mb-3 inline-block">
            ← Back to suites
          </Link>
          <h1 className="text-3xl font-bold mb-2 text-gray-900">{suite.name}</h1>
          {suite.description && (
            <p className="text-gray-600 text-sm">{suite.description}</p>
          )}
          {suite.rubric && (
            <p className="text-xs text-gray-500 mt-2 bg-blue-50 px-3 py-1 inline-block rounded">Rubric: {suite.rubric}</p>
          )}
        </div>
        <Link
          href={`/suites/${suiteId}/evaluate`}
          className="px-6 py-2 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 transition-colors ml-4 whitespace-nowrap"
        >
          Run Evaluation
        </Link>
      </div>

      {/* Test Cases */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            Test Cases ({testCases.length})
          </h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setShowAddForm(!showAddForm);
                setShowUpload(false);
              }}
              className="px-4 py-2 text-sm bg-white border border-blue-200 text-blue-700 hover:bg-blue-50 rounded-md font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 transition-colors"
            >
              Add Manually
            </button>
            <button
              onClick={() => {
                setShowUpload(!showUpload);
                setShowAddForm(false);
              }}
              className="px-4 py-2 text-sm bg-white border border-blue-200 text-blue-700 hover:bg-blue-50 rounded-md font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 transition-colors"
            >
              Upload CSV
            </button>
          </div>
        </div>

        {showAddForm && (
          <form onSubmit={handleAddTestCase} className="mb-6 p-4 bg-white rounded border border-slate-200 space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Prompt
              </label>
              <textarea
                value={newPrompt}
                onChange={(e) => setNewPrompt(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-slate-300 rounded text-sm text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
                placeholder="Enter prompt"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Expected Output (optional)
              </label>
              <textarea
                value={newExpectedOutput}
                onChange={(e) => setNewExpectedOutput(e.target.value)}
                rows={2}
                className="w-full px-3 py-2 border border-slate-300 rounded text-sm text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
                placeholder="Enter expected output"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md font-medium hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                Add Test Case
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 border border-slate-300 text-sm text-gray-700 rounded-md hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Upload Form */}
        {showUpload && (
          <form onSubmit={handleUploadSubmit} className="mb-6 p-4 bg-blue-50 rounded border border-blue-200 space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Upload CSV (format: prompt, expected_output)
              </label>
              <input
                type="file"
                accept=".csv"
                onChange={(e) => setUploadFile(e.target.files?.[0])}
                className="w-full px-3 py-2 border border-slate-300 rounded text-sm text-gray-900"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={!uploadFile}
                className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md disabled:opacity-50 font-medium hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                Upload
              </button>
              <button
                type="button"
                onClick={() => setShowUpload(false)}
                className="px-4 py-2 border border-slate-300 text-sm text-gray-700 rounded-md hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Test Cases List */}
        {testCases.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p className="text-sm">No test cases yet. Upload a CSV to add test cases.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {testCases.map((testCase) => (
              <div
                key={testCase.id}
                className="p-4 bg-white rounded border border-slate-200 hover:border-blue-300 transition-colors"
              >
                <p className="text-sm text-gray-900 font-medium mb-2">{testCase.prompt}</p>
                {testCase.expected_output && (
                  <p className="text-xs text-gray-700 bg-blue-50 p-2 rounded border border-blue-200">
                    <span className="font-medium">Expected:</span> {testCase.expected_output}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

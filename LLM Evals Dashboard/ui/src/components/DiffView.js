'use client';

export default function DiffView({ result }) {
  const passPercentage = result.score ? (result.score * 100).toFixed(0) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded border border-slate-200">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h2 className="text-lg font-bold text-gray-900">{result.prompt}</h2>
            {result.score_reason && (
              <p className="text-sm text-gray-600 mt-2">{result.score_reason}</p>
            )}
          </div>
          <span className={`px-4 py-2 rounded text-sm font-bold whitespace-nowrap ${
            result.passed
              ? 'bg-green-100 text-green-700'
              : 'bg-red-100 text-red-700'
          }`}>
            {result.passed ? '✓ Pass' : '✗ Fail'} - {passPercentage}%
          </span>
        </div>
      </div>

      {/* Comparison */}
      <div className="grid grid-cols-2 gap-4">
        {/* Expected Output */}
        <div>
          <h3 className="text-sm font-bold text-gray-900 mb-2">Expected Output</h3>
          <div className="p-4 bg-blue-50 rounded border border-blue-200 min-h-[250px]">
            <p className="text-sm text-gray-900 whitespace-pre-wrap font-mono leading-relaxed">
              {result.expected_output || '(No expected output)'}
            </p>
          </div>
        </div>

        {/* Actual Output */}
        <div>
          <h3 className="text-sm font-bold text-gray-900 mb-2">Actual Output</h3>
          <div className={`p-4 rounded border min-h-[250px] ${
            result.passed
              ? 'bg-green-50 border-green-200'
              : 'bg-red-50 border-red-200'
          }`}>
            <p className="text-sm text-gray-900 whitespace-pre-wrap font-mono leading-relaxed">
              {result.output}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

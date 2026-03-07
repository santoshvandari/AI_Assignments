'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import CreateSuiteModal from '@/components/CreateSuiteModal';

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";


export default function Home() {
  const [suites, setSuites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchSuites();
  }, []);

  const fetchSuites = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/suites`);
      if (!res.ok) throw new Error('Failed to fetch suites');
      const data = await res.json();
      setSuites(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSuiteCreated = () => {
    setShowModal(false);
    fetchSuites();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-end justify-between pb-6 border-b border-slate-200">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-1">Test Suites</h2>
          <p className="text-gray-600 text-sm">Create and manage test suites for LLM evaluation</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-6 py-2 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 transition-colors"
        >
          New Suite
        </button>
      </div>

        {loading && (
          <div className="text-center py-12 text-gray-500">
            Loading suites...
          </div>
        )}

        {error && (
          <div className="text-center py-12 text-red-600">
            Error: {error}
          </div>
        )}

        {!loading && suites.length === 0 && (
          <div className="text-center py-16">
            <p className="text-gray-500 mb-6">No test suites yet</p>
            <button
              onClick={() => setShowModal(true)}
              className="px-6 py-2 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 transition-colors"
            >
              Create your first suite
            </button>
          </div>
        )}

        {!loading && suites.length > 0 && (
          <div className="space-y-3">
            {suites.map((suite) => (
              <Link
                key={suite.id}
                href={`/suites/${suite.id}`}
              >
                <div className="block p-4 bg-white rounded border border-slate-200 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 text-base">
                        {suite.name}
                      </h4>
                      {suite.description && (
                        <p className="text-sm text-gray-600 mt-1">
                          {suite.description}
                        </p>
                      )}
                    </div>
                    <span className="text-xs font-medium text-blue-700 bg-blue-50 px-3 py-1 rounded whitespace-nowrap ml-4">
                      {suite.test_case_count} cases
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      <CreateSuiteModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onCreated={handleSuiteCreated}
      />
    </div>
  );
}

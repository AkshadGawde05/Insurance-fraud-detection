"use client";

import { useEffect, useState } from "react";
import api from "../../services/api";

export default function LogsModal({ isOpen, onClose, claimId }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOpen && claimId) {
      fetchLogs();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, claimId]);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await api.get(`/claims/${claimId}/logs`);
      setLogs(Array.isArray(data) ? data : data.logs || []);
    } catch (err) {
      console.error("Failed to fetch logs:", err);
      setError(err.response?.data?.message || "Failed to fetch logs");
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-blue-100">
          <h2 className="text-xl font-bold text-gray-900">Claim Activity Log</h2>
          <button
            onClick={onClose}
            className="text-gray-600 hover:text-gray-900 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="overflow-auto flex-1">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : error ? (
            <div className="p-6 text-center text-red-600 bg-red-50">
              <p>{error}</p>
            </div>
          ) : logs.length === 0 ? (
            <div className="p-6 text-center text-gray-500">
              <p>No activity logs found for this claim</p>
            </div>
          ) : (
            <table className="w-full">
              <thead className="sticky top-0 bg-gray-100">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Date & Time
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Claim ID
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Action
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Description
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Changes
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    IP Address
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {logs.map((log, index) => (
                  <tr key={index} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-sm text-gray-900 whitespace-nowrap">
                      {log.changedAt ? new Date(log.changedAt).toLocaleString() : "N/A"}
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-blue-600">
                      {log.claimId || "N/A"}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {log.changedBy?.name || "System"}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getActionBadgeColor(log.status)}`}>
                        {log.status || log.action || "N/A"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {log.notes || "N/A"}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {log.changes ? (
                        <div className="max-w-xs overflow-hidden">
                          <code className="text-xs bg-gray-100 p-1 rounded block overflow-x-auto">
                            {typeof log.changes === "string"
                              ? log.changes
                              : JSON.stringify(log.changes).substring(0, 100)}
                          </code>
                        </div>
                      ) : (
                        "N/A"
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 font-mono">
                      {log.ipAddress || "N/A"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 px-6 py-4 flex justify-end gap-2 bg-gray-50">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function getActionBadgeColor(action) {
  const colors = {
    claim_intimated: "bg-blue-100 text-blue-800",
    approved: "bg-green-100 text-green-800",
    rejected: "bg-red-100 text-red-800",
    under_review: "bg-purple-100 text-purple-800",
    documents_pending: "bg-yellow-100 text-yellow-800",
    settled: "bg-teal-100 text-teal-800",
    created: "bg-indigo-100 text-indigo-800",
    updated: "bg-cyan-100 text-cyan-800",
    deleted: "bg-red-100 text-red-800",
  };
  return colors[action] || "bg-gray-100 text-gray-800";
}

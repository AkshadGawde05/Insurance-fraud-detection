"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import CreateClaimModal from "../../components/modals/CreateClaimModal";
import LogsModal from "../../components/modals/LogsModal";
import {
  exportToCSV,
  exportToExcel,
  exportToPDF,
  printTable,
  copyToClipboard,
} from "../../utils/exportUtils";

export default function ClaimsPage() {
  const { user } = useAuth();
  const [claims, setClaims] = useState([]);
  const [filteredClaims, setFilteredClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showLogsModal, setShowLogsModal] = useState(false);
  const [selectedClaimForLogs, setSelectedClaimForLogs] = useState(null);
  const [assignableUsers, setAssignableUsers] = useState([]);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchClaims();
    fetchAssignableUsers();
  }, []);

  const fetchAssignableUsers = async () => {
    try {
      const { data } = await api.get("/users?roles=manager,admin");
      console.log("Assignable users fetched:", data);
      setAssignableUsers(Array.isArray(data) ? data : data.users || []);
    } catch (err) {
      console.error("Failed to fetch assignable users:", err);
      setAssignableUsers([]);
    }
  };

  useEffect(() => {
    filterClaims();
    setCurrentPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm, statusFilter, startDate, endDate, claims]);

  const fetchClaims = async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/claims");
      setClaims(data);
      setFilteredClaims(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch claims");
    } finally {
      setLoading(false);
    }
  };

  const filterClaims = () => {
    let filtered = claims;

    // Apply status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter((c) => c.currentStatus === statusFilter);
    }

    // Apply date range filter
    if (startDate) {
      filtered = filtered.filter(
        (c) => new Date(c.createdAt) >= new Date(startDate),
      );
    }
    if (endDate) {
      filtered = filtered.filter(
        (c) => new Date(c.createdAt) <= new Date(endDate),
      );
    }

    // Apply search filter
    if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (c) =>
          c.claimId?.toLowerCase().includes(lowerSearch) ||
          c.customer?.firstName?.toLowerCase().includes(lowerSearch) ||
          c.customer?.email?.toLowerCase().includes(lowerSearch) ||
          c.customer?.phone?.toLowerCase().includes(lowerSearch),
      );
    }

    setFilteredClaims(filtered);
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      claim_intimated: {
        color: "bg-blue-100 text-blue-800",
        label: "Claim Intimated",
      },
      approved: { color: "bg-green-100 text-green-800", label: "Approved" },
      documents_pending: {
        color: "bg-yellow-100 text-yellow-800",
        label: "Documents Pending",
      },
      under_review: {
        color: "bg-purple-100 text-purple-800",
        label: "Under Review",
      },
      rejected: { color: "bg-red-100 text-red-800", label: "Rejected" },
      settled: { color: "bg-teal-100 text-teal-800", label: "Settled" },
    };
    const config = statusConfig[status] || {
      color: "bg-gray-100 text-gray-800",
      label: status,
    };
    return config;
  };

  // Pagination
  const totalPages = Math.ceil(filteredClaims.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedClaims = filteredClaims.slice(startIndex, endIndex);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Export functions
  const handleExport = (type) => {
    const exportData = filteredClaims.map((c) => ({
      "Claim No": c.claimId,
      "Claim Date": new Date(c.createdAt).toLocaleDateString(),
      Customer: c.customer?.firstName || "N/A",
      "Mobile No": c.customer?.phone || "N/A",
      Status: getStatusBadge(c.currentStatus).label,
      "Claim Amount": c.incident?.claimAmount || "N/A",
    }));

    const filename = `claims_${new Date().toISOString().split("T")[0]}`;

    switch (type) {
      case "excel":
        exportToExcel(exportData, `${filename}.xls`);
        break;
      case "csv":
        exportToCSV(exportData, `${filename}.csv`);
        break;
      case "pdf":
        exportToPDF(exportData, "Claims Report");
        break;
      case "print":
        printTable(exportData, "Claims Report");
        break;
      case "copy":
        copyToClipboard(exportData);
        break;
      default:
        break;
    }
  };

  const handleDelete = async (claimId) => {
    if (!confirm("Are you sure you want to delete this claim?")) return;

    try {
      await api.delete(`/claims/${claimId}`);
      fetchClaims();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete claim");
    }
  };

  const handleCopyLink = (claimId) => {
    const url = `${window.location.origin}/claims/${claimId}`;
    navigator.clipboard.writeText(url).then(
      () => alert("Link copied to clipboard!"),
      () => alert("Failed to copy link"),
    );
  };

  const handleAssignUser = async (claimId, userId) => {
    try {
      await api.patch(`/claims/${claimId}`, { assignedTo: userId });
      fetchClaims();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to assign claim");
    }
  };

  const handleViewLogs = (claimId) => {
    setSelectedClaimForLogs(claimId);
    setShowLogsModal(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Claims</h1>
          <p className="text-gray-600">Manage and track insurance claims</p>
        </div>
        <button
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
          onClick={() => setShowCreateModal(true)}
        >
          + Create Claim
        </button>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          {error}
        </div>
      )}

      <div className="bg-white rounded-lg shadow">
        {/* Export Buttons */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex flex-wrap gap-2 mb-4">
            <button
              onClick={() => handleExport("print")}
              className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded hover:bg-blue-700 transition-colors"
            >
              Print
            </button>
            <button
              onClick={() => handleExport("excel")}
              className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded hover:bg-green-700 transition-colors"
            >
              Excel
            </button>
            <button
              onClick={() => handleExport("pdf")}
              className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded hover:bg-red-700 transition-colors"
            >
              PDF
            </button>
            <button
              onClick={() => handleExport("csv")}
              className="px-4 py-2 bg-yellow-600 text-white text-sm font-medium rounded hover:bg-yellow-700 transition-colors"
            >
              CSV
            </button>
            <button
              onClick={() => handleExport("copy")}
              className="px-4 py-2 bg-gray-600 text-white text-sm font-medium rounded hover:bg-gray-700 transition-colors"
            >
              Copy
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex flex-col gap-4">
            {/* Date Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Start Date
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  End Date
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div className="flex items-end">
                <button
                  onClick={() => {
                    setStartDate("");
                    setEndDate("");
                    setStatusFilter("all");
                    setSearchTerm("");
                  }}
                  className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Clear
                </button>
              </div>
            </div>

            {/* Search and Status Filter */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Search by claim no, customer name, email, or phone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full sm:w-auto px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All Status</option>
                  <option value="claim_intimated">Claim Intimated</option>
                  <option value="documents_pending">Documents Pending</option>
                  <option value="under_review">Under Review</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                  <option value="settled">Settled</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Claim No
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Claim Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Mobile No
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Assigned To
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paginatedClaims.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    className="px-6 py-8 text-center text-gray-500"
                  >
                    No claims found
                  </td>
                </tr>
              ) : (
                paginatedClaims.map((claim) => {
                  const statusBadge = getStatusBadge(claim.currentStatus);
                  return (
                    <tr key={claim._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-blue-600">
                          {claim.claimId}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {new Date(claim.createdAt).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {claim.customer?.firstName || "N/A"}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {claim.customer?.phone || "-"}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusBadge.color}`}
                        >
                          {statusBadge.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="relative inline-block w-40 group">
                          <select
                            value={claim.assignedTo?._id || ""}
                            onChange={(e) =>
                              handleAssignUser(claim._id, e.target.value)
                            }
                            className="w-full px-3 py-2 bg-gradient-to-r from-white to-gray-50 border-2 border-gray-200 rounded-lg text-xs font-medium text-gray-700 appearance-none cursor-pointer transition-all duration-200 hover:border-blue-400 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 focus:border-blue-500 disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed group-hover:bg-blue-50"
                          >
                            <option value="">
                              {claim.assignedTo ? "Change" : "Assign"}
                            </option>
                            {assignableUsers.map((manager) => {
                              const userType = manager.type || manager.role;
                              const typeLabel =
                                userType === "superadmin"
                                  ? "Super Admin"
                                  : userType === "admin"
                                    ? "Admin"
                                    : userType === "manager" ||
                                        manager.role === "manager"
                                      ? "Manager"
                                      : "User";
                              return (
                                <option
                                  key={manager._id}
                                  value={manager._id}
                                  className="bg-white"
                                >
                                  {typeLabel} - {manager.firstName}
                                </option>
                              );
                            })}
                          </select>
                          {/* Enhanced Dropdown Icon */}
                          <svg
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 pointer-events-none transition-transform duration-200 group-hover:scale-110"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M19 14l-7 7m0 0l-7-7m7 7V3"
                            />
                          </svg>
                        </div>
                        {/* Show assigned user badge with enhanced styling */}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center gap-2">
                          {/* View */}
                          <button
                            onClick={() =>
                              (window.location.href = `/claims/${claim._id}`)
                            }
                            className="text-blue-600 hover:text-blue-900"
                            title="View details"
                          >
                            <svg
                              className="w-5 h-5"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                              />
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                              />
                            </svg>
                          </button>

                          {/* Edit */}
                          <button
                            onClick={() =>
                              (window.location.href = `/claims/${claim._id}/edit`)
                            }
                            className="text-green-600 hover:text-green-900"
                            title="Edit claim"
                          >
                            <svg
                              className="w-5 h-5"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                              />
                            </svg>
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => handleDelete(claim._id)}
                            className="text-red-600 hover:text-red-900"
                            title="Delete claim"
                          >
                            <svg
                              className="w-5 h-5"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                              />
                            </svg>
                          </button>

                          {/* Copy Link */}
                          <button
                            onClick={() => handleCopyLink(claim._id)}
                            className="text-purple-600 hover:text-purple-900"
                            title="Copy link"
                          >
                            <svg
                              className="w-5 h-5"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                              />
                            </svg>
                          </button>

                          {/* Upload */}
                          <button
                            onClick={() =>
                              (window.location.href = `/claims/${claim._id}/upload`)
                            }
                            className="text-orange-600 hover:text-orange-900"
                            title="Upload documents"
                          >
                            <svg
                              className="w-5 h-5"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                              />
                            </svg>
                          </button>

                          {/* View Logs */}
                          <button
                            onClick={() => handleViewLogs(claim._id)}
                            className="text-gray-600 hover:text-gray-900"
                            title="View logs"
                          >
                            <svg
                              className="w-5 h-5"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                              />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
          <div className="text-sm text-gray-700">
            Showing <span className="font-medium">{startIndex + 1}</span> -{" "}
            <span className="font-medium">
              {Math.min(endIndex, filteredClaims.length)}
            </span>{" "}
            of <span className="font-medium">{filteredClaims.length}</span>{" "}
            entries
          </div>

          {totalPages > 1 && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3 py-1 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>

              <div className="flex gap-1">
                {[...Array(totalPages)].map((_, index) => {
                  const pageNumber = index + 1;
                  if (
                    pageNumber === 1 ||
                    pageNumber === totalPages ||
                    (pageNumber >= currentPage - 1 &&
                      pageNumber <= currentPage + 1)
                  ) {
                    return (
                      <button
                        key={pageNumber}
                        onClick={() => handlePageChange(pageNumber)}
                        className={`px-3 py-1 border rounded-md text-sm font-medium ${
                          currentPage === pageNumber
                            ? "bg-blue-600 text-white border-blue-600"
                            : "border-gray-300 text-gray-700 hover:bg-gray-50"
                        }`}
                      >
                        {pageNumber}
                      </button>
                    );
                  } else if (
                    pageNumber === currentPage - 2 ||
                    pageNumber === currentPage + 2
                  ) {
                    return (
                      <span
                        key={pageNumber}
                        className="px-2 py-1 text-gray-500"
                      >
                        ...
                      </span>
                    );
                  }
                  return null;
                })}
              </div>

              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-3 py-1 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Create Claim Modal */}
      <CreateClaimModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onClaimCreated={() => {
          fetchClaims();
          setShowCreateModal(false);
        }}
      />

      {/* Logs Modal */}
      <LogsModal
        isOpen={showLogsModal}
        onClose={() => setShowLogsModal(false)}
        claimId={selectedClaimForLogs}
      />
    </div>
  );
}

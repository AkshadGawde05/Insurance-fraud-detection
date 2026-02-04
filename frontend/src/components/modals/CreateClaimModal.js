"use client";

import { useState } from "react";
import api from "../../services/api";

export default function CreateClaimModal({ isOpen, onClose, onClaimCreated }) {
  const [formData, setFormData] = useState({
    claimNumber: "",
    policyNumber: "",
    date: "",
    lossDate: "",
    location: "",
    placeOfSurvey: "",
    email: "",
    mobileNumber: "",
    claimAmount: "",
    status: "claim_intimated",
    insuredName: "",
    reason: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Prepare data according to backend Claim model structure
      const claimData = {
        claimId: formData.claimNumber,
        customer: {
          firstName: formData.insuredName,
          email: formData.email,
          phone: formData.mobileNumber,
        },
        insurance: {
          insuranceId: formData.policyNumber,
          policyTitle: formData.policyNumber,
          insuredPerson: formData.insuredName,
        },
        incident: {
          date: formData.lossDate,
          location: {
            address: formData.location,
            city: formData.placeOfSurvey,
          },
          reason: formData.reason,
          claimAmount: parseFloat(formData.claimAmount) || 0,
          description: formData.reason,
        },
        currentStatus: formData.status,
      };

      // Create claim and redirect
      const response = await api.post("/claims", claimData);

      if (response.data._id) {
        window.location.href = `/claims/${response.data._id}`;
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create claim");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
          <h2 className="text-xl font-bold">Create Claim</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Claim Number */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Claim Number <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="claimNumber"
                required
                value={formData.claimNumber}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter claim number"
              />
            </div>

            {/* Policy Number */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Policy Number <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="policyNumber"
                required
                value={formData.policyNumber}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter policy number"
              />
            </div>

            {/* Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="date"
                required
                value={formData.date}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Loss Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Loss Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="lossDate"
                required
                value={formData.lossDate}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Location */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="location"
                required
                value={formData.location}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter location"
              />
            </div>

            {/* Place Of Survey */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Place Of Survey <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="placeOfSurvey"
                required
                value={formData.placeOfSurvey}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter place of survey"
              />
            </div>

            {/* E-Mail */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                E-Mail <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter email"
              />
            </div>

            {/* Mobile Number */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mobile Number <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                name="mobileNumber"
                required
                value={formData.mobileNumber}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter mobile number"
              />
            </div>

            {/* Claim Amount */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Claim Amount <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="claimAmount"
                required
                min="0"
                step="0.01"
                value={formData.claimAmount}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter claim amount"
              />
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status <span className="text-red-500">*</span>
              </label>
              <select
                name="status"
                required
                value={formData.status}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="claim_intimated">Claim Intimated</option>
                <option value="documents_pending">Documents Pending</option>
                <option value="under_review">Under Review</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="settled">Settled</option>
              </select>
            </div>

            {/* Insured Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Insured Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="insuredName"
                required
                value={formData.insuredName}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter insured name"
              />
            </div>

            {/* Reason - Full Width */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reason <span className="text-red-500">*</span>
              </label>
              <textarea
                name="reason"
                required
                rows="4"
                value={formData.reason}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter reason"
              />
            </div>
          </div>

          {/* Submit Button */}
          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-6 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Creating..." : "Create"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

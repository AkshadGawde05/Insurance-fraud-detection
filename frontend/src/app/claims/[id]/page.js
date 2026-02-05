"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import api from "../../../services/api";

export default function ClaimDetailPage({ params }) {
  const router = useRouter();
  const { id } = use(params); // Unwrap the params Promise
  const [claim, setClaim] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("fee-bill");
  const [formData, setFormData] = useState({
    // Fee Bill
    professionalFee: "",
    dateOfVisits: "",
    conveyanceChargesFinal: "",
    conveyanceChargesReinspection: "",
    haltingCharges: "",
    reinspectionCharges: "",
    totalDistanceFinal: "",
    ratePerKmFinal: "",
    totalDistanceReinspection: "",
    ratePerKmReinspection: "",
    numberOfPhotos: "",
    ratePerPhotograph: "",
    tollTax: "",
    totalAmount: "",
    gstType: "igst",
    cgst: "",
    sgst: "",
    igst: "",
    netTotalAmount: "",
    // Bank Details
    bankName: "",
    branchName: "",
    branchAddress: "",
    accountNumber: "",
    ifscCode: "",
    micrCode: "",
    idNumber: "",
    gstin: "",
    // Policy Details
    policyType: "",
    policyNumber: "",
    insuredName: "",
    insuredDeclaredValue: "",
    issuingOfficeCode: "",
    businessOccupation: "",
    mobileNumber: "",
    vehicleNumber: "",
    engineNumber: "",
    chassisNumber: "",
    make: "",
    model: "",
    yearOfManufacture: "",
    cubicCapacity: "",
    seatingCapacity: "",
    insuranceStartDate: "",
    insuranceExpiryDate: "",
    previousPolicyNumber: "",
    zeroDepreciation: "",
    noClaimBonus: "",
    nilDepreciation: "",
    additionalTowingCharges: "",
    addressOfInsured: "",
    issuingOfficeAddress: "",
    // Vehicle & License Details
    licenseNumber: "",
    licenseHolderName: "",
    dateOfBirth: "",
    fatherHusbandName: "",
    licenseHolderAddress: "",
    licenseIssueDate: "",
    licenseExpiryDate: "",
    vehicleClass: "",
    stateCode: "",
    licenseType: "",
  });
  const [uploadFile, setUploadFile] = useState(null);
  const [documents, setDocuments] = useState([]);

  useEffect(() => {
    fetchClaimDetails();
    fetchDocuments();
  }, [id]);

  const fetchClaimDetails = async () => {
    try {
      const { data } = await api.get(`/claims/${id}`);
      console.log("Fetched claim data:", data);
      setClaim(data);

      // Map claim data to form fields
      const surveyorData = data.surveyorAssessment || {};
      const fees = surveyorData.fees || {};
      const taxes = surveyorData.taxes || {};
      const bankDetails = surveyorData.bankDetails || {};
      const policyDetails = surveyorData.policyDetails || {};
      const drivingLicense = surveyorData.drivingLicense || {};

      setFormData({
        ...formData,

        // Fee Bill - Fees
        professionalFee: fees.professional || "",
        dateOfVisits: surveyorData.dateOfVisits || "",
        conveyanceChargesFinal: fees.conveyanceChargesFinal || "",
        conveyanceChargesReinspection: fees.conveyanceChargesReinspection || "",
        haltingCharges: fees.halting || "",
        reinspectionCharges: fees.reinspection || "",
        totalDistanceFinal: fees.totalDistanceFinal || "",
        ratePerKmFinal: fees.ratePerKmFinal || "",
        totalDistanceReinspection: fees.totalDistanceReinspection || "",
        ratePerKmReinspection: fees.ratePerKmReinspection || "",
        numberOfPhotos: fees.numberOfPhotos || "",
        ratePerPhotograph: fees.ratePerPhotograph || "",
        tollTax: fees.tollTax || "",
        totalAmount: fees.totalAmount || "",

        // Fee Bill - GST
        gstType: surveyorData.gstType?.toLowerCase() || "igst",
        cgst: taxes.cgst || "",
        sgst: taxes.sgst || "",
        igst: taxes.igst || "",
        netTotalAmount: surveyorData.netTotalAmount || "",

        // Fee Bill - Bank Details
        bankName: bankDetails.bankName || "",
        branchName: bankDetails.branchName || "",
        branchAddress: bankDetails.branchAddress || "",
        accountNumber: bankDetails.accountNumber || "",
        ifscCode: bankDetails.ifscCode || "",
        micrCode: bankDetails.micrCode || "",
        idNumber: bankDetails.idNo || "",
        gstin: bankDetails.gstin || "",

        // Policy Details
        policyType: policyDetails.policyType || "",
        policyNumber:
          policyDetails.policyNumber || data.insurance?.insuranceId || "",
        insuredName:
          policyDetails.nameOfInsured || data.insurance?.insuredPerson || "",
        insuredDeclaredValue: policyDetails.insuredDeclaredValue || "",
        issuingOfficeCode: policyDetails.issuingOfficeAddressCode || "",
        businessOccupation: policyDetails.businessOccupation || "",
        mobileNumber: policyDetails.mobileNo || data.customer?.phone || "",
        vehicleNumber:
          policyDetails.vehicleNo || drivingLicense.vehicleNumber || "",
        engineNumber: policyDetails.engineNo || "",
        chassisNumber: policyDetails.chassisNo || "",
        make: policyDetails.make || "",
        model: policyDetails.model || "",
        yearOfManufacture: policyDetails.yearOfManufacture || "",
        cubicCapacity: policyDetails.cubicCapacity || "",
        seatingCapacity: policyDetails.seatingCapacity || "",
        insuranceStartDate: policyDetails.insuranceStartDate || "",
        insuranceExpiryDate: policyDetails.insuranceExpiryDate || "",
        previousPolicyNumber: policyDetails.previousPolicyNumber || "",
        zeroDepreciation: policyDetails.zeroDept ? "yes" : "no",
        noClaimBonus: policyDetails.noClaimBonus || "",
        nilDepreciation: policyDetails.nilDepreciation ? "yes" : "no",
        additionalTowingCharges: policyDetails.additionalTowingCharges || "",
        addressOfInsured: policyDetails.addressOfInsured || "",
        issuingOfficeAddress: policyDetails.issuingOfficeAddress || "",

        // Vehicle/Driving License Details
        licenseNumber: drivingLicense.licenseNumber || "",
        licenseHolderName: drivingLicense.nameOfLicenseHolder || "",
        dateOfBirth: drivingLicense.dateOfBirth || "",
        fatherHusbandName: drivingLicense.fatherHusbandName || "",
        licenseHolderAddress: drivingLicense.addressOfLicenseHolder || "",
        licenseIssueDate: drivingLicense.licenseIssueDate || "",
        licenseExpiryDate: drivingLicense.licenseExpiryDate || "",
        vehicleClass: drivingLicense.vehicleClass || "",
        stateCode: drivingLicense.stateCode || "",
        licenseType: drivingLicense.licenseType || "",
      });
    } catch (error) {
      console.error("Failed to fetch claim", error);
      alert(
        "Failed to load claim details: " +
          (error.response?.data?.message || error.message),
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchDocuments = async () => {
    try {
      const { data } = await api.get(`/claims/${id}/documents`);
      setDocuments(data.documents || []);
    } catch (error) {
      console.error("Failed to fetch documents:", error);
    }
  };

  const handleDocumentUpload = async (file, documentType) => {
    try {
      // Validate file type
      const allowedExtensions = ["pdf", "png", "jpg", "jpeg"];
      const fileExt = file.name.split(".").pop().toLowerCase();

      if (!allowedExtensions.includes(fileExt)) {
        alert("Only PDF, PNG, JPG files are allowed");
        return;
      }

      // Validate file size based on document type
      const sizeLimit =
        documentType === "FIR_COPY" || documentType === "POLICY"
          ? 5 * 1024 * 1024 // 5MB
          : 2 * 1024 * 1024; // 2MB

      if (file.size > sizeLimit) {
        const limitMB = sizeLimit / (1024 * 1024);
        alert(`File size exceeds ${limitMB}MB limit for ${documentType}`);
        return;
      }

      // Create form data
      const formData = new FormData();
      formData.append("document", file);
      formData.append("documentType", documentType);

      console.log(`Uploading ${documentType}:`, file.name);

      // Upload file
      const response = await api.post(`/claims/${id}/documents`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      console.log("Upload response:", response.data);
      alert(`${documentType} uploaded successfully`);

      // Refresh documents list
      fetchDocuments();
    } catch (error) {
      console.error("Document upload error:", error);
      alert(
        "Failed to upload document: " +
          (error.response?.data?.message || error.message),
      );
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmitFeeBill = async () => {
    try {
      console.log("=== FORM DATA BEFORE SUBMIT ===");
      console.log("professionalFee:", formData.professionalFee);
      console.log("reinspectionCharges:", formData.reinspectionCharges);
      console.log("conveyanceChargesFinal:", formData.conveyanceChargesFinal);
      console.log("totalDistanceFinal:", formData.totalDistanceFinal);
      console.log("ratePerKmFinal:", formData.ratePerKmFinal);
      console.log("numberOfPhotos:", formData.numberOfPhotos);
      console.log("ratePerPhotograph:", formData.ratePerPhotograph);
      console.log("tollTax:", formData.tollTax);
      console.log("totalAmount:", formData.totalAmount);
      console.log("cgst:", formData.cgst);
      console.log("sgst:", formData.sgst);
      console.log("igst:", formData.igst);
      console.log("netTotalAmount:", formData.netTotalAmount);
      console.log("bankName:", formData.bankName);
      console.log("accountNumber:", formData.accountNumber);

      const updateData = {
        surveyorAssessment: {
          dateOfVisits: formData.dateOfVisits || null,
          fees: {
            professional: parseFloat(formData.professionalFee) || 0,
            reinspection: parseFloat(formData.reinspectionCharges) || 0,

            // Conveyance - Final
            conveyanceChargesFinal:
              parseFloat(formData.conveyanceChargesFinal) || 0,
            totalDistanceFinal: parseFloat(formData.totalDistanceFinal) || 0,
            ratePerKmFinal: parseFloat(formData.ratePerKmFinal) || 0,

            // Conveyance - Re-inspection
            conveyanceChargesReinspection:
              parseFloat(formData.conveyanceChargesReinspection) || 0,
            totalDistanceReinspection:
              parseFloat(formData.totalDistanceReinspection) || 0,
            ratePerKmReinspection:
              parseFloat(formData.ratePerKmReinspection) || 0,

            // Other charges
            halting: parseFloat(formData.haltingCharges) || 0,
            numberOfPhotos: parseFloat(formData.numberOfPhotos) || 0,
            ratePerPhotograph: parseFloat(formData.ratePerPhotograph) || 0,
            tollTax: parseFloat(formData.tollTax) || 0,

            // Subtotal
            totalAmount: parseFloat(formData.totalAmount) || 0,
          },

          // GST Details
          gstType: (formData.gstType || "igst").toUpperCase(),
          taxes: {
            cgst: parseFloat(formData.cgst) || 0,
            sgst: parseFloat(formData.sgst) || 0,
            igst: parseFloat(formData.igst) || 0,
          },

          // Net Total
          netTotalAmount: parseFloat(formData.netTotalAmount) || 0,

          // Bank Details
          bankDetails: {
            bankName: formData.bankName || "",
            branchName: formData.branchName || "",
            branchAddress: formData.branchAddress || "",
            accountNumber: formData.accountNumber || "",
            ifscCode: formData.ifscCode || "",
            micrCode: formData.micrCode || "",
            idNo: formData.idNumber || "",
            gstin: formData.gstin || "",
          },
        },
      };

      console.log(
        "Sending fee bill data:",
        JSON.stringify(updateData, null, 2),
      );

      const response = await api.put(`/claims/${id}`, updateData);

      console.log("Response from server:", response.data);
      console.log(
        "Saved surveyorAssessment:",
        response.data.surveyorAssessment,
      );

      alert("Fee bill updated successfully");

      // Refresh claim data to show updated values
      fetchClaimDetails();
    } catch (error) {
      console.error("Fee bill update error:", error);
      alert(
        "Failed to update fee bill: " +
          (error.response?.data?.message || error.message),
      );
    }
  };

  const handleSubmitPolicyDetails = async () => {
    try {
      const updateData = {
        surveyorAssessment: {
          policyDetails: {
            policyType: formData.policyType || "",
            policyNumber: formData.policyNumber || "",
            nameOfInsured: formData.insuredName || "",
            insuredDeclaredValue:
              parseFloat(formData.insuredDeclaredValue) || 0,
            issuingOfficeAddressCode: formData.issuingOfficeCode || "",
            businessOccupation: formData.businessOccupation || "",
            mobileNo: formData.mobileNumber || "",
            vehicleNo: formData.vehicleNumber || "",
            engineNo: formData.engineNumber || "",
            chassisNo: formData.chassisNumber || "",
            make: formData.make || "",
            model: formData.model || "",
            yearOfManufacture: parseInt(formData.yearOfManufacture) || null,
            cubicCapacity: formData.cubicCapacity || "",
            seatingCapacity: formData.seatingCapacity || "",
            insuranceStartDate: formData.insuranceStartDate || null,
            insuranceExpiryDate: formData.insuranceExpiryDate || null,
            previousPolicyNumber: formData.previousPolicyNumber || "",
            zeroDept: formData.zeroDepreciation
              ? formData.zeroDepreciation.toLowerCase() === "yes" ||
                formData.zeroDepreciation === "true" ||
                formData.zeroDepreciation === true
              : false,
            noClaimBonus: parseFloat(formData.noClaimBonus) || 0,
            nilDepreciation: formData.nilDepreciation
              ? formData.nilDepreciation.toLowerCase() === "yes" ||
                formData.nilDepreciation === "true" ||
                formData.nilDepreciation === true
              : false,
            additionalTowingCharges: formData.additionalTowingCharges || "",
            addressOfInsured: formData.addressOfInsured || "",
            issuingOfficeAddress: formData.issuingOfficeAddress || "",
          },
        },
      };

      console.log(
        "Sending policy details:",
        JSON.stringify(updateData, null, 2),
      );

      const response = await api.put(`/claims/${id}`, updateData);

      console.log("Policy details response:", response.data);

      alert("Policy details updated successfully");
      fetchClaimDetails();
    } catch (error) {
      console.error("Policy details update error:", error);
      alert(
        "Failed to update policy details: " +
          (error.response?.data?.message || error.message),
      );
    }
  };

  const handleSubmitVehicleDetails = async () => {
    try {
      const updateData = {
        surveyorAssessment: {
          drivingLicense: {
            vehicleNumber: formData.vehicleNumber || "",
            licenseNumber: formData.licenseNumber || "",
            nameOfLicenseHolder: formData.licenseHolderName || "",
            dateOfBirth: formData.dateOfBirth || null,
            fatherHusbandName: formData.fatherHusbandName || "",
            addressOfLicenseHolder: formData.licenseHolderAddress || "",
            licenseIssueDate: formData.licenseIssueDate || null,
            licenseExpiryDate: formData.licenseExpiryDate || null,
            vehicleClass: formData.vehicleClass || "",
            stateCode: formData.stateCode || "",
            licenseType: formData.licenseType || "",
          },
        },
      };

      console.log(
        "Sending vehicle details:",
        JSON.stringify(updateData, null, 2),
      );

      const response = await api.put(`/claims/${id}`, updateData);

      console.log("Vehicle details response:", response.data);

      alert("Vehicle details updated successfully");
      fetchClaimDetails();
    } catch (error) {
      console.error("Vehicle details update error:", error);
      alert(
        "Failed to update vehicle details: " +
          (error.response?.data?.message || error.message),
      );
    }
  };

  const tabs = [
    { id: "fee-bill", label: "Fee Bill" },
    { id: "policy-details", label: "Policy Details" },
    { id: "vehicle-details", label: "Vehicle Details" },
    { id: "document", label: "Document" },
    { id: "estimate-damage", label: "Estimate Damage" },
    { id: "video-photos", label: "Video & Photos" },
    { id: "final-report", label: "Final Report" },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header Card */}
      <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              #{claim?.claimId || "N/A"}
            </h1>
            <div className="flex items-center gap-6">
              <div className="px-4 py-2 bg-blue-50 rounded-lg">
                <span className="text-xs font-medium text-gray-500 block mb-1">
                  Status
                </span>
                <span className="text-sm font-semibold text-blue-700">
                  {claim?.currentStatus
                    ? claim.currentStatus.replace(/_/g, " ").toUpperCase()
                    : "N/A"}
                </span>
              </div>
            </div>
          </div>
          <div className="flex gap-3">
            <button className="px-5 py-2.5 bg-orange-500 text-white rounded-lg hover:bg-orange-600 font-medium shadow-sm">
              Print
            </button>
            <button className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium shadow-sm">
              Recheck
            </button>
          </div>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-gray-200">
          <div>
            <p className="text-xs font-medium text-gray-500 mb-1">Claim Date</p>
            <p className="text-base font-semibold text-gray-900">
              {claim?.incident?.date
                ? new Date(claim.incident.date).toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })
                : "N/A"}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500 mb-1">Created At</p>
            <p className="text-base font-semibold text-gray-900">
              {claim?.createdAt
                ? new Date(claim.createdAt).toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })
                : "N/A"}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500 mb-1">
              Claim Amount
            </p>
            <p className="text-base font-semibold text-gray-900">
              ₹
              {claim?.incident?.claimAmount
                ? claim.incident.claimAmount.toLocaleString("en-IN")
                : "0"}
            </p>
          </div>
        </div>
      </div>

      {/* Reason Card */}
      <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Reason</h3>
        <p className="text-base text-gray-900 leading-relaxed">
          {claim?.incident?.reason ||
            claim?.incident?.description ||
            "No reason provided"}
        </p>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6" aria-label="Tabs">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {/* Fee Bill Tab */}
          {activeTab === "fee-bill" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Professional Fee on Estimate (Rs.)
                  </label>
                  <input
                    type="number"
                    name="professionalFee"
                    value={formData.professionalFee}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Reinspection Charges
                  </label>
                  <input
                    type="number"
                    name="reinspectionCharges"
                    value={formData.reinspectionCharges}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date of Visits
                  </label>
                  <input
                    type="date"
                    name="dateOfVisits"
                    value={formData.dateOfVisits}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Halting Charges
                  </label>
                  <input
                    type="number"
                    name="haltingCharges"
                    value={formData.haltingCharges}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Conveyance Charges - Final
                  </label>
                  <input
                    type="number"
                    name="conveyanceChargesFinal"
                    value={formData.conveyanceChargesFinal}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Total Distance (Final) in km
                  </label>
                  <input
                    type="number"
                    name="totalDistanceFinal"
                    value={formData.totalDistanceFinal}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Rate per km (Final)
                  </label>
                  <input
                    type="number"
                    name="ratePerKmFinal"
                    value={formData.ratePerKmFinal}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Conveyance Charges - Re-inspection
                  </label>
                  <input
                    type="number"
                    name="conveyanceChargesReinspection"
                    value={formData.conveyanceChargesReinspection}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Total Distance (Re-inspection) in km
                  </label>
                  <input
                    type="number"
                    name="totalDistanceReinspection"
                    value={formData.totalDistanceReinspection}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Rate per km (Re-inspection)
                  </label>
                  <input
                    type="number"
                    name="ratePerKmReinspection"
                    value={formData.ratePerKmReinspection}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Number of Photos
                  </label>
                  <input
                    type="number"
                    name="numberOfPhotos"
                    value={formData.numberOfPhotos}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Rate per Photograph
                  </label>
                  <input
                    type="number"
                    name="ratePerPhotograph"
                    value={formData.ratePerPhotograph}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Toll Tax
                  </label>
                  <input
                    type="number"
                    name="tollTax"
                    value={formData.tollTax}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Total Amount
                  </label>
                  <input
                    type="number"
                    name="totalAmount"
                    value={formData.totalAmount}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* GST Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select GST Type
                </label>
                <div className="space-y-2">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="gstType"
                      value="cgst-sgst"
                      checked={formData.gstType === "cgst-sgst"}
                      onChange={handleInputChange}
                      className="mr-2"
                    />
                    CGST + SGST (9% Each)
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="gstType"
                      value="igst"
                      checked={formData.gstType === "igst"}
                      onChange={handleInputChange}
                      className="mr-2"
                    />
                    IGST (18%)
                  </label>
                </div>
              </div>

              {/* GST Fields */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    CGST @ 9%
                  </label>
                  <input
                    type="number"
                    name="cgst"
                    value={formData.cgst}
                    onChange={handleInputChange}
                    disabled={formData.gstType === "igst"}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    SGST @ 9%
                  </label>
                  <input
                    type="number"
                    name="sgst"
                    value={formData.sgst}
                    onChange={handleInputChange}
                    disabled={formData.gstType === "igst"}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    IGST @ 18%
                  </label>
                  <input
                    type="number"
                    name="igst"
                    value={formData.igst}
                    onChange={handleInputChange}
                    disabled={formData.gstType === "cgst-sgst"}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Net Total Amount
                </label>
                <input
                  type="number"
                  name="netTotalAmount"
                  value={formData.netTotalAmount}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Bank Details */}
              <div className="mt-8">
                <h3 className="text-lg font-semibold text-blue-600 mb-4">
                  Bank & Other Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Bank Name
                    </label>
                    <input
                      type="text"
                      name="bankName"
                      value={formData.bankName}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Branch Name
                    </label>
                    <input
                      type="text"
                      name="branchName"
                      value={formData.branchName}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Branch Address
                    </label>
                    <input
                      type="text"
                      name="branchAddress"
                      value={formData.branchAddress}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Bank A/C Number
                    </label>
                    <input
                      type="text"
                      name="accountNumber"
                      value={formData.accountNumber}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      IFSC Code
                    </label>
                    <input
                      type="text"
                      name="ifscCode"
                      value={formData.ifscCode}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      MICR Code
                    </label>
                    <input
                      type="text"
                      name="micrCode"
                      value={formData.micrCode}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      ID No.
                    </label>
                    <input
                      type="text"
                      name="idNumber"
                      value={formData.idNumber}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      GSTIN (UIIC)
                    </label>
                    <input
                      type="text"
                      name="gstin"
                      value={formData.gstin}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              <button
                onClick={handleSubmitFeeBill}
                className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Submit Professional Fee Details
              </button>
            </div>
          )}

          {/* Policy Details Tab */}
          {activeTab === "policy-details" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Policy Type
                  </label>
                  <input
                    type="text"
                    name="policyType"
                    value={formData.policyType}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Policy Number
                  </label>
                  <input
                    type="text"
                    name="policyNumber"
                    value={formData.policyNumber}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Name of the Insured
                  </label>
                  <input
                    type="text"
                    name="insuredName"
                    value={formData.insuredName}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Insured Declared Value
                  </label>
                  <input
                    type="number"
                    name="insuredDeclaredValue"
                    value={formData.insuredDeclaredValue}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Issuing Office Address Code
                  </label>
                  <input
                    type="text"
                    name="issuingOfficeCode"
                    value={formData.issuingOfficeCode}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Business/Occupation
                  </label>
                  <input
                    type="text"
                    name="businessOccupation"
                    value={formData.businessOccupation}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Mobile No.
                  </label>
                  <input
                    type="tel"
                    name="mobileNumber"
                    value={formData.mobileNumber}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Vehicle No.
                  </label>
                  <input
                    type="text"
                    name="vehicleNumber"
                    value={formData.vehicleNumber}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Engine No.
                  </label>
                  <input
                    type="text"
                    name="engineNumber"
                    value={formData.engineNumber}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Chassis No.
                  </label>
                  <input
                    type="text"
                    name="chassisNumber"
                    value={formData.chassisNumber}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Make
                  </label>
                  <input
                    type="text"
                    name="make"
                    value={formData.make}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Model
                  </label>
                  <input
                    type="text"
                    name="model"
                    value={formData.model}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Year of Manufacture
                  </label>
                  <input
                    type="number"
                    name="yearOfManufacture"
                    value={formData.yearOfManufacture}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cubic Capacity
                  </label>
                  <input
                    type="text"
                    name="cubicCapacity"
                    value={formData.cubicCapacity}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Seating Capacity
                  </label>
                  <input
                    type="number"
                    name="seatingCapacity"
                    value={formData.seatingCapacity}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Insurance Start Date
                  </label>
                  <input
                    type="date"
                    name="insuranceStartDate"
                    value={formData.insuranceStartDate}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Insurance Expiry Date
                  </label>
                  <input
                    type="date"
                    name="insuranceExpiryDate"
                    value={formData.insuranceExpiryDate}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Previous Policy Number
                  </label>
                  <input
                    type="text"
                    name="previousPolicyNumber"
                    value={formData.previousPolicyNumber}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Zero Dept(Yes/No)
                  </label>
                  <input
                    type="text"
                    name="zeroDepreciation"
                    value={formData.zeroDepreciation}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    No Claim Bonus (%)
                  </label>
                  <input
                    type="number"
                    name="noClaimBonus"
                    value={formData.noClaimBonus}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nil Depreciation Without Excess(Yes/No)
                  </label>
                  <input
                    type="text"
                    name="nilDepreciation"
                    value={formData.nilDepreciation}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Additional Towing Charges
                  </label>
                  <input
                    type="number"
                    name="additionalTowingCharges"
                    value={formData.additionalTowingCharges}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Address of the Insured
                </label>
                <textarea
                  name="addressOfInsured"
                  rows="3"
                  value={formData.addressOfInsured}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Issuing Office Address
                </label>
                <textarea
                  name="issuingOfficeAddress"
                  rows="3"
                  value={formData.issuingOfficeAddress}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <button
                onClick={handleSubmitPolicyDetails}
                className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Update Insurance Details
              </button>
            </div>
          )}

          {/* Vehicle Details Tab */}
          {activeTab === "vehicle-details" && (
            <div className="space-y-6">
              {/* Vehicle Number Section */}
              <div className="flex items-end gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Vehicle Number:
                  </label>
                  <input
                    type="text"
                    name="vehicleNumber"
                    value={formData.vehicleNumber}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter vehicle number"
                  />
                </div>
                <button className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-medium">
                  View
                </button>
              </div>

              {/* No Registration Message */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-700">
                  No vehicle registrations found for this claim.
                </p>
              </div>

              {/* Driving License Details */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-6 text-center">
                  Driving License Details
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      License Number
                    </label>
                    <input
                      type="text"
                      name="licenseNumber"
                      value={formData.licenseNumber}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder="N/A"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Name of the License Holder
                    </label>
                    <input
                      type="text"
                      name="licenseHolderName"
                      value={formData.licenseHolderName}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder="N/A"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Date of Birth
                    </label>
                    <input
                      type="date"
                      name="dateOfBirth"
                      value={formData.dateOfBirth}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Father/Husband's Name
                    </label>
                    <input
                      type="text"
                      name="fatherHusbandName"
                      value={formData.fatherHusbandName}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder="N/A"
                    />
                  </div>
                </div>

                <div className="mt-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Address of the License Holder
                  </label>
                  <textarea
                    name="licenseHolderAddress"
                    rows="4"
                    value={formData.licenseHolderAddress}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="N/A"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      License Issue Date
                    </label>
                    <input
                      type="date"
                      name="licenseIssueDate"
                      value={formData.licenseIssueDate}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      License Expiry/Validity Date
                    </label>
                    <input
                      type="date"
                      name="licenseExpiryDate"
                      value={formData.licenseExpiryDate}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Vehicle Class
                    </label>
                    <input
                      type="text"
                      name="vehicleClass"
                      value={formData.vehicleClass}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder="N/A"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      State Code
                    </label>
                    <input
                      type="text"
                      name="stateCode"
                      value={formData.stateCode}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder="N/A"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      License Type
                    </label>
                    <input
                      type="text"
                      name="licenseType"
                      value={formData.licenseType}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder="N/A"
                    />
                  </div>
                </div>

                <button
                  onClick={handleSubmitVehicleDetails}
                  className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                >
                  Update Driving License Details
                </button>
              </div>
            </div>
          )}

          {activeTab === "document" && (
            <div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Document Type
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        File Info
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {[
                      { type: "AADHAAR", label: "Aadhaar", maxSize: "2MB" },
                      { type: "PAN", label: "Pan Card", maxSize: "2MB" },
                      {
                        type: "TAX_RECEIPT",
                        label: "Tax Receipt",
                        maxSize: "2MB",
                      },
                      {
                        type: "SALES_INVOICE",
                        label: "Sales Invoice",
                        maxSize: "2MB",
                      },
                      { type: "DL", label: "Driving License", maxSize: "2MB" },
                      { type: "INSURANCE", label: "Insurance", maxSize: "5MB" },
                      {
                        type: "CLAIM_FORM",
                        label: "Claim Form",
                        maxSize: "5MB",
                      },
                      {
                        type: "CLAIM_INTIMATION",
                        label: "Claim Intimation",
                        maxSize: "5MB",
                      },
                      {
                        type: "SATISFACTION_VOUCHER",
                        label: "Satisfaction Voucher",
                        maxSize: "2MB",
                      },
                      { type: "FIR_COPY", label: "FIR Copy", maxSize: "5MB" },
                      {
                        type: "PAYMENT_RECEIPT",
                        label: "Payment Receipt",
                        maxSize: "2MB",
                      },
                      {
                        type: "FINAL_BILL",
                        label: "Final Bill",
                        maxSize: "5MB",
                      },
                    ].map((docType, index) => {
                      const uploadedDoc = documents.find(
                        (d) => d.type === docType.type,
                      );

                      return (
                        <tr
                          key={index}
                          className={
                            index % 2 === 0 ? "bg-white" : "bg-gray-50"
                          }
                        >
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                            {docType.label}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <div className="flex items-center gap-2">
                              {uploadedDoc ? (
                                <>
                                  <svg
                                    className="w-4 h-4 text-green-500"
                                    fill="currentColor"
                                    viewBox="0 0 20 20"
                                  >
                                    <path
                                      fillRule="evenodd"
                                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                      clipRule="evenodd"
                                    />
                                  </svg>
                                  <span className="text-green-700">
                                    {uploadedDoc.status === "verified"
                                      ? "Verified"
                                      : "Uploaded"}
                                  </span>
                                </>
                              ) : (
                                <>
                                  <svg
                                    className="w-4 h-4 text-red-500"
                                    fill="currentColor"
                                    viewBox="0 0 20 20"
                                  >
                                    <path
                                      fillRule="evenodd"
                                      d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                                      clipRule="evenodd"
                                    />
                                  </svg>
                                  <span className="text-gray-500">
                                    Pending Document
                                  </span>
                                </>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">
                            {uploadedDoc ? (
                              <div>
                                <div className="text-xs text-gray-700">
                                  {uploadedDoc.fileName}
                                </div>
                                <div className="text-xs text-gray-400">
                                  Size: {(uploadedDoc.size / 1024).toFixed(1)}{" "}
                                  KB
                                </div>
                              </div>
                            ) : (
                              <span className="text-xs text-gray-400">
                                Max {docType.maxSize} • PDF, PNG, JPG
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <div className="flex items-center gap-3">
                              {/* View Icon - Only show if document exists */}
                              {uploadedDoc && (
                                <a
                                  href={`http://localhost:5000${uploadedDoc.fileUrl}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="cursor-pointer"
                                  title="View document"
                                >
                                  <svg
                                    className="w-5 h-5 text-green-600 hover:text-green-700"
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
                                </a>
                              )}

                              {/* Upload Icon */}
                              <label
                                className="cursor-pointer"
                                title={
                                  uploadedDoc
                                    ? "Replace document"
                                    : "Upload document"
                                }
                              >
                                <input
                                  type="file"
                                  className="hidden"
                                  accept=".pdf,.png,.jpg,.jpeg"
                                  onChange={(e) => {
                                    const file = e.target.files[0];
                                    if (file) {
                                      handleDocumentUpload(file, docType.type);
                                    }
                                  }}
                                />
                                <svg
                                  className="w-5 h-5 text-blue-600 hover:text-blue-700"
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
                              </label>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "estimate-damage" && (
            <div className="text-center py-12 text-gray-500">
              Estimate Damage section - Coming soon
            </div>
          )}

          {activeTab === "video-photos" && (
            <div className="text-center py-12 text-gray-500">
              Video & Photos section - Coming soon
            </div>
          )}

          {activeTab === "final-report" && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold mb-6">Final Report</h2>

              {claim?.finalReport?.reportFile ? (
                <div className="space-y-6">
                  {/* Report Info */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <svg
                        className="w-6 h-6 text-blue-600 mt-1"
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
                      <div className="flex-1">
                        <h3 className="font-semibold text-blue-900 mb-1">
                          Report Generated Successfully
                        </h3>
                        <p className="text-sm text-blue-700">
                          Generated on:{" "}
                          {new Date(
                            claim.finalReport.reportDate,
                          ).toLocaleString("en-IN", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })}
                        </p>
                        <p className="text-sm text-blue-700 mt-1">
                          Status:{" "}
                          <span className="font-medium capitalize">
                            {claim.finalReport.reportStatus}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <button
                      onClick={() => {
                        // Build the correct URL - api.defaults.baseURL already includes /api
                        const previewUrl = api.defaults.baseURL
                          ? `${api.defaults.baseURL}/reports/preview/${claim.claimId}`
                          : `http://localhost:5000/api/reports/preview/${claim.claimId}`;
                        window.open(previewUrl, "_blank");
                      }}
                      className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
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
                      Preview Report
                    </button>

                    <button
                      onClick={async () => {
                        try {
                          const downloadUrl = api.defaults.baseURL
                            ? `${api.defaults.baseURL}/reports/download/${claim.claimId}`
                            : `http://localhost:5000/api/reports/download/${claim.claimId}`;
                          const response = await fetch(downloadUrl);
                          const blob = await response.blob();
                          const url = window.URL.createObjectURL(blob);
                          const a = document.createElement("a");
                          a.href = url;
                          a.download = `Claim_Report_${claim.claimId}.pdf`;
                          document.body.appendChild(a);
                          a.click();
                          window.URL.revokeObjectURL(url);
                          document.body.removeChild(a);
                        } catch (error) {
                          console.error("Download failed:", error);
                          alert("Failed to download report");
                        }
                      }}
                      className="flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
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
                          d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                        />
                      </svg>
                      Download PDF
                    </button>

                    <button
                      onClick={() => {
                        const printUrl = api.defaults.baseURL
                          ? `${api.defaults.baseURL}/reports/preview/${claim.claimId}`
                          : `http://localhost:5000/api/reports/preview/${claim.claimId}`;
                        const printWindow = window.open(printUrl, "_blank");
                        if (printWindow) {
                          printWindow.onload = () => printWindow.print();
                        }
                      }}
                      className="flex items-center justify-center gap-2 px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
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
                          d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
                        />
                      </svg>
                      Print Report
                    </button>
                  </div>

                  {/* Regenerate Section */}
                  <div className="border-t pt-6 mt-6">
                    <h3 className="text-lg font-medium mb-3">
                      Regenerate Report
                    </h3>
                    <p className="text-sm text-gray-600 mb-4">
                      Generate a new report with the latest claim data. This
                      will update the existing report.
                    </p>
                    <button
                      onClick={async () => {
                        if (
                          !confirm(
                            "Are you sure you want to regenerate the report? This will replace the existing report.",
                          )
                        ) {
                          return;
                        }
                        try {
                          const response = await api.post(
                            `/reports/generate/${claim.claimId}`,
                          );
                          alert("Report regenerated successfully!");
                          fetchClaimDetails(); // Refresh claim data
                        } catch (error) {
                          console.error("Regeneration failed:", error);
                          alert("Failed to regenerate report");
                        }
                      }}
                      className="flex items-center gap-2 px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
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
                          d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                        />
                      </svg>
                      Regenerate Report
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <svg
                    className="w-16 h-16 mx-auto text-gray-400 mb-4"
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
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No Report Generated Yet
                  </h3>
                  <p className="text-gray-600 mb-6">
                    Generate a comprehensive claim report with all assessment
                    details.
                  </p>
                  <button
                    onClick={async () => {
                      if (!confirm("Generate final report for this claim?")) {
                        return;
                      }
                      try {
                        setLoading(true);
                        const response = await api.post(
                          `/reports/generate/${claim.claimId}`,
                        );
                        alert("Report generated successfully!");
                        fetchClaimDetails(); // Refresh claim data
                      } catch (error) {
                        console.error("Generation failed:", error);
                        alert(
                          "Failed to generate report. Please ensure all required data is filled.",
                        );
                      } finally {
                        setLoading(false);
                      }
                    }}
                    disabled={loading}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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
                        d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                      />
                    </svg>
                    {loading ? "Generating..." : "Generate Report"}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

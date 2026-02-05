const Claim = require("../models/Claim");
const mongoose = require("mongoose");
const User = require("../models/User");
const emailService = require("../services/emailService");
const smsService = require("../services/smsService");
const damageCalculator = require("../utils/damageCalculator");
const { mapClaimToReportData } = require("../services/reportDataMapper");
const { getClientIp } = require("../utils/ipExtractor");
const {
  generatePDFReport,
  savePDFToFile,
} = require("../services/pdfGenerator");

const createClaim = async (req, res) => {
  try {
    const {
      claimId,
      customer, // Object with firstName, email, phone
      insurance, // Object with insuranceId, policyTitle, insuredPerson
      incident, // Object with date, reason, claimAmount, location
      currentStatus,
    } = req.body;
    const clientIp = getClientIp(req);

    // Validation
    if (!claimId) {
      return res.status(400).json({ message: "Claim ID is required" });
    }
    if (!customer || !customer.firstName || !customer.email) {
      return res
        .status(400)
        .json({ message: "Customer information is required" });
    }
    if (!insurance || !insurance.insuranceId) {
      return res
        .status(400)
        .json({ message: "Insurance information is required" });
    }
    if (!incident) {
      return res
        .status(400)
        .json({ message: "Incident information is required" });
    }

    // Check if claim ID already exists
    const existingClaim = await Claim.findOne({ claimId });
    if (existingClaim) {
      return res.status(400).json({ message: "Claim ID already exists" });
    }

    // Create a dummy insurance ID if not provided
    const insuranceObjectId = insurance.id || new mongoose.Types.ObjectId();

    // Create the claim with proper structure
    const claim = await Claim.create({
      parentId: req.tenantId || req.user._id,
      claimId,
      customer: {
        id: customer.id || req.user._id,
        firstName: customer.firstName,
        email: customer.email,
        phone: customer.phone || "",
      },
      insurance: {
        id: insuranceObjectId,
        insuranceId: insurance.insuranceId,
        policyTitle: insurance.policyTitle || insurance.insuranceId,
        sumAssured: insurance.sumAssured || 0,
        insuredPerson: insurance.insuredPerson || customer.firstName,
      },
      incident: {
        date: incident.date || new Date(),
        location: {
          city: incident.location?.city || "",
          state: incident.location?.state || "",
          address: incident.location?.address || "",
        },
        reason: incident.reason || "",
        claimAmount: incident.claimAmount || 0,
        description: incident.description || incident.reason || "",
      },
      currentStatus: currentStatus || "claim_intimated",
      timeline: [
        {
          status: currentStatus || "claim_intimated",
          changedAt: new Date(),
          changedBy: {
            userId: req.user._id,
            name: req.user.firstName + " " + (req.user.lastName || ""),
          },
          notes: "Claim created",
          attachments: [],
          ipAddress: clientIp,
        },
      ],
    });

    console.log("Claim created successfully:", claim._id);

    // Send Notifications (Async - don't wait)
    try {
      emailService.sendClaimCreatedEmail(
        { firstName: customer.firstName, email: customer.email },
        claim,
      );
      smsService.sendClaimCreatedSMS(
        { firstName: customer.firstName, phone: customer.phone },
        claim,
      );
    } catch (notifError) {
      console.log("Notification error (non-blocking):", notifError.message);
    }

    res.status(201).json(claim);
  } catch (error) {
    console.error("Create Claim Error:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

// @desc    Get all claims (filtered by tenant and user role - data isolation)
// @route   GET /api/claims
// @access  Private
const getClaims = async (req, res) => {
  try {
    const userType = req.user.type; // 'admin', 'superadmin', 'owner', 'manager'
    const userId = req.user._id.toString();

    let query = { parentId: req.tenantId };

    // Data isolation logic:
    // - Admin/Superadmin/Owner: Can see all claims
    // - Manager/Others: Can only see unassigned claims or claims assigned to them
    if (!["admin", "superadmin", "owner"].includes(userType)) {
      query.$or = [
        { assignedTo: userId },
        { assignedTo: null },
        { assignedTo: { $exists: false } },
      ];
    }

    console.log(
      `Fetching claims for user: ${req.user.firstName} (${userType}) with query:`,
      JSON.stringify(query, null, 2),
    );

    const claims = await Claim.find(query)
      .populate("customer.id", "firstName lastName email phone")
      .populate("insurance.id", "policyTitle sumAssured")
      .populate("assignedTo", "firstName lastName email type")
      .sort({ createdAt: -1 });

    console.log(`Retrieved ${claims.length} claims`);
    res.json(claims);
  } catch (error) {
    console.error("Error fetching claims:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// @desc    Get single claim (with authorization check)
// @route   GET /api/claims/:id
// @access  Private
const getClaimById = async (req, res) => {
  try {
    const claim = await Claim.findOne({
      _id: req.params.id,
      parentId: req.tenantId,
    })
      .populate("customer.id", "firstName lastName email phone")
      .populate("insurance.id", "policyTitle sumAssured")
      .populate("assignedTo", "firstName lastName email type");

    if (!claim) {
      return res.status(404).json({ message: "Claim not found" });
    }

    // Authorization check - only admin can view all, others can only view their assigned claims
    const userType = req.user.type;
    const userId = req.user._id.toString();

    if (!["admin", "superadmin", "owner"].includes(userType)) {
      // Non-admin users can only view claims assigned to them or unassigned claims
      const isAssignedToUser = claim.assignedTo?._id?.toString() === userId;
      const isUnassigned = !claim.assignedTo;

      if (!isAssignedToUser && !isUnassigned) {
        return res
          .status(403)
          .json({ message: "You are not authorized to view this claim" });
      }
    }

    res.json(claim);
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};

// @desc    Update claim (full update)
// @route   PUT /api/claims/:id
// @access  Private
const updateClaim = async (req, res) => {
  try {
    const updates = req.body;
    console.log("Received updates:", JSON.stringify(updates, null, 2));

    // Build update object for MongoDB
    const updateObject = {};

    // Handle assignedTo directly (top-level field)
    if (updates.assignedTo !== undefined) {
      updateObject.assignedTo = updates.assignedTo || null;
    }

    // Handle nested updates using dot notation
    if (updates.customer) {
      Object.keys(updates.customer).forEach((key) => {
        updateObject[`customer.${key}`] = updates.customer[key];
      });
    }

    if (updates.insurance) {
      Object.keys(updates.insurance).forEach((key) => {
        updateObject[`insurance.${key}`] = updates.insurance[key];
      });
    }

    if (updates.incident) {
      Object.keys(updates.incident).forEach((key) => {
        if (
          typeof updates.incident[key] === "object" &&
          !Array.isArray(updates.incident[key])
        ) {
          Object.keys(updates.incident[key]).forEach((subKey) => {
            updateObject[`incident.${key}.${subKey}`] =
              updates.incident[key][subKey];
          });
        } else {
          updateObject[`incident.${key}`] = updates.incident[key];
        }
      });
    }

    if (updates.surveyorAssessment) {
      // First, get the existing claim to merge with updates
      const existingClaim = await Claim.findOne({
        _id: req.params.id,
        parentId: req.tenantId,
      });

      if (!existingClaim) {
        return res.status(404).json({ message: "Claim not found" });
      }

      console.log("=== EXISTING SURVEYOR ASSESSMENT ===");
      console.log(JSON.stringify(existingClaim.surveyorAssessment, null, 2));

      console.log("=== INCOMING UPDATES ===");
      console.log(JSON.stringify(updates.surveyorAssessment, null, 2));

      // Build the complete surveyorAssessment object by merging existing with updates
      const existingSA = existingClaim.surveyorAssessment || {};
      const updatedSA = updates.surveyorAssessment;

      // Validate and fix GST type enum
      let gstType = updatedSA.gstType || existingSA.gstType;
      if (gstType) {
        gstType = gstType.toUpperCase();
        if (gstType === "IGST") {
          gstType = "IGST";
        } else if (gstType === "CGST_SGST" || gstType === "CGST/SGST") {
          gstType = "CGST_SGST";
        }
      }

      // Merge fees - explicitly set each field
      const mergedFees = {};
      if (updatedSA.fees || existingSA.fees) {
        const existingFees = existingSA.fees || {};
        const updatedFees = updatedSA.fees || {};

        mergedFees.professional =
          updatedFees.professional !== undefined
            ? updatedFees.professional
            : existingFees.professional;
        mergedFees.reinspection =
          updatedFees.reinspection !== undefined
            ? updatedFees.reinspection
            : existingFees.reinspection;
        mergedFees.conveyanceChargesFinal =
          updatedFees.conveyanceChargesFinal !== undefined
            ? updatedFees.conveyanceChargesFinal
            : existingFees.conveyanceChargesFinal;
        mergedFees.totalDistanceFinal =
          updatedFees.totalDistanceFinal !== undefined
            ? updatedFees.totalDistanceFinal
            : existingFees.totalDistanceFinal;
        mergedFees.ratePerKmFinal =
          updatedFees.ratePerKmFinal !== undefined
            ? updatedFees.ratePerKmFinal
            : existingFees.ratePerKmFinal;
        mergedFees.conveyanceChargesReinspection =
          updatedFees.conveyanceChargesReinspection !== undefined
            ? updatedFees.conveyanceChargesReinspection
            : existingFees.conveyanceChargesReinspection;
        mergedFees.totalDistanceReinspection =
          updatedFees.totalDistanceReinspection !== undefined
            ? updatedFees.totalDistanceReinspection
            : existingFees.totalDistanceReinspection;
        mergedFees.ratePerKmReinspection =
          updatedFees.ratePerKmReinspection !== undefined
            ? updatedFees.ratePerKmReinspection
            : existingFees.ratePerKmReinspection;
        mergedFees.halting =
          updatedFees.halting !== undefined
            ? updatedFees.halting
            : existingFees.halting;
        mergedFees.numberOfPhotos =
          updatedFees.numberOfPhotos !== undefined
            ? updatedFees.numberOfPhotos
            : existingFees.numberOfPhotos;
        mergedFees.ratePerPhotograph =
          updatedFees.ratePerPhotograph !== undefined
            ? updatedFees.ratePerPhotograph
            : existingFees.ratePerPhotograph;
        mergedFees.tollTax =
          updatedFees.tollTax !== undefined
            ? updatedFees.tollTax
            : existingFees.tollTax;
        mergedFees.totalAmount =
          updatedFees.totalAmount !== undefined
            ? updatedFees.totalAmount
            : existingFees.totalAmount;
      }

      // Merge taxes - explicitly set each field
      const mergedTaxes = {};
      if (updatedSA.taxes || existingSA.taxes) {
        const existingTaxes = existingSA.taxes || {};
        const updatedTaxes = updatedSA.taxes || {};

        mergedTaxes.cgst =
          updatedTaxes.cgst !== undefined
            ? updatedTaxes.cgst
            : existingTaxes.cgst;
        mergedTaxes.sgst =
          updatedTaxes.sgst !== undefined
            ? updatedTaxes.sgst
            : existingTaxes.sgst;
        mergedTaxes.igst =
          updatedTaxes.igst !== undefined
            ? updatedTaxes.igst
            : existingTaxes.igst;
      }

      // Merge bankDetails - explicitly set each field with empty string fallback
      const mergedBankDetails = {};
      if (updatedSA.bankDetails || existingSA.bankDetails) {
        const existingBank = existingSA.bankDetails || {};
        const updatedBank = updatedSA.bankDetails || {};

        mergedBankDetails.bankName =
          updatedBank.bankName !== undefined
            ? updatedBank.bankName
            : (existingBank.bankName ?? "");
        mergedBankDetails.branchName =
          updatedBank.branchName !== undefined
            ? updatedBank.branchName
            : (existingBank.branchName ?? "");
        mergedBankDetails.branchAddress =
          updatedBank.branchAddress !== undefined
            ? updatedBank.branchAddress
            : (existingBank.branchAddress ?? "");
        mergedBankDetails.accountNumber =
          updatedBank.accountNumber !== undefined
            ? updatedBank.accountNumber
            : (existingBank.accountNumber ?? "");
        mergedBankDetails.ifscCode =
          updatedBank.ifscCode !== undefined
            ? updatedBank.ifscCode
            : (existingBank.ifscCode ?? "");
        mergedBankDetails.micrCode =
          updatedBank.micrCode !== undefined
            ? updatedBank.micrCode
            : (existingBank.micrCode ?? "");
        mergedBankDetails.idNo =
          updatedBank.idNo !== undefined
            ? updatedBank.idNo
            : (existingBank.idNo ?? "");
        mergedBankDetails.gstin =
          updatedBank.gstin !== undefined
            ? updatedBank.gstin
            : (existingBank.gstin ?? "");
      }

      // Merge policyDetails - explicitly set each field
      const mergedPolicyDetails = {};
      if (updatedSA.policyDetails || existingSA.policyDetails) {
        const existingPolicy = existingSA.policyDetails || {};
        const updatedPolicy = updatedSA.policyDetails || {};

        mergedPolicyDetails.policyType =
          updatedPolicy.policyType !== undefined
            ? updatedPolicy.policyType
            : (existingPolicy.policyType ?? "");
        mergedPolicyDetails.policyNumber =
          updatedPolicy.policyNumber !== undefined
            ? updatedPolicy.policyNumber
            : (existingPolicy.policyNumber ?? "");
        mergedPolicyDetails.nameOfInsured =
          updatedPolicy.nameOfInsured !== undefined
            ? updatedPolicy.nameOfInsured
            : (existingPolicy.nameOfInsured ?? "");
        mergedPolicyDetails.insuredDeclaredValue =
          updatedPolicy.insuredDeclaredValue !== undefined
            ? updatedPolicy.insuredDeclaredValue
            : existingPolicy.insuredDeclaredValue;
        mergedPolicyDetails.issuingOfficeAddressCode =
          updatedPolicy.issuingOfficeAddressCode !== undefined
            ? updatedPolicy.issuingOfficeAddressCode
            : (existingPolicy.issuingOfficeAddressCode ?? "");
        mergedPolicyDetails.businessOccupation =
          updatedPolicy.businessOccupation !== undefined
            ? updatedPolicy.businessOccupation
            : (existingPolicy.businessOccupation ?? "");
        mergedPolicyDetails.mobileNo =
          updatedPolicy.mobileNo !== undefined
            ? updatedPolicy.mobileNo
            : (existingPolicy.mobileNo ?? "");
        mergedPolicyDetails.vehicleNo =
          updatedPolicy.vehicleNo !== undefined
            ? updatedPolicy.vehicleNo
            : (existingPolicy.vehicleNo ?? "");
        mergedPolicyDetails.engineNo =
          updatedPolicy.engineNo !== undefined
            ? updatedPolicy.engineNo
            : (existingPolicy.engineNo ?? "");
        mergedPolicyDetails.chassisNo =
          updatedPolicy.chassisNo !== undefined
            ? updatedPolicy.chassisNo
            : (existingPolicy.chassisNo ?? "");
        mergedPolicyDetails.make =
          updatedPolicy.make !== undefined
            ? updatedPolicy.make
            : (existingPolicy.make ?? "");
        mergedPolicyDetails.model =
          updatedPolicy.model !== undefined
            ? updatedPolicy.model
            : (existingPolicy.model ?? "");
        mergedPolicyDetails.yearOfManufacture =
          updatedPolicy.yearOfManufacture !== undefined
            ? updatedPolicy.yearOfManufacture
            : existingPolicy.yearOfManufacture;
        mergedPolicyDetails.cubicCapacity =
          updatedPolicy.cubicCapacity !== undefined
            ? updatedPolicy.cubicCapacity
            : (existingPolicy.cubicCapacity ?? "");
        mergedPolicyDetails.seatingCapacity =
          updatedPolicy.seatingCapacity !== undefined
            ? updatedPolicy.seatingCapacity
            : (existingPolicy.seatingCapacity ?? "");
        mergedPolicyDetails.insuranceStartDate =
          updatedPolicy.insuranceStartDate !== undefined
            ? updatedPolicy.insuranceStartDate
            : existingPolicy.insuranceStartDate;
        mergedPolicyDetails.insuranceExpiryDate =
          updatedPolicy.insuranceExpiryDate !== undefined
            ? updatedPolicy.insuranceExpiryDate
            : existingPolicy.insuranceExpiryDate;
        mergedPolicyDetails.previousPolicyNumber =
          updatedPolicy.previousPolicyNumber !== undefined
            ? updatedPolicy.previousPolicyNumber
            : (existingPolicy.previousPolicyNumber ?? "");
        mergedPolicyDetails.zeroDept =
          updatedPolicy.zeroDept !== undefined
            ? updatedPolicy.zeroDept
            : existingPolicy.zeroDept;
        mergedPolicyDetails.noClaimBonus =
          updatedPolicy.noClaimBonus !== undefined
            ? updatedPolicy.noClaimBonus
            : existingPolicy.noClaimBonus;
        mergedPolicyDetails.nilDepreciation =
          updatedPolicy.nilDepreciation !== undefined
            ? updatedPolicy.nilDepreciation
            : existingPolicy.nilDepreciation;
        mergedPolicyDetails.additionalTowingCharges =
          updatedPolicy.additionalTowingCharges !== undefined
            ? updatedPolicy.additionalTowingCharges
            : (existingPolicy.additionalTowingCharges ?? "");
        mergedPolicyDetails.addressOfInsured =
          updatedPolicy.addressOfInsured !== undefined
            ? updatedPolicy.addressOfInsured
            : (existingPolicy.addressOfInsured ?? "");
        mergedPolicyDetails.issuingOfficeAddress =
          updatedPolicy.issuingOfficeAddress !== undefined
            ? updatedPolicy.issuingOfficeAddress
            : (existingPolicy.issuingOfficeAddress ?? "");
      }

      // Merge drivingLicense - explicitly set each field
      const mergedDrivingLicense = {};
      if (updatedSA.drivingLicense || existingSA.drivingLicense) {
        const existingLicense = existingSA.drivingLicense || {};
        const updatedLicense = updatedSA.drivingLicense || {};

        mergedDrivingLicense.vehicleNumber =
          updatedLicense.vehicleNumber !== undefined
            ? updatedLicense.vehicleNumber
            : (existingLicense.vehicleNumber ?? "");
        mergedDrivingLicense.licenseNumber =
          updatedLicense.licenseNumber !== undefined
            ? updatedLicense.licenseNumber
            : (existingLicense.licenseNumber ?? "");
        mergedDrivingLicense.nameOfLicenseHolder =
          updatedLicense.nameOfLicenseHolder !== undefined
            ? updatedLicense.nameOfLicenseHolder
            : (existingLicense.nameOfLicenseHolder ?? "");
        mergedDrivingLicense.dateOfBirth =
          updatedLicense.dateOfBirth !== undefined
            ? updatedLicense.dateOfBirth
            : existingLicense.dateOfBirth;
        mergedDrivingLicense.fatherHusbandName =
          updatedLicense.fatherHusbandName !== undefined
            ? updatedLicense.fatherHusbandName
            : (existingLicense.fatherHusbandName ?? "");
        mergedDrivingLicense.addressOfLicenseHolder =
          updatedLicense.addressOfLicenseHolder !== undefined
            ? updatedLicense.addressOfLicenseHolder
            : (existingLicense.addressOfLicenseHolder ?? "");
        mergedDrivingLicense.licenseIssueDate =
          updatedLicense.licenseIssueDate !== undefined
            ? updatedLicense.licenseIssueDate
            : existingLicense.licenseIssueDate;
        mergedDrivingLicense.licenseExpiryDate =
          updatedLicense.licenseExpiryDate !== undefined
            ? updatedLicense.licenseExpiryDate
            : existingLicense.licenseExpiryDate;
        mergedDrivingLicense.vehicleClass =
          updatedLicense.vehicleClass !== undefined
            ? updatedLicense.vehicleClass
            : (existingLicense.vehicleClass ?? "");
        mergedDrivingLicense.stateCode =
          updatedLicense.stateCode !== undefined
            ? updatedLicense.stateCode
            : (existingLicense.stateCode ?? "");
        mergedDrivingLicense.licenseType =
          updatedLicense.licenseType !== undefined
            ? updatedLicense.licenseType
            : (existingLicense.licenseType ?? "");
      }

      // Merge estimateDamage
      const mergedEstimateDamage = {};
      if (updatedSA.estimateDamage || existingSA.estimateDamage) {
        const existingDamage = existingSA.estimateDamage || {};
        const updatedDamage = updatedSA.estimateDamage || {};

        mergedEstimateDamage.estimatedRepairCost =
          updatedDamage.estimatedRepairCost !== undefined
            ? updatedDamage.estimatedRepairCost
            : existingDamage.estimatedRepairCost;
        mergedEstimateDamage.damageDescription =
          updatedDamage.damageDescription !== undefined
            ? updatedDamage.damageDescription
            : (existingDamage.damageDescription ?? "");
        mergedEstimateDamage.damagePhotos =
          updatedDamage.damagePhotos !== undefined
            ? updatedDamage.damagePhotos
            : (existingDamage.damagePhotos ?? []);
        mergedEstimateDamage.assessmentDate =
          updatedDamage.assessmentDate !== undefined
            ? updatedDamage.assessmentDate
            : existingDamage.assessmentDate;
        mergedEstimateDamage.assessedBy =
          updatedDamage.assessedBy !== undefined
            ? updatedDamage.assessedBy
            : (existingDamage.assessedBy ?? "");
      }

      // Merge media
      const mergedMedia = {};
      if (updatedSA.media || existingSA.media) {
        const existingMedia = existingSA.media || {};
        const updatedMedia = updatedSA.media || {};

        mergedMedia.photos =
          updatedMedia.photos !== undefined
            ? updatedMedia.photos
            : (existingMedia.photos ?? []);
        mergedMedia.videos =
          updatedMedia.videos !== undefined
            ? updatedMedia.videos
            : (existingMedia.videos ?? []);
      }

      const mergedSurveyorAssessment = {
        surveyorId: updatedSA.surveyorId ?? existingSA.surveyorId,
        surveyorName: updatedSA.surveyorName ?? existingSA.surveyorName,
        surveyDate: updatedSA.surveyDate ?? existingSA.surveyDate,
        assessmentNotes:
          updatedSA.assessmentNotes ?? existingSA.assessmentNotes,
        dateOfVisits: updatedSA.dateOfVisits ?? existingSA.dateOfVisits,
        fees: mergedFees,
        gstType: gstType,
        taxes: mergedTaxes,
        netTotalAmount:
          updatedSA.netTotalAmount !== undefined
            ? updatedSA.netTotalAmount
            : existingSA.netTotalAmount,
        bankDetails: mergedBankDetails,
        policyDetails: mergedPolicyDetails,
        drivingLicense: mergedDrivingLicense,
        estimateDamage: mergedEstimateDamage,
        media: mergedMedia,
        partsReplaced:
          updatedSA.partsReplaced ?? existingSA.partsReplaced ?? [],
        costBreakdown: updatedSA.costBreakdown ?? existingSA.costBreakdown,
        grandTotal: updatedSA.grandTotal ?? existingSA.grandTotal,
      };

      console.log("=== MERGED SURVEYOR ASSESSMENT ===");
      console.log(JSON.stringify(mergedSurveyorAssessment, null, 2));

      // Set the entire surveyorAssessment object at once
      updateObject["surveyorAssessment"] = mergedSurveyorAssessment;
    }

    if (updates.settlement) {
      Object.keys(updates.settlement).forEach((key) => {
        if (
          typeof updates.settlement[key] === "object" &&
          !Array.isArray(updates.settlement[key])
        ) {
          Object.keys(updates.settlement[key]).forEach((subKey) => {
            updateObject[`settlement.${key}.${subKey}`] =
              updates.settlement[key][subKey];
          });
        } else {
          updateObject[`settlement.${key}`] = updates.settlement[key];
        }
      });
    }

    // Handle status change
    let pushOperation = null;
    if (updates.currentStatus) {
      updateObject.currentStatus = updates.currentStatus;

      // Add to timeline
      const timelineEntry = {
        status: updates.currentStatus,
        changedAt: new Date(),
        changedBy: {
          userId: req.user._id,
          name: req.user.firstName + " " + (req.user.lastName || ""),
        },
        notes: updates.notes || "Claim updated",
        attachments: [],
      };
      pushOperation = { timeline: timelineEntry };
    }

    console.log("=== FINAL UPDATE OBJECT ===");
    console.log(JSON.stringify(updateObject, null, 2));

    if (updateObject.surveyorAssessment) {
      console.log("=== SURVEYOR ASSESSMENT FEES ===");
      console.log(
        JSON.stringify(updateObject.surveyorAssessment.fees, null, 2),
      );
      console.log("=== SURVEYOR ASSESSMENT TAXES ===");
      console.log(
        JSON.stringify(updateObject.surveyorAssessment.taxes, null, 2),
      );
      console.log("=== SURVEYOR ASSESSMENT BANK DETAILS ===");
      console.log(
        JSON.stringify(updateObject.surveyorAssessment.bankDetails, null, 2),
      );
    }

    // Build MongoDB update operation
    const mongoUpdate = { $set: updateObject };
    if (pushOperation) {
      mongoUpdate.$push = pushOperation;
    }

    console.log("=== MONGO UPDATE QUERY ===");
    console.log(JSON.stringify(mongoUpdate, null, 2));

    // Remove old top-level fields that are now nested in surveyorAssessment
    const unsetOldFields = {};
    if (updateObject.surveyorAssessment) {
      // Remove old top-level policyDetails, drivingLicense, estimateDamage, media
      unsetOldFields.policyDetails = "";
      unsetOldFields.drivingLicense = "";
      unsetOldFields.estimateDamage = "";
      unsetOldFields.media = "";

      mongoUpdate.$unset = unsetOldFields;
    }

    // Use findOneAndUpdate with $set to avoid schema defaults
    const claim = await Claim.findOneAndUpdate(
      { _id: req.params.id, parentId: req.tenantId },
      mongoUpdate,
      {
        new: true, // Return updated document
        runValidators: false, // Don't run validators which might apply defaults
        strict: false, // Allow fields not in schema
      },
    );

    if (!claim) {
      return res.status(404).json({ message: "Claim not found" });
    }

    console.log("=== CLAIM SAVED TO DB ===");
    console.log(
      "Updated surveyorAssessment:",
      JSON.stringify(claim.surveyorAssessment, null, 2),
    );

    console.log("=== VERIFICATION - SAVED VALUES ===");
    console.log(
      "DB professional:",
      claim.surveyorAssessment?.fees?.professional,
    );
    console.log(
      "DB reinspection:",
      claim.surveyorAssessment?.fees?.reinspection,
    );
    console.log(
      "DB conveyanceChargesFinal:",
      claim.surveyorAssessment?.fees?.conveyanceChargesFinal,
    );
    console.log("DB tollTax:", claim.surveyorAssessment?.fees?.tollTax);
    console.log("DB totalAmount:", claim.surveyorAssessment?.fees?.totalAmount);
    console.log("DB cgst:", claim.surveyorAssessment?.taxes?.cgst);
    console.log("DB igst:", claim.surveyorAssessment?.taxes?.igst);
    console.log("DB netTotalAmount:", claim.surveyorAssessment?.netTotalAmount);
    console.log(
      "DB bankName:",
      claim.surveyorAssessment?.bankDetails?.bankName,
    );

    res.json(claim);
  } catch (error) {
    console.error("Update Claim Error:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

// @desc    Update claim status
// @route   PUT /api/claims/:id/status
// @access  Private
const updateClaimStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;
    const clientIp = getClientIp(req);
    
    const claim = await Claim.findOne({
      _id: req.params.id,
      parentId: req.tenantId,
    });

    if (claim) {
      claim.currentStatus = status;
      claim.timeline.push({
        status,
        changedBy: {
          userId: req.user._id,
          name: req.user.firstName,
        },
        notes,
        ipAddress: clientIp,
      });

      await claim.save();

      // Send Update Notification (Simplified)
      // emailService.sendEmail({ to: claim.customer.email, subject: 'Claim Updated', html: `Status updated to ${status}` });

      res.json(claim);
    } else {
      res.status(404).json({ message: "Claim not found" });
    }
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};

// @desc    Add Part to Assessment
// @route   POST /api/claims/:id/parts
// @access  Private
const addPart = async (req, res) => {
  try {
    const { part } = req.body; // Expects { partName, unitPrice, gst: { rate }, ... }
    const claim = await Claim.findOne({
      _id: req.params.id,
      parentId: req.tenantId,
    });

    if (!claim) {
      return res.status(404).json({ message: "Claim not found" });
    }

    // Initialize surveyorAssessment if null
    if (!claim.surveyorAssessment)
      claim.surveyorAssessment = { partsReplaced: [] };

    // Calculate part totals (using default 1 year age, 0 paint dep for now)
    const calculatedPart = damageCalculator.calculatePartTotal(
      part,
      1,
      false,
      0,
    );

    claim.surveyorAssessment.partsReplaced.push(calculatedPart);

    // Recalculate Grand Totals
    const totals = damageCalculator.recalculateClaimTotals(claim);
    claim.surveyorAssessment.costBreakdown = totals.costBreakdown;
    claim.surveyorAssessment.grandTotal = totals.grandTotal;

    await claim.save();
    res.json(claim);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

// @desc    Generate PDF Report
// @route   POST /api/claims/:id/report
// @access  Private
const generateReport = async (req, res) => {
  try {
    const claim = await Claim.findOne({
      _id: req.params.id,
      parentId: req.tenantId,
    })
      .populate("customer.id", "firstName lastName email phone")
      .populate("insurance.id", "policyTitle sumAssured")
      .lean();

    if (!claim) {
      return res.status(404).json({ message: "Claim not found" });
    }

    // Transform claim data using correct schema paths
    const reportData = mapClaimToReportData({
      claimNumber: claim.claimId,
      reportDate: new Date(),
      policy: {
        policyNumber:
          claim.surveyorAssessment?.policyDetails?.policyNumber || "N/A",
        idvValue:
          claim.surveyorAssessment?.policyDetails?.insuredDeclaredValue || 0,
        startDate: claim.surveyorAssessment?.policyDetails?.insuranceStartDate,
        endDate: claim.surveyorAssessment?.policyDetails?.insuranceExpiryDate,
        insurerOfficeAddress:
          claim.surveyorAssessment?.policyDetails?.issuingOfficeAddress,
      },
      claimant: {
        name:
          claim.surveyorAssessment?.policyDetails?.nameOfInsured ||
          claim.customer?.firstName,
        address:
          claim.surveyorAssessment?.policyDetails?.addressOfInsured ||
          claim.customer?.address,
        phone:
          claim.surveyorAssessment?.policyDetails?.mobileNo ||
          claim.customer?.phone,
      },
      vehicle: {
        ownerName: claim.surveyorAssessment?.policyDetails?.nameOfInsured,
        registrationNumber: claim.surveyorAssessment?.policyDetails?.vehicleNo,
        registrationDate: claim.surveyorAssessment?.policyDetails
          ?.yearOfManufacture
          ? new Date(
              claim.surveyorAssessment.policyDetails.yearOfManufacture,
              0,
              1,
            )
          : null,
        chassisNumber: claim.surveyorAssessment?.policyDetails?.chassisNo,
        engineNumber: claim.surveyorAssessment?.policyDetails?.engineNo,
        make: claim.surveyorAssessment?.policyDetails?.make,
        model: claim.surveyorAssessment?.policyDetails?.model,
      },
      accident: {
        date: claim.incident?.date,
        time: claim.incident?.date
          ? new Date(claim.incident.date).toLocaleTimeString("en-IN")
          : "",
        place:
          claim.incident?.location?.address || claim.incident?.location?.city,
        cause: claim.incident?.description || claim.incident?.reason,
        driver: {
          name: claim.surveyorAssessment?.drivingLicense?.nameOfLicenseHolder,
          licenseNumber:
            claim.surveyorAssessment?.drivingLicense?.licenseNumber,
          licenseIssueDate:
            claim.surveyorAssessment?.drivingLicense?.licenseIssueDate,
          licenseValidUpto:
            claim.surveyorAssessment?.drivingLicense?.licenseExpiryDate,
          licenseType: claim.surveyorAssessment?.drivingLicense?.licenseType,
        },
      },
      surveyor: {
        dateOfVisit:
          claim.surveyorAssessment?.surveyDate ||
          claim.surveyorAssessment?.dateOfVisits,
        numberOfPhotos: claim.surveyorAssessment?.fees?.numberOfPhotos || 0,
        fees: {
          professional: claim.surveyorAssessment?.fees?.professional || 0,
          reinspection: claim.surveyorAssessment?.fees?.reinspection || 0,
          parking: claim.surveyorAssessment?.fees?.halting || 0,
          conveyanceFinal:
            claim.surveyorAssessment?.fees?.conveyanceChargesFinal || 0,
          conveyanceReinspection:
            claim.surveyorAssessment?.fees?.conveyanceChargesReinspection || 0,
          ratePerKm: claim.surveyorAssessment?.fees?.ratePerKmFinal || 0,
          ratePerPhoto: claim.surveyorAssessment?.fees?.ratePerPhotograph || 0,
        },
        taxes: {
          fpi: 0,
          cgst: claim.surveyorAssessment?.taxes?.cgst || 0,
          sgst: claim.surveyorAssessment?.taxes?.sgst || 0,
          igst: claim.surveyorAssessment?.taxes?.igst || 0,
        },
        bankDetails: {
          name: claim.surveyorAssessment?.bankDetails?.bankName,
          branch: claim.surveyorAssessment?.bankDetails?.branchName,
          address: claim.surveyorAssessment?.bankDetails?.branchAddress,
          accountNumber: claim.surveyorAssessment?.bankDetails?.accountNumber,
          ifscCode: claim.surveyorAssessment?.bankDetails?.ifscCode,
          panNumber: "N/A",
          idNumber: claim.surveyorAssessment?.bankDetails?.idNo,
          gstin: claim.surveyorAssessment?.bankDetails?.gstin,
        },
      },
      assessment: {
        damageItems: (claim.surveyorAssessment?.partsReplaced || []).map(
          (part) => ({
            partName: part.partName,
            material: part.make || "OEM",
            estimatedCost: part.unitPrice * part.quantity,
            assessedCost: part.unitPrice * part.quantity,
            taxRate: part.gst?.rate || 0,
            taxAmount: part.gst?.amount || 0,
            totalAmount: part.totalCost || 0,
            depreciationRate: part.depreciationAmount
              ? (
                  (part.depreciationAmount / (part.unitPrice * part.quantity)) *
                  100
                ).toFixed(0)
              : 0,
            depreciationAmount: part.depreciationAmount || 0,
            finalAmount: part.netPartPrice || part.totalCost,
          }),
        ),
        labourItems: (claim.surveyorAssessment?.partsReplaced || [])
          .filter((part) => part.labourCost > 0 || part.paintCost > 0)
          .map((part) => ({
            description: part.paintCost
              ? `Painting - ${part.partName}`
              : `Labour for ${part.partName}`,
            estimatedCost: (part.labourCost || 0) + (part.paintCost || 0),
            assessedCost: (part.labourCost || 0) + (part.paintCost || 0),
            taxRate: 0,
            taxAmount: 0,
            totalAmount: (part.labourCost || 0) + (part.paintCost || 0),
            depreciationRate: 0,
            depreciationAmount: 0,
            finalAmount: (part.labourCost || 0) + (part.paintCost || 0),
          })),
        excessAmount: 0,
      },
    });

    // Generate PDF using Puppeteer
    const pdfBuffer = await generatePDFReport("claim-report", reportData);

    // Save PDF to file system
    const fileName = `claim-report-${claim.claimId}-${Date.now()}`;
    const reportPath = await savePDFToFile(pdfBuffer, fileName);

    claim.finalReport = {
      reportDate: new Date(),
      reportFile: reportPath,
      reportStatus: "completed",
    };

    await claim.save();

    res.json({ reportUrl: reportPath });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

// Upload document
const uploadDocument = async (req, res) => {
  try {
    console.log("=== DOCUMENT UPLOAD REQUEST ===");
    console.log("Body:", req.body);
    console.log("File:", req.file);
    console.log("Params:", req.params);
    console.log("User:", req.user);
    console.log("TenantId:", req.tenantId);

    const { documentType } = req.body;
    const claimId = req.params.id;

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    if (!documentType) {
      return res.status(400).json({ message: "Document type is required" });
    }

    // Find the claim - try with and without parentId
    let claim;
    if (req.tenantId) {
      claim = await Claim.findOne({
        _id: claimId,
        parentId: req.tenantId,
      });
    } else {
      claim = await Claim.findById(claimId);
    }

    if (!claim) {
      return res.status(404).json({ message: "Claim not found" });
    }

    // Create document metadata
    const documentData = {
      type: documentType,
      fileName: req.file.filename,
      fileUrl: `/uploads/claims/${claimId}/${req.file.filename}`,
      mimeType: req.file.mimetype,
      size: req.file.size,
      status: "pending",
      uploadedAt: new Date(),
      uploadedBy: req.user?.name || "User",
    };

    // Check if document of this type already exists
    const existingDocIndex = claim.documents.findIndex(
      (doc) => doc.type === documentType,
    );

    if (existingDocIndex !== -1) {
      // Update existing document and increment version
      claim.documents[existingDocIndex] = {
        ...documentData,
        version: claim.documents[existingDocIndex].version + 1,
      };
    } else {
      // Add new document
      claim.documents.push(documentData);
    }

    await claim.save();

    res.status(200).json({
      message: "Document uploaded successfully",
      document: documentData,
    });
  } catch (error) {
    console.error("Document upload error:", error);
    res.status(500).json({
      message: "Failed to upload document",
      error: error.message,
    });
  }
};

// Get all documents for a claim
const getClaimDocuments = async (req, res) => {
  try {
    const claim = await Claim.findOne({
      _id: req.params.id,
      parentId: req.tenantId,
    });

    if (!claim) {
      return res.status(404).json({ message: "Claim not found" });
    }

    res.json({ documents: claim.documents || [] });
  } catch (error) {
    console.error("Get documents error:", error);
    res.status(500).json({
      message: "Failed to fetch documents",
      error: error.message,
    });
  }
};

// @desc    Get claim activity logs
// @route   GET /api/claims/:id/logs
// @access  Private
const getClaimLogs = async (req, res) => {
  try {
    const claim = await Claim.findOne({
      _id: req.params.id,
      parentId: req.tenantId,
    })
    .populate('timeline.changedBy.userId', 'firstName lastName email')
    .lean();

    if (!claim) {
      return res.status(404).json({ message: "Claim not found" });
    }

    // Authorization check
    const userType = req.user.type;
    const userId = req.user._id.toString();
    
    if (!['admin', 'superadmin', 'owner'].includes(userType)) {
      const isAssignedToUser = claim.assignedTo?.toString() === userId;
      const isUnassigned = !claim.assignedTo;
      
      if (!isAssignedToUser && !isUnassigned) {
        return res.status(403).json({ message: "You are not authorized to view these logs" });
      }
    }

    // Format timeline data for frontend
    const logs = claim.timeline.map(entry => ({
      changedAt: entry.changedAt,
      claimId: claim.claimId,
      user: entry.changedBy?.name || 'System',
      action: entry.status,
      description: entry.notes || `Status changed to ${entry.status}`,
      changes: entry.changes || null,
      ipAddress: entry.ipAddress || 'N/A',
    }));

    res.json(logs);
  } catch (error) {
    console.error('Error fetching claim logs:', error);
    res.status(500).json({ message: "Failed to fetch logs", error: error.message });
  }
};

module.exports = {
  createClaim,
  getClaims,
  getClaimById,
  updateClaim,
  updateClaimStatus,
  addPart,
  generateReport,
  uploadDocument,
  getClaimDocuments,
  getClaimLogs,
};

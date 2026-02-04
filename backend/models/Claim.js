const mongoose = require("mongoose");

const partsReplacedSchema = mongoose.Schema(
  {
    partName: { type: String, required: true },
    partCode: { type: String, required: true },
    make: String,
    model: String,
    year: Number,
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    labourCost: { type: Number, default: 0, min: 0 },
    paintCost: { type: Number, default: 0, min: 0 },
    gst: {
      rate: { type: Number, default: 28 },
      amount: { type: Number, required: true },
    },
    depreciationAmount: Number,
    netPartPrice: Number,
    netPaintCost: Number,
    totalCost: { type: Number, required: true },
    status: {
      type: String,
      enum: ["approved", "rejected", "pending"],
      default: "pending",
    },
    notes: String,
  },
  { _id: false },
);

const claimSchema = mongoose.Schema(
  {
    parentId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
      ref: "User",
    },
    claimId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    // DENORMALIZED: Customer
    customer: {
      id: { type: mongoose.Schema.Types.ObjectId, required: true, ref: "User" },
      firstName: { type: String, required: true },
      email: { type: String, required: true },
      phone: String,
      address: String, // Added for complete customer info
    },
    // DENORMALIZED: Insurance
    insurance: {
      id: { type: mongoose.Schema.Types.ObjectId, required: true },
      insuranceId: String,
      policyTitle: String,
      sumAssured: Number,
      insuredPerson: String,
    },
    insuranceCompany: {
      id: mongoose.Schema.Types.ObjectId,
      name: String,
      email: String,
      phone: String,
    },
    incident: {
      date: Date,
      location: {
        city: String,
        state: String,
        address: String,
      },
      reason: String,
      claimAmount: Number,
      description: String,
    },

    // ========================
    // NEW: Policy Details Form
    // ========================
    policyDetails: {
      policyType: String,
      policyNumber: String,
      nameOfInsured: String,
      insuredDeclaredValue: Number,
      issuingOfficeAddressCode: String,
      businessOccupation: String,
      mobileNo: String,
      vehicleNo: String,
      engineNo: String,
      chassisNo: String,
      make: String,
      model: String,
      yearOfManufacture: Number,
      cubicCapacity: String,
      seatingCapacity: String,
      insuranceStartDate: Date,
      insuranceExpiryDate: Date,
      previousPolicyNumber: String,
      zeroDept: Boolean,
      noClaimBonus: Number,
      additionalTowingCharges: String,
      addressOfInsured: String,
      issuingOfficeAddress: String,
    },

    // ========================
    // NEW: Vehicle Details (Driving License)
    // ========================
    drivingLicense: {
      vehicleNumber: String,
      licenseNumber: String,
      nameOfLicenseHolder: String,
      dateOfBirth: Date,
      fatherHusbandName: String,
      addressOfLicenseHolder: String,
      licenseIssueDate: Date,
      licenseExpiryDate: Date,
      vehicleClass: String,
      stateCode: String,
      licenseType: String,
    },

    timeline: [
      {
        status: String,
        changedAt: { type: Date, default: Date.now },
        changedBy: {
          userId: mongoose.Schema.Types.ObjectId,
          name: String,
        },
        notes: String,
        attachments: [String],
      },
    ],
    currentStatus: {
      type: String,
      default: "claim_intimated",
      index: true,
    },
    documents: [
      {
        type: { type: String }, // FIR, Medical Bills, etc.
        fileName: String,
        fileUrl: String,
        status: {
          type: String,
          enum: ["verified", "pending", "rejected"],
          default: "pending",
        },
        uploadedAt: { type: Date, default: Date.now },
        uploadedBy: String,
        verifiedAt: Date,
        verifiedBy: String,
      },
    ],

    // ========================
    // ENHANCED: Surveyor Assessment (Fee Bill)
    // ========================
    surveyorAssessment: {
      surveyorId: String,
      surveyorName: String,
      surveyDate: Date,
      assessmentNotes: String,

      // Fee Bill Details
      dateOfVisits: Date,
      fees: {
        professional: Number,
        reinspection: Number,

        // Conveyance - Final
        conveyanceChargesFinal: Number,
        totalDistanceFinal: Number,
        ratePerKmFinal: Number,

        // Conveyance - Re-inspection
        conveyanceChargesReinspection: Number,
        totalDistanceReinspection: Number,
        ratePerKmReinspection: Number,

        // Other Charges
        halting: Number,
        numberOfPhotos: Number,
        ratePerPhotograph: Number,
        tollTax: Number,

        // Subtotal (before GST)
        totalAmount: Number,
      },

      // GST Details
      gstType: { type: String, enum: ["CGST_SGST", "IGST"] },
      taxes: {
        cgst: Number,
        sgst: Number,
        igst: Number,
      },

      // Net Total Amount (after GST)
      netTotalAmount: Number,

      // Bank & Other Details
      bankDetails: {
        bankName: String,
        branchName: String,
        branchAddress: String,
        accountNumber: String,
        ifscCode: String,
        micrCode: String,
        idNo: String,
        gstin: String,
      },

      // Parts Assessment
      partsReplaced: [partsReplacedSchema],
      costBreakdown: {
        partsTotal: Number,
        labourTotal: Number,
        paintTotal: Number,
        gstTotal: Number,
        subtotal: Number,
      },
      grandTotal: {
        netPayable: Number,
      },
    },

    // ========================
    // NEW: Estimate Damage
    // ========================
    estimateDamage: {
      estimatedRepairCost: Number,
      damageDescription: String,
      damagePhotos: [String],
      assessmentDate: Date,
      assessedBy: String,
    },

    // ========================
    // NEW: Videos & Photos
    // ========================
    media: {
      photos: [
        {
          fileUrl: String,
          uploadedAt: { type: Date, default: Date.now },
          caption: String,
          category: String, // e.g., 'damage', 'vehicle', 'documents'
        },
      ],
      videos: [
        {
          fileUrl: String,
          uploadedAt: { type: Date, default: Date.now },
          duration: Number,
          caption: String,
        },
      ],
    },

    settlement: {
      approvedAmount: Number,
      approvedDate: Date,
      approvedBy: { userId: mongoose.Schema.Types.ObjectId, name: String },
      billDate: Date,
      billAmount: Number,
      billNumber: String,
      paidDate: Date,
      paymentMethod: String,
      paymentReference: String,
      bankDetails: {
        accountNumber: String,
        ifscCode: String,
        accountHolder: String,
      },
    },

    // ========================
    // ENHANCED: Final Report
    // ========================
    finalReport: {
      reportDate: Date,
      reportFile: String,
      reportStatus: {
        type: String,
        enum: ["pending", "completed", "approved"],
        default: "pending",
      },
      reportSummary: String,
      recommendations: String,
      generatedBy: String,
    },

    notes: String,
  },
  {
    timestamps: true,
  },
);

// Indexes
claimSchema.index({ parentId: 1, currentStatus: 1 });
claimSchema.index({ "customer.id": 1, parentId: 1 });
claimSchema.index({ "incident.date": -1 });

// Text Search
claimSchema.index({
  claimId: "text",
  "customer.firstName": "text",
  "insurance.insuranceId": "text",
});

const Claim = mongoose.model("Claim", claimSchema);
module.exports = Claim;

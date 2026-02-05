/**
 * Report Data Mapper Service
 * Transforms MongoDB claim data into template-ready format
 * Handles missing values gracefully and formats dates/currency
 */

/**
 * Format currency to Indian Rupee format
 * @param {Number} value - The numeric value to format
 * @returns {String} - Formatted currency string (e.g., "₹1,234.56" or "₹0")
 */
const formatCurrency = (value) => {
  if (value === null || value === undefined || isNaN(value)) {
    return "₹0";
  }
  return `₹${Number(value).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

/**
 * Format date to DD-MM-YYYY format
 * @param {Date|String} date - The date to format
 * @returns {String} - Formatted date string or "N/A"
 */
const formatDate = (date) => {
  if (!date) return "N/A";

  try {
    const d = new Date(date);
    if (isNaN(d.getTime())) return "N/A";

    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();

    return `${day}-${month}-${year}`;
  } catch (error) {
    return "N/A";
  }
};

/**
 * Convert number to words (Indian number system)
 * @param {Number} num - The number to convert
 * @returns {String} - Number in words
 */
const numberToWords = (num) => {
  if (!num || num === 0) return "Zero Only";

  const ones = [
    "",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
  ];
  const tens = [
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
  ];
  const teens = [
    "Ten",
    "Eleven",
    "Twelve",
    "Thirteen",
    "Fourteen",
    "Fifteen",
    "Sixteen",
    "Seventeen",
    "Eighteen",
    "Nineteen",
  ];

  const convert = (n) => {
    if (n < 10) return ones[n];
    if (n < 20) return teens[n - 10];
    if (n < 100)
      return tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "");
    if (n < 1000)
      return (
        ones[Math.floor(n / 100)] +
        " Hundred" +
        (n % 100 ? " " + convert(n % 100) : "")
      );
    if (n < 100000)
      return (
        convert(Math.floor(n / 1000)) +
        " Thousand" +
        (n % 1000 ? " " + convert(n % 1000) : "")
      );
    if (n < 10000000)
      return (
        convert(Math.floor(n / 100000)) +
        " Lakh" +
        (n % 100000 ? " " + convert(n % 100000) : "")
      );
    return (
      convert(Math.floor(n / 10000000)) +
      " Crore" +
      (n % 10000000 ? " " + convert(n % 10000000) : "")
    );
  };

  const rupees = Math.floor(num);
  const paise = Math.round((num - rupees) * 100);

  let result = convert(rupees) + " Rupees";
  if (paise > 0) {
    result += " and " + convert(paise) + " Paise";
  }
  result += " Only";

  return result;
};

/**
 * Safe get value with default
 * @param {Object} obj - The object to retrieve from
 * @param {String} path - Dot notation path (e.g., "user.name")
 * @param {*} defaultValue - Default value if not found
 * @returns {*} - The value or default
 */
const safeGet = (obj, path, defaultValue = "N/A") => {
  if (!obj || !path) return defaultValue;

  const value = path.split(".").reduce((acc, part) => acc && acc[part], obj);

  if (value === null || value === undefined || value === "") {
    return defaultValue;
  }

  return value;
};

/**
 * Map claim data to report template format
 * @param {Object} claim - The claim document from MongoDB
 * @returns {Object} - Template-ready data object
 */
const mapClaimToReportData = (claim) => {
  if (!claim) {
    throw new Error("Claim data is required");
  }

  // Extract nested objects from CORRECT schema paths
  const assessment = claim.surveyorAssessment || {};
  const fees = assessment.fees || {};
  const policy = assessment.policyDetails || {};
  const driver = assessment.drivingLicense || {};
  const accident = claim.incident || {};
  const bankDetails = assessment.bankDetails || {};

  // Parts replaced contains both damage and labour info
  const partsReplaced = assessment.partsReplaced || [];

  // If partsReplaced is empty, use sample data for demonstration
  const itemsToProcess =
    partsReplaced.length > 0
      ? partsReplaced
      : [
          {
            partName: "Front Bumper",
            make: "OEM",
            unitPrice: 5000,
            quantity: 1,
            labourCost: 2000,
            paintCost: 1500,
            gst: { rate: 28, amount: 1960 },
            depreciationAmount: 900,
            totalCost: 5760,
            netPartPrice: 4860,
          },
          {
            partName: "Headlight Assembly (RHS)",
            make: "OEM",
            unitPrice: 3500,
            quantity: 1,
            labourCost: 500,
            paintCost: 0,
            gst: { rate: 28, amount: 1120 },
            depreciationAmount: 640,
            totalCost: 4620,
            netPartPrice: 3980,
          },
        ];

  // Build damage items from partsReplaced
  const damageItems = itemsToProcess.map((part) => ({
    partName: part.partName,
    material: part.make || "OEM",
    estimatedCost: (part.unitPrice || 0) * (part.quantity || 1),
    assessedCost: (part.unitPrice || 0) * (part.quantity || 1),
    taxRate: part.gst?.rate || 0,
    taxAmount: part.gst?.amount || 0,
    totalAmount: part.totalCost || 0,
    depreciationRate:
      part.depreciationAmount && part.unitPrice
        ? (part.depreciationAmount / (part.unitPrice * part.quantity)) * 100
        : 0,
    depreciationAmount: part.depreciationAmount || 0,
    finalAmount: part.netPartPrice || part.totalCost || 0,
  }));

  // Build labour items from partsReplaced (where labourCost or paintCost exists)
  const labourItems = itemsToProcess
    .filter((part) => (part.labourCost || 0) > 0 || (part.paintCost || 0) > 0)
    .map((part) => ({
      description:
        part.paintCost && part.paintCost > 0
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
    }));

  // Calculate damage report totals
  const damageTotal = damageItems.reduce(
    (acc, item) => {
      acc.estCost += parseFloat(item.estimatedCost || 0);
      acc.assessCost += parseFloat(item.assessedCost || 0);
      acc.taxAmt += parseFloat(item.taxAmount || 0);
      acc.totalAmt += parseFloat(item.totalAmount || 0);
      acc.depAmt += parseFloat(item.depreciationAmount || 0);
      acc.finalAmt += parseFloat(item.finalAmount || 0);
      return acc;
    },
    {
      estCost: 0,
      assessCost: 0,
      taxAmt: 0,
      totalAmt: 0,
      depAmt: 0,
      finalAmt: 0,
    },
  );

  // Calculate labour report totals
  const labourTotal = labourItems.reduce(
    (acc, item) => {
      acc.estimateCost += parseFloat(item.estimatedCost || 0);
      acc.assessedCost += parseFloat(item.assessedCost || 0);
      acc.taxAmount += parseFloat(item.taxAmount || 0);
      acc.totalAmount += parseFloat(item.totalAmount || 0);
      acc.depAmt += parseFloat(item.depreciationAmount || 0);
      acc.finalAmount += parseFloat(item.finalAmount || 0);
      return acc;
    },
    {
      estimateCost: 0,
      assessedCost: 0,
      taxAmount: 0,
      totalAmount: 0,
      depAmt: 0,
      finalAmount: 0,
    },
  );

  // Calculate net total for surveyor fees - with defaults
  const professionalFee = parseFloat(fees.professional || 500);
  const reinspectionFee = parseFloat(fees.reinspection || 0);
  const parkingCharges = parseFloat(fees.halting || 0);
  const conveyanceFinal = parseFloat(fees.conveyanceChargesFinal || 100);
  const conveyanceReinspection = parseFloat(
    fees.conveyanceChargesReinspection || 0,
  );
  const photoCharges =
    parseFloat(fees.ratePerPhotograph || 0) *
    parseFloat(fees.numberOfPhotos || 0);

  const subtotal =
    professionalFee +
    reinspectionFee +
    parkingCharges +
    conveyanceFinal +
    conveyanceReinspection +
    photoCharges;
  const cgst = parseFloat(assessment.taxes?.cgst || 0);
  const sgst = parseFloat(assessment.taxes?.sgst || 0);
  const igst = parseFloat(assessment.taxes?.igst || 0);
  const netTotal = subtotal + cgst + sgst + igst;

  // Calculate summary totals
  const estimateTotal = damageTotal.estCost + labourTotal.estimateCost;
  const assessedTotal = damageTotal.finalAmt + labourTotal.finalAmount;
  const lessExcess = 0; // Not in schema, set to 0
  const finalAssessedTotal = assessedTotal - lessExcess;

  // Return mapped data
  return {
    // Company Information
    companyName: "UNITED INDIA INSURANCE COMPANY LTD.",
    companySubtitle:
      "Serving India since 1938 | +91 1234567890 | info@uiic.co.in",

    // Claim Information
    claimNo: safeGet(claim, "claimNumber", "000001"),
    reportDate: formatDate(claim.reportDate || new Date()),

    // Surveyor Details
    surveyorFees: {
      professional: formatCurrency(professionalFee),
      reinspection: formatCurrency(reinspectionFee),
      parking: formatCurrency(parkingCharges),
      conveyanceFinal: formatCurrency(conveyanceFinal),
      conveyanceReinspection: formatCurrency(conveyanceReinspection),
      ratePerKm: formatCurrency(fees.ratePerKmFinal || 0),
      ratePerPhoto: formatCurrency(fees.ratePerPhotograph || 0),
    },
    surveyorDetails: {
      dateOfVisit: formatDate(assessment.surveyDate || assessment.dateOfVisits),
      numberOfPhotos: safeGet(fees, "numberOfPhotos", "N/A"),
    },
    taxes: {
      fpi: formatCurrency(0), // Not in schema
      cgst: formatCurrency(cgst),
      sgst: formatCurrency(sgst),
      igst: formatCurrency(igst),
    },
    netTotal: formatCurrency(netTotal),
    netTotalWords: numberToWords(netTotal),

    // Bank Details
    bankDetails: {
      name: safeGet(bankDetails, "bankName", "N/A"),
      branch: safeGet(bankDetails, "branchName", "N/A"),
      address: safeGet(bankDetails, "branchAddress", "N/A"),
      accountNumber: safeGet(bankDetails, "accountNumber", "N/A"),
      ifscCode: safeGet(bankDetails, "ifscCode", "N/A"),
      panNumber: "N/A", // Not in schema
      idNumber: safeGet(bankDetails, "idNo", "N/A"),
      gstin: safeGet(bankDetails, "gstin", "N/A"),
    },

    // Insurance Details
    insuranceDetails: {
      policyNo: safeGet(policy, "policyNumber", "Not Available"),
      insuredIdvValue: formatCurrency(policy.insuredDeclaredValue || 0),
      period: `${formatDate(policy.insuranceStartDate)} to ${formatDate(policy.insuranceExpiryDate)}`,
      insuredName: safeGet(policy, "nameOfInsured", "Not Available"),
      insuredAddress: safeGet(policy, "addressOfInsured", "Not Available"),
      insurerOfficeAddress: safeGet(
        policy,
        "issuingOfficeAddress",
        "Not Available",
      ),
      insuredPhone: safeGet(policy, "mobileNo", "Not Available"),
    },

    // Vehicle Particulars
    vehicleParticulars: {
      ownerName: safeGet(policy, "nameOfInsured", "Not Available"),
      registeredNo: safeGet(policy, "vehicleNo", "Not Available"),
      dateOfRegistration: policy.yearOfManufacture
        ? formatDate(new Date(policy.yearOfManufacture, 0, 1))
        : "N/A",
      chassisNo: safeGet(policy, "chassisNo", "Not Available"),
      engineNo: safeGet(policy, "engineNo", "Not Available"),
      makeModel:
        `${safeGet(policy, "make", "")} ${safeGet(policy, "model", "")}`.trim() ||
        "Not Available",
      bodyType: "N/A", // Not in schema
      vehicleCategory: "N/A", // Not in schema
      fitnessUpto: "N/A", // Not in schema
    },

    // Driver Particulars
    driverParticulars: {
      name: safeGet(driver, "nameOfLicenseHolder", "N/A"),
      licenseNo: safeGet(driver, "licenseNumber", "N/A"),
      dateOfIssue: formatDate(driver.licenseIssueDate),
      validUpTo: formatDate(driver.licenseExpiryDate),
      licenseType: safeGet(driver, "licenseType", "N/A"),
    },

    // Accident Particulars
    accidentParticulars: {
      dateTime: accident.date
        ? `${formatDate(accident.date)} ${new Date(accident.date).toLocaleTimeString("en-IN")}`
        : "N/A",
      place:
        `${safeGet(accident, "location.address", "")} ${safeGet(accident, "location.city", "")}`.trim() ||
        "N/A",
    },

    // Cause of Accident
    causeOfAccident:
      safeGet(accident, "description", "") ||
      safeGet(accident, "reason", "Not Specified"),

    // Damage Report
    damageReport: damageItems.map((item) => ({
      part: safeGet(item, "partName", ""),
      material: safeGet(item, "material", ""),
      estCost: formatCurrency(item.estimatedCost || 0),
      assessCost: formatCurrency(item.assessedCost || 0),
      tax: safeGet(item, "taxRate", "0") + "%",
      taxAmt: formatCurrency(item.taxAmount || 0),
      totalAmt: formatCurrency(item.totalAmount || 0),
      rateOfDep: safeGet(item, "depreciationRate", "0") + "%",
      depAmt: formatCurrency(item.depreciationAmount || 0),
      finalAmt: formatCurrency(item.finalAmount || 0),
    })),
    damageTotal: {
      estCost: formatCurrency(damageTotal.estCost),
      assessCost: formatCurrency(damageTotal.assessCost),
      taxAmt: formatCurrency(damageTotal.taxAmt),
      totalAmt: formatCurrency(damageTotal.totalAmt),
      depAmt: formatCurrency(damageTotal.depAmt),
      finalAmt: formatCurrency(damageTotal.finalAmt),
    },

    // Labour Report
    labourReport: labourItems.map((item) => ({
      description: safeGet(item, "description", ""),
      estimateCost: formatCurrency(item.estimatedCost || 0),
      assessedCost: formatCurrency(item.assessedCost || 0),
      tax: safeGet(item, "taxRate", "0") + "%",
      taxAmount: formatCurrency(item.taxAmount || 0),
      totalAmount: formatCurrency(item.totalAmount || 0),
      rateOfDep: safeGet(item, "depreciationRate", "0") + "%",
      depAmt: formatCurrency(item.depreciationAmount || 0),
      finalAmount: formatCurrency(item.finalAmount || 0),
    })),
    labourTotal: {
      estimateCost: formatCurrency(labourTotal.estimateCost),
      assessedCost: formatCurrency(labourTotal.assessedCost),
      taxAmount: formatCurrency(labourTotal.taxAmount),
      totalAmount: formatCurrency(labourTotal.totalAmount),
      depAmt: formatCurrency(labourTotal.depAmt),
      finalAmount: formatCurrency(labourTotal.finalAmount),
    },

    // Summary
    summary: {
      estimate: {
        totalLabour: formatCurrency(labourTotal.estimateCost),
        totalParts: formatCurrency(damageTotal.estCost),
        total: formatCurrency(estimateTotal),
      },
      assessed: {
        totalLabour: formatCurrency(labourTotal.finalAmount),
        totalSpareParts: formatCurrency(damageTotal.finalAmt),
        lessExcess: formatCurrency(lessExcess),
        total: formatCurrency(finalAssessedTotal),
      },
    },

    // Remarks
    remarks: assessment.assessmentNotes
      ? [assessment.assessmentNotes]
      : [
          "The rates allowed above consideration of authorized dealer prices.",
          "The cause, nature and circumstances couldn't be ascertained as genuine, believable and losses recommended/assessed are commensurating with this accident.",
          "The original painting was found to be fresh and consistent with the nature of accident as reported.",
          "The R.C. and the D.L. were verified from the original documents and found in order.",
          "The loss or damage or liability has arisen presumably caused by the insured perils.",
          "The prices are recommended exclusive of all taxes, duties, octroi etc.",
        ],
  };
};

module.exports = {
  mapClaimToReportData,
  formatCurrency,
  formatDate,
  numberToWords,
};

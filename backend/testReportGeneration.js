 /**
 * Test Report Generation
 * Utility script to test report generation with sample data
 */

const { mapClaimToReportData } = require("./services/reportDataMapper");
const {
  generatePDFReport,
  generateHTMLReport,
  savePDFToFile,
} = require("./services/pdfGenerator");

// Sample claim data for testing
const sampleClaimData = {
  claimNumber: "000001",
  reportDate: new Date("2024-01-03"),

  policy: {
    policyNumber: "POL123456",
    idvValue: 500000,
    startDate: new Date("2023-01-01"),
    endDate: new Date("2024-01-01"),
    insurerOfficeAddress: "123 Insurance Tower, Mumbai, Maharashtra - 400001",
  },

  claimant: {
    name: "John Doe",
    address: "456 Customer Street, Ahmedabad, Gujarat - 380001",
    phone: "+91 9876543210",
  },

  vehicle: {
    ownerName: "John Doe",
    registrationNumber: "GJ01AB1234",
    registrationDate: new Date("2020-01-15"),
    chassisNumber: "MA3ERLF3S00123456",
    engineNumber: "K15BENGINE12345",
    make: "Maruti Suzuki",
    model: "Swift VXI",
    bodyType: "Sedan",
    category: "Private Car",
    fitnessUptoDate: new Date("2025-01-15"),
  },

  accident: {
    date: new Date("2024-01-01"),
    time: "10:30 AM",
    place: "CG Road, Ahmedabad",
    cause: "Collision with another vehicle while taking right turn",
    driver: {
      name: "John Doe",
      licenseNumber: "GJ1320200012345",
      licenseIssueDate: new Date("2018-06-15"),
      licenseValidUpto: new Date("2038-06-14"),
      licenseType: "MCWG/LMV",
    },
  },

  surveyor: {
    dateOfVisit: new Date("2024-01-02"),
    numberOfPhotos: 4,
    fees: {
      professional: 500,
      reinspection: 0,
      parking: 0,
      conveyanceFinal: 100,
      conveyanceReinspection: 0,
      ratePerKm: 10,
      ratePerPhoto: 0,
    },
    taxes: {
      fpi: 0,
      cgst: 54,
      sgst: 54,
      igst: 0,
    },
    bankDetails: {
      name: "State Bank of India",
      branch: "Ahmedabad Main Branch",
      address: "SBI Building, Ashram Road, Ahmedabad - 380009",
      accountNumber: "1234567890",
      ifscCode: "SBIN0001234",
      panNumber: "ABCDE1234F",
      idNumber: "12345",
      gstin: "24ABCDE1234F1Z5",
    },
  },

  assessment: {
    damageItems: [
      {
        partName: "Front Bumper",
        material: "OEM",
        estimatedCost: 5000,
        assessedCost: 4500,
        taxRate: 28,
        taxAmount: 1260,
        totalAmount: 5760,
        depreciationRate: 20,
        depreciationAmount: 900,
        finalAmount: 4860,
      },
      {
        partName: "Headlight (RHS)",
        material: "OEM",
        estimatedCost: 3500,
        assessedCost: 3200,
        taxRate: 28,
        taxAmount: 896,
        totalAmount: 4096,
        depreciationRate: 20,
        depreciationAmount: 640,
        finalAmount: 3456,
      },
      {
        partName: "Fog Lamp (RHS)",
        material: "Aftermarket",
        estimatedCost: 800,
        assessedCost: 700,
        taxRate: 28,
        taxAmount: 196,
        totalAmount: 896,
        depreciationRate: 50,
        depreciationAmount: 350,
        finalAmount: 546,
      },
    ],
    labourItems: [
      {
        description: "Painting - Front Bumper",
        estimatedCost: 2000,
        assessedCost: 1800,
        taxRate: 18,
        taxAmount: 324,
        totalAmount: 2124,
        depreciationRate: 0,
        depreciationAmount: 0,
        finalAmount: 2124,
      },
      {
        description: "Fitting Charges",
        estimatedCost: 1000,
        assessedCost: 900,
        taxRate: 18,
        taxAmount: 162,
        totalAmount: 1062,
        depreciationRate: 0,
        depreciationAmount: 0,
        finalAmount: 1062,
      },
    ],
    excessAmount: 1000,
    remarks: [
      "The rates allowed above consideration of authorized dealer prices.",
      "The cause, nature and circumstances couldn't be ascertained as genuine, believable and losses recommended/assessed are commensurating with this accident.",
      "The original painting was found to be fresh and consistent with the nature of accident as reported.",
      "The R.C. and the D.L. were verified from the original documents and found in order.",
      "The loss or damage or liability has arisen presumably caused by the insured perils.",
      "The prices are recommended exclusive of all taxes, duties, octroi etc.",
    ],
  },
};

/**
 * Test HTML generation
 */
async function testHTMLGeneration() {
  try {
    console.log("🔍 Testing HTML generation...");

    // Map data
    const reportData = mapClaimToReportData(sampleClaimData);

    // Generate HTML
    const html = await generateHTMLReport("claim-report", reportData);

    console.log("✅ HTML generated successfully");
    console.log(`📄 HTML length: ${html.length} characters`);

    return html;
  } catch (error) {
    console.error("❌ HTML generation failed:", error.message);
    throw error;
  }
}

/**
 * Test PDF generation
 */
async function testPDFGeneration() {
  try {
    console.log("\n🔍 Testing PDF generation...");

    // Map data
    const reportData = mapClaimToReportData(sampleClaimData);

    // Generate PDF
    const pdfBuffer = await generatePDFReport("claim-report", reportData);

    console.log("✅ PDF generated successfully");
    console.log(`📄 PDF size: ${(pdfBuffer.length / 1024).toFixed(2)} KB`);

    // Save to file
    const fileName = `test-report-${Date.now()}`;
    const filePath = await savePDFToFile(pdfBuffer, fileName);

    console.log(`💾 PDF saved to: ${filePath}`);

    return { pdfBuffer, filePath };
  } catch (error) {
    console.error("❌ PDF generation failed:", error.message);
    throw error;
  }
}

/**
 * Test data mapping
 */
function testDataMapping() {
  try {
    console.log("\n🔍 Testing data mapping...");

    const reportData = mapClaimToReportData(sampleClaimData);

    console.log("✅ Data mapping successful");
    console.log("📊 Mapped fields:");
    console.log(`   - Claim No: ${reportData.claimNo}`);
    console.log(`   - Policy No: ${reportData.insuranceDetails.policyNo}`);
    console.log(
      `   - Vehicle No: ${reportData.vehicleParticulars.registeredNo}`,
    );
    console.log(`   - Net Total: ${reportData.netTotal}`);
    console.log(`   - Damage Items: ${reportData.damageReport.length}`);
    console.log(`   - Labour Items: ${reportData.labourReport.length}`);

    return reportData;
  } catch (error) {
    console.error("❌ Data mapping failed:", error.message);
    throw error;
  }
}

/**
 * Run all tests
 */
async function runTests() {
  console.log("🚀 Starting Report Generation Tests\n");
  console.log("=".repeat(60));

  try {
    // Test 1: Data Mapping
    testDataMapping();

    // Test 2: HTML Generation
    await testHTMLGeneration();

    // Test 3: PDF Generation
    await testPDFGeneration();

    console.log("\n" + "=".repeat(60));
    console.log("✅ All tests passed successfully!\n");
    console.log("📝 Next steps:");
    console.log("   1. Start the backend server: npm start");
    console.log(
      "   2. Test preview: http://localhost:5000/api/reports/preview/YOUR_CLAIM_ID",
    );
    console.log(
      "   3. Test download: http://localhost:5000/api/reports/download/YOUR_CLAIM_ID",
    );
    console.log("   4. Integrate with frontend using the provided examples");
  } catch (error) {
    console.error("\n❌ Tests failed:", error);
    process.exit(1);
  }
}

// Run tests if executed directly
if (require.main === module) {
  runTests();
}

module.exports = {
  testHTMLGeneration,
  testPDFGeneration,
  testDataMapping,
  sampleClaimData,
};

/**
 * Report Controller
 * Handles report generation endpoints (HTML preview and PDF download)
 */

const Claim = require("../models/Claim");
const { mapClaimToReportData } = require("../services/reportDataMapper");
const {
  generatePDFReport,
  generateHTMLReport,
  savePDFToFile,
} = require("../services/pdfGenerator");

/**
 * Preview report in HTML format
 * GET /api/reports/preview/:claimId
 */
const previewReport = async (req, res) => {
  try {
    const { claimId } = req.params;

    // Fetch claim from database
    const claim = await Claim.findOne({ claimId })
      .populate("customer.id", "firstName lastName email phone")
      .populate("insurance.id", "policyTitle sumAssured")
      .lean();

    if (!claim) {
      return res.status(404).json({
        success: false,
        message: "Claim not found",
      });
    }

    // Debug logging
    console.log("=== PREVIEW REPORT DEBUG ===");
    console.log("Claim ID:", claim.claimId);
    console.log("Has surveyorAssessment:", !!claim.surveyorAssessment);
    console.log("Customer:", claim.customer?.firstName);
    console.log(
      "PartsReplaced count:",
      claim.surveyorAssessment?.partsReplaced?.length || 0,
    );
    console.log(
      "BankDetails:",
      claim.surveyorAssessment?.bankDetails
        ? JSON.stringify(claim.surveyorAssessment.bankDetails, null, 2)
        : "Missing",
    );
    console.log(
      "Taxes:",
      claim.surveyorAssessment?.taxes
        ? JSON.stringify(claim.surveyorAssessment.taxes, null, 2)
        : "Missing",
    );
    console.log("Incident:", claim.incident?.location?.address);

    // Transform claim data directly using mapClaimToReportData
    const reportData = mapClaimToReportData(claim);

    console.log("=== MAPPED DATA ===");
    console.log("Claim No:", reportData.claimNo);
    console.log("Policy No:", reportData.insuranceDetails.policyNo);
    console.log("Damage Items:", reportData.damageReport.length);
    console.log("Labour Items:", reportData.labourReport.length);
    console.log("Net Total:", reportData.netTotal);

    // Generate HTML from template
    const html = await generateHTMLReport("claim-report", reportData);

    // Send HTML response
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.send(html);
  } catch (error) {
    console.error("Error previewing report:", error);
    res.status(500).json({
      success: false,
      message: "Failed to generate report preview",
      error: error.message,
    });
  }
};

/**
 * Download report as PDF
 * GET /api/reports/download/:claimId
 */
const downloadReport = async (req, res) => {
  try {
    const { claimId } = req.params;

    // Fetch claim from database
    const claim = await Claim.findOne({ claimId })
      .populate("customer.id", "firstName lastName email phone")
      .populate("insurance.id", "policyTitle sumAssured")
      .lean();

    if (!claim) {
      return res.status(404).json({
        success: false,
        message: "Claim not found",
      });
    }

    // Transform claim data to report format - use the complete claim object
    const reportData = mapClaimToReportData(claim);

    // Generate PDF
    const pdfBuffer = await generatePDFReport("claim-report", reportData);

    // Save PDF to database (optional)
    const fileName = `claim-report-${claimId}-${Date.now()}`;
    await savePDFToFile(pdfBuffer, fileName);

    // Update claim with report file
    await Claim.findOneAndUpdate(
      { claimId },
      {
        "finalReport.reportDate": new Date(),
        "finalReport.reportFile": `uploads/reports/${fileName}.pdf`,
        "finalReport.reportStatus": "completed",
      },
    );

    // Send PDF as download
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="Claim_Report_${claimId}.pdf"`,
    );
    res.send(pdfBuffer);
  } catch (error) {
    console.error("Error downloading report:", error);
    res.status(500).json({
      success: false,
      message: "Failed to generate PDF report",
      error: error.message,
    });
  }
};

/**
 * Generate and save report (internal use)
 * POST /api/reports/generate/:claimId
 */
const generateAndSaveReport = async (req, res) => {
  try {
    const { claimId } = req.params;

    // Fetch claim from database
    const claim = await Claim.findOne({ claimId })
      .populate("customer.id", "firstName lastName email phone")
      .populate("insurance.id", "policyTitle sumAssured")
      .lean();

    if (!claim) {
      return res.status(404).json({
        success: false,
        message: "Claim not found",
      });
    }

    console.log(`Generating report for claim: ${claimId}`);
    console.log(`Surveyor assessment present: ${!!claim.surveyorAssessment}`);
    console.log(
      `Parts replaced count: ${claim.surveyorAssessment?.partsReplaced?.length || 0}`,
    );

    // Transform claim data directly using mapClaimToReportData
    const reportData = mapClaimToReportData(claim);

    // Generate PDF
    const pdfBuffer = await generatePDFReport("claim-report", reportData);

    // Save to file system
    const fileName = `claim-report-${claimId}-${Date.now()}`;
    const filePath = await savePDFToFile(pdfBuffer, fileName);

    // Update claim record
    await Claim.findOneAndUpdate(
      { claimId },
      {
        "finalReport.reportDate": new Date(),
        "finalReport.reportFile": filePath,
        "finalReport.reportStatus": "completed",
        "finalReport.generatedBy": req.user?.userId || "system",
      },
    );

    res.status(200).json({
      success: true,
      message: "Report generated successfully",
      data: {
        claimId,
        reportFile: filePath,
        reportDate: new Date(),
      },
    });
  } catch (error) {
    console.error("Error generating report:", error);
    res.status(500).json({
      success: false,
      message: "Failed to generate report",
      error: error.message,
    });
  }
};

module.exports = {
  previewReport,
  downloadReport,
  generateAndSaveReport,
};

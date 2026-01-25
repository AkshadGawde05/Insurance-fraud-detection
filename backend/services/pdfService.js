const PDFDocument = require('pdfkit');
const fs = require('fs-extra');
const path = require('path');

class PdfService {
    constructor() {
        this.reportDir = 'uploads/reports/';
        fs.ensureDirSync(this.reportDir);
    }

    generateClaimReport(claim) {
        return new Promise((resolve, reject) => {
            const doc = new PDFDocument({ margin: 50 });
            const fileName = `Claim_Report_${claim.claimId}_${Date.now()}.pdf`;
            const filePath = path.join(this.reportDir, fileName);
            const relativePath = `/${this.reportDir}${fileName}`;

            const stream = fs.createWriteStream(filePath);
            doc.pipe(stream);

            // 1. Header
            doc.fontSize(20).text('Assessment Report', { align: 'center' });
            doc.moveDown();
            doc.fontSize(12).text(`Claim ID: ${claim.claimId}`);
            doc.text(`Date: ${new Date().toLocaleDateString()}`);
            doc.moveDown();

            // 2. Customer Details
            doc.fontSize(14).text('Customer Details', { underline: true });
            doc.fontSize(10).text(`Name: ${claim.customer.firstName}`);
            doc.text(`Email: ${claim.customer.email}`);
            doc.text(`Phone: ${claim.customer.phone}`);
            doc.moveDown();

            // 3. Insurance Details
            doc.fontSize(14).text('Insurance Details', { underline: true });
            doc.fontSize(10).text(`Policy: ${claim.insurance.policyTitle}`);
            doc.text(`Insurance ID: ${claim.insurance.insuranceId}`);
            doc.moveDown();

            // 4. Incident Details
            doc.fontSize(14).text('Incident Details', { underline: true });
            doc.fontSize(10).text(`Date: ${new Date(claim.incident.date).toLocaleDateString()}`);
            doc.text(`Reason: ${claim.incident.reason}`);
            doc.moveDown();

            // 5. Assessment Table
            doc.fontSize(14).text('Damage Assessment', { underline: true });
            doc.moveDown();

            const tableTop = doc.y;
            const itemX = 50;
            const priceX = 250;
            const labourX = 320;
            const taxX = 390;
            const totalX = 460;

            doc.font('Helvetica-Bold');
            doc.text('Part Name', itemX, tableTop);
            doc.text('Price', priceX, tableTop);
            doc.text('Labour', labourX, tableTop);
            doc.text('Tax', taxX, tableTop);
            doc.text('Total', totalX, tableTop);
            doc.font('Helvetica');

            let y = tableTop + 25;

            if (claim.surveyorAssessment && claim.surveyorAssessment.partsReplaced) {
                claim.surveyorAssessment.partsReplaced.forEach(part => {
                    doc.text(part.partName, itemX, y);
                    doc.text(part.netPartPrice.toFixed(2), priceX, y);
                    doc.text(part.labourCost.toFixed(2), labourX, y);
                    doc.text(part.gst.amount.toFixed(2), taxX, y);
                    doc.text(part.totalCost.toFixed(2), totalX, y);
                    y += 20;
                });
            }

            doc.moveDown();
            doc.moveDown();

            // 6. Totals
            if (claim.surveyorAssessment && claim.surveyorAssessment.costBreakdown) {
                const totals = claim.surveyorAssessment.costBreakdown;
                const grand = claim.surveyorAssessment.grandTotal;

                doc.text(`Parts Total: ${totals.partsTotal.toFixed(2)}`, { align: 'right' });
                doc.text(`Labour Total: ${totals.labourTotal.toFixed(2)}`, { align: 'right' });
                doc.text(`GST Total: ${totals.gstTotal.toFixed(2)}`, { align: 'right' });
                doc.fontSize(14).text(`Net Payable: ${grand.netPayable.toFixed(2)}`, { align: 'right', underline: true });
            }

            doc.end();

            stream.on('finish', () => {
                resolve(relativePath);
            });

            stream.on('error', (err) => {
                reject(err);
            });
        });
    }
}

module.exports = new PdfService();

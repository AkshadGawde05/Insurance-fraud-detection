/**
 * PDF Generator Service
 * Converts HTML templates to PDF using Puppeteer (Chromium)
 */

const puppeteer = require('puppeteer');
const handlebars = require('handlebars');
const fs = require('fs').promises;
const path = require('path');

/**
 * Register Handlebars helpers for template processing
 */
handlebars.registerHelper('eq', function(a, b) {
    return a === b;
});

handlebars.registerHelper('gt', function(a, b) {
    return a > b;
});

handlebars.registerHelper('or', function() {
    return Array.prototype.slice.call(arguments, 0, -1).some(Boolean);
});

/**
 * Generate HTML from template and data
 * @param {String} templatePath - Path to HTML template file
 * @param {Object} data - Data object to populate template
 * @returns {Promise<String>} - Rendered HTML string
 */
async function generateHTML(templatePath, data) {
    try {
        // Read template file
        const templateContent = await fs.readFile(templatePath, 'utf-8');
        
        // Compile template with Handlebars
        const template = handlebars.compile(templateContent);
        
        // Render HTML with data
        const html = template(data);
        
        return html;
    } catch (error) {
        console.error('Error generating HTML:', error);
        throw new Error(`Failed to generate HTML: ${error.message}`);
    }
}

/**
 * Generate PDF from HTML content using Puppeteer
 * @param {String} html - HTML content to convert
 * @param {Object} options - PDF generation options
 * @returns {Promise<Buffer>} - PDF buffer
 */
async function generatePDFFromHTML(html, options = {}) {
    let browser = null;
    
    try {
        // Launch headless browser
        browser = await puppeteer.launch({
            headless: 'new',
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-dev-shm-usage',
                '--disable-gpu'
            ]
        });
        
        // Create new page
        const page = await browser.newPage();
        
        // Set content
        await page.setContent(html, {
            waitUntil: ['networkidle0', 'domcontentloaded']
        });
        
        // Emulate print media type to ensure print CSS is applied
        await page.emulateMediaType('print');
        
        // Generate PDF
        const pdfBuffer = await page.pdf({
            format: 'A4',
            printBackground: true,
            margin: {
                top: '10mm',
                right: '10mm',
                bottom: '10mm',
                left: '10mm'
            },
            ...options
        });
        
        return pdfBuffer;
    } catch (error) {
        console.error('Error generating PDF:', error);
        throw new Error(`Failed to generate PDF: ${error.message}`);
    } finally {
        if (browser) {
            await browser.close();
        }
    }
}

/**
 * Generate PDF report from template and data
 * @param {String} templateName - Name of template file (without extension)
 * @param {Object} data - Data object to populate template
 * @param {Object} options - PDF generation options
 * @returns {Promise<Buffer>} - PDF buffer
 */
async function generatePDFReport(templateName, data, options = {}) {
    try {
        // Construct template path
        const templatePath = path.join(__dirname, '../templates', `${templateName}.html`);
        
        // Check if template exists
        try {
            await fs.access(templatePath);
        } catch (error) {
            throw new Error(`Template not found: ${templateName}`);
        }
        
        // Generate HTML from template
        const html = await generateHTML(templatePath, data);
        
        // Generate PDF from HTML
        const pdfBuffer = await generatePDFFromHTML(html, options);
        
        return pdfBuffer;
    } catch (error) {
        console.error('Error generating PDF report:', error);
        throw error;
    }
}

/**
 * Generate HTML report (for preview) from template and data
 * @param {String} templateName - Name of template file (without extension)
 * @param {Object} data - Data object to populate template
 * @returns {Promise<String>} - Rendered HTML
 */
async function generateHTMLReport(templateName, data) {
    try {
        // Construct template path
        const templatePath = path.join(__dirname, '../templates', `${templateName}.html`);
        
        // Check if template exists
        try {
            await fs.access(templatePath);
        } catch (error) {
            throw new Error(`Template not found: ${templateName}`);
        }
        
        // Generate HTML from template
        const html = await generateHTML(templatePath, data);
        
        return html;
    } catch (error) {
        console.error('Error generating HTML report:', error);
        throw error;
    }
}

/**
 * Save PDF to file system
 * @param {Buffer} pdfBuffer - PDF buffer to save
 * @param {String} fileName - Name of file to save (without extension)
 * @param {String} directory - Directory to save file (default: uploads/reports)
 * @returns {Promise<String>} - Path to saved file
 */
async function savePDFToFile(pdfBuffer, fileName, directory = 'uploads/reports') {
    try {
        // Construct full directory path
        const fullDirectory = path.join(__dirname, '..', directory);
        
        // Create directory if it doesn't exist
        await fs.mkdir(fullDirectory, { recursive: true });
        
        // Construct file path
        const filePath = path.join(fullDirectory, `${fileName}.pdf`);
        
        // Write buffer to file
        await fs.writeFile(filePath, pdfBuffer);
        
        return filePath;
    } catch (error) {
        console.error('Error saving PDF to file:', error);
        throw new Error(`Failed to save PDF: ${error.message}`);
    }
}

module.exports = {
    generatePDFReport,
    generateHTMLReport,
    generateHTML,
    generatePDFFromHTML,
    savePDFToFile
};

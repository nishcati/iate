// frontend/src/utils/printUtils.js
import platformSettingsService from '../services/platformSettings.service';

/**
 * Print utility class for generating print-ready documents with organization branding
 */
class PrintUtils {
  /**
   * Fetch platform settings for print header
   * @returns {Promise<Object>} Platform settings data
   */
  static async getPlatformSettings() {
    try {
      const response = await platformSettingsService.getPlatformSettings();
      return response.data || null;
    } catch (error) {
      console.error('Error fetching platform settings for print:', error);
      return null;
    }
  }

  /**
   * Generate HTML for organization header
   * @param {Object} settings - Platform settings data
   * @returns {string} HTML string for header
   */
  static generateHeader(settings) {
    if (!settings) {
      return '<div class="print-header"><h2>Medical Document</h2></div>';
    }

    const logoHtml = settings.logo && settings.logo.url
      ? `<img src="${process.env.REACT_APP_API_URL_2 || 'https://iate.ncahtnish.in'}${settings.logo.url}" alt="${settings.organizationName} Logo" style="max-height: 80px; max-width: 200px;" />`
      : '';

    const addressParts = [];
    if (settings.address) {
      if (settings.address.full) {
        addressParts.push(settings.address.full);
      } else {
        if (settings.address.street) addressParts.push(settings.address.street);
        const cityState = [settings.address.city, settings.address.state].filter(Boolean).join(', ');
        if (cityState) addressParts.push(cityState);
        if (settings.address.zipCode) addressParts.push(settings.address.zipCode);
        if (settings.address.country) addressParts.push(settings.address.country);
      }
    }

    const contactParts = [];
    if (settings.contact) {
      if (settings.contact.phone) contactParts.push(`Phone: ${settings.contact.phone}`);
      if (settings.contact.email) contactParts.push(`Email: ${settings.contact.email}`);
      if (settings.contact.fax) contactParts.push(`Fax: ${settings.contact.fax}`);
      if (settings.contact.website) contactParts.push(`Web: ${settings.contact.website}`);
    }

    const licenseParts = [];
    if (settings.licenseNumber) licenseParts.push(`License #: ${settings.licenseNumber}`);
    if (settings.accreditation) licenseParts.push(`Accreditation: ${settings.accreditation}`);

    return `
      <div class="print-header" style="border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 30px;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start;">
          <div style="flex: 1;">
            <h1 style="margin: 0; font-size: 24px; color: #333;">${settings.organizationName || 'Organization'}</h1>
            ${settings.tagline ? `<p style="margin: 5px 0; font-style: italic; color: #666;">${settings.tagline}</p>` : ''}
            ${addressParts.length > 0 ? `<p style="margin: 5px 0; font-size: 14px; color: #555;">${addressParts.join('<br>')}</p>` : ''}
            ${contactParts.length > 0 ? `<p style="margin: 10px 0 0 0; font-size: 12px; color: #666;">${contactParts.join(' | ')}</p>` : ''}
            ${licenseParts.length > 0 ? `<p style="margin: 5px 0 0 0; font-size: 12px; color: #666;">${licenseParts.join(' | ')}</p>` : ''}
          </div>
          ${logoHtml ? `<div style="margin-left: 20px;">${logoHtml}</div>` : ''}
        </div>
      </div>
    `;
  }

  /**
   * Generate HTML for organization footer
   * @param {Object} settings - Platform settings data
   * @returns {string} HTML string for footer
   */
  static generateFooter(settings) {
    if (!settings || !settings.footerText) {
      return `
        <div class="print-footer" style="border-top: 1px solid #ccc; padding-top: 10px; margin-top: 30px; font-size: 12px; color: #666; text-align: center;">
          <p>Printed on ${new Date().toLocaleDateString()}</p>
        </div>
      `;
    }

    return `
      <div class="print-footer" style="border-top: 1px solid #ccc; padding-top: 10px; margin-top: 30px; font-size: 12px; color: #666;">
        <p style="margin: 0;">${settings.footerText}</p>
        <p style="margin: 10px 0 0 0; text-align: center;">Printed on ${new Date().toLocaleDateString()}</p>
      </div>
    `;
  }

  /**
   * Print a document with organization branding
   * @param {string} content - HTML content to print
   * @param {string} title - Document title
   * @param {Object} options - Print options
   */
  static async printDocument(content, title = 'Document', options = {}) {
    const settings = await this.getPlatformSettings();

    const header = this.generateHeader(settings);
    const footer = this.generateFooter(settings);

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Please allow popups for printing');
      return;
    }

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <title>${title}</title>
          <style>
            @media print {
              @page {
                margin: 20mm;
                size: A4;
              }
              body {
                margin: 0;
                padding: 0;
              }
              .no-print {
                display: none !important;
              }
            }

            body {
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              font-size: 14px;
              line-height: 1.6;
              color: #333;
              max-width: 210mm;
              margin: 0 auto;
              padding: 20px;
            }

            h1, h2, h3, h4, h5, h6 {
              color: #333;
              margin-top: 20px;
              margin-bottom: 10px;
            }

            table {
              width: 100%;
              border-collapse: collapse;
              margin: 20px 0;
            }

            table th,
            table td {
              border: 1px solid #ddd;
              padding: 12px;
              text-align: left;
            }

            table th {
              background-color: #f5f5f5;
              font-weight: 600;
            }

            .document-title {
              text-align: center;
              margin: 20px 0;
              font-size: 20px;
              color: #333;
            }

            .print-button {
              display: block;
              margin: 20px auto;
              padding: 10px 30px;
              background-color: #1976d2;
              color: white;
              border: none;
              border-radius: 4px;
              font-size: 16px;
              cursor: pointer;
            }

            .print-button:hover {
              background-color: #115293;
            }

            ${options.customStyles || ''}
          </style>
        </head>
        <body>
          ${header}

          ${options.showTitle !== false ? `<h2 class="document-title">${title}</h2>` : ''}

          <div class="document-content">
            ${content}
          </div>

          ${footer}

          <div class="no-print" style="text-align: center; margin-top: 30px;">
            <button class="print-button" onclick="window.print(); setTimeout(() => window.close(), 100);">
              Print Document
            </button>
            <button class="print-button" style="background-color: #666;" onclick="window.close();">
              Close
            </button>
          </div>

          <script>
            // Auto-print if specified
            ${options.autoPrint ? 'window.onload = () => { window.print(); };' : ''}
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
  }

  /**
   * Export content as PDF (requires browser print to PDF)
   * @param {string} content - HTML content
   * @param {string} title - Document title
   */
  static async exportPDF(content, title = 'Document') {
    await this.printDocument(content, title, { autoPrint: true });
  }
}

export default PrintUtils;

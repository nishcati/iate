# Print Components and Utilities

This directory contains print utilities and components for generating professional, branded documents with organization information from Platform Settings.

## Components

### PrintPreview

A reusable dialog component for displaying print previews with organization branding.

#### Usage Example

```jsx
import React, { useState } from 'react';
import { Button } from '@mui/material';
import PrintIcon from '@mui/icons-material/Print';
import PrintPreview from '../components/print/PrintPreview';

const MyComponent = () => {
  const [printOpen, setPrintOpen] = useState(false);

  return (
    <>
      <Button
        startIcon={<PrintIcon />}
        onClick={() => setPrintOpen(true)}
      >
        Print Report
      </Button>

      <PrintPreview
        open={printOpen}
        onClose={() => setPrintOpen(false)}
        title="Patient Assessment Report"
        options={{ showTitle: true }}
      >
        {/* Your content here */}
        <div>
          <h3>Patient Information</h3>
          <table>
            <tbody>
              <tr>
                <th>Name</th>
                <td>John Doe</td>
              </tr>
              <tr>
                <th>DOB</th>
                <td>01/15/1980</td>
              </tr>
            </tbody>
          </table>

          <h3>Assessment Results</h3>
          <p>Assessment details go here...</p>
        </div>
      </PrintPreview>
    </>
  );
};
```

#### Props

- `open` (boolean, required): Controls dialog visibility
- `onClose` (function, required): Callback when dialog closes
- `title` (string, default: 'Document'): Document title
- `children` (ReactNode, required): Content to print
- `options` (object, optional):
  - `showTitle` (boolean, default: true): Show title in document
  - `customStyles` (string): Additional CSS styles

## Utilities

### PrintUtils

A utility class for programmatic document printing and PDF export.

#### Usage Example

```jsx
import PrintUtils from '../utils/printUtils';

// Print a document
const handlePrint = async () => {
  const content = `
    <h2>Patient Report</h2>
    <table>
      <tr><th>Name</th><td>John Doe</td></tr>
      <tr><th>Age</th><td>43</td></tr>
    </table>
  `;

  await PrintUtils.printDocument(
    content,
    'Patient Report',
    { autoPrint: false }
  );
};

// Export to PDF
const handleExportPDF = async () => {
  const content = `<h2>Medical Report</h2><p>Content here...</p>`;

  await PrintUtils.exportPDF(content, 'Medical Report');
};
```

#### Methods

- `getPlatformSettings()`: Fetches organization settings for branding
- `generateHeader(settings)`: Generates HTML header with org info
- `generateFooter(settings)`: Generates HTML footer
- `printDocument(content, title, options)`: Opens print preview
- `exportPDF(content, title)`: Triggers print dialog for PDF export

## Platform Settings Integration

Both components automatically fetch and display:

- Organization logo
- Organization name and tagline
- Full address
- Contact information (phone, email, fax, website)
- License number and accreditation
- Custom footer text

All information is pulled from the Platform Settings configured by admins.

## Styling

Documents use print-optimized styles:
- A4 page size
- Professional fonts (Segoe UI, Tahoma, etc.)
- Proper margins (20mm)
- Responsive table layouts
- Print-friendly colors

## Browser Compatibility

Works in all modern browsers. PDF export uses the browser's built-in "Print to PDF" feature.

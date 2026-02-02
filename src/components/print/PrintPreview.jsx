// frontend/src/components/print/PrintPreview.jsx
import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  CircularProgress,
  Typography
} from '@mui/material';
import {
  Print as PrintIcon,
  Close as CloseIcon,
  PictureAsPdf as PdfIcon
} from '@mui/icons-material';
import platformSettingsService from '../../services/platformSettings.service';
import PrintUtils from '../../utils/printUtils';

/**
 * PrintPreview Component
 * Displays a print preview dialog with organization branding
 *
 * @param {Object} props
 * @param {boolean} props.open - Whether the dialog is open
 * @param {Function} props.onClose - Function to call when dialog closes
 * @param {string} props.title - Document title
 * @param {ReactNode} props.children - Content to print
 * @param {Object} props.options - Print options
 */
const PrintPreview = ({ open, onClose, title = 'Document', children, options = {} }) => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (open) {
      fetchSettings();
    }
  }, [open]);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const response = await platformSettingsService.getPlatformSettings();
      setSettings(response.data);
    } catch (error) {
      console.error('Error fetching platform settings:', error);
      setSettings(null);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    // Convert React children to HTML string
    const contentElement = document.getElementById('print-preview-content');
    const contentHTML = contentElement ? contentElement.innerHTML : '';

    PrintUtils.printDocument(contentHTML, title, options);
  };

  const handleExportPDF = () => {
    const contentElement = document.getElementById('print-preview-content');
    const contentHTML = contentElement ? contentElement.innerHTML : '';

    PrintUtils.exportPDF(contentHTML, title);
  };

  const renderHeader = () => {
    if (!settings) {
      return (
        <Box sx={{ borderBottom: '2px solid #333', pb: 2, mb: 3 }}>
          <Typography variant="h5">{title}</Typography>
        </Box>
      );
    }

    const logoUrl = settings.logo && settings.logo.url
      ? `${process.env.REACT_APP_API_URL_2 || 'https://iate.ncahtnish.in'}${settings.logo.url}`
      : null;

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

    return (
      <Box sx={{ borderBottom: '2px solid #333', pb: 2, mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h4" sx={{ mb: 0.5, fontWeight: 600 }}>
              {settings.organizationName || 'Organization'}
            </Typography>
            {settings.tagline && (
              <Typography variant="body2" sx={{ fontStyle: 'italic', color: 'text.secondary', mb: 1 }}>
                {settings.tagline}
              </Typography>
            )}
            {addressParts.length > 0 && (
              <Typography variant="body2" sx={{ color: 'text.secondary', whiteSpace: 'pre-line' }}>
                {addressParts.join('\n')}
              </Typography>
            )}
            <Box sx={{ mt: 1, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {settings.contact?.phone && (
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  Phone: {settings.contact.phone}
                </Typography>
              )}
              {settings.contact?.email && (
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  | Email: {settings.contact.email}
                </Typography>
              )}
            </Box>
            {(settings.licenseNumber || settings.accreditation) && (
              <Box sx={{ mt: 0.5, display: 'flex', gap: 1 }}>
                {settings.licenseNumber && (
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    License: {settings.licenseNumber}
                  </Typography>
                )}
                {settings.accreditation && (
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    | Accreditation: {settings.accreditation}
                  </Typography>
                )}
              </Box>
            )}
          </Box>
          {logoUrl && (
            <Box sx={{ ml: 2 }}>
              <img
                src={logoUrl}
                alt={`${settings.organizationName} Logo`}
                style={{ maxHeight: 80, maxWidth: 200, objectFit: 'contain' }}
              />
            </Box>
          )}
        </Box>
      </Box>
    );
  };

  const renderFooter = () => {
    if (!settings || !settings.footerText) {
      return (
        <Box sx={{ borderTop: '1px solid #ccc', pt: 1, mt: 3, textAlign: 'center' }}>
          <Typography variant="caption" color="text.secondary">
            Printed on {new Date().toLocaleDateString()}
          </Typography>
        </Box>
      );
    }

    return (
      <Box sx={{ borderTop: '1px solid #ccc', pt: 1, mt: 3 }}>
        <Typography variant="body2" color="text.secondary">
          {settings.footerText}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'center', mt: 1 }}>
          Printed on {new Date().toLocaleDateString()}
        </Typography>
      </Box>
    );
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          minHeight: '80vh',
          maxHeight: '90vh'
        }
      }}
    >
      <DialogTitle>
        Print Preview - {title}
      </DialogTitle>

      <DialogContent dividers>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Box
            id="print-preview-content"
            sx={{
              bgcolor: 'white',
              p: 3,
              fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
              '& table': {
                width: '100%',
                borderCollapse: 'collapse',
                mt: 2,
                mb: 2
              },
              '& th, & td': {
                border: '1px solid #ddd',
                padding: '12px',
                textAlign: 'left'
              },
              '& th': {
                backgroundColor: '#f5f5f5',
                fontWeight: 600
              }
            }}
          >
            {renderHeader()}

            {options.showTitle !== false && (
              <Typography variant="h5" align="center" sx={{ my: 2 }}>
                {title}
              </Typography>
            )}

            <Box>{children}</Box>

            {renderFooter()}
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} startIcon={<CloseIcon />}>
          Close
        </Button>
        <Button
          variant="outlined"
          onClick={handleExportPDF}
          startIcon={<PdfIcon />}
          disabled={loading}
        >
          Export PDF
        </Button>
        <Button
          variant="contained"
          onClick={handlePrint}
          startIcon={<PrintIcon />}
          disabled={loading}
        >
          Print
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default PrintPreview;

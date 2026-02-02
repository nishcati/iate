// src/services/tracking.service.js
import api from './api';

const TrackingService = {
  /**
   * Track order by tracking ID and DOB (Public - no auth required)
   * @param {string} trackingId - Order tracking ID
   * @param {string} dob - Patient date of birth (YYYY-MM-DD)
   * @returns {Promise<Object>} Order tracking data
   */
  trackOrder: async (trackingId, dob) => {
    try {
      // This is a public endpoint, so we don't need authentication
      const response = await api.get(`/tracking/orders/${trackingId}`, {
        params: { dob }
      });
      return response;
    } catch (error) {
      console.error('Error tracking order:', error);
      throw error;
    }
  },

  /**
   * Send tracking email to patient (Protected endpoint)
   * @param {string} orderId - Device mapping/order ID
   * @returns {Promise<Object>} Email send confirmation
   */
  sendTrackingEmail: async (orderId) => {
    try {
      const response = await api.post(`/tracking/send-email/${orderId}`);
      return response;
    } catch (error) {
      console.error('Error sending tracking email:', error);
      throw error;
    }
  },

  /**
   * Resend tracking email (Protected endpoint)
   * @param {string} orderId - Device mapping/order ID
   * @returns {Promise<Object>} Email send confirmation
   */
  resendTrackingEmail: async (orderId) => {
    try {
      const response = await api.post(`/tracking/send-email/${orderId}`);
      return response;
    } catch (error) {
      console.error('Error resending tracking email:', error);
      throw error;
    }
  }
};

export default TrackingService;

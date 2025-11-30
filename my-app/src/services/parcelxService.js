export const parcelxService = {
    // ============================================
    // Warehouse Management APIs
    // ============================================

    createWarehouse: async (payload) => {
        const res = await fetch("/api/parcelx/create_warehouse", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });
        return res.json();
    },

    removeWarehouse: async (warehouse_id) => {
        const res = await fetch("/api/parcelx/remove-warehouse", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ warehouse_id }),
        });
        return res.json();
    },

    getWarehouses: async () => {
        const res = await fetch("/api/parcelx/warehouse-list", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({}),
        });
        return res.json();
    },

    // ============================================
    // Order Management APIs
    // ============================================

    /**
     * Create a new order
     * @param {Object} payload - Order creation payload
     * @param {string} payload.client_order_id - Your unique order ID
     * @param {string} payload.consignee_pincode - Delivery pincode
     * @param {string} payload.consignee_mobile - Customer mobile number
     * @param {string} payload.consignee_address1 - Address line 1
     * @param {string} payload.consignee_address2 - Address line 2
     * @param {string} payload.consignee_name - Customer name
     * @param {string} payload.invoice_number - Invoice number
     * @param {string} payload.express_type - "surface" or "express"
     * @param {string} payload.pick_address_id - Pickup warehouse ID
     * @param {string} payload.cod_amount - COD amount (0 for prepaid)
     * @param {number} payload.courier_type - Courier type code
     * @param {string} payload.courier_code - Courier code (e.g., "PXDEL01")
     * @param {Array} payload.products - Array of product objects
     * @param {string} payload.payment_mode - "Prepaid" or "COD"
     * @param {string} payload.order_amount - Total order amount
     * @param {Array} payload.shipment_weight - Array of weights
     * @returns {Promise<Object>} Response with AWB number and order details
     */
    createOrder: async (payload) => {
        const res = await fetch("/api/parcelx/create_order", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });
        return res.json();
    },

    /**
     * Cancel an existing order
     * @param {string} awb - Air Waybill number to cancel
     * @returns {Promise<Object>} Cancellation status response
     */
    cancelOrder: async (awb) => {
        const res = await fetch("/api/parcelx/cancel_order", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ awb }),
        });
        return res.json();
    },

    /**
     * Track an order by AWB number
     * @param {string} awb - Air Waybill number to track
     * @returns {Promise<Object>} Tracking information with current status and history
     */
    trackOrder: async (awb) => {
        const res = await fetch(`/api/parcelx/track_order?awb=${awb}`, {
            method: "GET",
            headers: { "Content-Type": "application/json" },
        });
        return res.json();
    },
};


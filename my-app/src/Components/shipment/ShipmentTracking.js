import React, { useState } from 'react';

const ShipmentTracking = () => {
    const [awb, setAwb] = useState('');
    const [shipmentData, setShipmentData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const trackShipment = async () => {
        if (!awb.trim()) {
            setError('Please enter AWB number');
            return;
        }

        setLoading(true);
        setError('');
        setShipmentData(null);

        try {
            const response = await fetch(`/api/parcelx/track-shipment?action=track-shipment&awb=${awb}`);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.responsemsg || 'Failed to fetch shipment details');
            }

            if (data.status) {
                setShipmentData(data.data);
            } else {
                setError(data.responsemsg || 'No shipment found');
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        trackShipment();
    };

    const statusMap = {
        '222': 'Delivered',
        // Add more status codes as needed based on ParcelX documentation
    };

    return (
        <div className="p-6 bg-white rounded-lg shadow-md">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">Track Shipment</h2>

            {/* Search Form */}
            <form onSubmit={handleSubmit} className="mb-6">
                <div className="flex gap-4">
                    <input
                        type="text"
                        value={awb}
                        onChange={(e) => setAwb(e.target.value)}
                        placeholder="Enter AWB Number"
                        className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-green-900 text-white px-6 py-2 rounded-lg hover:bg-green-800 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                        {loading ? 'Tracking...' : 'Track'}
                    </button>
                </div>
                {error && (
                    <p className="text-red-500 mt-2">{error}</p>
                )}
            </form>

            {/* Shipment Details */}
            {shipmentData && (
                <div className="border border-gray-200 rounded-lg p-6">
                    <h3 className="text-xl font-semibold mb-4">Shipment Details</h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-3">
                            <div>
                                <label className="font-medium text-gray-600">Waybill Number:</label>
                                <p className="text-gray-800">{shipmentData.waybill_number}</p>
                            </div>
                            <div>
                                <label className="font-medium text-gray-600">Shipment ID:</label>
                                <p className="text-gray-800">{shipmentData.shipment_id}</p>
                            </div>
                            <div>
                                <label className="font-medium text-gray-600">Status:</label>
                                <p className="text-gray-800">
                                    {statusMap[shipmentData.status] || `Status Code: ${shipmentData.status}`}
                                </p>
                            </div>
                            <div>
                                <label className="font-medium text-gray-600">Added On:</label>
                                <p className="text-gray-800">{new Date(shipmentData.added_on).toLocaleString()}</p>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div>
                                <label className="font-medium text-gray-600">Express Type:</label>
                                <p className="text-gray-800 capitalize">{shipmentData.express_type}</p>
                            </div>
                            <div>
                                <label className="font-medium text-gray-600">Payment Mode:</label>
                                <p className="text-gray-800">{shipmentData.payment_mode}</p>
                            </div>
                            <div>
                                <label className="font-medium text-gray-600">Order Amount:</label>
                                <p className="text-gray-800">₹{shipmentData.order_amount}</p>
                            </div>
                            <div>
                                <label className="font-medium text-gray-600">COD Amount:</label>
                                <p className="text-gray-800">₹{shipmentData.cod_amount}</p>
                            </div>
                        </div>
                    </div>

                    {/* Consignee Details */}
                    {shipmentData.consignee_details && (
                        <div className="mt-6 pt-6 border-t border-gray-200">
                            <h4 className="text-lg font-semibold mb-3">Consignee Details</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="font-medium text-gray-600">Name:</label>
                                    <p className="text-gray-800">{shipmentData.consignee_details.name || 'N/A'}</p>
                                </div>
                                <div>
                                    <label className="font-medium text-gray-600">Mobile:</label>
                                    <p className="text-gray-800">{shipmentData.consignee_details.mobile || 'N/A'}</p>
                                </div>
                                {shipmentData.consignee_details.address && (
                                    <div className="md:col-span-2">
                                        <label className="font-medium text-gray-600">Address:</label>
                                        <p className="text-gray-800">
                                            {shipmentData.consignee_details.address.line1}
                                            {shipmentData.consignee_details.address.line2 && `, ${shipmentData.consignee_details.address.line2}`}
                                            <br />
                                            {shipmentData.consignee_details.address.city}, {shipmentData.consignee_details.address.state}
                                            <br />
                                            Pincode: {shipmentData.consignee_details.address.pincode}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Product Details */}
                    {shipmentData.products && (
                        <div className="mt-6 pt-6 border-t border-gray-200">
                            <h4 className="text-lg font-semibold mb-3">Product Details</h4>
                            <div className="space-y-2">
                                <div>
                                    <label className="font-medium text-gray-600">Products:</label>
                                    <p className="text-gray-800">
                                        {shipmentData.products.names?.join(', ') || 'N/A'}
                                    </p>
                                </div>
                                <div>
                                    <label className="font-medium text-gray-600">Total Quantity:</label>
                                    <p className="text-gray-800">{shipmentData.products.total_quantity}</p>
                                </div>
                                {shipmentData.products.skus && shipmentData.products.skus.length > 0 && (
                                    <div>
                                        <label className="font-medium text-gray-600">SKUs:</label>
                                        <p className="text-gray-800">{shipmentData.products.skus.join(', ')}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default ShipmentTracking;
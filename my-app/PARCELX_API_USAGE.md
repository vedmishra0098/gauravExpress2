# ParcelX API Integration Guide

## 🔐 Security Setup

Your API credentials are securely stored in `.env.local`:
- **Access Key**: `4c55e7091ffe24d6c94c26f5c38aac8f4092ab210be87e`
- **Secret Key**: `4d880c70a2df6563b38d883a1a025cac850debdb76d3dbc6a7704ac4f6e79fab2cb6a7f4ad112aa1261bf7d6aa06c9`

The authentication token is automatically generated on the server-side using Base64 encoding:
```javascript
const authToken = Buffer.from(`${accessKey}:${secretKey}`).toString("base64");
```

**✅ Security Benefits:**
- API keys never exposed to the client
- All requests proxied through Next.js API routes
- No CORS issues
- Centralized error handling

---

## 📦 Available APIs

### 1. **Create Order** 
Create a new shipping order with ParcelX.

#### Usage Example:
```javascript
import { parcelxService } from '@/services/parcelxService';

const orderData = {
    client_order_id: "ORD-12345",
    consignee_emailid: "customer@example.com",
    consignee_pincode: "121003",
    consignee_mobile: "7080443633",
    consignee_phone: "",
    consignee_address1: "A 403, Mahavir dham CHS,",
    consignee_address2: "Plot no 112, sector 12",
    consignee_name: "John Doe",
    invoice_number: "INV-2025-001",
    express_type: "surface", // or "express"
    pick_address_id: "53741", // Your warehouse ID
    return_address_id: "",
    cod_amount: "0", // 0 for prepaid
    tax_amount: "0",
    mps: "0",
    courier_type: 1,
    courier_code: "PXDEL01",
    products: [
        {
            product_sku: "SKU-001",
            product_name: "Premium T-Shirt",
            product_value: "500",
            product_hsnsac: "",
            product_taxper: 18,
            product_category: "Clothing",
            product_quantity: "2",
            product_description: "Cotton T-Shirt - Size M"
        },
        {
            product_sku: "SKU-002",
            product_name: "Jeans",
            product_value: "1200",
            product_hsnsac: "",
            product_taxper: 18,
            product_category: "Clothing",
            product_quantity: "1",
            product_description: "Denim Jeans - Size 32"
        }
    ],
    address_type: "Home", // or "Office"
    payment_mode: "Prepaid", // or "COD"
    order_amount: "1700.00",
    extra_charges: "0",
    shipment_width: ["10"],
    shipment_height: ["5"],
    shipment_length: ["15"],
    shipment_weight: ["500"] // in grams
};

// Create the order
const response = await parcelxService.createOrder(orderData);

if (response.status) {
    console.log("Order created successfully!");
    console.log("AWB Number:", response.data.awb_number);
    console.log("Order Number:", response.data.order_number);
    console.log("Courier:", response.data.courier_name);
    console.log("Pickup ID:", response.data.pickup_id);
} else {
    console.error("Order creation failed:", response.responsemsg);
}
```

#### Expected Response:
```json
{
  "status": true,
  "responsemsg": "Order Placed Successfully.",
  "data": {
    "awb_number": "13630911413683",
    "order_number": "12699436",
    "job_id": null,
    "lrnum": "",
    "waybills_num_json": null,
    "lable_data": null,
    "routing_code": "FAR/MMM",
    "payment_mode": "PPD",
    "client_order_id": "ORD-12345",
    "partner_display_name": "Delhivery",
    "courier_code": "PXDEL01",
    "pickup_id": "4318318",
    "courier_name": "Delhivery"
  }
}
```

---

### 2. **Cancel Order**
Cancel an existing order using the AWB number.

#### Usage Example:
```javascript
import { parcelxService } from '@/services/parcelxService';

const awbNumber = "13630911413683";

const response = await parcelxService.cancelOrder(awbNumber);

if (response.status) {
    console.log("Order cancelled successfully!");
} else {
    console.error("Cancellation failed:", response.responsemsg);
}
```

#### Expected Response:
```json
{
  "status": true,
  "responsemsg": "Shipment cancelled successfully."
}
```

---

### 3. **Track Order**
Track the current status and history of an order.

#### Usage Example:
```javascript
import { parcelxService } from '@/services/parcelxService';

const awbNumber = "13630911413683";

const response = await parcelxService.trackOrder(awbNumber);

if (response.status) {
    console.log("Current Status:", response.current_status.status_title);
    console.log("Description:", response.current_status.status_description);
    console.log("Location:", response.current_status.status_location);
    console.log("Event Date:", response.current_status.event_date);
    
    console.log("\nTracking History:");
    response.data.forEach(event => {
        console.log(`- ${event.status_title}: ${event.status_description} (${event.event_date})`);
    });
} else {
    console.error("Tracking failed:", response.responsemsg);
}
```

#### Expected Response:
```json
{
  "status": true,
  "current_status": {
    "awb": "13630911413683",
    "status_code": "227",
    "status_title": "Cancelled",
    "status_description": "Cancelled By User",
    "status_location": null,
    "event_date": "2025-06-10 12:12:06"
  },
  "data": [
    {
      "awb": "13630911413683",
      "status_code": "221",
      "status_title": "booked",
      "status_description": "Booked",
      "status_location": "",
      "event_date": "2025-06-10 11:52:13"
    },
    {
      "awb": "13630911413683",
      "status_code": "227",
      "status_title": "Cancelled",
      "status_description": "Cancelled By User",
      "status_location": null,
      "event_date": "2025-06-10 12:12:06"
    }
  ]
}
```

---

## 🎯 React Component Example

Here's a complete example of how to use these APIs in a React component:

```javascript
'use client';

import { useState } from 'react';
import { parcelxService } from '@/services/parcelxService';

export default function OrderManagement() {
    const [awbNumber, setAwbNumber] = useState('');
    const [trackingData, setTrackingData] = useState(null);
    const [loading, setLoading] = useState(false);

    // Create Order Handler
    const handleCreateOrder = async () => {
        setLoading(true);
        try {
            const orderData = {
                client_order_id: `ORD-${Date.now()}`,
                consignee_pincode: "121003",
                consignee_mobile: "7080443633",
                consignee_address1: "A 403, Mahavir dham CHS",
                consignee_address2: "Plot no 112, sector 12",
                consignee_name: "Test Customer",
                invoice_number: `INV-${Date.now()}`,
                express_type: "surface",
                pick_address_id: "53741",
                cod_amount: "0",
                courier_type: 1,
                courier_code: "PXDEL01",
                products: [
                    {
                        product_sku: "TEST-001",
                        product_name: "Test Product",
                        product_value: "100",
                        product_quantity: "1",
                        product_category: "Test",
                        product_taxper: 0
                    }
                ],
                payment_mode: "Prepaid",
                order_amount: "100.00",
                shipment_weight: ["100"],
                shipment_width: ["10"],
                shipment_height: ["10"],
                shipment_length: ["10"]
            };

            const response = await parcelxService.createOrder(orderData);
            
            if (response.status) {
                alert(`Order created! AWB: ${response.data.awb_number}`);
                setAwbNumber(response.data.awb_number);
            } else {
                alert(`Error: ${response.responsemsg}`);
            }
        } catch (error) {
            alert(`Error: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    // Track Order Handler
    const handleTrackOrder = async () => {
        if (!awbNumber) {
            alert('Please enter AWB number');
            return;
        }

        setLoading(true);
        try {
            const response = await parcelxService.trackOrder(awbNumber);
            
            if (response.status) {
                setTrackingData(response);
            } else {
                alert(`Error: ${response.responsemsg}`);
            }
        } catch (error) {
            alert(`Error: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    // Cancel Order Handler
    const handleCancelOrder = async () => {
        if (!awbNumber) {
            alert('Please enter AWB number');
            return;
        }

        if (!confirm('Are you sure you want to cancel this order?')) {
            return;
        }

        setLoading(true);
        try {
            const response = await parcelxService.cancelOrder(awbNumber);
            
            if (response.status) {
                alert('Order cancelled successfully!');
                setTrackingData(null);
            } else {
                alert(`Error: ${response.responsemsg}`);
            }
        } catch (error) {
            alert(`Error: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6">ParcelX Order Management</h1>

            {/* Create Order */}
            <div className="mb-6">
                <button
                    onClick={handleCreateOrder}
                    disabled={loading}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
                >
                    {loading ? 'Creating...' : 'Create Test Order'}
                </button>
            </div>

            {/* Track/Cancel Order */}
            <div className="mb-6">
                <input
                    type="text"
                    value={awbNumber}
                    onChange={(e) => setAwbNumber(e.target.value)}
                    placeholder="Enter AWB Number"
                    className="border px-4 py-2 rounded mr-2"
                />
                <button
                    onClick={handleTrackOrder}
                    disabled={loading}
                    className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:opacity-50 mr-2"
                >
                    Track Order
                </button>
                <button
                    onClick={handleCancelOrder}
                    disabled={loading}
                    className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 disabled:opacity-50"
                >
                    Cancel Order
                </button>
            </div>

            {/* Tracking Results */}
            {trackingData && (
                <div className="bg-gray-100 p-4 rounded">
                    <h2 className="text-xl font-bold mb-4">Tracking Information</h2>
                    
                    <div className="mb-4">
                        <h3 className="font-semibold">Current Status:</h3>
                        <p><strong>Status:</strong> {trackingData.current_status.status_title}</p>
                        <p><strong>Description:</strong> {trackingData.current_status.status_description}</p>
                        <p><strong>Date:</strong> {trackingData.current_status.event_date}</p>
                    </div>

                    <div>
                        <h3 className="font-semibold mb-2">History:</h3>
                        {trackingData.data.map((event, index) => (
                            <div key={index} className="mb-2 pl-4 border-l-2 border-blue-500">
                                <p><strong>{event.status_title}</strong></p>
                                <p className="text-sm">{event.status_description}</p>
                                <p className="text-xs text-gray-600">{event.event_date}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
```

---

## 🔧 API Endpoints Summary

| Action | Method | Endpoint | Description |
|--------|--------|----------|-------------|
| Create Order | POST | `/api/parcelx/create_order` | Create a new shipping order |
| Cancel Order | POST | `/api/parcelx/cancel_order` | Cancel an existing order |
| Track Order | GET | `/api/parcelx/track_order?awb={awb}` | Track order status |
| Create Warehouse | POST | `/api/parcelx/create_warehouse` | Add a new warehouse |
| Remove Warehouse | POST | `/api/parcelx/remove-warehouse` | Remove a warehouse |
| List Warehouses | POST | `/api/parcelx/warehouse-list` | Get all warehouses |

---

## 📝 Important Notes

1. **AWB Number**: Save the AWB number returned from order creation - you'll need it for tracking and cancellation.

2. **Warehouse ID**: Use the `pick_address_id` from your warehouse list when creating orders.

3. **Payment Modes**: 
   - `"Prepaid"` - Payment already collected
   - `"COD"` - Cash on Delivery

4. **Express Types**:
   - `"surface"` - Standard delivery
   - `"express"` - Fast delivery

5. **Weight Units**: Shipment weight should be in grams.

6. **Error Handling**: Always check the `status` field in the response before processing data.

---

## 🚀 Next Steps

1. ✅ API integration is complete
2. ✅ Security is configured (credentials in `.env.local`)
3. ✅ Service methods are ready to use
4. 📋 Create UI components for order management
5. 📋 Add order listing and management features
6. 📋 Implement order tracking dashboard

---

## 🆘 Troubleshooting

**Issue**: "Missing ParcelX API keys in environment"
- **Solution**: Ensure `.env.local` has `PARCELX_ACCESS_KEY` and `PARCELX_SECRET_KEY`

**Issue**: "Invalid action"
- **Solution**: Check that you're using the correct action name from the apiMap

**Issue**: CORS errors
- **Solution**: All requests should go through `/api/parcelx/*` routes, not directly to ParcelX

**Issue**: Order creation fails
- **Solution**: Verify all required fields are provided, especially `pick_address_id` (warehouse ID)

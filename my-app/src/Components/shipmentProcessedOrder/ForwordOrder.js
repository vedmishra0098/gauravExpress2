/** @format */

"use client";
import { useState } from "react";
import { DateRange } from "react-date-range";
import jsPDF from "jspdf";
import "jspdf-autotable";
import autoTable from "jspdf-autotable";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";

const TABS = [
  "Not Picked",
  "In Transit",
  "Out For Delivery",
  "Delivered",
  "NDR",
  "Return",
  "Cancelled",
  "All Orders",
];

// Status code mapping
const STATUS_MAP = {
  "221": "Booked",
  "222": "Delivered",
  "223": "Picked",
  "224": "In Transit",
  "225": "Out For Delivery",
  "226": "Manifested",
  "227": "Cancelled",
  "228": "NDR",
  "229": "Return",
};

export default function ForwardOrder() {
  const [activeTab, setActiveTab] = useState("All Orders");
  const [shipmentsData, setShipmentsData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedRows, setSelectedRows] = useState([]);

  // Filters
  const [dateType, setDateType] = useState("Order Date");
  const [expressType, setExpressType] = useState("All");
  const [paymentMode, setPaymentMode] = useState("All");
  const [searchType, setSearchType] = useState("AWB");
  const [searchValue, setSearchValue] = useState("");
  const [awbList, setAwbList] = useState("");
  const [minOrderValue, setMinOrderValue] = useState("");
  const [maxOrderValue, setMaxOrderValue] = useState("");

  const [showCalendar, setShowCalendar] = useState(false);
  const [dateRange, setDateRange] = useState([
    {
      startDate: new Date(new Date().setDate(new Date().getDate() - 7)),
      endDate: new Date(),
      key: "selection",
    },
  ]);

  const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const fetchShipmentDetails = async (awb) => {
    try {
      const response = await fetch(
        `/api/parcelx/shipment-details?action=track-shipment&awb=${awb}`
      );
      const data = await response.json();

      if (data.status && data.data) {
        return data.data;
      }
      return null;
    } catch (err) {
      console.error(`Error fetching AWB ${awb}:`, err);
      return null;
    }
  };

  const handleSearch = async () => {
    if (!awbList.trim()) {
      setError("Please enter at least one AWB number");
      return;
    }

    setLoading(true);
    setError("");
    setShipmentsData([]);
    setFilteredData([]);

    try {
      // Split AWB list by newlines or commas
      const awbNumbers = awbList
        .split(/[,\n]/)
        .map((awb) => awb.trim())
        .filter((awb) => awb.length > 0);

      if (awbNumbers.length === 0) {
        setError("No valid AWB numbers found");
        setLoading(false);
        return;
      }

      // Fetch details for each AWB
      const promises = awbNumbers.map((awb) => fetchShipmentDetails(awb));
      const results = await Promise.all(promises);

      // Filter out null results
      const validShipments = results.filter((shipment) => shipment !== null);

      if (validShipments.length === 0) {
        setError("No shipments found for the provided AWB numbers");
      } else {
        setShipmentsData(validShipments);
        applyFilters(validShipments);
      }
    } catch (err) {
      setError(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = (data) => {
    let filtered = [...data];

    // Filter by tab (status)
    if (activeTab !== "All Orders") {
      filtered = filtered.filter((shipment) => {
        const statusText = STATUS_MAP[shipment.status] || "";
        return statusText.toLowerCase().includes(activeTab.toLowerCase());
      });
    }

    // Filter by express type
    if (expressType !== "All") {
      filtered = filtered.filter(
        (shipment) =>
          shipment.express_type?.toLowerCase() === expressType.toLowerCase()
      );
    }

    // Filter by payment mode
    if (paymentMode !== "All") {
      filtered = filtered.filter((shipment) => {
        if (paymentMode === "COD") {
          return shipment.payment_mode === "COD" || shipment.cod_amount > 0;
        } else if (paymentMode === "Prepaid") {
          return shipment.payment_mode === "PPD" || shipment.cod_amount === 0;
        }
        return true;
      });
    }

    // Filter by order value
    if (minOrderValue) {
      filtered = filtered.filter(
        (shipment) => shipment.order_amount >= parseFloat(minOrderValue)
      );
    }
    if (maxOrderValue) {
      filtered = filtered.filter(
        (shipment) => shipment.order_amount <= parseFloat(maxOrderValue)
      );
    }

    // Filter by search
    if (searchValue.trim()) {
      const searchLower = searchValue.toLowerCase();
      filtered = filtered.filter((shipment) => {
        if (searchType === "AWB") {
          return shipment.waybill_number?.toLowerCase().includes(searchLower);
        } else if (searchType === "Order ID") {
          return shipment.client_order_id?.toLowerCase().includes(searchLower);
        } else if (searchType === "Invoice") {
          return shipment.invoice_number?.toLowerCase().includes(searchLower);
        }
        return true;
      });
    }

    setFilteredData(filtered);
  };

  const handleReset = () => {
    setDateType("Order Date");
    setExpressType("All");
    setPaymentMode("All");
    setSearchType("AWB");
    setSearchValue("");
    setAwbList("");
    setMinOrderValue("");
    setMaxOrderValue("");
    setShipmentsData([]);
    setFilteredData([]);
    setSelectedRows([]);
    setError("");
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedRows(filteredData.map((_, index) => index));
    } else {
      setSelectedRows([]);
    }
  };

  const handleSelectRow = (index) => {
    setSelectedRows((prev) => {
      if (prev.includes(index)) {
        return prev.filter((i) => i !== index);
      } else {
        return [...prev, index];
      }
    });
  };

  const handleExport = () => {
    if (filteredData.length === 0) return;

    const doc = new jsPDF("landscape");

    doc.setFontSize(18);
    doc.text("Shipments Report", 14, 22);

    const tableColumn = [
      "AWB",
      "Order ID",
      "Invoice",
      "Product",
      "Order Amount",
      "COD Amount",
      "Payment Mode",
      "Express Type",
      "Status",
      "Consignee",
      "City",
      "Pincode",
    ];

    const tableRows = filteredData.map((item) => [
      item.waybill_number || "N/A",
      item.client_order_id || "N/A",
      item.invoice_number || "N/A",
      item.products?.names?.join(", ") || "N/A",
      `₹${item.order_amount || 0}`,
      `₹${item.cod_amount || 0}`,
      item.payment_mode || "N/A",
      item.express_type || "N/A",
      STATUS_MAP[item.status] || item.status,
      item.consignee_details?.name || "N/A",
      item.consignee_details?.address?.city || "N/A",
      item.consignee_details?.address?.pincode || "N/A",
    ]);

    autoTable(doc, {
      startY: 30,
      head: [tableColumn],
      body: tableRows,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [34, 139, 34] },
    });

    doc.save("shipments-report.pdf");
  };

  // Apply filters when tab or filters change
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSelectedRows([]);
    applyFilters(shipmentsData);
  };

  return (
    <div className="p-6 bg-gray-50">
      {/* Filters Section */}
      <div className="bg-white p-6 rounded-xl shadow-sm mb-6">
        <h2 className="text-xl font-semibold mb-4 text-gray-800">
          Search Shipments
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
          {/* Date Type */}
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">
              Date Type
            </label>
            <select
              className="w-full border border-gray-300 rounded-md px-4 py-2 focus:ring-2 focus:ring-green-500"
              value={dateType}
              onChange={(e) => setDateType(e.target.value)}
            >
              <option>Order Date</option>
              <option>Pickup Date</option>
              <option>Delivery Date</option>
            </select>
          </div>

          {/* Date Range */}
          <div className="relative">
            <label className="block text-sm font-medium mb-1 text-gray-700">
              Date Range
            </label>
            <input
              readOnly
              value={`${formatDate(dateRange[0].startDate)} - ${formatDate(
                dateRange[0].endDate
              )}`}
              onClick={() => setShowCalendar(!showCalendar)}
              className="w-full border border-gray-300 rounded-md px-4 py-2 bg-gray-50 cursor-pointer hover:bg-gray-100"
            />
            {showCalendar && (
              <div className="absolute z-50 mt-2 bg-white shadow-xl rounded-lg">
                <DateRange
                  editableDateInputs={true}
                  onChange={(item) => {
                    setDateRange([item.selection]);
                    setShowCalendar(false);
                  }}
                  moveRangeOnFirstSelection={false}
                  ranges={dateRange}
                />
              </div>
            )}
          </div>

          {/* Express Type */}
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">
              Express Type
            </label>
            <select
              className="w-full border border-gray-300 rounded-md px-4 py-2 focus:ring-2 focus:ring-green-500"
              value={expressType}
              onChange={(e) => setExpressType(e.target.value)}
            >
              <option>All</option>
              <option>Surface</option>
              <option>Express</option>
            </select>
          </div>

          {/* Payment Mode */}
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">
              Payment Mode
            </label>
            <select
              className="w-full border border-gray-300 rounded-md px-4 py-2 focus:ring-2 focus:ring-green-500"
              value={paymentMode}
              onChange={(e) => setPaymentMode(e.target.value)}
            >
              <option>All</option>
              <option>COD</option>
              <option>Prepaid</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          {/* Order Value Min */}
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">
              Min Order Value
            </label>
            <input
              type="number"
              className="w-full border border-gray-300 rounded-md px-4 py-2 focus:ring-2 focus:ring-green-500"
              placeholder="Min amount"
              value={minOrderValue}
              onChange={(e) => setMinOrderValue(e.target.value)}
            />
          </div>

          {/* Order Value Max */}
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">
              Max Order Value
            </label>
            <input
              type="number"
              className="w-full border border-gray-300 rounded-md px-4 py-2 focus:ring-2 focus:ring-green-500"
              placeholder="Max amount"
              value={maxOrderValue}
              onChange={(e) => setMaxOrderValue(e.target.value)}
            />
          </div>

          {/* Search */}
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">
              Search
            </label>
            <div className="flex gap-2">
              <select
                className="border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-green-500"
                value={searchType}
                onChange={(e) => setSearchType(e.target.value)}
              >
                <option>AWB</option>
                <option>Order ID</option>
                <option>Invoice</option>
              </select>
              <input
                type="text"
                className="flex-1 border border-gray-300 rounded-md px-4 py-2 focus:ring-2 focus:ring-green-500"
                placeholder="Search..."
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* AWB List Textarea */}
        <div className="mb-4">
          <label className="block text-sm font-medium mb-1 text-gray-700">
            AWB Numbers (one per line or comma-separated)
          </label>
          <textarea
            className="w-full border border-gray-300 rounded-md px-4 py-2 focus:ring-2 focus:ring-green-500"
            rows="3"
            placeholder="Enter AWB numbers (e.g., 344688333, 282171751)"
            value={awbList}
            onChange={(e) => setAwbList(e.target.value)}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            onClick={handleSearch}
            disabled={loading}
            className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 transition disabled:bg-gray-400"
          >
            {loading ? "Searching..." : "Search"}
          </button>
          <button
            onClick={handleReset}
            className="border border-green-600 text-green-600 px-6 py-2 rounded-md hover:bg-green-50 transition"
          >
            Reset
          </button>
        </div>

        {error && (
          <div className="mt-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="bg-white p-4 rounded-t-xl shadow-sm">
        <div className="flex flex-wrap gap-2 border-b border-gray-200 pb-2">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => handleTabChange(tab)}
              className={`px-4 py-2 rounded-t-md transition ${activeTab === tab
                  ? "bg-green-600 text-white font-semibold"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white p-6 rounded-b-xl shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <p className="text-sm font-medium text-gray-700">
            Showing: {filteredData.length} of {shipmentsData.length} shipment(s)
          </p>
          <button
            onClick={handleExport}
            disabled={filteredData.length === 0}
            className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 text-sm disabled:bg-gray-400 disabled:cursor-not-allowed transition"
          >
            Export PDF
          </button>
        </div>

        <div className="overflow-auto">
          <table className="w-full table-auto border border-gray-200 text-sm text-left">
            <thead className="bg-green-600 text-white font-semibold">
              <tr>
                <th className="border border-gray-300 px-4 py-3">
                  <input
                    type="checkbox"
                    onChange={handleSelectAll}
                    checked={
                      selectedRows.length === filteredData.length &&
                      filteredData.length > 0
                    }
                    className="w-4 h-4"
                  />
                </th>
                <th className="border border-gray-300 px-4 py-3">Order Details</th>
                <th className="border border-gray-300 px-4 py-3">Tracking Details</th>
                <th className="border border-gray-300 px-4 py-3">Invoice/Ref. Details</th>
                <th className="border border-gray-300 px-4 py-3">Products Details</th>
                <th className="border border-gray-300 px-4 py-3">Amount Details</th>
                <th className="border border-gray-300 px-4 py-3">Address Details</th>
                <th className="border border-gray-300 px-4 py-3">Status</th>
                <th className="border border-gray-300 px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="9" className="text-center py-8 text-gray-500">
                    <div className="flex justify-center items-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
                      <span className="ml-3">Loading shipments...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredData.length === 0 ? (
                <tr>
                  <td colSpan="9" className="text-center py-8 text-gray-500">
                    No shipments found. Enter AWB numbers and click Search.
                  </td>
                </tr>
              ) : (
                filteredData.map((item, index) => (
                  <tr key={index} className="hover:bg-gray-50 transition">
                    <td className="border border-gray-200 px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedRows.includes(index)}
                        onChange={() => handleSelectRow(index)}
                        className="w-4 h-4"
                      />
                    </td>
                    <td className="border border-gray-200 px-4 py-3">
                      <div className="text-sm">
                        <p className="font-medium text-blue-600">
                          #{item.client_order_id || "N/A"}
                        </p>
                        <p className="text-gray-600 text-xs">
                          Added: {new Date(item.added_on).toLocaleDateString()}
                        </p>
                      </div>
                    </td>
                    <td className="border border-gray-200 px-4 py-3">
                      <p className="font-medium">{item.waybill_number}</p>
                      <p className="text-xs text-gray-600 capitalize">
                        {item.express_type}
                      </p>
                    </td>
                    <td className="border border-gray-200 px-4 py-3">
                      <p className="text-sm">{item.invoice_number || "N/A"}</p>
                      <p className="text-xs text-gray-600">
                        Value: ₹{item.invoice_value || 0}
                      </p>
                    </td>
                    <td className="border border-gray-200 px-4 py-3">
                      <p className="text-sm">
                        {item.products?.names?.join(", ") || "N/A"}
                      </p>
                      <p className="text-xs text-gray-600">
                        Qty: {item.products?.total_quantity || 0}
                      </p>
                    </td>
                    <td className="border border-gray-200 px-4 py-3">
                      <p className="text-sm font-medium">
                        ₹{item.order_amount || 0}
                      </p>
                      <p className="text-xs text-gray-600">
                        COD: ₹{item.cod_amount || 0}
                      </p>
                      <p className="text-xs">
                        <span
                          className={`px-2 py-0.5 rounded ${item.payment_mode === "COD"
                              ? "bg-orange-100 text-orange-700"
                              : "bg-green-100 text-green-700"
                            }`}
                        >
                          {item.payment_mode || "N/A"}
                        </span>
                      </p>
                    </td>
                    <td className="border border-gray-200 px-4 py-3">
                      <p className="text-sm">
                        {item.consignee_details?.name || "N/A"}
                      </p>
                      <p className="text-xs text-gray-600">
                        {item.consignee_details?.address?.city},{" "}
                        {item.consignee_details?.address?.state}
                      </p>
                      <p className="text-xs text-gray-600">
                        {item.consignee_details?.address?.pincode}
                      </p>
                    </td>
                    <td className="border border-gray-200 px-4 py-3">
                      <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                        {STATUS_MAP[item.status] || item.status}
                      </span>
                    </td>
                    <td className="border border-gray-200 px-4 py-3">
                      <button className="bg-green-600 text-white px-3 py-1 rounded text-xs hover:bg-green-700 transition">
                        View Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

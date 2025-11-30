/** @format */

"use client";
import { useState, useEffect } from "react";
import { DateRange } from "react-date-range";
import jsPDF from "jspdf";
import "jspdf-autotable";
import autoTable from "jspdf-autotable";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";

export default function NDR() {
  const [ndrType, setNdrType] = useState("INITIATED");
  const [searchQuery, setSearchQuery] = useState("");
  const [ndrData, setNdrData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedShipments, setSelectedShipments] = useState([]);
  const [showActionModal, setShowActionModal] = useState(false);
  const [actionType, setActionType] = useState("REATTEMPT");
  const [actionRemark, setActionRemark] = useState("");
  const [actionAddress, setActionAddress] = useState("");
  const [actionPhone, setActionPhone] = useState("");
  const [actionDate, setActionDate] = useState("");
  const [currentWaybill, setCurrentWaybill] = useState("");

  const [showCalendar, setShowCalendar] = useState(false);
  const [dateRange, setDateRange] = useState([
    {
      startDate: new Date(new Date().setMonth(new Date().getMonth() - 1)),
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

  const fetchNDRShipments = async () => {
    setLoading(true);
    setError("");

    const fromDate = formatDate(dateRange[0].startDate);
    const toDate = formatDate(dateRange[0].endDate);

    try {
      const response = await fetch(
        `/api/parcelx/ndr-shipments?action=ndr-shipments&ndr_type=${ndrType}&from_date=${fromDate}&to_date=${toDate}`
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.responsemsg || "Failed to fetch NDR shipments");
      }

      if (data.status && data.response) {
        setNdrData(data.response);
        setFilteredData(data.response);
      } else {
        setError(data.responsemsg || "No NDR shipments found");
        setNdrData([]);
        setFilteredData([]);
      }
    } catch (err) {
      setError(err.message);
      setNdrData([]);
      setFilteredData([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    if (!searchQuery.trim()) {
      setFilteredData(ndrData);
      return;
    }

    const result = ndrData.filter((item) => {
      const searchLower = searchQuery.toLowerCase();
      return (
        item.waybill_number?.toLowerCase().includes(searchLower) ||
        item.channel_order_id?.toLowerCase().includes(searchLower) ||
        item.ndr_reason?.toLowerCase().includes(searchLower)
      );
    });

    setFilteredData(result);
  };

  const handleReset = () => {
    setSearchQuery("");
    setFilteredData(ndrData);
    setSelectedShipments([]);
  };

  const handleSelectShipment = (waybill) => {
    setSelectedShipments((prev) => {
      if (prev.includes(waybill)) {
        return prev.filter((w) => w !== waybill);
      } else {
        return [...prev, waybill];
      }
    });
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedShipments(filteredData.map((item) => item.waybill_number));
    } else {
      setSelectedShipments([]);
    }
  };

  const openActionModal = (waybill = null) => {
    if (waybill) {
      setCurrentWaybill(waybill);
      setSelectedShipments([waybill]);
    }
    setShowActionModal(true);
    setActionType("REATTEMPT");
    setActionRemark("");
    setActionAddress("");
    setActionPhone("");
    setActionDate("");
  };

  const handleNDRAction = async () => {
    if (selectedShipments.length === 0) {
      alert("Please select at least one shipment");
      return;
    }

    setLoading(true);

    try {
      const promises = selectedShipments.map((waybill) =>
        fetch(`/api/parcelx/ndr-action`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            action: actionType,
            waybill: waybill,
            remark: actionRemark,
            address: actionAddress,
            phone: actionPhone ? parseInt(actionPhone) : undefined,
            reattempt_date: actionDate || undefined,
          }),
        })
      );

      const responses = await Promise.all(promises);
      const results = await Promise.all(responses.map((r) => r.json()));

      const successCount = results.filter((r) => r.status).length;

      if (successCount > 0) {
        alert(`Successfully processed ${successCount} shipment(s)`);
        setShowActionModal(false);
        setSelectedShipments([]);
        fetchNDRShipments(); // Refresh the list
      } else {
        alert("Failed to process NDR action");
      }
    } catch (err) {
      alert(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text("NDR Shipments Report", 14, 22);

    const tableColumn = [
      "Waybill",
      "Channel Order ID",
      "NDR Reason",
      "NDR Time",
      "Pickup Date",
      "Order Date",
      "OFD Time",
    ];

    const tableRows = filteredData.map((item) => [
      item.waybill_number || "N/A",
      item.channel_order_id || "N/A",
      item.ndr_reason || "N/A",
      item.ndr_time || "N/A",
      item.pickup_date || "N/A",
      item.order_date || "N/A",
      item.ofd_time || "N/A",
    ]);

    autoTable(doc, {
      startY: 30,
      head: [tableColumn],
      body: tableRows,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [34, 139, 34] },
    });

    doc.save("ndr-shipments-report.pdf");
  };

  useEffect(() => {
    handleSearch();
  }, [searchQuery]);

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-white p-6 rounded-xl shadow-sm">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">
          NDR Shipments Management
        </h1>
        <p className="text-gray-600 text-sm">
          View and manage Non-Delivery Report (NDR) shipments
        </p>
      </div>

      {/* Filter Section */}
      <div className="bg-white p-6 rounded-xl shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end relative">
          {/* Date Range */}
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">
              Date Range
            </label>
            <input
              readOnly
              value={`${formatDate(dateRange[0].startDate)} - ${formatDate(
                dateRange[0].endDate
              )}`}
              onClick={() => setShowCalendar(!showCalendar)}
              className="w-full border border-gray-300 rounded-md px-4 py-2 bg-gray-50 cursor-pointer hover:bg-gray-100 transition"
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

          {/* NDR Type */}
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">
              NDR Type
            </label>
            <select
              className="w-full border border-gray-300 rounded-md px-4 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
              value={ndrType}
              onChange={(e) => setNdrType(e.target.value)}
            >
              <option value="INITIATED">Initiated</option>
              <option value="ACTIVE">Active</option>
            </select>
          </div>

          {/* Search */}
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">
              Search
            </label>
            <input
              type="text"
              placeholder="Waybill, Order ID, Reason..."
              className="w-full border border-gray-300 rounded-md px-4 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Buttons */}
          <div className="flex gap-2">
            <button
              onClick={fetchNDRShipments}
              disabled={loading}
              className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {loading ? "Loading..." : "Search"}
            </button>
            <button
              onClick={handleReset}
              className="border border-green-600 text-green-600 px-6 py-2 rounded-md hover:bg-green-50 transition"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Table Section */}
      <div className="bg-white p-6 rounded-xl shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-4">
            <p className="text-sm font-medium text-gray-700">
              Showing: {filteredData.length} of {ndrData.length} record(s)
            </p>
            {selectedShipments.length > 0 && (
              <button
                onClick={() => openActionModal()}
                className="bg-blue-600 text-white px-4 py-1.5 rounded-md hover:bg-blue-700 text-sm transition"
              >
                Bulk NDR Action ({selectedShipments.length})
              </button>
            )}
          </div>
          <button
            onClick={handleDownload}
            disabled={filteredData.length === 0}
            className="bg-green-600 text-white px-4 py-1.5 rounded-md hover:bg-green-700 text-sm disabled:bg-gray-400 disabled:cursor-not-allowed transition"
          >
            Download PDF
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
                      selectedShipments.length === filteredData.length &&
                      filteredData.length > 0
                    }
                    className="w-4 h-4"
                  />
                </th>
                <th className="border border-gray-300 px-4 py-3">Waybill Number</th>
                <th className="border border-gray-300 px-4 py-3">Channel Order ID</th>
                <th className="border border-gray-300 px-4 py-3">NDR Reason</th>
                <th className="border border-gray-300 px-4 py-3">NDR Time</th>
                <th className="border border-gray-300 px-4 py-3">Pickup Date</th>
                <th className="border border-gray-300 px-4 py-3">Order Date</th>
                <th className="border border-gray-300 px-4 py-3">OFD Time</th>
                <th className="border border-gray-300 px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="9" className="text-center py-8 text-gray-500">
                    <div className="flex justify-center items-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
                      <span className="ml-3">Loading NDR shipments...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredData.length === 0 ? (
                <tr>
                  <td colSpan="9" className="text-center py-8 text-gray-500">
                    No NDR shipments found for the selected filters.
                  </td>
                </tr>
              ) : (
                filteredData.map((item, index) => (
                  <tr key={index} className="hover:bg-gray-50 transition">
                    <td className="border border-gray-200 px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedShipments.includes(item.waybill_number)}
                        onChange={() => handleSelectShipment(item.waybill_number)}
                        className="w-4 h-4"
                      />
                    </td>
                    <td className="border border-gray-200 px-4 py-3 font-medium text-blue-600">
                      {item.waybill_number || "N/A"}
                    </td>
                    <td className="border border-gray-200 px-4 py-3">
                      {item.channel_order_id || "N/A"}
                    </td>
                    <td className="border border-gray-200 px-4 py-3">
                      <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded">
                        {item.ndr_reason || "N/A"}
                      </span>
                    </td>
                    <td className="border border-gray-200 px-4 py-3">
                      {item.ndr_time || "N/A"}
                    </td>
                    <td className="border border-gray-200 px-4 py-3">
                      {item.pickup_date || "N/A"}
                    </td>
                    <td className="border border-gray-200 px-4 py-3">
                      {item.order_date || "N/A"}
                    </td>
                    <td className="border border-gray-200 px-4 py-3">
                      {item.ofd_time || "N/A"}
                    </td>
                    <td className="border border-gray-200 px-4 py-3">
                      <button
                        onClick={() => openActionModal(item.waybill_number)}
                        className="bg-green-600 text-white px-3 py-1 rounded text-xs hover:bg-green-700 transition"
                      >
                        Take Action
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* NDR Action Modal */}
      {showActionModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4 shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-800">NDR Action</h2>
              <button
                onClick={() => setShowActionModal(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              {/* Action Type */}
              <div>
                <label className="block text-sm font-medium mb-1 text-gray-700">
                  Action Type *
                </label>
                <select
                  className="w-full border border-gray-300 rounded-md px-4 py-2 focus:ring-2 focus:ring-green-500"
                  value={actionType}
                  onChange={(e) => setActionType(e.target.value)}
                >
                  <option value="REATTEMPT">Reattempt Delivery</option>
                  <option value="RTO">Return to Origin</option>
                  <option value="CANCEL">Cancel</option>
                  <option value="DELIVERED">Mark as Delivered</option>
                </select>
              </div>

              {/* Remark */}
              <div>
                <label className="block text-sm font-medium mb-1 text-gray-700">
                  Remark
                </label>
                <textarea
                  className="w-full border border-gray-300 rounded-md px-4 py-2 focus:ring-2 focus:ring-green-500"
                  rows="3"
                  placeholder="Enter remark..."
                  value={actionRemark}
                  onChange={(e) => setActionRemark(e.target.value)}
                />
              </div>

              {/* Address (for REATTEMPT) */}
              {actionType === "REATTEMPT" && (
                <>
                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700">
                      Updated Address
                    </label>
                    <input
                      type="text"
                      className="w-full border border-gray-300 rounded-md px-4 py-2 focus:ring-2 focus:ring-green-500"
                      placeholder="Enter updated address..."
                      value={actionAddress}
                      onChange={(e) => setActionAddress(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      className="w-full border border-gray-300 rounded-md px-4 py-2 focus:ring-2 focus:ring-green-500"
                      placeholder="Enter phone number..."
                      value={actionPhone}
                      onChange={(e) => setActionPhone(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700">
                      Reattempt Date
                    </label>
                    <input
                      type="date"
                      className="w-full border border-gray-300 rounded-md px-4 py-2 focus:ring-2 focus:ring-green-500"
                      value={actionDate}
                      onChange={(e) => setActionDate(e.target.value)}
                    />
                  </div>
                </>
              )}

              {/* Selected Shipments Info */}
              <div className="bg-blue-50 p-3 rounded-md">
                <p className="text-sm text-blue-800">
                  <strong>Selected Shipments:</strong> {selectedShipments.length}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  onClick={handleNDRAction}
                  disabled={loading}
                  className="flex-1 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition disabled:bg-gray-400"
                >
                  {loading ? "Processing..." : "Submit Action"}
                </button>
                <button
                  onClick={() => setShowActionModal(false)}
                  className="flex-1 border border-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

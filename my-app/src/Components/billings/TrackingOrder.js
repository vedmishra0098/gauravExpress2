/** @format */

import React, { useState } from "react";
import { Steps, Radio, Input, Button, Spin, Alert } from "antd";
import { SearchOutlined, CheckCircleOutlined } from "@ant-design/icons";

const { Step } = Steps;

export default function TrackingOrder() {
  const [selectedOption, setSelectedOption] = useState("Waybill");
  const [awbNumber, setAwbNumber] = useState("");
  const [trackingData, setTrackingData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleTrack = async () => {
    if (!awbNumber.trim()) {
      setError("Please enter a tracking number");
      return;
    }

    setLoading(true);
    setError("");
    setTrackingData(null);

    try {
      const response = await fetch(
        `/api/parcelx/track-order?action=track-order&awb=${awbNumber}`
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.responsemsg || "Failed to fetch tracking details");
      }

      if (data.status) {
        setTrackingData(data);
      } else {
        setError(data.responsemsg || "No tracking information found");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleTrack();
    }
  };

  // Map status codes to step indices
  const getStepIndex = (statusCode) => {
    const statusMap = {
      "221": 0, // Booked
      "222": 5, // Delivered
      "223": 2, // Picked
      "224": 3, // In-Transit
      "225": 4, // Out for Delivery
      "226": 1, // Manifested
      "227": -1, // Cancelled
    };
    return statusMap[statusCode] ?? 0;
  };

  const steps = [
    { title: "Booked", key: "221" },
    { title: "Manifested", key: "226" },
    { title: "Picked", key: "223" },
    { title: "In-Transit", key: "224" },
    { title: "Out for Delivery", key: "225" },
    { title: "Delivered", key: "222" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-200 to-teal-100 rounded-xl p-4 sm:p-10">
      {/* Search Box */}
      <div className="max-w-3xl mx-auto bg-white shadow-xl rounded-xl p-6 sm:p-8 border border-blue-100">
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">
          📦 Track Your Shipment
        </h2>

        <div className="flex flex-col md:flex-row items-center gap-4 justify-center mb-4">
          <Radio.Group
            value={selectedOption}
            onChange={(e) => setSelectedOption(e.target.value)}
            buttonStyle="solid"
          >
            <Radio.Button value="Waybill">Waybill Number</Radio.Button>
            <Radio.Button value="Channel">Channel Order ID</Radio.Button>
            <Radio.Button value="Mobile">Mobile Number</Radio.Button>
          </Radio.Group>
        </div>

        <div className="flex flex-col md:flex-row gap-3 justify-center">
          <Input
            placeholder="Enter tracking number"
            className="w-full md:w-2/3 shadow-sm"
            size="large"
            value={awbNumber}
            onChange={(e) => setAwbNumber(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={loading}
          />
          <Button
            type="primary"
            icon={<SearchOutlined />}
            size="large"
            className="bg-blue-600 hover:bg-blue-700 transition"
            onClick={handleTrack}
            loading={loading}
          >
            Track
          </Button>
        </div>

        {error && (
          <Alert
            message={error}
            type="error"
            showIcon
            className="mt-4"
            closable
            onClose={() => setError("")}
          />
        )}
      </div>

      {/* Loading State */}
      {loading && (
        <div className="max-w-5xl mx-auto mt-10 text-center">
          <Spin size="large" />
          <p className="mt-4 text-gray-600">Fetching tracking information...</p>
        </div>
      )}

      {/* Tracking Result */}
      {trackingData && trackingData.current_status && (
        <div className="max-w-5xl mx-auto bg-white mt-10 p-6 sm:p-10 rounded-xl shadow-lg border border-blue-100">
          <div className="bg-gray-100 px-6 py-12 rounded-xl flex flex-col md:flex-row justify-between gap-6">
            <div>
              <h3 className="text-xl font-bold text-gray-800">
                Tracking Number:{" "}
                <span className="text-blue-600">
                  {trackingData.current_status.awb}
                </span>
              </h3>
              <p className="mt-2 text-gray-600">
                <strong>Current Status:</strong>{" "}
                {trackingData.current_status.status_title}
              </p>
              <p className="text-gray-600">
                <strong>Description:</strong>{" "}
                {trackingData.current_status.status_description}
              </p>
              {trackingData.current_status.status_location && (
                <p className="text-gray-600">
                  <strong>Location:</strong>{" "}
                  {trackingData.current_status.status_location}
                </p>
              )}
            </div>
            <div className="text-right">
              <p className="text-gray-600 mt-2">
                <strong>Last Updated:</strong>
              </p>
              <p className="text-gray-800">
                {new Date(
                  trackingData.current_status.event_date
                ).toLocaleString("en-IN", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </p>
              <p className="text-gray-600 mt-2">
                <strong>Status Code:</strong>{" "}
                {trackingData.current_status.status_code}
              </p>
            </div>
          </div>

          {/* Stepper */}
          <div className="mt-10 bg-gray-100 px-6 py-10 rounded-xl">
            <h1 className="text-2xl font-extrabold underline mb-6">
              Delivery Progress
            </h1>
            <Steps
              current={getStepIndex(trackingData.current_status.status_code)}
              labelPlacement="vertical"
              responsive
              size="small"
              status={
                trackingData.current_status.status_code === "227"
                  ? "error"
                  : "process"
              }
            >
              {steps.map((step, index) => {
                const stepData = trackingData.data?.find(
                  (item) => item.status_code === step.key
                );
                return (
                  <Step
                    key={index}
                    title={step.title}
                    icon={
                      stepData ? <CheckCircleOutlined /> : undefined
                    }
                    description={
                      stepData ? (
                        <div className="text-gray-500 text-sm">
                          {new Date(stepData.event_date).toLocaleDateString(
                            "en-IN",
                            { day: "2-digit", month: "short", year: "2-digit" }
                          )}
                          <br />
                          {new Date(stepData.event_date).toLocaleTimeString(
                            "en-IN",
                            { hour: "2-digit", minute: "2-digit" }
                          )}
                        </div>
                      ) : null
                    }
                  />
                );
              })}
            </Steps>
          </div>

          {/* Detailed Timeline */}
          {trackingData.data && trackingData.data.length > 0 && (
            <div className="mt-10 bg-gray-50 px-6 py-6 rounded-xl">
              <h2 className="text-xl font-bold mb-4">Tracking History</h2>
              <div className="space-y-4">
                {trackingData.data
                  .slice()
                  .reverse()
                  .map((event, index) => (
                    <div
                      key={index}
                      className="bg-white p-4 rounded-lg shadow-sm border border-gray-200"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold text-gray-800">
                            {event.status_title}
                          </h3>
                          <p className="text-gray-600 text-sm">
                            {event.status_description}
                          </p>
                          {event.status_location && (
                            <p className="text-gray-500 text-sm mt-1">
                              📍 {event.status_location}
                            </p>
                          )}
                        </div>
                        <div className="text-right text-sm text-gray-500">
                          <p>
                            {new Date(event.event_date).toLocaleDateString(
                              "en-IN"
                            )}
                          </p>
                          <p>
                            {new Date(event.event_date).toLocaleTimeString(
                              "en-IN",
                              { hour: "2-digit", minute: "2-digit" }
                            )}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

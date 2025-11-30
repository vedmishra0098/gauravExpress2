/** @format */

"use client";

import { useState } from "react";
import Image from "next/image";

export default function LabelSetting() {
  const [labelSize, setLabelSize] = useState("Old Format");
  const [fileType, setFileType] = useState("HTML");
  const [productSymmetric, setProductSymmetric] = useState(false);

  const [displayName, setDisplayName] = useState("");
  const [logoFile, setLogoFile] = useState(null);
  const [logoURL, setLogoURL] = useState(null);
  const [logoUpdated, setLogoUpdated] = useState(false);

  const [toggles, setToggles] = useState({
    hideInvoiceValue: false,
    hideReturnAddress: false,
    hideSellerContact: false,
    hideProducts: false,
    hideDisplayLogo: false,
    hideWeight: false,
    hideConsigneeMobile: false,
    hideOrderId: false,
    hideReturnWarehouse: false,
    hideExpressType: false,
  });

  const handleToggle = (key) => {
    setToggles({ ...toggles, [key]: !toggles[key] });
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      setLogoURL(URL.createObjectURL(file));
      setLogoUpdated(false); // require update button to show
    }
  };

  const updateLogo = () => {
    if (logoFile) {
      setLogoUpdated(true);
    }
  };

  const saveSettings = () => {
    if (!displayName.trim()) {
      alert("Please enter display name");
      return;
    }
    alert("Settings saved!");
  };

  return (
    <main className="flex flex-col md:flex-row p-8 gap-8">
      {/* Left Panel */}
      <div className="w-full md:w-1/2 space-y-4">
        <button
          onClick={saveSettings}
          className="px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600"
        >
          Save
        </button>

        <div className="flex justify-between ">
          <div className="mt-4">
            <label className="block font-bold mb-1">Display Name*</label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Enter name to display in Ship"
              className="border border-green-600 text-green-800 bg-green-100 p-2 w-full rounded-xl"
            />
            {!displayName.trim() && (
              <p className="text-red-500 text-sm mt-1">
                Please enter display name
              </p>
            )}
          </div>

          <div className="mt-4">
            <label className="block font-bold mb-1">
              Display Logo (png, jpg, jpeg)*
            </label>
            <input
              type="file"
              accept="image/png, image/jpeg"
              onChange={handleLogoUpload}
              className="border border-green-600 text-green-800 bg-green-100 p-2 w-full rounded-xl"
            />
            {logoFile && (
              <div className="mt-2 flex items-center gap-2">
                <span className="text-Blue-500">📄 {logoFile.name}</span>
                <button
                  onClick={updateLogo}
                  className="px-2 py-1 bg-blue-400 border-2 border-blue-900 text-white rounded hover:bg-blue-900"
                >
                  Update
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Toggle Table */}
        <div className="mt-6 overflow-x-auto">
          <table className="w-full border">
            <thead>
              <tr className="bg-gray-200">
                <th className="border p-2">#</th>
                <th className="border p-2">Title</th>
                <th className="border p-2">Description</th>
                <th className="border p-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {[
                { title: "Hide Invoice Value", key: "hideInvoiceValue" },
                { title: "Hide Return Address", key: "hideReturnAddress" },
                {
                  title: "Hide Seller Contact Details",
                  key: "hideSellerContact",
                },
                { title: "Hide Products", key: "hideProducts" },
                { title: "Hide Display Logo", key: "hideDisplayLogo" },
                { title: "Hide Weight", key: "hideWeight" },
                { title: "Hide consignee mobile", key: "hideConsigneeMobile" },
                { title: "Order Id/Invoice Number", key: "hideOrderId" },
                {
                  title: "Hide Return Warehouse Name",
                  key: "hideReturnWarehouse",
                },
                {
                  title: "Hide Express Type (Air/Surface)",
                  key: "hideExpressType",
                },
              ].map((row, index) => (
                <tr key={row.key} className="text-center">
                  <td className="border p-2">{index + 1}</td>
                  <td className="border p-2">{row.title}</td>
                  <td className="border p-2">{row.title}</td>
                  <td className="border p-2">
                    <label className="inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={toggles[row.key]}
                        onChange={() => handleToggle(row.key)}
                        className="form-checkbox"
                      />
                    </label>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Right Panel - Label Preview */}
      <div className="w-full md:w-1/2 p-4">
        <h2 className="font-bold mb-2">Label Preview</h2>
        <div className="border p-4 space-y-2">
          <div className="font-bold text-2xl">{displayName || "Your Name"}</div>

          {!toggles.hideDisplayLogo && logoURL && logoUpdated && (
            <Image
              src={logoURL}
              alt="Logo"
              width={100}
              height={50}
              className="object-contain"
            />
          )}

          <div className="mt-2">
            <div className="font-bold">Deliver To:</div>
            <div className="font-bold">AEROTECH INDUSTRIES</div>
            {!toggles.hideReturnAddress && (
              <div>
                9638192107, C-42, TIRUPATI AAKRUTI INDUSTRIAL ESTATE OPP
                ABHISHREE INDUSTRIAL ESTATE, NEAR S.P RING ROAD, ODHAV,
                AHMEDABAD, Gujarat
              </div>
            )}
            {!toggles.hideConsigneeMobile && <div>Mobile: +91-9876543210</div>}
          </div>

          <div className="mt-2">
            <div>Order Id: {!toggles.hideOrderId && "I3192411"}</div>
            <div>Weight: {!toggles.hideWeight && "0.50kg"}</div>
            <div>Invoice Value: {!toggles.hideInvoiceValue && "Rs 0"}</div>
          </div>

          {!toggles.hideProducts && (
            <div className="mt-2">
              <table className="w-full border">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="border p-2">Product Name</th>
                    <th className="border p-2">SKU</th>
                    <th className="border p-2">Qty</th>
                    <th className="border p-2">Price</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border p-2">Sample Product</td>
                    <td className="border p-2">SKU123</td>
                    <td className="border p-2">1</td>
                    <td className="border p-2">₹100</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {!toggles.hideExpressType && <div>Express Type: AIR</div>}

          <div className="mt-2">
            <div className="font-bold">If not delivered, Return to:</div>
            {!toggles.hideReturnWarehouse && (
              <div>
                Warehouse Name: B 130 NEAR TATA STEEL OKHLA PHASE 1 NEW DELHI
                DELHI 110020
                <br />
                Phone: +91- 9711226967
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

"use client";

import { useEffect, useState } from "react";
import { parcelxService } from "@/services/parcelxService";
import { toast } from "react-hot-toast";

export default function ParcelXPage() {
    return (
        <div className="p-6 bg-gray-100 min-h-screen">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-3xl font-semibold mb-8 text-gray-800 tracking-tight">
                    📦 ParcelX Warehouse Manager
                </h1>
                <WarehouseManager />
            </div>
        </div>
    );
}

function WarehouseManager() {
    const [warehouses, setWarehouses] = useState([]);
    const [showAddForm, setShowAddForm] = useState(false);

    const [newWarehouse, setNewWarehouse] = useState({
        address_title: "",
        sender_name: "",
        full_address: "",
        phone: "",
        pincode: "",
    });

    const fetchWarehouses = async () => {
        const res = await parcelxService.getWarehouses();
        if (res.status) setWarehouses(res.data);
    };

    useEffect(() => {
        fetchWarehouses();
    }, []);

    const handlePhoneChange = (value) => {
        const digits = value.replace(/\D/g, "");
        const formatted =
            digits.length > 5
                ? `${digits.slice(0, 5)} ${digits.slice(5, 10)}`
                : digits;

        setNewWarehouse({ ...newWarehouse, phone: formatted });
    };

    const handleAddWarehouse = async () => {
        const rawPhone = newWarehouse.phone.replace(/\D/g, "");
        const phoneRegex = /^[6-9]\d{9}$/;

        if (!phoneRegex.test(rawPhone)) {
            toast.error("Enter a valid phone number starting with 6-9");
            return;
        }

        const res = await parcelxService.createWarehouse({
            ...newWarehouse,
            phone: rawPhone,
        });

        toast[res.status ? "success" : "error"](res.responsemsg);

        if (res.status) {
            setNewWarehouse({
                address_title: "",
                sender_name: "",
                full_address: "",
                phone: "",
                pincode: "",
            });
            setShowAddForm(false);
            fetchWarehouses();
        }
    };

    const handleDelete = async (id) => {
        const res = await parcelxService.removeWarehouse(id);
        toast.success(res.responsemsg);
        fetchWarehouses();
    };

    return (
        <div className="space-y-6">
            <button
                onClick={() => setShowAddForm(!showAddForm)}
                className="bg-blue-600 hover:bg-blue-700 transition text-white px-5 py-2 rounded-lg shadow-sm"
            >
                {showAddForm ? "Cancel" : "➕ Add Warehouse"}
            </button>

            {showAddForm && (
                <div className="p-6 bg-white rounded-xl shadow border space-y-4">
                    <h2 className="text-lg font-semibold text-gray-700 mb-2">
                        Create New Warehouse
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {[
                            ["Address Title", "address_title"],
                            ["Sender Name", "sender_name"],
                            ["Full Address", "full_address"],
                            ["Pincode", "pincode"],
                        ].map(([label, field]) => (
                            <input
                                key={field}
                                placeholder={label}
                                className="border rounded-lg p-2 focus:ring focus:ring-blue-200 outline-none transition"
                                value={newWarehouse[field]}
                                onChange={(e) =>
                                    setNewWarehouse({
                                        ...newWarehouse,
                                        [field]: e.target.value,
                                    })
                                }
                            />
                        ))}

                        {/* Phone Input */}
                        <input
                            placeholder="Phone"
                            maxLength={12}
                            className="border rounded-lg p-2 focus:ring focus:ring-blue-200 outline-none transition"
                            value={newWarehouse.phone}
                            onChange={(e) => handlePhoneChange(e.target.value)}
                        />
                    </div>

                    <button
                        onClick={handleAddWarehouse}
                        className="bg-green-600 hover:bg-green-700 transition text-white px-6 py-2 rounded-lg shadow mt-2"
                    >
                        Save Warehouse
                    </button>
                </div>
            )}

            <div className="bg-white rounded-xl shadow border">
                <table className="w-full">
                    <thead>
                        <tr className="bg-gray-100 text-left text-gray-600 uppercase text-sm">
                            <th className="p-3">ID</th>
                            <th className="p-3">Title</th>
                            <th className="p-3">Phone</th>
                            <th className="p-3 text-center">Action</th>
                        </tr>
                    </thead>

                    <tbody>
                        {warehouses.map((w) => (
                            <tr
                                key={w.warehouse_id}
                                className="border-t hover:bg-gray-50 transition"
                            >
                                <td className="p-3">{w.warehouse_id}</td>
                                <td className="p-3">{w.title}</td>
                                <td className="p-3">{w.phone}</td>
                                <td className="p-3 text-center">
                                    <button
                                        className="text-red-600 hover:text-red-800 transition font-medium"
                                        onClick={() => handleDelete(w.warehouse_id)}
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}

                        {warehouses.length === 0 && (
                            <tr>
                                <td
                                    colSpan="4"
                                    className="text-center py-6 text-gray-500"
                                >
                                    No warehouses found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

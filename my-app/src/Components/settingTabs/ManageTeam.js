/** @format */

import { useState } from "react";

export default function ManageTeam() {
  const [members, setMembers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editIndex, setEditIndex] = useState(null); // 🟢 track if editing

  const [form, setForm] = useState({
    name: "",
    email: "",
    number: "",
    password: "",
  });

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();

    const now = new Date();
    const dateTime = now.toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });

    if (editIndex !== null) {
      // 🟢 UPDATE existing
      const updated = [...members];
      updated[editIndex] = {
        ...updated[editIndex],
        name: form.name,
        email: form.email,
      };
      setMembers(updated);
    } else {
      // 🟢 ADD new
      const newMember = {
        dateTime,
        name: form.name,
        email: form.email,
      };
      setMembers([...members, newMember]);
    }

    setForm({ name: "", email: "", number: "", password: "" });
    setEditIndex(null);
    setShowModal(false);
  };

  const handleEdit = (idx) => {
    // 🟢 Open modal with existing data
    const member = members[idx];
    setForm({
      name: member.name,
      email: member.email,
      number: "", // you can store this if needed
      password: "",
    });
    setEditIndex(idx);
    setShowModal(true);
  };

  return (
    <div className="">
      <div className="p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">Manage Team</h2>
          <button
            className="bg-orange-500 text-white px-4 py-2 rounded"
            onClick={() => {
              setShowModal(true);
              setForm({ name: "", email: "", number: "", password: "" });
              setEditIndex(null); // 🟢 clear edit mode
            }}
          >
            Add New Member
          </button>
        </div>

        <table className="w-full border">
          <thead className="bg-gray-100">
            <tr>
              <th className="border px-4 py-2">Date/Time</th>
              <th className="border px-4 py-2">Person Name</th>
              <th className="border px-4 py-2">Email</th>
              <th className="border px-4 py-2">Status</th>
              <th className="border px-4 py-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {members.map((member, idx) => (
              <tr key={idx} className="text-center">
                <td className="border px-4 py-2 flex items-center justify-center gap-2">
                  <span className="text-blue-500">🕒</span> {member.dateTime}
                </td>
                <td className="border px-4 py-2">{member.name}</td>
                <td className="border px-4 py-2">{member.email}</td>
                <td className="border px-4 py-2">
                  <input
                    type="checkbox"
                    className="accent-orange-500"
                    checked
                    readOnly
                  />
                </td>
                <td className="flex items-center gap-4 px-4 py-2 text-green-600">
                  <button
                    onClick={() => handleEdit(idx)}
                    className="hover:underline flex items-center gap-1"
                  >
                    ✏️
                  </button>{" "}
                  Permission | Send Invite
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {members.length === 0 && (
          <p className="text-center text-gray-500 py-4">No members yet.</p>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50">
          <div className="bg-white rounded p-8 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">
                {editIndex !== null ? "Edit Team Member" : "Add Team Member"}
              </h2>
              <button onClick={() => setShowModal(false)}>✖</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block mb-1">Person Name*</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  className="border w-full p-2 rounded"
                />
              </div>
              <div>
                <label className="block mb-1">Person Email*</label>
                <input
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  className="border w-full p-2 rounded"
                />
              </div>
              <div>
                <label className="block mb-1">Person Number*</label>
                <input
                  name="number"
                  value={form.number}
                  onChange={handleChange}
                  required
                  className="border w-full p-2 rounded"
                />
              </div>
              <div>
                <label className="block mb-1">Password*</label>
                <input
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  required
                  className="border w-full p-2 rounded"
                />
              </div>

              <div className="flex justify-end gap-4">
                <button
                  type="submit"
                  className="bg-green-800 text-white px-4 py-2 rounded flex items-center gap-2"
                >
                  {editIndex !== null ? "Update" : "Submit"}
                </button>
                <button
                  type="button"
                  className="bg-blue-900 text-white px-4 py-2 rounded"
                  onClick={() => setShowModal(false)}
                >
                  Close
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}



"use client";

import { useState, useRef, useEffect } from "react";
import {
  FaUser,
  FaHome,
  FaIdCard,
  FaLock,
  FaFileContract,
  FaSignOutAlt,
} from "react-icons/fa";
import { MdVerified } from "react-icons/md";

export default function Random() {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef();

  const toggleDropdown = () => setIsOpen(!isOpen);

  // Close dropdown if clicked outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      {/* Avatar button */}
      <button
        onClick={toggleDropdown}
        className="w-10 h-10 bg-red-600 text-white rounded-full font-semibold text-lg flex items-center justify-center"
      >
        GS
      </button>

      {/* Dropdown menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-white rounded-md shadow-xl border z-50">
          <div className="bg-blue-900 text-white p-3 font-bold text-sm leading-tight rounded-t-md">
            GAURAV EXPRESS LOGISTIC SERVICES
            <div className="text-sm font-semibold mt-1">
              GAURAV EXPRESS FARIDABAD
            </div>
          </div>
          <ul className="text-gray-700 text-sm divide-y divide-gray-200">
            <li>
              <a
                href="#"
                className="flex items-center gap-2 px-4 py-3 hover:bg-gray-100"
              >
                <FaUser /> Profile
              </a>
            </li>
            <li>
              <a
                href="#"
                className="flex items-center gap-2 px-4 py-3 hover:bg-gray-100"
              >
                <FaHome /> DC Addresses
              </a>
            </li>
            <li>
              <a
                href="#"
                className="flex items-center gap-2 px-4 py-3 hover:bg-gray-100"
              >
                <MdVerified className="text-green-500" /> KYC
              </a>
            </li>
            <li>
              <a
                href="#"
                className="flex items-center gap-2 px-4 py-3 hover:bg-gray-100"
              >
                <FaLock /> Change Password
              </a>
            </li>
            <li>
              <a
                href="#"
                className="flex items-center gap-2 px-4 py-3 hover:bg-gray-100"
              >
                <FaFileContract /> Term & Conditions
              </a>
            </li>
          </ul>
          <button className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm text-gray-700 hover:bg-gray-100 rounded-b-md">
            <FaSignOutAlt /> Logout
          </button>
        </div>
      )}
    </div>
  );
}

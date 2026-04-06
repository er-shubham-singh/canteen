
// Register.jsx
import React, { useState } from "react";
import UserRegister from "./UserRegister";
import AdminRegister from "./AdminRegister";
import CanteenRegister from "./CanteenRegister";

const tabs = [
  { id: 1, label: "User", icon: "👤" },
  { id: 2, label: "Canteen", icon: "🍽️" },
  { id: 3, label: "Admin", icon: "🛡️" },
];

function Register() {
  const [activeTab, setActiveTab] = useState(1);

  return (

<div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-10">

  <div className="w-full max-w-md sm:max-w-xl lg:max-w-3xl">

    {/* Header */}
    <div className="text-center mb-8">
      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
        Create Account
      </h1>
      <p className="text-gray-500 mt-1 text-sm sm:text-base">
        Select your role to get started
      </p>
    </div>

    {/* Card */}
    <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">

      {/* Tab Bar */}
      <div className="flex bg-gray-50 border-b border-gray-100 p-2 gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold transition-all duration-200 ${
              activeTab === tab.id
                ? "bg-red-600 text-white shadow-md shadow-red-200"
                : "text-gray-500 hover:text-gray-700 hover:bg-gray-100"
            }`}
          >
            <span className="text-base">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Form Area */}
      <div className="p-6 sm:p-8 lg:p-10">
        {activeTab === 1 && <UserRegister role="USER"  />}
        {activeTab === 2 && <CanteenRegister role="CANTEEN" />}
        {activeTab === 3 && <AdminRegister role="ADMIN" />}
      </div>

    </div>

    {/* Footer */}
    <p className="text-center text-gray-400 text-sm mt-6">
      Already have an account?{" "}
      <a href="/login" className="text-red-600 font-medium hover:underline">
        Sign in
      </a>
    </p>

  </div>

</div>

  );
}

export default Register;


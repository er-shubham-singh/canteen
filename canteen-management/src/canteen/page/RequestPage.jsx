import React, { useState } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { api } from "../../config/api";

const inputBase =
  "w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-gray-800 placeholder-gray-400 text-sm outline-none transition-all duration-200 focus:bg-white focus:border-red-400 focus:ring-2 focus:ring-red-100";

const labelBase =
  "block text-xs font-bold uppercase tracking-widest text-gray-500 mb-1.5";

function RequestPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    canteenName: "",
    openingTime: "",
    closingTime: "",
    location: "",
    mobileNumber: "",
    description: "",
  });

  const [loading, setLoading] = useState(false);

  const handleData = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post("/canteen-request", formData);
      toast.success(res.data.message);
      setTimeout(() => {
        navigate("/canteen/status");
      }, 1500);
    } catch (error) {
      const message = error.response?.data?.message || "Request failed";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const filled = Object.values(formData).filter(Boolean).length;
  const progress = Math.round((filled / 6) * 100);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-red-50 to-orange-50 p-4 relative overflow-hidden">

      {/* Background blobs */}
      <div className="absolute w-96 h-96 bg-red-400 opacity-10 rounded-full -top-24 -right-24 pointer-events-none" />
      <div className="absolute w-72 h-72 bg-orange-300 opacity-10 rounded-full -bottom-16 -left-16 pointer-events-none" />

      <div className="w-full max-w-2xl relative z-10">

        {/* Brand mark */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center shadow-lg shadow-red-200">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <span className="text-xl font-black text-gray-800 tracking-tight">
            Canteen<span className="text-red-600">Pro</span>
          </span>
        </div>

        {/* Card */}
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl shadow-gray-200/60 border border-white overflow-hidden">

          {/* Progress bar */}
          <div className="h-1.5 bg-gray-100 w-full">
            <div
              className="h-full bg-gradient-to-r from-red-500 to-orange-400 transition-all duration-500 rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="p-8 pt-7">

            {/* Header */}
            <div className="mb-7">
              <div className="inline-flex items-center gap-2 bg-red-50 text-red-600 text-xs font-bold uppercase tracking-widest px-3 py-1.5 rounded-full mb-3">
                <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
                New Application
              </div>
              <h2 className="text-2xl font-black text-gray-900 tracking-tight">
                Canteen Registration Request
              </h2>
              <p className="text-sm text-gray-400 mt-1 font-medium">
                Complete all fields to submit your canteen for review
              </p>
            </div>

            <form onSubmit={handleSubmit} autoComplete="off" className="space-y-5">

              {/* Row 1 — Canteen Name + Mobile */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelBase}>Canteen Name</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                    </span>
                    <input
                      type="text"
                      name="canteenName"
                      value={formData.canteenName}
                      onChange={handleData}
                      className={`${inputBase} pl-10`}
                      placeholder="Campus Food Court"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className={labelBase}>Mobile Number</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                    </span>
                    <input
                      type="text"
                      name="mobileNumber"
                      value={formData.mobileNumber}
                      onChange={handleData}
                      className={`${inputBase} pl-10`}
                      placeholder="9876543210"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Row 2 — Opening + Closing Time */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelBase}>Opening Time</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </span>
                    <input
                      type="time"
                      name="openingTime"
                      value={formData.openingTime}
                      onChange={handleData}
                      className={`${inputBase} pl-10`}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className={labelBase}>Closing Time</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </span>
                    <input
                      type="time"
                      name="closingTime"
                      value={formData.closingTime}
                      onChange={handleData}
                      className={`${inputBase} pl-10`}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Location */}
              <div>
                <label className={labelBase}>Location</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </span>
                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleData}
                    className={`${inputBase} pl-10`}
                    placeholder="Block A, Ground Floor"
                    required
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className={labelBase}>Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleData}
                  rows={4}
                  className={`${inputBase} resize-none`}
                  placeholder="Describe your canteen — cuisine type, capacity, special offerings..."
                  required
                />
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full mt-1 bg-red-600 hover:bg-red-700 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl transition-all duration-200 shadow-lg shadow-red-200 flex items-center justify-center gap-2 text-sm tracking-wide"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Submitting Request...
                  </>
                ) : (
                  "Submit Request →"
                )}
              </button>
            </form>
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 mt-5">
          Your request will be reviewed within{" "}
          <span className="text-red-500 font-semibold">24–48 hours</span>
        </p>
      </div>

      <ToastContainer position="top-right" toastClassName="!rounded-xl !text-sm !font-medium" />
    </div>
  );
}

export { RequestPage };
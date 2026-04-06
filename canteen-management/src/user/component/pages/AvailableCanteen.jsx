import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../../config/api";

function AvailableCanteen() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const handleNavigate = (id) => navigate(`/user/book-slot/${id}`);

  const fetchdata = async () => {
    try {
      const res = await api.get("/get-canteen");
      setData(res.data.data);
    } catch (err) {
      console.log("error :", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchdata(); }, []);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-red-50 to-orange-50">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-4 border-red-200 border-t-red-600 rounded-full animate-spin" />
        <p className="text-sm font-semibold text-gray-400">Loading canteens...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-red-50 to-orange-50 p-6 relative overflow-hidden">

      {/* Background blobs */}
      <div className="absolute w-96 h-96 bg-red-400 opacity-10 rounded-full -top-24 -right-24 pointer-events-none" />
      <div className="absolute w-72 h-72 bg-orange-300 opacity-10 rounded-full -bottom-16 -left-16 pointer-events-none" />

      <div className="relative z-10 max-w-[900px] mx-auto">

        {/* Page Header */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 bg-red-50 text-red-600 text-xs font-bold uppercase tracking-widest px-3 py-1.5 rounded-full mb-3">
            <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
            User Portal
          </div>
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-black text-gray-900 tracking-tight">Available Canteens</h2>
              <p className="text-sm text-gray-400 font-medium mt-1">Browse and book a slot at your preferred canteen</p>
            </div>
            <div className="hidden sm:flex items-center gap-2 bg-white/80 backdrop-blur rounded-2xl px-4 py-2.5 border border-white shadow-sm">
              <p className="text-xl font-black text-gray-900">{data.length}</p>
              <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Available</p>
            </div>
          </div>
        </div>

        {/* Empty State */}
        {data.length === 0 ? (
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl border border-white flex flex-col items-center justify-center py-20 text-center px-4">
            <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center mb-4">
              <svg className="w-7 h-7 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <p className="text-base font-bold text-gray-700">No canteens available</p>
            <p className="text-sm text-gray-400 mt-1">Check back later for available canteens</p>
          </div>
        ) : (

          /* Grid */
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {data.map((canteen) => (
              <div
                key={canteen._id}
                className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-lg shadow-gray-200/50 border border-white overflow-hidden hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 flex flex-col"
              >
                {/* Card top accent */}
                <div className="h-1.5 bg-gradient-to-r from-red-500 to-orange-400" />

                <div className="p-5 flex flex-col flex-1">

                  {/* Header row */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
                        <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="text-base font-black text-gray-900 leading-tight">{canteen.canteenName}</h3>
                        <span className="inline-flex items-center gap-1 mt-0.5 bg-green-50 text-green-600 border border-green-200 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full">
                          <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                          {canteen.status}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Info rows */}
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2.5 text-sm text-gray-600">
                      <span className="w-7 h-7 bg-gray-50 rounded-lg flex items-center justify-center flex-shrink-0">
                        <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </span>
                      <span className="font-medium">{canteen.location}</span>
                    </div>

                    <div className="flex items-center gap-2.5 text-sm text-gray-600">
                      <span className="w-7 h-7 bg-gray-50 rounded-lg flex items-center justify-center flex-shrink-0">
                        <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                      </span>
                      <span className="font-medium">{canteen.mobileNumber}</span>
                    </div>

                    <div className="flex items-center gap-2.5 text-sm text-gray-600">
                      <span className="w-7 h-7 bg-gray-50 rounded-lg flex items-center justify-center flex-shrink-0">
                        <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </span>
                      <span className="font-medium">{canteen.openingTime} – {canteen.closingTime}</span>
                    </div>

                    <div className="flex items-start gap-2.5 text-sm text-gray-500 pt-1">
                      <span className="w-7 h-7 bg-gray-50 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                        <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h7" />
                        </svg>
                      </span>
                      <p className="leading-relaxed line-clamp-2">{canteen.description}</p>
                    </div>
                  </div>

                  {/* Book Button */}
                  <button
                    onClick={() => handleNavigate(canteen._id)}
                    className="mt-5 w-full bg-red-600 hover:bg-red-700 active:scale-[0.98] text-white text-sm font-bold py-3 rounded-xl shadow-md shadow-red-200 transition-all duration-150 flex items-center justify-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    Book a Slot
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export { AvailableCanteen };
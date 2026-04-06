import React, { useEffect, useState } from "react";
import { api } from "../../config/api";
import { useParams } from "react-router-dom";

const statusConfig = {
  VISITED: {
    label: "Visited",
    badge: "bg-green-100 text-green-700 border-green-200",
  },
  PENDING: {
    label: "Pending",
    badge: "bg-yellow-100 text-yellow-700 border-yellow-200",
  },
  NOT_VISITED: {
    label: "Not Visited",
    badge: "bg-red-100 text-red-600 border-red-200",
  },
};

function BookingDetails() {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [search, setSearch] = useState("");
  const [inputValues, setInputValues] = useState({}); // 🔥 per-card input

  const { id } = useParams();

  const fetchData = async () => {
    try {
      const res = await api.get(`/get-bookings/${id}`);
      const bookings = res?.data?.data || [];
      setData(bookings);
      setFilteredData(bookings);
    } catch (err) {
      console.log("Fetch booking error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // 🔍 SEARCH
  useEffect(() => {
    const filtered = data.filter((item) => {
      const email = item?.user?.email?.toLowerCase() || "";
      return email.includes(search.toLowerCase());
    });
    setFilteredData(filtered);
  }, [search, data]);

  // 🔥 HANDLE INPUT CHANGE
  const handleInputChange = (id, value) => {
    setInputValues((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  // ✅ VERIFY
  const handleVerify = async (itemId) => {
    const enteredId = inputValues[itemId];

    if (!enteredId) {
      alert("Enter booking ID");
      return;
    }

    try {
      const res = await api.post("/verify-booking", {
        bookingId: enteredId,
      });

      if (res.data.success) {
        alert("✅ Verified");
        fetchData();
      }
    } catch (err) {
      alert(err?.response?.data?.message || "Verification failed");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-red-50 to-orange-50">
        <div className="w-10 h-10 border-4 border-red-200 border-t-red-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-red-50 to-orange-50 p-6">

      <div className="max-w-6xl mx-auto">

        {/* HEADER */}
        <div className="mb-6">
          <h2 className="text-2xl font-black text-gray-900">
            Booking Management
          </h2>
        </div>

        {/* SEARCH */}
        <div className="mb-6">
          <input
            type="text"
            placeholder="Search by email..."
            onChange={(e) => setSearch(e.target.value)}
            className="w-full md:w-96 border rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-red-400 outline-none"
          />
        </div>

        {filteredData.length === 0 ? (
          <div className="text-center text-gray-500 py-10">
            No bookings found
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

            {filteredData.map((item) => {
              const cfg =
                statusConfig[item?.visitStatus] || statusConfig.PENDING;
              const isExpanded = expanded === item._id;

              return (
                <div
                  key={item._id}
                  className="bg-white rounded-xl shadow-md border 
                  hover:shadow-xl hover:-translate-y-1 transition duration-300"
                >
                  <div className="h-1.5 bg-gradient-to-r from-red-500 to-orange-400" />

                  <div className="p-4">

                    {/* USER */}
                    <div className="flex justify-between mb-2">
                      <div>
                        <p className="font-bold text-gray-900">
                          {item?.user?.firstName} {item?.user?.lastName}
                        </p>
                        <p className="text-xs text-gray-400">
                          {item?.user?.email}
                        </p>
                      </div>

                      <span className={`px-2 py-1 text-xs rounded ${cfg.badge}`}>
                        {cfg.label}
                      </span>
                    </div>

                    {/* SLOT */}
                    <div className="flex flex-wrap gap-2 mb-3 text-xs">
                      <span className="bg-gray-100 px-2 py-1 rounded">
                        ⏰ {item?.slot?.startTime} - {item?.slot?.endTime}
                      </span>

                      <span className="bg-gray-100 px-2 py-1 rounded">
                        👥 {item?.seat} Seats
                      </span>

                      <span className="bg-red-50 text-red-600 px-2 py-1 rounded font-semibold">
                        💺 {item?.seatNumbers?.join(", ")}
                      </span>
                    </div>

                    {/* 🔐 SECURE VERIFY */}
                    {item.visitStatus === "PENDING" ? (
                      <div className="flex gap-2 mb-3">
                        <input
                          type="text"
                          placeholder="Enter booking code"
                          value={inputValues[item._id] || ""}
                          onChange={(e) =>
                            handleInputChange(item._id, e.target.value)
                          }
                          className="border px-2 py-1 rounded text-xs w-full"
                        />

                        <button
                          onClick={() => handleVerify(item._id)}
                          className="bg-green-500 hover:bg-green-600 text-white px-3 rounded text-xs"
                        >
                          Verify
                        </button>
                      </div>
                    ) : (
                      <div className="text-center text-green-600 font-bold text-xs mb-3">
                        ✅ Verified
                      </div>
                    )}

                    {/* QR */}
                    <button
                      onClick={() =>
                        setExpanded(isExpanded ? null : item._id)
                      }
                      className="w-full border rounded px-2 py-1 text-xs hover:bg-gray-50"
                    >
                      {isExpanded ? "Hide QR" : "Show QR"}
                    </button>

                    {isExpanded && (
                      <div className="mt-3 text-center">
                        <img
                          src={item?.qrCode}
                          alt="QR"
                          className="w-28 mx-auto"
                        />
                      </div>
                    )}

                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default BookingDetails;
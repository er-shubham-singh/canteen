import React, { useEffect, useState } from "react";
import { api } from "../../../config/api";

function UserBookedDetails() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const res = await api.get("/user-booked-details");
      if (res.data.success) {
        setBookings(res.data.data);
      }
    } catch (err) {
      console.error("Error fetching bookings:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // 🎨 STATUS COLOR LOGIC
  const getStatusColor = (status) => {
    switch (status) {
      case "VISITED":
        return "bg-green-500";
      case "NOT_VISITED":
        return "bg-red-500";
      default:
        return "bg-yellow-500";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-gray-200 border-t-red-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (bookings.length === 0) {
    return (
      <div className="text-center p-10 text-gray-500 font-semibold">
        No bookings found.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-red-50 to-orange-50 p-6">
      <div className="max-w-5xl mx-auto">

        <h2 className="text-2xl font-bold mb-6 text-gray-800">
          Your Booked Slots
        </h2>

        <div className="grid md:grid-cols-2 gap-5">

          {bookings.map((booking) => (
            <div
              key={booking._id}
              className="bg-white rounded-xl shadow-md p-5 border transition-all duration-300 hover:shadow-xl hover:-translate-y-1 hover:border-red-300"
            >

              {/* HEADER */}
              <div className="flex justify-between items-center mb-3">
                <p className="text-sm font-semibold text-gray-600">
                  📅 {new Date(booking.slot.date).toLocaleDateString()}
                </p>

                <span
                  className={`px-3 py-1 text-xs text-white rounded-full font-semibold ${getStatusColor(
                    booking.visitStatus
                  )}`}
                >
                  {booking.visitStatus}
                </span>
              </div>

              {/* TIME */}
              <p className="text-lg font-bold text-gray-800 mb-2">
                ⏰ {booking.slot.startTime} - {booking.slot.endTime}
              </p>

              {/* DETAILS */}
              <div className="text-sm text-gray-600 space-y-1">

                <p>
                  🍽️ <span className="font-medium">Canteen:</span>{" "}
                  {booking.canteen}
                </p>

                <p>
                  🎟️ <span className="font-medium">Booking ID:</span>{" "}
                  <span className="text-blue-600 font-semibold">
                    {booking.bookingId || "N/A"}
                  </span>
                </p>

                <p>
                  👥 <span className="font-medium">Seats:</span>{" "}
                  {booking.seat}
                </p>

                <p>
                  💺 <span className="font-medium">Seat Numbers:</span>{" "}
                  {booking.seatNumbers?.join(", ")}
                </p>

              </div>

              {/* FOOTER */}
              <div className="mt-4 flex justify-between items-center">

                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    booking.status === "BOOKED"
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-200 text-gray-600"
                  }`}
                >
                  {booking.status}
                </span>

                {/* OPTIONAL QR BUTTON */}
                <button
                  onClick={() =>
                    alert(`Booking ID: ${booking.bookingId}`)
                  }
                  className="text-sm text-red-500 font-semibold hover:underline"
                >
                  View QR
                </button>

              </div>

            </div>
          ))}

        </div>
      </div>
    </div>
  );
}

export default UserBookedDetails;
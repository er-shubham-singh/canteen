import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { api } from "../../../config/api";
import { toast, ToastContainer } from "react-toastify";

function BookSlot() {
  const { id } = useParams();
  const [slots, setSlots] = useState([]);
  const [canteen, setCanteen] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeSlotId, setActiveSlotId] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [booking, setBooking] = useState(false);
  const [bookingData, setBookingData] = useState(null); 

  const getSlot = async () => {
    try {
      const res = await api.get(`/get-canteen-slot/${id}`);
      setSlots(res.data.data);

      if (res.data.data.length > 0) {
        setCanteen(res.data.data[0].canteen);

        // set first available slot as active
        const now = new Date();
        const futureSlot = res.data.data.find((slot) => {
          const slotStart = new Date(slot.date);
          const [hours, minutes] = slot.startTime.split(":");
          slotStart.setHours(hours, minutes, 0, 0);
          return slotStart > now && slot.remainingSeats > 0
        });
        setActiveSlotId(futureSlot ? futureSlot._id : res.data.data[0]._id);
      }
    } catch (err) {
      toast.error("Failed to load slots");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getSlot();
  }, []);

  // When switching tabs, clear seat selection
  const handleTabChange = (slotId) => {
    setActiveSlotId(slotId);
    setSelectedSeats([]);
  };

  // Toggle seat selection
  const toggleSeat = (seatNum, isFull) => {
    if (isFull) return;
    setSelectedSeats((prev) =>
      prev.includes(seatNum)
        ? prev.filter((s) => s !== seatNum)
        : [...prev, seatNum]
    );
  };

  // Booking submission
const handleSubmit = async () => {
  if (selectedSeats.length === 0) {
    toast.error("Please select at least one seat");
    return;
  }

  setBooking(true);
  try {
    const res = await api.post(`/book-canteen-slot/${activeSlotId}`, {
      seat: selectedSeats.length,
seatNumbers: selectedSeats
    });

    // Save booking + QR code
    setBookingData(res.data.data);

    toast.success(res.data.message);
    setSelectedSeats([]);
    getSlot(); // refresh slots
  } catch (err) {
    toast.error(err.response?.data?.message || "Booking failed");
  } finally {
    setBooking(false);
  }
};

  // Group slots by date
  const slotsByDate = slots.reduce((acc, slot) => {
    const dateKey = new Date(slot.date).toDateString();
    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(slot);
    return acc;
  }, {});

  // Helper to check if a slot is in the past
const isSlotPast = (slot) => {
  const now = new Date();

  const slotEnd = new Date(slot.date);
  const [hours, minutes] = slot.endTime.split(":").map(Number);

  slotEnd.setHours(hours, minutes, 0, 0);

  return now >= slotEnd || slot.remainingSeats <= 0;
};

  const activeSlot = slots.find((s) => s._id === activeSlotId);

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-red-50 to-orange-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-red-200 border-t-red-600 rounded-full animate-spin" />
          <p className="text-sm font-semibold text-gray-400">
            Loading slots...
          </p>
        </div>
      </div>
    );

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-gray-50 via-red-50 to-orange-50 p-6 relative overflow-hidden">
      {/* Blobs */}
      <div className="absolute w-96 h-96 bg-red-400 opacity-10 rounded-full -top-24 -right-24 pointer-events-none" />
      <div className="absolute w-72 h-72 bg-orange-300 opacity-10 rounded-full -bottom-16 -left-16 pointer-events-none" />

      <div className="relative z-10 w-full max-w-[1400px] mx-auto">
        {/* Canteen Info Card */}
        {canteen && (
          <div className="bg-white/80 w-[1050px] backdrop-blur-xl rounded-3xl shadow-xl border border-white overflow-hidden mb-6">
            <div className="h-1.5 bg-gradient-to-r from-red-500 to-orange-400" />
            <div className="p-5 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex items-center gap-3 flex-1">
                <div className="w-12 h-12 bg-red-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                  <svg
                    className="w-6 h-6 text-red-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                    />
                  </svg>
                </div>
                <div>
                  <h2 className="text-lg font-black text-gray-900">{canteen.canteenName}</h2>
                  <div className="inline-flex items-center gap-1 bg-green-50 text-green-600 border border-green-200 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full" /> Open
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  { icon: "M17.657 16.657L13.414 20.9a2 2 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0zM15 11a3 3 0 11-6 0 3 3 0 016 0z", text: canteen.location },
                  { icon: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z", text: `${canteen.openingTime} – ${canteen.closingTime}` },
                ].map((pill, i) => (
                  <div key={i} className="flex items-center gap-1.5 bg-gray-50 border border-gray-100 rounded-xl px-3 py-1.5 text-xs text-gray-600 font-medium">
                    <svg className="w-3 h-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={pill.icon} />
                    </svg>
                    {pill.text}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Main Booking Card */}
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl border border-white overflow-hidden">
          <div className="h-1.5 bg-gradient-to-r from-red-500 to-orange-400" />
          <div className="p-6">

            {/* Date Tabs */}
            <div className="flex gap-2 overflow-x-auto pb-1 mb-4 scrollbar-hide">
              {Object.keys(slotsByDate).map((dateKey) => {
                const dateSlots = slotsByDate[dateKey];
                const nextAvailableSlot = dateSlots.find(slot => !isSlotPast(slot));
                const dateActive = nextAvailableSlot && nextAvailableSlot._id === activeSlotId;
                return (
                  <button
                    key={dateKey}
                    onClick={() => handleTabChange(nextAvailableSlot ? nextAvailableSlot._id : dateSlots[0]._id)}
                    className={`flex-shrink-0 px-4 py-2 rounded-2xl border text-xs font-bold ${
                      dateActive
                        ? "bg-red-600 border-red-600 text-white shadow-lg shadow-red-200"
                        : "bg-white border-gray-200 text-gray-600 hover:border-red-300 hover:text-red-600"
                    }`}
                  >
                    {new Date(dateKey).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
                  </button>
                );
              })}
            </div>

            {/* Time Slots */}
            {activeSlot && (
              <div className="flex gap-2 overflow-x-auto pb-1 mb-6 scrollbar-hide">
                {slotsByDate[new Date(activeSlot.date).toDateString()].map((slot) => {
                  const past = isSlotPast(slot);
                  const isActive = slot._id === activeSlotId;
                  return (
                    <button
                      key={slot._id}
                      onClick={() => !past && handleTabChange(slot._id)}
                      disabled={past}
                      className={`flex-shrink-0 flex flex-col items-center px-4 py-2.5 rounded-2xl border text-xs font-bold transition-all duration-150 ${
                        past
                          ? "bg-gray-50 border-gray-200 text-gray-400 cursor-not-allowed"
                          : isActive
                          ? "bg-red-600 border-red-600 text-white shadow-lg shadow-red-200"
                          : "bg-white border-gray-200 text-gray-600 hover:border-red-300 hover:text-red-600"
                      }`}
                    >
                      <span className="text-sm font-black">{slot.startTime}</span>
                      <span className="opacity-75 mt-0.5">to {slot.endTime}</span>
                      {slot.remainingSeats <= 0 &&<span className="mt-1 text-[9px] uppercase tracking-wider">Full</span>}
                      {past && <span className="text-xs text-red-400 mt-1">Expired</span>}
                    </button>
                  );
                })}
              </div>
            )}

            {/* ── Active Slot Details + Seat Selection (No changes in design) ── */}
            {activeSlot && (() => {
const isFull = activeSlot.remainingSeats <= 0;
              const fillPct = Math.min(100, Math.round((activeSlot.booked / activeSlot.totalCapacity) * 100));
              const fillColor = fillPct >= 90 ? "bg-red-500" : fillPct >= 60 ? "bg-amber-400" : "bg-green-500";

              return (
                <div>
                  {/* Stats row */}
                  <div className="grid grid-cols-3 gap-3 mb-5">
                    {[{ label: "Capacity", value: activeSlot.totalCapacity, color: "text-gray-800" },
                      { label: "Booked", value: activeSlot.booked, color: "text-amber-600" },
                      { label: "Remaining", value: activeSlot.remainingSeats, color: "text-green-600" },
                    ].map((s) => (
                      <div key={s.label} className="bg-gray-50 rounded-2xl p-3 text-center border border-gray-100">
                        <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mt-0.5">{s.label}</p>
                      </div>
                    ))}
                  </div>

                  {/* Progress */}
                  <div className="mb-5">
                    <div className="flex justify-between text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                      <span>Occupancy</span><span>{fillPct}% full</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all duration-500 ${fillColor}`} style={{ width: `${fillPct}%` }} />
                    </div>
                  </div>

                  {/* ── Seat Grid & Booking Button ── */}
                  {!isFull ? (
                    <>
                      <div className="mb-2 flex items-center justify-between">
                        <p className="text-xs font-bold uppercase tracking-widest text-gray-500">Select Seats</p>
                        <div className="flex items-center gap-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-red-100 border border-red-300 inline-block" />Booked</span>
                          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-gray-100 border border-gray-300 inline-block" />Available</span>
                          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-red-600 inline-block" />Selected</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-8 gap-1.5 mb-5 p-3 bg-gray-50 rounded-2xl border border-gray-100">
                        {Array.from({ length: activeSlot.totalCapacity }, (_, i) => {
                          const seatNum = i + 1;
const isPreReserved = seatNum <= (activeSlot.preReserved || 0);

const isBooked = activeSlot.bookedSeats?.some(
  (s) => s.seatNumber === seatNum
);

const isBlocked = isPreReserved || isBooked;
                          const isSelected = selectedSeats.includes(seatNum);
                          return (
                            <button
                              key={seatNum}
                              type="button"
                              disabled={isBlocked}
onClick={() => toggleSeat(seatNum, isBlocked)}
                              className={`aspect-square rounded-lg text-xs font-bold transition-all duration-100 flex items-center justify-center border ${
isPreReserved
  ? "bg-gray-300 border-gray-400 text-gray-500 cursor-not-allowed" // reserved
  : isBooked
  ? "bg-red-200 border-red-300 text-red-500 cursor-not-allowed" // booked
  : isSelected
  ? "bg-red-600 border-red-600 text-white"
  : "bg-white border-gray-200 text-gray-500"
                              }`}
                            >
                              {seatNum}
                            </button>
                          );
                        })}
                      </div>

                      <div className={`transition-all duration-200 ${selectedSeats.length > 0 ? "opacity-100" : "opacity-40 pointer-events-none"}`}>
                        <div className="flex items-center justify-between bg-red-50 border border-red-100 rounded-2xl px-4 py-3 mb-4">
                          <div>
                            <p className="text-xs font-bold uppercase tracking-widest text-red-400 mb-0.5">Selected Seats</p>
                            <p className="text-sm font-black text-red-700">
                              {selectedSeats.length > 0 ? selectedSeats.sort((a, b) => a - b).join(", ") : "None"}
                            </p>
                          </div>
                          <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center shadow shadow-red-200">
                            <span className="text-white font-black text-base">{selectedSeats.length}</span>
                          </div>
                        </div>

                        <button
                          onClick={handleSubmit}
                          disabled={booking || selectedSeats.length === 0}
                          className="w-full bg-red-600 hover:bg-red-700 active:scale-[0.98] disabled:opacity-60 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-red-200 transition-all duration-150 flex items-center justify-center gap-2 text-sm"
                        >
                          {booking ? (
                            <>
                              <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                              </svg>
                              Confirming Booking...
                            </>
                          ) : (
                            <>
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                              Confirm {selectedSeats.length} Seat{selectedSeats.length !== 1 ? "s" : ""}
                            </>
                          )}
                        </button>

                        {bookingData && bookingData.qrCodeUrl && (
  <div className="mt-6 text-center bg-white/80 p-4 rounded-2xl border border-gray-100 shadow-md">
    <p className="font-bold mb-2 text-gray-700">Your Booking QR Code</p>
    <img
      src={bookingData.qrCodeUrl}
      alt="Booking QR Code"
      className="mx-auto w-48 h-48"
    />
    <p className="text-sm text-gray-500 mt-2">
      Show this QR code to the canteen owner to verify your booking.
    </p>
  </div>
)}
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-8 bg-red-50 rounded-2xl border border-red-100">
                      <p className="text-sm font-bold text-red-500">This slot is fully booked</p>
                      <p className="text-xs text-red-300 mt-1">Select another time slot above</p>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      </div>

      <ToastContainer position="top-right" toastClassName="!rounded-xl !text-sm !font-medium" />
    </div>
  );
}

export { BookSlot };
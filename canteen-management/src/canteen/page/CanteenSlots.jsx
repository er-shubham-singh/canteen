import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "../../config/api";

function CanteenSlots() {
  const { canteenId } = useParams();
  const navigate = useNavigate();

  const [slots, setSlots] = useState([]); // ✅ FIX
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(
    new Date().getMonth() // ✅ default active month
  );
  const [showEdit, setShowEdit] = useState(false);
const [selectedSlot, setSelectedSlot] = useState(null);

const [editForm, setEditForm] = useState({
  startTime: "",
  endTime: "",
  totalCapacity: "",
  preReserved: "",
  isBlocked: false,
});

  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
  ];

  useEffect(() => {
    fetchSlots();
  }, [selectedMonth]); // ✅ refetch on change

  const fetchSlots = async () => {
    try {
      let url = `/canteen-slots/${canteenId}`;

      // ✅ APPLY MONTH FILTER
      if (selectedMonth !== null) {
        const year = new Date().getFullYear();
        url += `?month=${selectedMonth}&year=${year}`;
      }

      const res = await api.get(url);
      setSlots(res?.data?.data || []);
    } catch (err) {
      console.log("Slot fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleBlock = async (slot) => {
  try {
    await api.patch(`/slot/${slot._id}`, {
      isBlocked: !slot.isBlocked,
    });

    fetchSlots(); // refresh
  } catch (err) {
    console.log(err);
  }
};

const handleUpdate = async () => {
  try {
    await api.patch(`/slot/${selectedSlot._id}`, editForm);

    setShowEdit(false);
    fetchSlots();

  } catch (err) {
    console.log(err);
  }
};

  // 🔄 LOADING
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-red-200 border-t-red-600 rounded-full animate-spin" />
      </div>
    );
  }

  // 🔥 GROUP BY DATE
  const groupedSlots = slots.reduce((acc, slot) => {
    const date = new Date(slot.date).toDateString();
    if (!acc[date]) acc[date] = [];
    acc[date].push(slot);
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-red-50 to-orange-50 p-6">

      <div className="max-w-6xl mx-auto">

        <h1 className="text-2xl font-bold mb-6">Canteen Slots</h1>

        {/* 🔥 MONTH FILTER */}
        <div className="flex gap-2 mb-6 flex-wrap">

          {/* ALL BUTTON */}
          <button
            onClick={() => setSelectedMonth(null)}
            className={`px-3 py-1 rounded-full text-sm border ${
              selectedMonth === null
                ? "bg-black text-white"
                : "bg-white text-gray-600"
            }`}
          >
            All
          </button>

          {months.map((m, index) => (
            <button
              key={m}
              onClick={() => setSelectedMonth(index)}
              className={`px-3 py-1 rounded-full text-sm border ${
                selectedMonth === index
                  ? "bg-red-500 text-white" // ✅ active color
                  : "bg-white text-gray-600"
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        {/* ❌ NO DATA FOR MONTH */}
        {!slots.length ? (
          <div className="bg-white rounded-xl p-6 text-center shadow">
            <p className="text-gray-500 font-semibold">
              No slots available for{" "}
              {selectedMonth !== null
                ? months[selectedMonth]
                : "selected period"}
            </p>
          </div>
        ) : (
          <>
            {/* DATE GROUP */}
            {Object.keys(groupedSlots).map((date) => (
              <div key={date} className="mb-8">

                <h2 className="text-lg font-bold text-gray-700 mb-3">
                  📅 {date}
                </h2>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">

                  {groupedSlots[date].map((slot) => (
                    <div
                      key={slot._id}
                      className="bg-white rounded-xl shadow-md p-5 border hover:shadow-lg transition"
                    >
                      <p className="font-semibold text-gray-800 mb-2">
                        ⏰ {slot.startTime} - {slot.endTime}
                      </p>

                      <div className="text-sm text-gray-500 mb-3 space-y-1">
                        <p>Capacity: {slot.totalCapacity}</p>
                        <p>Booked: {slot.booked}</p>
                        <p className="text-green-600 font-semibold">
                          Remaining: {slot.remainingCapacity}
                        </p>
                      </div>

                      {/* ACTIONS */}
                      <div className="flex gap-2 flex-wrap">

                        <button
                          onClick={() =>
                            navigate(`/canteen/booking-details/${slot._id}`)
                          }
                          className="bg-blue-500 text-white px-3 py-1.5 rounded text-sm"
                        >
                          View Bookings
                        </button>

<button
  onClick={() => {
    setSelectedSlot(slot);
    setEditForm({
      startTime: slot.startTime,
      endTime: slot.endTime,
      totalCapacity: slot.totalCapacity,
      preReserved: slot.preReserved,
      isBlocked: slot.isBlocked,
    });
    setShowEdit(true);
  }}
  className="bg-orange-500 text-white px-3 py-1.5 rounded text-sm"
>
  Edit
</button>

<button
  onClick={() => handleBlock(slot)}
  className={`px-3 py-1.5 rounded text-sm ${
    slot.isBlocked
      ? "bg-green-500 text-white"
      : "bg-red-500 text-white"
  }`}
>
  {slot.isBlocked ? "Unblock" : "Close"}
</button>

{slot.isBlocked && (
  <span className="text-red-500 text-xs font-bold">
    🔴 Closed
  </span>
)}

                      </div>
                    </div>
                  ))}

                </div>
              </div>
            ))}
          </>
        )}

      </div>


{showEdit && (
  <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">

    <div className="bg-white rounded-xl p-6 w-[400px]">

      <h2 className="text-lg font-bold mb-4">Edit Slot</h2>

      <div className="space-y-3">

        <input
          type="time"
          value={editForm.startTime}
          onChange={(e) =>
            setEditForm({ ...editForm, startTime: e.target.value })
          }
          className="w-full border p-2 rounded"
        />

        <input
          type="time"
          value={editForm.endTime}
          onChange={(e) =>
            setEditForm({ ...editForm, endTime: e.target.value })
          }
          className="w-full border p-2 rounded"
        />

        <input
          type="number"
          placeholder="Capacity"
          value={editForm.totalCapacity}
          onChange={(e) =>
            setEditForm({
              ...editForm,
              totalCapacity: e.target.value,
            })
          }
          className="w-full border p-2 rounded"
        />

        <input
          type="number"
          placeholder="Pre Reserved"
          value={editForm.preReserved}
          onChange={(e) =>
            setEditForm({
              ...editForm,
              preReserved: e.target.value,
            })
          }
          className="w-full border p-2 rounded"
        />

        {/* BLOCK TOGGLE */}
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={editForm.isBlocked}
            onChange={(e) =>
              setEditForm({
                ...editForm,
                isBlocked: e.target.checked,
              })
            }
          />
          Close Slot
        </label>

      </div>

      {/* ACTIONS */}
      <div className="flex justify-end gap-2 mt-5">

        <button
          onClick={() => setShowEdit(false)}
          className="px-3 py-1.5 bg-gray-300 rounded"
        >
          Cancel
        </button>

        <button
          onClick={handleUpdate}
          className="px-3 py-1.5 bg-red-500 text-white rounded"
        >
          Save
        </button>

      </div>

    </div>
  </div>
)}

    </div>
  );
}

export default CanteenSlots;
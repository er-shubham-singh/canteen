import React, { useEffect, useState } from "react";
import { api } from "../../config/api";
import { useNavigate } from "react-router-dom";

function CanteenList() {
  const [canteens, setCanteens] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  const fetchCanteen = async () => {
    try {
      const res = await api.get("/get-canteen");
      setCanteens(res?.data?.data || []);
    } catch (err) {
      setCanteens([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCanteen();
  }, []);

  // 🔄 LOADING
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-red-200 border-t-red-600 rounded-full animate-spin" />
      </div>
    );
  }

  // ❌ NO CANTEEN
  if (!canteens.length) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-red-50 to-orange-50 p-6">
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center max-w-md w-full">
          <h2 className="text-xl font-bold text-gray-800 mb-3">
            No Canteen Found
          </h2>

          <p className="text-gray-500 mb-6">
            You have not created a canteen yet.
          </p>

          <button
            onClick={() => navigate("/create-canteen")}
            className="w-full bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg font-semibold"
          >
            Create Canteen
          </button>
        </div>
      </div>
    );
  }

  // ✅ SHOW LIST
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-red-50 to-orange-50 p-6">

      <div className="max-w-6xl mx-auto">

        <h1 className="text-2xl font-bold mb-6">My Canteens</h1>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">

          {canteens.map((canteen) => (
            <div
              key={canteen._id}
              className="bg-white rounded-xl shadow-md p-5 border"
            >
              <h2 className="text-lg font-bold mb-1">
                {canteen.canteenName}
              </h2>

              <p className="text-sm text-gray-500 mb-2">
                📍 {canteen.location}
              </p>

              <div className="flex gap-2 flex-wrap mb-3">
                <span className="bg-gray-100 px-2 py-1 rounded text-xs">
                  ⏰ {canteen.openingTime} - {canteen.closingTime}
                </span>

                <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs">
                  {canteen.status}
                </span>
              </div>

              <p className="text-sm text-gray-600 mb-4">
                {canteen.description}
              </p>

              {/* 🔥 BUTTONS */}
              <div className="flex gap-2 flex-wrap">

<button
  onClick={() =>
    navigate(`/canteen/canteen-slots/${canteen._id}`)
  }
  className="bg-red-500 text-white px-3 py-1.5 rounded text-sm"
>
  View Slots
</button>

                {/* <button
                  onClick={() =>
                    navigate("/create-slot")
                  }
                  className="bg-orange-500 text-white px-3 py-1.5 rounded text-sm"
                >
                  Edit Slots
                </button> */}

              </div>
            </div>
          ))}

        </div>
      </div>
    </div>
  );
}

export default CanteenList;
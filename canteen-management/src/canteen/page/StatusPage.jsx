import React, { useState, useEffect } from "react";
import { api } from "../../config/api";
import { useNavigate } from "react-router-dom";

function StatusPage() {

  const [data, setData] = useState(null);
  const navigate = useNavigate();

  const fetchData = async () => {
    try {

      const res = await api.get("/canteen-req-status");
      setData(res.data.data);

    } catch (err) {
      console.log("error", err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (!data) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-lg font-semibold">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">

      <div className="bg-white shadow-xl rounded-xl p-8 max-w-md w-full text-center">

        <h2 className="text-2xl font-bold mb-4">Canteen Request Status</h2>

        {data.status === "PENDING" && (
          <div>
            <p className="text-yellow-600 font-semibold text-lg">
              Your request is pending approval.
            </p>

            <p className="text-gray-500 mt-2">
              Admin will review your request soon.
            </p>
          </div>
        )}

        {data.status === "REJECTED" && (
          <div>
            <p className="text-red-600 font-semibold text-lg">
              Your request has been rejected.
            </p>

            <p className="text-gray-500 mt-2">
              Please contact admin or submit a new request.
            </p>
          </div>
        )}

        {data.status === "APPROVED" && (
          <div>

            <p className="text-green-600 font-semibold text-lg mb-4">
              Your request has been approved 🎉
            </p>

            <button
              onClick={() => navigate("/canteen/slot")}
              className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition"
            >
              Go to Slot Page 
            </button>

          </div>
        )}

      </div>

    </div>
  );
}

export { StatusPage };
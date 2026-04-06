import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    canteen: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Canteen",
      required: true,
    },
    slot: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Slot",
      required: true,
    },
    status: {
      type: String,
      enum: ["BOOKED", "CANCELLED"],
      default: "BOOKED",
    },
    quantity: {
  type: Number,
  required: true,
  default: 1,
},
    qrCode: { type: String },

    seat: {
      type: Number,
      required: true,
    },

    // ✅ ADD THIS (VERY IMPORTANT)
    seatNumbers: {
      type: [Number],
      default: [],
    },

    bookingId: {
  type: String,
  unique: true,
},

visitStatus: {
  type: String,
  enum: ["PENDING", "VISITED", "NOT_VISITED"],
  default: "PENDING",
},

visitedAt: {
  type: Date,
  default: null,
},
  },
  { timestamps: true }
);

export const Booking = mongoose.model("Booking", bookingSchema);
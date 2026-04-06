
import mongoose from "mongoose";

// ─── SCHEMA (unchanged, already good) ────────────────────────────────────────
const slotSchema = new mongoose.Schema({
  canteen: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Canteen",
    required: true,
  },

  date: { type: Date, required: true, index: true },

  startTime: String,
  endTime: String,

  category: {
    type: String,
    enum: ["All", "Officers", "JCO", "OR", "Family"],
    default: "All",
  },

  totalCapacity: Number,
  booked: { type: Number, default: 0 },
  remainingCapacity: Number,
  preReserved: { type: Number, default: 0 },

  maxSlotBookByUser: { type: Number, default: 2 },

  bookedSeats: [
    {
      seatNumber: Number,
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    },
  ],

  bookings: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
    },
  ],

  breaks: [
    {
      from: String,
      to: String,
    },
  ],

  weekday: {
    type: String,
    enum: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  },

  generatedFrom: {
    type: String,
    enum: ["manual", "bulk_range"],
    default: "manual",
  },

  isBlocked: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },

}, { timestamps: true });

export const Slot = mongoose.model("Slot", slotSchema);


// ─── HELPERS ──────────────────────────────────────────────────────────────────

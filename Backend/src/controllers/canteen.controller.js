import { Booking } from "../models/booking.models.js";
import { Canteen } from "../models/cantenn.models.js";
import { Slot } from "../models/slot.models.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";

/*********canteen Request*******/

const canteenRequest = async (req, res) => {


  const {
    canteenName,
    openingTime,
    closingTime,
    location,
    mobileNumber,
    description,
  } = req.body;

  if (
    [
      canteenName,
      openingTime,
      closingTime,
      location,
      mobileNumber,
      description,
    ].some((field) => field?.trim() === "")
  ) {
    throw new ApiError(401, "All fields are required");
  }

  if (!req.user.role === "CANTEEN") {
    throw new ApiError(401, "Only Canteen user can submit request");
  }

  const existingRequest = await Canteen.findOne({ owner: req.user._id });

  if (existingRequest) {
    throw new ApiError(401, "Canteen request already exist");
  }

  const canteen = await Canteen.create({
    owner: req.user._id,
    canteenName,
    openingTime,
    closingTime,
    location,
    mobileNumber,
    description,
    status: "PENDING",
  });

  return res
    .status(201)
    .json(new ApiResponse(201, canteen, "Canteen requested successfully"));
};

const canteenRequestStatus = async (req, res) => {
  const canteen = await Canteen.findOne({ owner: req.user._id });

  if (!canteen) {
    throw new ApiError(404, "No request exist");
  }

  if (canteen.status === "APPROVED") {
    return res
      .status(200)
      .json(new ApiResponse(200, canteen, "Status Approved"));
  } else if (canteen.status === "PENDING") {
    return res
      .status(200)
      .json(new ApiResponse(200, canteen, "Status Pending"));
  } else {
    return res
      .status(200)
      .json(new ApiResponse(200, canteen, "Status Rejected"));
  }
};

const getWeekday = (date) =>
  ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][date.getDay()];

// 🔥 MAIN LOGIC: SPLIT SLOT BY BREAKS
const splitSlotsByBreaks = (startTime, endTime, breaks = []) => {
  if (!breaks || breaks.length === 0) {
    return [{ startTime, endTime }];
  }

  let segments = [];
  let currentStart = startTime;

  // sort breaks
  const sortedBreaks = [...breaks].sort((a, b) =>
    a.from.localeCompare(b.from)
  );

  for (const brk of sortedBreaks) {
    if (currentStart < brk.from) {
      segments.push({
        startTime: currentStart,
        endTime: brk.from,
      });
    }
    currentStart = brk.to;
  }

  if (currentStart < endTime) {
    segments.push({
      startTime: currentStart,
      endTime: endTime,
    });
  }

  return segments;
};

// Build slot doc
const buildSlotDoc = ({
  canteen,
  date,
  config,
  maxSlotBookByUser,
  generatedFrom = "manual",
}) => ({
  canteen,
  date,
  startTime: config.startTime,
  endTime: config.endTime,
  category: config.category || "All",
  totalCapacity: Number(config.capacity || config.totalCapacity),
  preReserved: Number(config.preReserved) || 0,
  remainingCapacity:
    Number(config.capacity || config.totalCapacity) -
    (Number(config.preReserved) || 0),
  breaks: config.breaks || [],
  weekday: getWeekday(date),
  maxSlotBookByUser: maxSlotBookByUser || 2,
  generatedFrom,
});

const createSlot = async (req, res) => {
  const {
    type,
    date,
    startDate,
    endDate,
    slots,
    baseTemplate,
    dayOverrides,
    maxSlotBookByUser,
  } = req.body;

  const canteen = await Canteen.findOne({ owner: req.user._id });

  if (!canteen) throw new ApiError(404, "Canteen not found");
  if (canteen.status !== "APPROVED") {
    throw new ApiError(403, "Canteen not approved yet");
  }

  const isBulkMode = !!baseTemplate;
  const isRowMode = Array.isArray(slots) && slots.length > 0;

  if (!isBulkMode && !isRowMode) {
    throw new ApiError(400, "Provide slots or baseTemplate");
  }

  let slotsToInsert = [];

  // ════════════════════════════════════════
  // ✅ MODE A — ROW BASED
  // ════════════════════════════════════════
  if (isRowMode) {

    if (!type) throw new ApiError(400, "type required");

    // SINGLE
    if (type === "single") {
      if (!date) throw new ApiError(400, "Date required");

      const slotDate = new Date(date);

      for (const slot of slots) {

        const segments = splitSlotsByBreaks(
          slot.startTime,
          slot.endTime,
          slot.breaks
        );

        for (const seg of segments) {
          slotsToInsert.push(
            buildSlotDoc({
              canteen: canteen._id,
              date: slotDate,
              config: {
                ...slot,
                startTime: seg.startTime,
                endTime: seg.endTime,
              },
              maxSlotBookByUser,
            })
          );
        }
      }
    }

    // RANGE
    if (type === "range") {
      if (!startDate || !endDate) {
        throw new ApiError(400, "startDate & endDate required");
      }

      let current = new Date(startDate);
      const last = new Date(endDate);

      while (current <= last) {

        for (const slot of slots) {

          const segments = splitSlotsByBreaks(
            slot.startTime,
            slot.endTime,
            slot.breaks
          );

          for (const seg of segments) {
            slotsToInsert.push(
              buildSlotDoc({
                canteen: canteen._id,
                date: new Date(current),
                config: {
                  ...slot,
                  startTime: seg.startTime,
                  endTime: seg.endTime,
                },
                maxSlotBookByUser,
              })
            );
          }
        }

        current.setDate(current.getDate() + 1);
      }
    }
  }

  // ════════════════════════════════════════
  // ✅ MODE B — BULK (WEEKDAY CONFIG)
  // ════════════════════════════════════════
  if (isBulkMode) {

    if (!startDate || !endDate) {
      throw new ApiError(400, "startDate & endDate required");
    }

    if (!baseTemplate.startTime || !baseTemplate.endTime || !baseTemplate.capacity) {
      throw new ApiError(400, "baseTemplate invalid");
    }

    let current = new Date(startDate);
    const last = new Date(endDate);

    while (current <= last) {

      const weekday = getWeekday(current);
      const override = dayOverrides?.[weekday];

      // skip closed
      if (override?.closed) {
        current.setDate(current.getDate() + 1);
        continue;
      }

      const config =
        override && !override.sameAsBase
          ? override
          : baseTemplate;

      // 🔥 SPLIT HERE
      const segments = splitSlotsByBreaks(
        config.startTime,
        config.endTime,
        config.breaks
      );

      for (const seg of segments) {
        slotsToInsert.push(
          buildSlotDoc({
            canteen: canteen._id,
            date: new Date(current),
            config: {
              ...config,
              startTime: seg.startTime,
              endTime: seg.endTime,
            },
            maxSlotBookByUser,
            generatedFrom: "bulk_range",
          })
        );
      }

      current.setDate(current.getDate() + 1);
    }

    if (slotsToInsert.length === 0) {
      throw new ApiError(400, "All days closed");
    }
  }

  // ════════════════════════════════════════
  // ✅ BULK INSERT
  // ════════════════════════════════════════
  let createdSlots = [];
  let duplicateCount = 0;

  try {
    createdSlots = await Slot.insertMany(slotsToInsert, {
      ordered: false,
    });
  } catch (err) {
    if (err.code === 11000 || err.name === "BulkWriteError") {
      duplicateCount = err.writeErrors?.length || 0;
      createdSlots = err.insertedDocs || [];
    } else {
      throw new ApiError(500, err.message);
    }
  }

  if (createdSlots.length === 0) {
    throw new ApiError(400, "All slots already exist");
  }

  return res.status(201).json(
    new ApiResponse(
      201,
      {
        created: createdSlots.length,
        skipped: duplicateCount,
      },
      duplicateCount
        ? `${createdSlots.length} created, ${duplicateCount} skipped`
        : `${createdSlots.length} created successfully`
    )
  );
};

const getMyCanteen = async (req, res) => {
  try {
    const canteen = await Canteen.findOne({ owner: req.user._id });

    if (!canteen) {
      return res.status(404).json({
        success: false,
        message: "Canteen not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: canteen,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getSlotsByCanteen = async (req, res) => {
  try {
    const { canteenId } = req.params;
    const { month, year } = req.query; // 🔥 new

    let filter = { canteen: canteenId };

    // 🔥 APPLY MONTH FILTER
    if (month !== undefined && year) {
      const start = new Date(year, month, 1); // month: 0-11
      const end = new Date(year, Number(month) + 1, 1);

      filter.date = {
        $gte: start,
        $lt: end,
      };
    }

    const slots = await Slot.find(filter)
      .sort({ date: 1, startTime: 1 });

    return res.status(200).json({
      success: true,
      data: slots,
    });

  } catch (error) {
    console.log("SLOT ERROR:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getBookingsBySlot = async (req, res) => {
  try {
    const { slotId } = req.params;
    console.log("id : ", slotId)

    const bookings = await Booking.find({ slot: slotId })
      .populate("user", "firstName lastName email")
      .populate("slot", "date startTime endTime")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: bookings,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const bookedByUser = async (req, res) => {
  const canteen = await Canteen.findOne({ owner: req.user._id });

  if (!canteen) {
    throw new ApiError(401, "Canteen not found");
  }

  const bookings = await Booking.find({ canteen: canteen._id })
    .populate("user", "firstName lastName email")
    .populate("slot", "date startTime endTime capacity booked")
    .select("user slot seat seatNumbers status createdAt qrCode") // ✅ ADD THIS
    .sort({ createdAt: -1 });

  return res.status(200).json(
    new ApiResponse(
      200,
      bookings || [],
      bookings.length ? "Booking fetched successfully" : "No Booking yet"
    )
  );
};

const getBookingsByCanteen = async (req, res) => {
  try {
    const { canteenId } = req.params;

    const bookings = await Booking.find({ canteen: canteenId })
      .populate("user", "firstName lastName email")
      .populate("slot", "date startTime endTime")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: bookings,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const updateSingleSlot = async (req, res) => {
  try {
    const { slotId } = req.params;
    const {
      startTime,
      endTime,
      totalCapacity,
      preReserved,
      isBlocked,
      isActive,
    } = req.body;

    const slot = await Slot.findById(slotId);

    if (!slot) {
      return res.status(404).json({
        success: false,
        message: "Slot not found",
      });
    }

    // ✅ UPDATE FIELDS
    if (startTime) slot.startTime = startTime;
    if (endTime) slot.endTime = endTime;
    if (totalCapacity !== undefined)
      slot.totalCapacity = totalCapacity;
    if (preReserved !== undefined)
      slot.preReserved = preReserved;

    if (isBlocked !== undefined) slot.isBlocked = isBlocked;
    if (isActive !== undefined) slot.isActive = isActive;

    // ✅ RECALCULATE
    slot.remainingCapacity =
      slot.totalCapacity - slot.booked - slot.preReserved;

    await slot.save();

    return res.status(200).json({
      success: true,
      message: "Slot updated successfully",
      data: slot,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const updateSlotsByRange = async (req, res) => {
  try {
    const { canteenId } = req.params;
    const {
      startDate,
      endDate,
      totalCapacity,
      isBlocked,
      startTime,
      endTime,
    } = req.body;

    const filter = {
      canteen: canteenId,
      date: {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      },
    };

    const updateData = {};

    if (totalCapacity !== undefined)
      updateData.totalCapacity = totalCapacity;

    if (isBlocked !== undefined)
      updateData.isBlocked = isBlocked;

    if (startTime) updateData.startTime = startTime;
    if (endTime) updateData.endTime = endTime;

    const slots = await Slot.find(filter);

    for (let slot of slots) {
      Object.assign(slot, updateData);

      slot.remainingCapacity =
        slot.totalCapacity - slot.booked - slot.preReserved;

      await slot.save();
    }

    return res.status(200).json({
      success: true,
      message: "Slots updated for range",
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const blockSlotsByDate = async (req, res) => {
  try {
    const { canteenId } = req.params;
    const { date, isBlocked } = req.body;

    await Slot.updateMany(
      {
        canteen: canteenId,
        date: new Date(date),
      },
      {
        isBlocked: isBlocked,
      }
    );

    return res.status(200).json({
      success: true,
      message: isBlocked
        ? "Slots blocked for date"
        : "Slots unblocked",
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const verifyBooking = async (req, res) => {
  try {
    const { bookingId } = req.body;

    const booking = await Booking.findOne({ bookingId })
      .populate("slot");

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    if (booking.visitStatus === "VISITED") {
      return res.status(400).json({
        success: false,
        message: "Already verified",
      });
    }

    // ⏰ check time validity
    const now = new Date();
    const slotEnd = new Date(booking.slot.date);
    const [h, m] = booking.slot.endTime.split(":");
    slotEnd.setHours(h, m, 0, 0);

    if (now > slotEnd) {
      return res.status(400).json({
        success: false,
        message: "Slot expired",
      });
    }

    booking.visitStatus = "VISITED";
    booking.visitedAt = new Date();

    await booking.save();

    return res.status(200).json({
      success: true,
      message: "User verified successfully",
      data: booking,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export { canteenRequest, canteenRequestStatus, createSlot, getMyCanteen,getSlotsByCanteen,getBookingsBySlot, getBookingsByCanteen, bookedByUser,updateSingleSlot,updateSlotsByRange,blockSlotsByDate, verifyBooking };

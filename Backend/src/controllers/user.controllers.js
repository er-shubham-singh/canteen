import { Booking } from "../models/booking.models.js";
import { Canteen } from "../models/cantenn.models.js";
import { Slot } from "../models/slot.models.js";
import { User } from "../models/user.models.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import QRCode from "qrcode";
import Mailgen from "mailgen";
import { transporter } from "../config/mail.config.js";
import { sendBookingEmail } from "../config/sendBookingEmail.js";


//helper
const generateBookingId = () => {
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  const time = Date.now().toString().slice(-4);
  return `CT-${random}${time}`;
};


const register = async (req, res) => {
  const { firstName, lastName, email, password, role } = req.body;
  if (
    [firstName, lastName, email, password, role].some(
      (field) => field?.trim() === "",
    )
  ) {
    throw new ApiError(400, "All field required");
  }

  const existUser = await User.findOne({
    $or: [{ email }],
  });

if (existUser) {

  if (existUser.isEmailVerified) {
    throw new ApiError(401, "User already exist with this email");
  }

  // generate new OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  existUser.otp = otp;
  existUser.otpExpiry = Date.now() + 10 * 60 * 1000;

  await existUser.save();

  const mailGenerator = new Mailgen({
    theme: "default",
    product: {
      name: "Canteen Web App",
      link: "http://localhost:5173"
    }
  });

  const emailBody = {
    body: {
      name: existUser.firstName,
      intro: "Welcome to our Canteen Booking System",
      table: {
        data: [
          {
            OTP: otp,
            Validity: "10 Minutes"
          }
        ]
      },
      outro: "If you did not request this OTP, please ignore this email."
    }
  };

  const emailHtml = mailGenerator.generate(emailBody);

  await transporter.sendMail({
    from: process.env.SMTP_MAIL_FROM,
    to: email,
    subject: "Email OTP Verification",
    html: emailHtml
  });

  return res.status(200).json(
    new ApiResponse(200, {}, "OTP resent to your email")
  );
}

  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  const user = await User.create({
    firstName,
    lastName,
    email,
    password,
    role,
    otp,
    otpExpiry: Date.now() + 10 * 60 * 1000,
    isEmailVerified: false,
  });

  const mailGenerator = new Mailgen({
    theme: "default",
    product: {
      name: "Canteen Booking App",
      link: "http://localhost:5173",
    },
  });

  const emailBody = {
    body: {
      name: firstName,
      intro: "Welcom to our Canteen booking system",
      table: {
        data: [
          {
            otp: otp,
            validite: "10 Minute",
          },
        ],
      },
      outro: "You are not send this opt, Ignore it ",
    },
  };

  const emailHtml = mailGenerator.generate(emailBody);

  await transporter.sendMail({
    from: process.env.SMTP_MAIL_FROM,
    to: email,
    subject: "Email otp verification",
    html: emailHtml,
  });

  const createdUser = await User.findById(user._id).select("-password -otp -otpExpiry -isEmailVerified");

  if (!createdUser) {
    throw new ApiError(401, "Erroe while createing user");
  }

  return res
    .status(200)
    .json(new ApiResponse(201, createdUser, "User registered sucessfully"));
};

const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      throw new ApiError(401, "All fields required");
    }

    const user = await User.findOne({ email });

    if (!user) {
      throw new ApiError(401, "User not exist with this email");
    }

    if (user.otp !== otp) {
      throw new ApiError(401, "You entered incorrect otp");
    }

    if (user.otpExpiry < Date.now()) {
      throw new ApiError(401, "Otp is expired");
    }

    user.otp = null;
    user.isEmailVerified = true;
    user.otpExpiry = null;

    await user.save();

    return res
      .status(200)
      .json(new ApiResponse(200, "Otp verification successful"));
  } catch (err) {
    throw new ApiError(401, err.message);
  }
};

const login = async (req, res, next) => {
  const { email, password, role } = req.body;
  if ((!email || !password, !role))
    throw new ApiError(400, "All fields are required");

  const user = await User.findOne({ email });
  if (!user) throw new ApiError(401, "User does not exist");

  const isEmailVerified = user.isEmailVerified === true;
  if (!isEmailVerified) {
    throw new ApiError(401, "Your email is not verified");
  }

  const isPasswordValid = await user.isPasswordCorrect(password);
  if (!isPasswordValid) throw new ApiError(401, "Invalid password");

  // Use your schema method
  const accessToken = user.generateAccessToken();

  const loggedInUser = await User.findById(user._id).select("-password");
  const options = {
    httpOnly: true,
    secure: true,
  };

  return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .json(
      new ApiResponse(
        200,
        { user: loggedInUser, accessToken },
        "User logged in successfully",
      ),
    );
};

const logOut = async (req, res) => {
  const options = {
    httpOnly: true,
    secure: true,
  };
  return res
    .status(200)
    .clearCookie("accessToken", options)
    .json(new ApiResponse(201, {}, "User logget out successfully"));
};

const getCanteen = async (req, res) => {
  const canteen = await Canteen.find();
  if (!canteen) {
    throw new ApiError(401, "No Canteen available");
  }

  return res
    .status(200)
    .json(new ApiResponse(201, canteen, "Canteed fetched sucessfully"));
};

const getCanteenSlot = async (req, res) => {
  const { id } = req.params;

  const slots = await Slot.find({ canteen: id })
    .populate("canteen")
    .sort({ date: 1 });

  if (!slots || slots.length === 0) {
    return res
      .status(404)
      .json(new ApiResponse(404, [], "No slots found"));
  }

  const updatedSlots = slots.map((slot) => {
    return {
      ...slot.toObject(),

      preReserved: slot.preReserved || 0,

      // ✅ FIXED
      remainingSeats: slot.remainingCapacity,

      totalBlocked: slot.booked + (slot.preReserved || 0),
    };
  });

  return res.status(200).json(
    new ApiResponse(
      200,
      updatedSlots,
      "Fetch canteen slots successful"
    )
  );
};

const getSlotsByCanteen = async (req, res) => {
  try {
    const { canteenId } = req.params;

    // 🔥 validate id
    if (!canteenId) {
      return res.status(400).json({
        success: false,
        message: "canteenId is required",
      });
    }

    const slots = await Slot.find({ canteen: canteenId })
      .sort({ date: 1, startTime: 1 });

    if (!slots.length) {
      return res.status(200).json({
        success: true,
        message: "No slots found",
        data: [],
      });
    }

    return res.status(200).json({
      success: true,
      message: "Slots fetched successfully",
      data: slots,
    });

  } catch (error) {
    console.log("GET SLOT ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Internal Server Error",
    });
  }
};


const bookSlot = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const { seat, seatNumbers } = req.body;

    if (!seat || seat <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid seat count",
      });
    }

    if (!seatNumbers || seatNumbers.length !== seat) {
      return res.status(400).json({
        success: false,
        message: "Seat numbers mismatch",
      });
    }

    const slot = await Slot.findById(id);
    if (!slot) {
      return res.status(404).json({
        success: false,
        message: "No slot found",
      });
    }

    if (slot.isBlocked) {
      return res.status(400).json({
        success: false,
        message: "Slot is blocked",
      });
    }

    // ⏰ TIME VALIDATION
    const now = new Date();
    const slotStart = new Date(slot.date);
    const [h, m] = slot.startTime.split(":");
    slotStart.setHours(Number(h), Number(m), 0, 0);

    if (now >= slotStart) {
      return res.status(400).json({
        success: false,
        message: "Booking closed",
      });
    }

    // ✅ DAILY LIMIT CHECK
    const sameDaySlots = await Slot.find({
      canteen: slot.canteen,
      date: slot.date,
    }).select("_id");

    const slotIds = sameDaySlots.map((s) => s._id);

    const userBookings = await Booking.find({
      user: userId,
      slot: { $in: slotIds },
    });

    const totalBooked = userBookings.reduce(
      (sum, b) => sum + b.seat,
      0
    );

    if (totalBooked + seat > slot.maxSlotBookByUser) {
      return res.status(400).json({
        success: false,
        message: `Max ${slot.maxSlotBookByUser} seats per day. Already booked ${totalBooked}`,
      });
    }

    // ✅ CHECK AVAILABILITY
    if (seat > slot.remainingCapacity) {
      return res.status(400).json({
        success: false,
        message: "Not enough seats",
      });
    }

    // ✅ VALIDATE SELECTED SEATS
    const bookedSeats =
      slot.bookedSeats?.map((s) => s.seatNumber) || [];

    for (const s of seatNumbers) {
      if (s <= (slot.preReserved || 0)) {
        return res.status(400).json({
          success: false,
          message: `Seat ${s} is reserved`,
        });
      }

      if (bookedSeats.includes(s)) {
        return res.status(400).json({
          success: false,
          message: `Seat ${s} already booked`,
        });
      }
    }

    const bookingId = generateBookingId();

    // ✅ CREATE BOOKING
    const booking = await Booking.create({
      user: userId,
      slot: id,
      canteen: slot.canteen,
      seat,
      seatNumbers,
      bookingId,
    });

    // ✅ UPDATE SLOT
    slot.booked += seat;
    slot.remainingCapacity -= seat;

    const newSeats = seatNumbers.map((seatNumber) => ({
      seatNumber,
      user: userId,
    }));

    slot.bookedSeats = [
      ...(slot.bookedSeats || []),
      ...newSeats,
    ];

    slot.bookings.push(booking._id);

    await slot.save();

// 🔥 SEND EMAIL (SAFE)
const user = await User.findById(userId);

try {
  await sendBookingEmail(user, slot, seatNumbers, booking);
} catch (err) {
  console.log("Email failed:", err.message);
}

    return res.status(201).json({
      success: true,
      message: "Slot booked successfully",
      data: {
        booking,
        seatNumbers,
      },
    });

  } catch (error) {
    console.error("BOOK SLOT ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Internal Server Error",
    });
  }
};

const userBookedSLot = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate("slot", "date startTime endTime")
      .sort({ createdAt: -1 });

    if (!bookings.length) {
      return res.status(200).json({
        success: true,
        message: "No booking yet",
        data: [],
      });
    }

    return res.status(200).json({
      success: true,
      message: "Fetched successfully",
      data: bookings,
    });

  } catch (error) {
    console.error("USER BOOKING ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Internal Server Error",
    });
  }
};


export {
  register,
  login,
  logOut,
  getCanteen,
  getCanteenSlot,
  bookSlot,
  userBookedSLot,
  verifyOtp,
};

import express from 'express'
import { blockSlotsByDate, bookedByUser, canteenRequest, canteenRequestStatus, createSlot, getBookingsByCanteen, getBookingsBySlot, getSlotsByCanteen, updateSingleSlot, updateSlotsByRange, verifyBooking } from '../controllers/canteen.controller.js'
import { verifyJwt } from '../middlewares/auth.middleware.js'

const canteenRoutes = express.Router()

canteenRoutes.post("/canteen-request", verifyJwt, canteenRequest)
canteenRoutes.get("/canteen-req-status",verifyJwt, canteenRequestStatus)
canteenRoutes.post("/create-slot",verifyJwt,createSlot)
canteenRoutes.get("/get-canteen",verifyJwt,)
canteenRoutes.get("/get-bookings/:slotId",verifyJwt,getBookingsBySlot)
canteenRoutes.get("/bookings/canteen/:canteenId", verifyJwt, getBookingsByCanteen);
// canteenRoutes.get("/booked-by-user",verifyJwt,bookedByUser)
canteenRoutes.get("/canteen-slots/:canteenId",verifyJwt,getSlotsByCanteen)
canteenRoutes.patch("/slot/:slotId", verifyJwt, updateSingleSlot);
canteenRoutes.patch("/slot/block/:canteenId",verifyJwt,blockSlotsByDate);

canteenRoutes.patch("/slot/range/:canteenId",verifyJwt,updateSlotsByRange);
canteenRoutes.post("/verify-booking",verifyJwt,verifyBooking)

export {canteenRoutes}
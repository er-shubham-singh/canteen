import express from 'express'
import { bookSlot, getCanteen, getCanteenSlot, login, logOut, register, userBookedSLot, verifyOtp } from '../controllers/user.controllers.js'
import { verifyJwt } from '../middlewares/auth.middleware.js'

const userRouter = express.Router()


userRouter.post("/register",register)
userRouter.post("/verify-otp",verifyOtp)
userRouter.post("/login",login)
userRouter.post("/log-out",logOut)
userRouter.get("/get-canteen", getCanteen)
userRouter.get("/get-canteen-slot/:id",getCanteenSlot)
userRouter.post("/book-canteen-slot/:id",verifyJwt,bookSlot)
userRouter.get("/user-booked-details",verifyJwt, userBookedSLot)

export {userRouter}
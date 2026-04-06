import express from 'express'
import { getData, getRequestedData, updateCanteenStatus } from '../controllers/admin.controllers.js'


const adminRoutes = express.Router()

adminRoutes.get("/admin-data",getData)
adminRoutes.get("/get-requested-data",getRequestedData)
adminRoutes.put("/admin-action/:id",updateCanteenStatus)

export {adminRoutes}
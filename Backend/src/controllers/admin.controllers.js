
import {User} from '../models/user.models.js'
import { ApiResponse } from '../utils/apiResponse.js'
import {ApiError} from '../utils/apiError.js'
import { Canteen } from '../models/cantenn.models.js'

const getData = async(req,res)=>{

    const data = await User.find().select("-password")
    console.log("data", data)
    if(!data){
        throw new ApiError(401,"No data..") 
    }

    return res.status(200).json(
        new ApiResponse(201,data,"Successfully fetch")
    )

}


const getRequestedData = async(req,res) =>{
    const data = await Canteen.find()
    return res.status(200).json(
      new  ApiResponse(201,data,"Data fetched sucessfully")
    )
}

const updateCanteenStatus =async(req,res)=>{
    const {id} = req.params 
    const {status} = req.body 
    const canteen = await Canteen.findById(id)
    if(!canteen){
        throw new ApiError(401, "Invalid request")
    }

    canteen.status=status
    canteen.isActive=status==="APPROVED"

    await canteen.save()

    return res.status(200).json(
        new ApiResponse(201,canteen,"UPdated sucessfull")
    )
}


export {getData, getRequestedData, updateCanteenStatus}
import mongoose from 'mongoose'

const canteenSchema = new mongoose.Schema({
    owner:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    canteenName:{
        type:String,
        required:true
    },
    openingTime:{
        type:String,
        required:true
    },
    closingTime:{
        type:String,
        required:true
    },
    location:{
        type:String,
        required:true
    },
    mobileNumber:{
        type:Number,
        required:true
    },
    description:{
        type:String,
        required:true
    },
    status:{
        type:String,
        enum:["PENDING","APPROVED","REJECTED"],
        default:"PENDING"
    },
    isActive:{
        type:String,
        required:false
    },
}, {timestamps:true})

export const Canteen = mongoose.model("Canteen", canteenSchema)
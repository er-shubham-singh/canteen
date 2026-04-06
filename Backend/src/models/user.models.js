import mongoose from "mongoose"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"

const userSchema = new mongoose.Schema(
{
    firstName:{
        type:String,
        required:true,
    },
    lastName:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true,
        unique:true
    },
    password:{
        type:String,
        required:true
    },
    otp:{
        type:String
    },
    otpExpiry:{
        type:Date
    },
    isEmailVerified:{
        type:Boolean,
        default:false
    },
    role:{
        type:String,
        required:true,
        enum:["USER","ADMIN","CANTEEN"],
        default:"USER"
    },
bookings: [
    { type: mongoose.Schema.Types.ObjectId, ref: "Booking" }
]
},
{
    timestamps:true
})

userSchema.pre("save", async function(){
    if(!this.isModified("password")) return
    this.password = await bcrypt.hash(this.password,10)
})

userSchema.methods.isPasswordCorrect = async function(password){
    return await bcrypt.compare(password,this.password)
}

userSchema.methods.generateAccessToken = function(){
    return jwt.sign(
        {
            _id:this._id,
            email:this.email,
            firstName:this.firstName,
            lastName:this.lastName
        },
        process.env.ACCESS_TOKEN_SECRET,
        {
            expiresIn:process.env.ACCESS_TOKEN_EXPIRE
        }
    )
}

export const User = mongoose.model("User",userSchema)
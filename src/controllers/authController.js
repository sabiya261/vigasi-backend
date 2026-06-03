const crypto=require("crypto");
const jwt=require("jsonwebtoken");
const OTP=require("../models/OTP");
const Registration=require("../models/Registration");
const {sendOTPEmail}=require("../utils/mailer");
const generateOTP=()=>crypto.randomInt(100000,999999).toString();
const sendOTP=async(req,res)=>{
  try{
    const {email}=req.body;
    if(!email) return res.status(400).json({success:false,message:"Email required."});
    const found=await Registration.findOne({email:email.toLowerCase()});
    if(!found) return res.status(404).json({success:false,message:"No registration found."});
    await OTP.deleteMany({email:email.toLowerCase()});
    const otp=generateOTP();
    const mins=Number(process.env.OTP_EXPIRY_MINUTES)||10;
    await OTP.create({email:email.toLowerCase(),otp,expiresAt:new Date(Date.now()+mins*60*1000)});
    await sendOTPEmail(email,otp);
    return res.json({success:true,message:"OTP sent."});
  }catch(err){return res.status(500).json({success:false,message:"Failed."});}
};
const verifyOTP=async(req,res)=>{
  try{
    const {email,otp}=req.body;
    if(!email||!otp) return res.status(400).json({success:false,message:"Email and OTP required."});
    const record=await OTP.findOne({email:email.toLowerCase(),used:false});
    if(!record) return res.status(400).json({success:false,message:"OTP not found."});
    if(new Date()>record.expiresAt){await OTP.deleteOne({_id:record._id});return res.status(400).json({success:false,message:"OTP expired."});}
    if(record.otp!==otp.toString()) return res.status(400).json({success:false,message:"Incorrect OTP."});
    record.used=true;await record.save();
    const regs=await Registration.find({email:email.toLowerCase()}).sort({createdAt:-1});
    const token=jwt.sign({email:email.toLowerCase(),role:"user"},process.env.JWT_SECRET,{expiresIn:"1d"});
    return res.json({success:true,message:"Login successful!",token,registrations:regs});
  }catch(err){return res.status(500).json({success:false,message:"Server error."});}
};
module.exports={sendOTP,verifyOTP};

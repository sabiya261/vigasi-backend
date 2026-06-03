const jwt=require("jsonwebtoken");
const Admin=require("../models/Admin");
const Registration=require("../models/Registration");
const adminLogin=async(req,res)=>{
  try{
    const {email,password}=req.body;
    if(!email||!password) return res.status(400).json({success:false,message:"Email and password required."});
    const admin=await Admin.findOne({email});
    if(!admin||!(await admin.comparePassword(password))) return res.status(401).json({success:false,message:"Invalid credentials."});
    const token=jwt.sign({id:admin._id,email:admin.email},process.env.JWT_SECRET,{expiresIn:"7d"});
    return res.json({success:true,token});
  }catch(err){return res.status(500).json({success:false,message:"Server error."});}
};
const getAllRegistrations=async(req,res)=>{
  try{
    const {page=1,limit=20,eventName,search}=req.query;
    const filter={};
    if(eventName) filter.eventName={$regex:eventName,$options:"i"};
    if(search) filter.$or=[{name:{$regex:search,$options:"i"}},{email:{$regex:search,$options:"i"}},{phone:{$regex:search,$options:"i"}}];
    const total=await Registration.countDocuments(filter);
    const data=await Registration.find(filter).sort({createdAt:-1}).skip((page-1)*limit).limit(Number(limit));
    return res.json({success:true,total,page:Number(page),totalPages:Math.ceil(total/limit),data});
  }catch(err){return res.status(500).json({success:false,message:"Server error."});}
};
const getRegistrationById=async(req,res)=>{
  try{
    const r=await Registration.findById(req.params.id);
    if(!r) return res.status(404).json({success:false,message:"Not found."});
    return res.json({success:true,data:r});
  }catch(err){return res.status(500).json({success:false,message:"Server error."});}
};
const deleteRegistration=async(req,res)=>{
  try{
    const r=await Registration.findByIdAndDelete(req.params.id);
    if(!r) return res.status(404).json({success:false,message:"Not found."});
    return res.json({success:true,message:"Deleted."});
  }catch(err){return res.status(500).json({success:false,message:"Server error."});}
};
const createAdmin=async(req,res)=>{
  try{
    const {email,password,setupKey}=req.body;
    if(setupKey!==process.env.JWT_SECRET) return res.status(403).json({success:false,message:"Invalid setup key."});
    const existing=await Admin.findOne({email});
    if(existing) return res.status(400).json({success:false,message:"Admin already exists."});
    const admin=await Admin.create({email,password});
    return res.status(201).json({success:true,message:"Admin created.",id:admin._id});
  }catch(err){return res.status(500).json({success:false,message:"Server error."});}
};
module.exports={adminLogin,getAllRegistrations,getRegistrationById,deleteRegistration,createAdmin};

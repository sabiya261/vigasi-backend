const jwt=require("jsonwebtoken");
const protect=(req,res,next)=>{
  const h=req.headers.authorization;
  if(!h||!h.startsWith("Bearer ")) return res.status(401).json({success:false,message:"Unauthorized."});
  try{
    const decoded=jwt.verify(h.split(" ")[1],process.env.JWT_SECRET);
    req.admin=decoded;next();
  }catch(err){return res.status(401).json({success:false,message:"Invalid token."});}
};
module.exports={protect};

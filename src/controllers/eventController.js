const Registration = require("../models/Registration");
const {sendRegistrationConfirmationEmail} = require("../utils/mailer");
const registerForEvent = async (req, res) => {
  try {
    const {name,email,phone,eventName,eventDate} = req.body;
    if (!name||!email||!eventName) return res.status(400).json({success:false,message:"name, email, eventName required."});
    const reg = await Registration.create({name,email,phone,eventName,eventDate});
    sendRegistrationConfirmationEmail(email,{name,eventName,eventDate}).catch(e=>console.error(e.message));
    return res.status(201).json({success:true,message:"Registered!",data:reg});
  } catch(err) {
    return res.status(500).json({success:false,message:"Server error."});
  }
};
module.exports = {registerForEvent};

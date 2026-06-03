const express = require("express");
const router = express.Router();
const { registerForEvent } = require("../controllers/eventController");
router.post("/register", registerForEvent);
module.exports = router;

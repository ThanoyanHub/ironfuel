const express = require("express");
const router = express.Router();
const {
  createRequest,
  getMyRequests,
  getAllRequests,
  updateRequestStatus,
} = require("../controllers/requestController");
const { protect, adminOnly } = require("../middleware/auth");
const { validate, requestRules } = require("../utils/validators");

router.use(protect);
router.post("/", createRequest);
router.get("/my", getMyRequests);
router.get("/", adminOnly, getAllRequests);
router.put("/:id", adminOnly, updateRequestStatus);

module.exports = router;

const express = require("express");
const { upload } = require("../middleware/upload");
const { diagnoseCrop } = require("../controllers/diagnoseController");
const { chatbot } = require("../controllers/chatbotController");
const { marketTrends, sellHoldAdvice } = require("../controllers/marketController");
const { translate } = require("../controllers/translateController");
const { fieldContext } = require("../controllers/fieldController");
const { cropRecommendations } = require("../controllers/cropRecController");
const {
  register,
  login,
  verifyOtp,
  resendOtp,
  me,
} = require("../controllers/authController");

const router = express.Router();

router.post("/auth/register", register);
router.post("/auth/login", login);
router.post("/auth/verify-otp", verifyOtp);
router.post("/auth/resend-otp", resendOtp);
router.get("/auth/me", me);

router.post("/diagnose-crop", upload.single("image"), diagnoseCrop);
router.post("/chatbot", chatbot);
router.get("/market-trends", marketTrends);
router.post("/sell-hold-advice", sellHoldAdvice);
router.post("/translate", translate);
router.get("/field-context", fieldContext);
router.get("/crop-recommendations", cropRecommendations);
router.post("/crop-recommendations", cropRecommendations);

module.exports = router;

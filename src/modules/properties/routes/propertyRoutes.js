import express from "express";
import multer from "multer";
import {
    createProperty,
    uploadPropertyFiles,
    getProperties,
    getMyProperties,
    getPropertyById,
    updateProperty,
    deleteProperty,
} from "../propertyController.js";
import { protect, authorize } from "../../../middleware/authMiddleware.js";
import { UserRole } from "../../../models/user.model.js";

const router = express.Router();

// Multer storage for memory (to pass to ImageKit)
const storage = multer.memoryStorage();
const upload = multer({ storage });

// ── Specific Protected Routes ──
router.get("/my", protect, authorize(UserRole.BUILDER, UserRole.SELLER, UserRole.BROKER), getMyProperties);

// ── Public Routes ──
router.get("/", getProperties);
router.get("/:id", getPropertyById);

// ── Protected Builder/Seller Creation/Management ──
router.use(protect);
router.use(authorize(UserRole.BUILDER, UserRole.SELLER));

router.post("/", createProperty);
router.post("/upload", upload.array("files", 10), uploadPropertyFiles);
router.put("/:id", updateProperty);
router.delete("/:id", deleteProperty);

export default router;


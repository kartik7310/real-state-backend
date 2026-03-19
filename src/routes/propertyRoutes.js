import express from "express";
import multer from "multer";
import {
    createProperty,
    updatePropertyStep,
    publishProperty,
    uploadPropertyFiles,
    getProperties,
    getMyProperties,
    getPropertyById,
} from "../controllers/propertyController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";
import { UserRole } from "../models/user.model.js";

const router = express.Router();

// Multer storage for memory (to pass to ImageKit)
const storage = multer.memoryStorage();
const upload = multer({ storage });

// Public Routes
router.get("/", getProperties);
router.get("/:id", getPropertyById);

// Protected Builder Routes
router.use(protect);
router.use(authorize(UserRole.BUILDER));

router.get("/my/all", getMyProperties);
router.post("/", createProperty);
router.put("/:id/step", updatePropertyStep);
router.post("/:id/publish", publishProperty);
router.post("/upload", upload.array("files", 10), uploadPropertyFiles);

export default router;


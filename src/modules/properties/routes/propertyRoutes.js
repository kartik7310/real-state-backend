import express from "express";
import multer from "multer";
import {
    createProperty,
    uploadPropertyFiles,
    getProperties,
    getMyProperties,
    getPropertyById,
} from "../propertyController.js";
import { protect, authorize } from "../../../middleware/authMiddleware.js";
import { UserRole } from "../../../models/user.model.js";

const router = express.Router();

// Multer storage for memory (to pass to ImageKit)
const storage = multer.memoryStorage();
const upload = multer({ storage });

// Public Routes
router.get("/", getProperties);
router.get("/:id", getPropertyById);

// Protected Builder Routes
router.use(protect);
router.use(authorize(UserRole.BUILDER, UserRole.SELLER));

router.get("/my/all", getMyProperties);
router.post("/", createProperty);
router.post("/upload", upload.array("files", 10), uploadPropertyFiles);

export default router;


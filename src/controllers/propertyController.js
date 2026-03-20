
import asyncHandler from "../utils/asyncHandler.js";
import { Property } from "../models/property.model.js";
import logger from "../config/logger.js";
import { uploadToImageKit } from "../utils/uploadfile.js";
import { createPropertySchema } from "../validation-schemas/propertySchema.js";
// ─── Controllers ─────────────────────────────────────────────────────────────

// 1. Create Property (Full submission)
export const createProperty = asyncHandler(async (req, res) => {
    if (!Object.keys(req.body).length) {
        return res.status(400).json({ message: "Request body is empty" });
    }

    const result = createPropertySchema.safeParse(req.body);

    if (!result.success) {
        return res.status(400).json({
            errors: result.error.flatten().fieldErrors,
        });
    }

    const propertyData = {
        ...result.data,
        userId: req.user._id,
    };

    const property = await Property.create(propertyData);

    res.status(201).json({
        message: "Property listing created successfully",
        property: {
            _id: property._id,
            listingType: property.listingType,
            status: property.status,
            createdAt: property.createdAt,
        },
    });
});

// 2. Upload Files
export const uploadPropertyFiles = asyncHandler(async (req, res) => {
    if (!req.files || req.files.length === 0) {
        res.status(400);
        throw new Error("No files provided");
    }

    const results = await Promise.all(req.files.map(uploadToImageKit));

    res.json({
        message: "Files uploaded successfully",
        files: results,
    });
});

// 3. Get all published properties (Public)
export const getProperties = asyncHandler(async (req, res) => {
    const { listingType, city } = req.query;

    const query = { status: "PUBLISHED" };

    if (listingType) query.listingType = listingType;
    if (city) query["location.city"] = new RegExp(city, "i");

    const properties = await Property.find(query).sort({ createdAt: -1 });
    res.json(properties);
});

// 4. Get my properties (Dashboard)
export const getMyProperties = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const properties = await Property.find({ userId: id }).sort({ createdAt: -1 });
    res.json(properties);
});

// 5. Get property by ID
export const getPropertyById = asyncHandler(async (req, res) => {
    const property = await Property.findById(req.params.id).populate("userId", "name email");

    if (!property) {
        res.status(404);
        throw new Error("Property not found");
    }

    res.json(property);
});
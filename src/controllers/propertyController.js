
import asyncHandler from "../utils/asyncHandler.js";
import { Property } from "../models/property.model.js";
import logger from "../config/logger.js";
import { uploadToImageKit } from "../utils/uploadfile.js";
import { validateStep } from "../utils/stepValidator.js";
import { applyStepData } from "../utils/applyStepData.js";

// ─── Controllers ─────────────────────────────────────────────────────────────

// 1. Create Property (Step 0 — init draft)
export const createProperty = asyncHandler(async (req, res) => {
    const { listingType } = req.body;

    if (!listingType) {
        res.status(400);
        throw new Error("Listing type is required");
    }

    const property = await Property.create({
        builderId: req.user._id,
        listingType,
        status: "DRAFT",
        currentStep: 1,
    });

    res.status(201).json({
        message: "Property draft created",
        propertyId: property._id,
        currentStep: property.currentStep,
        listingType: property.listingType,
        status: property.status,
    });
});

// 2. Update Step
export const updatePropertyStep = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { step, data } = req.body;

    const property = await Property.findById(id);

    if (!property) {
        res.status(404);
        throw new Error("Property not found");
    }

    if (property.builderId.toString() !== req.user._id.toString()) {
        res.status(403);
        throw new Error("Only the owner can update this property");
    }

    if (property.status === "PUBLISHED") {
        res.status(400);
        throw new Error("Cannot update a published property");
    }

    // Prevent skipping steps
    if (step > property.currentStep + 1) {
        res.status(400);
        throw new Error(`Please complete step ${property.currentStep + 1} first`);
    }

    // Validate step data
    const errors = validateStep(property.listingType, step, data);
    if (errors.length > 0) {
        res.status(400);
        throw new Error(errors.join(", "));
    }

    // Apply data to correct fields
    applyStepData(property, step, data);

    // Move step forward (never backward)
    property.currentStep = Math.max(property.currentStep, step);

    await property.save();

    res.json({
        message: `Step ${step} updated successfully`,
        currentStep: property.currentStep,
    });
});

// 3. Upload Files (returns URLs — frontend passes them in the media step)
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

// 4. Publish Property
export const publishProperty = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const property = await Property.findById(id);

    if (!property) {
        res.status(404);
        throw new Error("Property not found");
    }

    if (property.builderId.toString() !== req.user._id.toString()) {
        res.status(403);
        throw new Error("Only the owner can publish this property");
    }

    // Final validation before publishing
    const errors = [];
    if (!property.location?.city) errors.push("Location is missing");
    if (!property.pricing?.startingPrice && !property.pricing?.expectedPrice)
        errors.push("Pricing is missing");
    if (property.listingType === "RESIDENTIAL" && !property.residential?.propertyTitle)
        errors.push("Residential details are missing");
    if (property.listingType === "COMMERCIAL" && !property.commercial?.propertyCategory)
        errors.push("Commercial details are missing");

    if (errors.length > 0) {
        res.status(400);
        throw new Error(`Validation failed: ${errors.join(", ")}`);
    }

    property.status = "PUBLISHED";
    await property.save();

    res.json({
        message: "Property published successfully",
        status: property.status,
    });
});

// 5. Get all published properties (Public)
export const getProperties = asyncHandler(async (req, res) => {
    const { listingType, city } = req.query;

    const query = { status: "PUBLISHED" };

    if (listingType) query.listingType = listingType;
    if (city) query["location.city"] = new RegExp(city, "i");

    const properties = await Property.find(query).sort({ createdAt: -1 });
    res.json(properties);
});

// 6. Get my properties (Dashboard)
export const getMyProperties = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const properties = await Property.find({ builderId: id }).sort({ createdAt: -1 });
    res.json(properties);
});

// 7. Get property by ID
export const getPropertyById = asyncHandler(async (req, res) => {
    const property = await Property.findById(req.params.id).populate("builderId", "name email");

    if (!property) {
        res.status(404);
        throw new Error("Property not found");
    }

    res.json(property);
});
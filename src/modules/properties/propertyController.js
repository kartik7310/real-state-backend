
import asyncHandler from "../../utils/asyncHandler.js";
import { Property } from "../../models/property.model.js";
import Lead from "../../models/lead.model.js";
import logger from "../../config/logger.js";
import { uploadToImageKit } from "../../utils/uploadfile.js";
import { createPropertySchema } from "../../validation-schemas/propertySchema.js";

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
        createdBy: req.user._id,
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


export const getProperties = asyncHandler(async (req, res) => {
    const {
        listingType,
        city,
        locality,
        bhk,
        propertyType,
        category,
        purpose,
        minPrice,
        maxPrice,
        minArea,
        maxArea,
        sort = "newest",
        page = 1,
        limit = 30
    } = req.query;

    const query = { status: { $in: ["LIVE", "PUBLISHED"] } };

    // Basic Filters
    if (listingType) query.listingType = listingType;
    if (city) query["location.city"] = new RegExp(city, "i");
    if (locality) query["location.locality"] = new RegExp(locality, "i");

    // Residential Filters
    if (bhk) query["residential.bhkType"] = bhk;
    if (propertyType) query["residential.propertyType"] = propertyType;

    // Commercial Filters
    if (category) query["commercial.propertyCategory"] = category;
    if (purpose) query["commercial.propertyPurpose"] = purpose;

    // Price Filter
    if (minPrice || maxPrice) {
        query.$and = query.$and || [];
        query.$and.push({
            $or: [
                { "pricing.expectedPrice": { $gte: Number(minPrice) || 0, $lte: Number(maxPrice) || 999999999 } },
                { "pricing.startingPrice": { $gte: Number(minPrice) || 0, $lte: Number(maxPrice) || 999999999 } }
            ]
        });
    }

    // Area Filter
    if (minArea || maxArea) {
        query.$and = query.$and || [];
        query.$and.push({
            $or: [
                { "residential.carpetArea": { $gte: Number(minArea) || 0, $lte: Number(maxArea) || 999999999 } },
                { "commercial.carpetArea": { $gte: Number(minArea) || 0, $lte: Number(maxArea) || 999999999 } }
            ]
        });
    }

    // Sorting
    let sortOption = { createdAt: -1 };
    if (sort === "price_asc") sortOption = { "pricing.expectedPrice": 1, "pricing.startingPrice": 1 };
    if (sort === "price_desc") sortOption = { "pricing.expectedPrice": -1, "pricing.startingPrice": -1 };

    // Pagination
    const skip = (Number(page) - 1) * Number(limit);

    const [properties, total] = await Promise.all([
        Property.find(query)
            .populate("createdBy", "name email phone")
            .sort(sortOption)
            .skip(skip)
            .limit(Number(limit)),
        Property.countDocuments(query)
    ]);

    res.json({
        total,
        page: Number(page),
        totalPages: Math.ceil(total / limit),
        results: properties
    });
});


// 4. Get my properties (Dashboard)
export const getMyProperties = asyncHandler(async (req, res) => {
    const properties = await Property.find({ createdBy: req.user._id }).sort({ createdAt: -1 });

    const propertiesWithLeads = await Promise.all(
        properties.map(async (property) => {
            const leadsCount = await Lead.countDocuments({ propertyId: property._id });
            return {
                ...property.toObject(),
                leadsCount
            };
        })
    );

    res.json(propertiesWithLeads);
});

// 5. Update Property
export const updateProperty = asyncHandler(async (req, res) => {
    const property = await Property.findById(req.params.id);

    if (!property) {
        res.status(404);
        throw new Error("Property not found");
    }

    // Check ownership
    if (property.createdBy.toString() !== req.user._id.toString()) {
        res.status(403);
        throw new Error("Not authorized to update this property");
    }

    const updatedProperty = await Property.findByIdAndUpdate(
        req.params.id,
        { $set: req.body },
        { new: true, runValidators: true }
    );

    res.json(updatedProperty);
});

// 6. Delete Property
export const deleteProperty = asyncHandler(async (req, res) => {
    const property = await Property.findById(req.params.id);

    if (!property) {
        res.status(404);
        throw new Error("Property not found");
    }

    // Check ownership
    if (property.createdBy.toString() !== req.user._id.toString()) {
        res.status(403);
        throw new Error("Not authorized to delete this property");
    }

    await Property.findByIdAndDelete(req.params.id);

    res.json({ message: "Property removed successfully" });
});

// 7. Get property by ID
export const getPropertyById = asyncHandler(async (req, res) => {
    const property = await Property.findById(req.params.id).populate("createdBy", "name email");

    if (!property) {
        res.status(404);
        throw new Error("Property not found");
    }

    res.json(property);
});


import Lead from "../models/lead.model.js";
import { Property } from "../models/property.model.js";
import asyncHandler from "../utils/asyncHandler.js";

// @desc Create a new lead
// @route POST /api/leads
// @access Public
export const createLead = asyncHandler(async (req, res) => {
    const { propertyId, buyerName, buyerMobile, message } = req.body;

    if (!propertyId || !buyerName || !buyerMobile) {
        res.status(400);
        throw new Error("Please provide property details and buyer information");
    }

    // Find the property to get the ownerId
    const property = await Property.findById(propertyId);
    if (!property) {
        res.status(404);
        throw new Error("Property not found");
    }

    const lead = await Lead.create({
        propertyId,
        ownerId: property.createdBy,
        buyerName,
        buyerMobile,
        message,
    });

    res.status(201).json({
        success: true,
        message: "Your query has been sent to the property owner.",
        data: lead,
    });
});

// @desc Get leads for the logged in owner
// @route GET /api/leads
// @access Private
export const getLeads = asyncHandler(async (req, res) => {
    const { status } = req.query;
    let query = { ownerId: req.user._id };

    if (status && status !== "All") {
        query.status = status;
    }

    const leads = await Lead.find(query)
        .populate("propertyId", "title residential.propertyTitle location.projectName")
        .sort({ createdAt: -1 });

    res.status(200).json({
        success: true,
        count: leads.length,
        data: leads.map(lead => ({
            _id: lead._id,
            buyerName: lead.buyerName,
            buyerMobile: lead.buyerMobile,
            message: lead.message,
            status: lead.status,
            propertyTitle: lead.propertyId?.residential?.propertyTitle || lead.propertyId?.location?.projectName || lead.propertyId?.title || "N/A",
            createdAt: lead.createdAt,
        })),
    });
});

// @desc Update lead status
// @route PATCH /api/leads/:id/status
// @access Private
export const updateLeadStatus = asyncHandler(async (req, res) => {
    const { status } = req.body;
    const { id } = req.params;

    if (!status) {
        res.status(400);
        throw new Error("Please provide a status");
    }

    const lead = await Lead.findById(id);

    if (!lead) {
        res.status(404);
        throw new Error("Lead not found");
    }

    // Check if the buyer is the owner (should be property creator)
    if (lead.ownerId.toString() !== req.user._id.toString()) {
        res.status(403);
        throw new Error("Not authorized to update this lead");
    }

    lead.status = status;
    await lead.save();

    res.status(200).json({
        success: true,
        message: "Status updated successfully",
        data: lead,
    });
});

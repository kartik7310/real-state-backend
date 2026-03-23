import asyncHandler from "../../../utils/asyncHandler.js";
import { Property } from "../../../models/property.model.js";
import { User } from "../../../models/user.model.js";
import logger from "../../../config/logger.js";

export const adminDashboard = asyncHandler(async (req, res) => {
    const [
        totalUsers,
        totalBuilders,
        totalSellers,
        totalBuyers,
        totalProperties,
        listingTypeAnalytics,
        bhkAnalytics
    ] = await Promise.all([

        User.countDocuments(),

        User.countDocuments({ role: "BUILDER" }),

        User.countDocuments({ role: "SELLER" }),

        User.countDocuments({ role: "BUYER" }),

        Property.countDocuments(),

        // Commercial vs Residential
        Property.aggregate([
            {
                $group: {
                    _id: "$listingType",
                    count: { $sum: 1 }
                }
            },
            {
                $project: {
                    type: "$_id",
                    count: 1,
                    _id: 0
                }
            }
        ]),

        // BHK Analytics
        Property.aggregate([
            {
                $match: {
                    listingType: "RESIDENTIAL",
                    "residential.bhkType": { $exists: true, $ne: null }
                }
            },
            {
                $group: {
                    _id: "$residential.bhkType",
                    count: { $sum: 1 }
                }
            },
            {
                $project: {
                    bhk: "$_id",
                    count: 1,
                    _id: 0
                }
            },
            {
                $sort: { count: -1 }
            }
        ])
    ]);

    res.status(200).json({
        success: true,
        data: {
            summary: {
                totalUsers,
                totalBuilders,
                totalSellers,
                totalBuyers,
                totalProperties
            },
            listingTypeAnalytics,
            bhkAnalytics
        }
    });
});
export const getMonthlyListing = asyncHandler(async (req, res) => {
    const data = await Property.aggregate([
        {
            $group: {
                _id: {
                    month: { $month: "$createdAt" }
                },
                count: { $sum: 1 }
            }
        },
        {
            $sort: { "_id.month": 1 }
        }
    ]);

    res.json(data);
});
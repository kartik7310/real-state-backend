import { z } from "zod";

export const locationSchema = z.object({
    projectName: z.string().optional(),
    address: z.string().min(5),
    city: z.string().min(2),
    locality: z.string().optional(),
    landmark: z.string().optional(),
    pincode: z.string().regex(/^\d{6}$/).optional(),
    // googleMapLink: z.string().url().optional(),
});

export const residentialSchema = z.object({
    propertyTitle: z.string().min(3),
    builderName: z.string().optional(),

    propertyType: z.enum([
        "APARTMENT",
        "VILLA",
        "BUILDER_FLOOR",
        "PLOT",
        "PENTHOUSE",
    ]),

    bhkType: z.enum(["1BHK", "2BHK", "3BHK", "4BHK+"]),

    carpetArea: z.number().positive(),

    possessionStatus: z.enum([
        "READY_TO_MOVE",
        "UNDER_CONSTRUCTION",
        "NEW_LAUNCH",
    ]),

    amenities: z.array(z.string()).optional(),
});

export const commercialSchema = z.object({
    propertyPurpose: z.enum(["SELL", "RENT_LEASE"]),

    userType: z.enum(["OWNER", "BROKER", "BUILDER"]),

    propertyCategory: z.enum([
        "OFFICE_SPACE",
        "CO_WORKING_OFFICE",
        "IT_OFFICE",
        "COMMERCIAL_OFFICE_FLOOR",
    ]),

    carpetArea: z.number().positive(),

    builtUpArea: z.number().optional(),

    floorNumber: z.number().int().nonnegative(),
});

export const pricingSchema = z.object({
    expectedPrice: z.number().positive().optional(),
    startingPrice: z.number().positive().optional(),
    maintenance: z.number().optional(),
});

export const createPropertySchema = z.object({
    listingType: z.enum(["RESIDENTIAL", "COMMERCIAL"]),
    status: z.enum(["DRAFT", "PUBLISHED"]).optional(),

    location: locationSchema,

    pricing: pricingSchema.optional(),

    residential: residentialSchema.optional(),
    commercial: commercialSchema.optional(),
})
    .superRefine((data, ctx) => {
        if (data.listingType === "RESIDENTIAL") {
            if (!data.residential) {
                ctx.addIssue({
                    code: "custom",
                    message: "Residential data is required",
                    path: ["residential"],
                });
            }
        }

        if (data.listingType === "COMMERCIAL") {
            if (!data.commercial) {
                ctx.addIssue({
                    code: "custom",
                    message: "Commercial data is required",
                    path: ["commercial"],
                });
            }
        }
    });
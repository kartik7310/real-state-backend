export const validateStep = (listingType, step, data) => {
    const errors = [];

    if (listingType === "RESIDENTIAL") {
        if (step === 1) {
            if (!data.propertyTitle) errors.push("Property title is required");
            if (!data.propertyType) errors.push("Property type is required");
            if (!data.bhkType) errors.push("BHK type is required");
            if (!data.possessionStatus) errors.push("Possession status is required");
        }
        if (step === 2) {
            if (!data.city) errors.push("City is required");
            if (!data.address) errors.push("Address is required");
        }
        if (step === 5) {
            if (!data.startingPrice) errors.push("Starting price is required");
        }
    }

    if (listingType === "COMMERCIAL") {
        if (step === 1) {
            if (!data.propertyPurpose) errors.push("Property purpose is required");
            if (!data.propertyCategory) errors.push("Property category is required");
            if (!data.city) errors.push("City is required");
            if (!data.address) errors.push("Address is required");
        }
        if (step === 2) {
            if (!data.officeType) errors.push("Office type is required");
            if (!data.carpetArea) errors.push("Carpet area is required");
        }
        if (step === 3) {
            if (!data.expectedPrice) errors.push("Expected price is required");
        }
    }

    return errors;
};


export const applyStepData = (property, step, data) => {
    if (property.listingType === "RESIDENTIAL") {
        switch (step) {
            case 1:
                property.residential = { ...property.residential, ...data };
                break;
            case 2:
                property.location = { ...property.location, ...data };
                break;
            case 3:
                if (data.media) property.media = data.media;
                if (data.liveMeeting) property.liveMeeting = data.liveMeeting;
                break;
            case 4:
                property.residential = {
                    ...property.residential,
                    amenities: data.amenities ?? property.residential?.amenities,
                    amenityImages: data.amenityImages ?? property.residential?.amenityImages,
                    amenitiesDescription: data.description ?? property.residential?.amenitiesDescription,
                };
                break;
            case 5:
                property.pricing = { ...property.pricing, ...data };
                break;
            case 6:
                // Review step — no data to save
                break;
        }
    }

    if (property.listingType === "COMMERCIAL") {
        switch (step) {
            case 1: {
                // Split commercial fields and location fields explicitly
                const { propertyPurpose, userType, propertyCategory, ...locationData } = data;
                property.commercial = { ...property.commercial, propertyPurpose, userType, propertyCategory };
                property.location = { ...property.location, ...locationData };
                break;
            }
            case 2:
                property.commercial = { ...property.commercial, ...data };
                break;
            case 3:
                property.commercial = {
                    ...property.commercial,
                    amenities: data.amenities ?? property.commercial?.amenities,
                };
                property.pricing = { ...property.pricing, ...data };
                break;
            case 4:
                // Review step — no data to save
                break;
        }
    }
};

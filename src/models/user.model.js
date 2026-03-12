import mongoose from "mongoose";

const { Schema } = mongoose;

const UserRole = {
    SUPER_ADMIN: "SUPER_ADMIN",
    SELLER: "SELLER",
    BUYER: "BUYER",
    BUILDER: "BUILDER",
};

const UserSchema = new Schema(
    {
        name: {
            type: String,
            trim: true,
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            index: true,
        },

        password: {
            type: String,
            select: false,
        },

        role: {
            type: String,
            enum: Object.values(UserRole),
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

const User = mongoose.model("User", UserSchema);

export { User, UserRole };
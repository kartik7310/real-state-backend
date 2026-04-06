import mongoose from "mongoose";

const { Schema } = mongoose;

const UserRole = {
    SUPER_ADMIN: "SUPER_ADMIN",
    SELLER: "SELLER",
    BUYER: "BUYER",
    BROKER: "BROKER",
    BUILDER: "BUILDER",

};

const UserStatus = {
    PENDING: "PENDING",
    APPROVED: "APPROVED",
    REJECTED: "REJECTED",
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


        status: {
            type: String,
            enum: Object.values(UserStatus),
            default: UserStatus.PENDING,
            index: true,
        },

        isEmailVerified: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
);

const User = mongoose.model("User", UserSchema);

export { User, UserRole, UserStatus };
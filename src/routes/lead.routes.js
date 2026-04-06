import express from "express";
import { createLead, getLeads, updateLeadStatus } from "../controllers/lead.controller.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.route("/")
    .post(createLead)
    .get(protect, getLeads);

router.route("/:id/status")
    .patch(protect, updateLeadStatus);

export default router;

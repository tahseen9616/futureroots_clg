import express from "express";
import supportController from "../controllers/support/support";

const router = express.Router();

// Public route for submitting contact messages
router.post("/contact", supportController.submitMessage);

// Potentially protected route to view messages
router.get("/messages", supportController.getAllMessages);

export default router;

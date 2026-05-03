import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const supportController = {
  async submitMessage(req, res) {
    try {
      const { name, email, subject, message } = req.body;
      console.log("📨 Contact saved to DB for:", email);

      if (!name || !email || !message) {
        return res.status(400).json({
          success: false,
          message: "Please provide name, email, and message.",
        });
      }

      // We only save to database now. Email is handled by frontend (EmailJS).
      const newMessage = await prisma.supportMessage.create({
        data: {
          name,
          email,
          subject: subject || "No Subject",
          message,
        },
      });

      res.status(201).json({
        success: true,
        message: "Message received and logged in database.",
        data: newMessage,
      });
    } catch (error) {
      console.error("Support Error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to process message.",
      });
    }
  },

  async getAllMessages(req, res) {
    try {
      const messages = await prisma.supportMessage.findMany({
        orderBy: { createdAt: "desc" },
      });
      res.json({ success: true, data: messages });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
};

export default supportController;

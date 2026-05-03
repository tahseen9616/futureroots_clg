import { PrismaClient } from "@prisma/client";
import createError from "http-errors";
import { customResponse } from "../../../utils/Response";

const prisma = new PrismaClient();

const meetController = {
  // student to book their meeting with the mentor he wants
  async bookMeeting(req, res, next) {
    try {
      const { guestId, notes } = req.body;
      const hostId = req.user.id;
      const dates = req.body.dates;

      const host = await prisma.user.findFirst({
        where: {
          id: hostId,
        },
      });

      if (!host) {
        return res.json(customResponse(400, "Host user not found"));
      }

      if (host.role !== "student" && host.role !== "mentor") {
        return res.status(403).json(customResponse(403, "Only students or mentors can book meetings."));
      }

      if (!dates || !Array.isArray(dates) || dates.length === 0) {
        return res.status(400).json(customResponse(400, "At least one date is required."));
      }

      const meeting = await prisma.meeting.create({
        data: {
          hostId: hostId,
          guestId: guestId,
          status: "requested",
          notes: notes,
          dates: {
            create: dates.map((date) => ({
              date: new Date(date),
            })),
          },
        },
      });
      res.json({
        success: true,
        message: meeting,
      });
    } catch (err) {
      console.log(err);
      res.status(500).json({
        message: err.message,
      });
    }
  },

  async confirmMeeting(req, res, next) {
    try {
      const meetingId = req.body.meetingId;
      const mentorId = req.user.id;
      const meeting = await prisma.meeting.findFirst({
        where: {
          id: meetingId,
          guestId: mentorId,
        },
      });
      if (!meeting) {
        return res
          .status(404)
          .json({ error: "Meeting not found or not pending." });
      }

      const updatedMeeting = await prisma.meeting.update({
        where: {
          id: meetingId,
        },
        data: {
          status: "confirmed",
          link: req.body.link,
        },
      });

      res.json(updatedMeeting);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Internal server error" });
    }
  },

  // for mentor to see the meetings he needs to attend
  async getMeetings(req, res, next) {
    try {
      const userId = req.user.id;
      const mentor = await prisma.user.findFirst({
        where: {
          id: userId,
        },
      });
      if (mentor && mentor.role === "mentor") {
        const meetings = await prisma.meeting.findMany({
          where: {
            guestId: userId,
          },
          include: {
            host: true,
            dates: true,
          },
        });
        res.json({
          success: true,
          message: meetings,
        });
      } else {
        res.json({ message: "no meetings found" });
      }
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: err.message });
    }
  },

  // for the student to see the booked meetings
  async showbookedMeetings(req, res, next) {
    try {
      const userId = req.user.id;
      const user = await prisma.user.findFirst({
        where: {
          id: userId,
        },
      });
      if (user) {
        const meeting = await prisma.meeting.findMany({
          where: {
            hostId: userId,
          },
          include: {
            dates: true,
            guest: {
              select: {
                name: true,
                email: true,
                phonenumber: true,
              },
            },
          },
        });
        if (meeting) {
          res.json({
            success: true,
            message: meeting,
          });
        } else {
          res.json({ message: "no bookings yet" });
        }
      } else {
        res.status(404).json({ message: "User not found" });
      }
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  // get all the mentors
  async getmentorsinfo(req, res, next) {
    try {
      const mentors = await prisma.user.findMany({
        where: {
          role: "mentor",
        },
      });
      res.json({ message: mentors });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  // student to delete/cancel their meeting request
  async deleteMeeting(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const meeting = await prisma.meeting.findFirst({
        where: {
          id: id,
          OR: [
            { hostId: userId },
            { guestId: userId }
          ]
        },
      });

      if (!meeting) {
        return res.status(404).json(customResponse(404, "Meeting not found or you don't have permission to cancel it."));
      }

      // Delete associated dates first due to foreign key constraint
      await prisma.date.deleteMany({
        where: {
          meetingId: id,
        },
      });

      await prisma.meeting.delete({
        where: {
          id: id,
        },
      });

      res.json({
        success: true,
        message: "Meeting deleted successfully",
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: err.message });
    }
  },
};
export default meetController;

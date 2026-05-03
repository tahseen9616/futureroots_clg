import { PrismaClient } from "@prisma/client";
import createError from "http-errors";
import bcrypt from "bcrypt";
import { customResponse } from "../../../utils/Response";

const prisma = new PrismaClient();

const userController = {
  async getAllQuestionandAnswer(req, res, next) {
    try {
      const searchText = req.query.searchText || "";
      const questions = await prisma.question.findMany({
        where: {
          text: {
            contains: searchText,
          },
        },
        include: {
          answers: {
            include: {
              owner: true,
            },
          },
          User: true,
        },
      });

      if (questions.length === 0) {
        return res.json({
          success: true,
          message: [],
        });
      }

      res.json({
        success: true,
        message: questions,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: err.message });
    }
  },

  async getQuestionOfUser(req, res, next) {
    try {
      const userId = req.user.id;
      const user = await prisma.user.findFirst({
        where: {
          id: userId,
        },
      });
      if (user) {
        // fetch all the questions along with their answers
        const questions = await prisma.question.findMany({
          where: {
            userId: userId,
          },
          include: {
            answers: {
              include: {
                owner: true,
              },
            },
          },
        });
        if (questions) {
          res.json({
            success: true,
            message: questions,
          });
        } else {
          res.json({
            success: true,
            message: "no question found",
          });
        }
      } else {
        res.status(404).json({ message: "User not found" });
      }
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: err.message });
    }
  },

  async deleteQuestion(req, res, next) {
    try {
      const userId = req.user.id;

      if (!userId) {
        return res.json({
          message: "User ID is missing or undefined in req.user",
        });
      }

      const user = await prisma.user.findFirst({
        where: {
          id: userId,
        },
      });

      if (!user) {
        return res.json({
          message: "User does not exist",
        });
      }

      const question = await prisma.question.findFirst({
        where: {
          id: parseInt(req.params.id),
        },
      });

      if (!question) {
        return res.json({
          message: "Question does not exist",
        });
      }

      if (question.userId !== userId) {
        return res.json({
          message: "Not the owner of this question",
        });
      }

      // Delete related answers first
      await prisma.answer.deleteMany({
        where: {
          questionId: parseInt(req.params.id),
        },
      });

      await prisma.question.delete({
        where: {
          id: parseInt(req.params.id),
        },
      });

      res.json({
        success: true,
        message: "Question deleted successfully",
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: err.message });
    }
  },

  async createQuestion(req, res, next) {
    try {
      const { text } = req.body;

      if (!text) {
        return res.status(400).json({ error: "Text field is required." });
      }

      const question = await prisma.question.create({
        data: {
          text: text,
          userId: req.user.id,
        },
      });

      res.status(201).json({
        success: true,
        question,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: err.message });
    }
  },

  async answerQuestion(req, res, next) {
    try {
      const { text } = req.body;
      const { questionId } = req.body;
      const userId = req.user.id;

      if (!text) {
        return res.status(400).json({ error: "Text field is required." });
      }

      const existingQuestion = await prisma.question.findUnique({
        where: {
          id: parseInt(questionId),
        },
      });

      if (!existingQuestion) {
        return res.status(404).json({ error: "Question not found." });
      }

      const answer = await prisma.answer.create({
        data: {
          text: text,
          questionId: parseInt(questionId),
          userId: userId,
        },
      });

      res.status(201).json({
        success: true,
        answer,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: err.message });
    }
  },

  async userDetails(req, res, next) {
    try {
      let user;
      user = await prisma.user.findFirst({
        where: {
          id: req.user.id,
        },
      });
      res.json(customResponse(200, user));
    } catch (err) {
      res.json(customResponse(400, err.message));
      console.log(err, "err");
    }
  },

  async updateProfile(req, res, next) {
    try {
      const userId = req.user.id;
      const { name, classname, phonenumber, password } = req.body;
      const updateData = {};

      if (name) updateData.name = name;
      if (classname) {
        updateData.classname = classname.trim();
        if (updateData.classname === "10") {
          updateData.classname = "Class 10";
        }
      }
      if (phonenumber) updateData.phonenumber = phonenumber;

      if (password) {
        const salt = await bcrypt.genSalt(10);
        updateData.password = await bcrypt.hash(password, salt);
      }

      const updatedUser = await prisma.user.update({
        where: {
          id: userId,
        },
        data: updateData,
      });

      // Remove password from response
      delete updatedUser.password;

      res.json({
        success: true,
        message: "Profile updated successfully",
        user: updatedUser,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: err.message });
    }
  },

  async getLeaderboard(req, res, next) {
    try {
      const students = await prisma.user.findMany({
        where: { role: "student" },
        include: {
          submissions: {
            select: { score: true }
          }
        }
      });

      const leaderboard = students.map(student => {
        const totalScore = student.submissions.reduce((sum, sub) => sum + (sub.score || 0), 0);
        const avgScore = student.submissions.length > 0 
          ? (totalScore / student.submissions.length).toFixed(2) 
          : 0;
        
        return {
          id: student.id,
          name: student.name,
          classname: student.classname,
          avgScore: parseFloat(avgScore),
          testCount: student.submissions.length
        };
      });

      leaderboard.sort((a, b) => b.avgScore - a.avgScore);

      res.json({
        success: true,
        message: leaderboard
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ success: false, message: error.message });
    }
  },
  async getStudentStats(req, res, next) {
    try {
      const studentId = req.user.id;
      const student = await prisma.user.findUnique({
        where: { id: studentId },
        include: {
          submissions: {
            include: {
              test: {
                include: {
                  subject: true
                }
              }
            },
            orderBy: { createdAt: "desc" }
          }
        }
      });

      if (!student) {
        return res.status(404).json({ success: false, message: "Student not found" });
      }

      const totalScore = student.submissions.reduce((sum, sub) => sum + (sub.score || 0), 0);
      const avgScore = student.submissions.length > 0 
        ? (totalScore / student.submissions.length).toFixed(2) 
        : 0;

      res.json({
        success: true,
        message: {
          name: student.name,
          classname: student.classname,
          avgScore: parseFloat(avgScore),
          totalTests: student.submissions.length,
          submissions: student.submissions
        }
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ success: false, message: error.message });
    }
  },
};
export default userController;

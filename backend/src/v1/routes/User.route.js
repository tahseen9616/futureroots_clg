import express from "express";
import {
  meetController,
  userController,
  testController,
  courseController,
  virtualMentor,
} from "../controllers";
import authMiddleware from "../middlewares/Auth.middleware";
//import testController from "../controllers/test/test";

const router = express.Router();

router.post("/create-test", authMiddleware, testController.createTest);
router.post("/create-course", authMiddleware, courseController.creatCourse);
router.get(
  "/get-test",
  authMiddleware,
  testController.getAllTestsCreatedByUser
);

router.delete("/delete-test", authMiddleware, testController.deleteTest);
router.get("/get-my-test", authMiddleware, testController.getUserTestByClass);
router.post("/submit-test", authMiddleware, testController.submitTest);
router.get("/test-submissions/:testId", authMiddleware, testController.getTestSubmissions);
router.get("/user-details", authMiddleware, userController.userDetails);
router.put("/update-profile", authMiddleware, userController.updateProfile);
router.post("/book-meeting", authMiddleware, meetController.bookMeeting);
router.get("/get-meetings", authMiddleware, meetController.getMeetings);
router.get("/my-meetings", authMiddleware, meetController.showbookedMeetings);
router.delete("/delete-meeting/:id", authMiddleware, meetController.deleteMeeting);
router.get("/mentors", authMiddleware, meetController.getmentorsinfo);
router.post("/confirm-meeting", authMiddleware, meetController.confirmMeeting);
router.post("/create-question", authMiddleware, userController.createQuestion);
router.post("/answer-question", authMiddleware, userController.answerQuestion);
router.get("/user-questions", authMiddleware, userController.getQuestionOfUser);
router.get("/get-allquestions", userController.getAllQuestionandAnswer);
router.get("/leaderboard", authMiddleware, userController.getLeaderboard);
router.delete(
  "/delete-question/:id",
  authMiddleware,
  userController.deleteQuestion
);
router.get("/get-course", authMiddleware, courseController.getcourse);
router.get("/get-mentor-courses", authMiddleware, courseController.getMentorCourses);
router.put("/update-course", authMiddleware, courseController.updateCourse);

router.post("/open-ai", authMiddleware, virtualMentor.openAianswer);
router.get("/get-stats", authMiddleware, userController.getStudentStats);

export default router;

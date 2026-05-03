import { PrismaClient } from "@prisma/client";
import { customResponse } from "../../../utils/Response";

const prisma = new PrismaClient();

const courseController = {
  async creatCourse(req, res, next) {
    try {
      let { name, classname, description, img, fileUrl } = req.body;

      if (classname) {
        classname = classname.trim();
        if (!classname.toLowerCase().startsWith("class")) {
          classname = `Class ${classname}`;
        }
        classname = classname.charAt(0).toUpperCase() + classname.slice(1);
      }

      // Find the class by name
      let classRecord = await prisma.class.findFirst({
        where: {
          name: {
            equals: classname,
            mode: "insensitive",
          },
        },
      });

      // If the class doesn't exist, create it
      if (!classRecord) {
        classRecord = await prisma.class.create({
          data: {
            name: classname,
          },
        });
      }

      // Create the course
      const newCourse = await prisma.course.create({
        data: {
          name: name,
          description: description,
          img: img,
          fileUrl: fileUrl,
          classId: classRecord.id,
          userId: req.user.id,
        },
      });

      res.status(201).json(newCourse);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  },
  async getcourse(req, res, next) {
    try {
      if (!req.user) {
        return res.json(
          customResponse(403, "Access denied. User is not authenticated.")
        );
      }
      console.log("Parameters from URL:", req.query);

      const { classname } = req.query;
      const findclassId = await prisma.class.findFirst({
        where: {
          name: {
            equals: classname,
            mode: "insensitive",
          },
        },
      });

      if (!findclassId) {
        // Class not found, return an empty array as a message
        return res.status(200).json({
          success: true,
          message: [],
        });
      }

      const courses = await prisma.course.findMany({
        where: {
          classId: findclassId.id,
        },
      });

      if (courses.length === 0) {
        return res.status(200).json({
          success: true,
          message: [],
        });
      }

      res.json(customResponse(200, courses));
    } catch (err) {
      res.status(500).json(customResponse(500, "Internal server error"));
      console.error(err);
    }
  },
  async getMentorCourses(req, res, next) {
    try {
      const courses = await prisma.course.findMany({
        where: {
          userId: req.user.id,
        },
        include: {
          class: true,
        },
        orderBy: {
          class: {
            name: "asc",
          },
        },
      });

      res.json(customResponse(200, courses));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  },
  async updateCourse(req, res, next) {
    try {
      const { id } = req.query;
      let { name, classname, description, img, fileUrl } = req.body;

      const course = await prisma.course.findUnique({
        where: { id },
      });

      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }

      if (course.userId !== req.user.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      const updateData = {};
      if (name) updateData.name = name;
      if (description) updateData.description = description;
      if (img) updateData.img = img;
      if (fileUrl) updateData.fileUrl = fileUrl;

      if (classname) {
        classname = classname.trim();
        if (classname === "10") classname = "Class 10";

        let classRecord = await prisma.class.findFirst({
          where: { name: { equals: classname, mode: "insensitive" } },
        });

        if (!classRecord) {
          classRecord = await prisma.class.create({
            data: { name: classname },
          });
        }
        updateData.classId = classRecord.id;
      }

      const updatedCourse = await prisma.course.update({
        where: { id },
        data: updateData,
      });

      res.json(customResponse(200, updatedCourse));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  },
};

export default courseController;

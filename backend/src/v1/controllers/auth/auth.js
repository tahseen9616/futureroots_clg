import jwt from "jsonwebtoken";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import createError from "http-errors";
import { customResponse } from "../../../utils/Response";

const prisma = new PrismaClient();
const loginController = {
  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      let user;
      try {
        user = await prisma.user.findUniqueOrThrow({
          where: {
            email,
          },
        });
      } catch (e) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      if (!user) {
        return next(createError.Unauthorized("Verify your Credentials"));
      }
      const isPasswordMatch = await bcrypt.compare(password, user.password);
      if (!isPasswordMatch) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // generating jwt tokens for the logged in user
      const accessToken = jwt.sign(
        { id: user.id, email: user.email },
        process.env.USER_ACCESS_SECRET,
        { expiresIn: "7d" }
      );

      res.json(
        customResponse(200, {
          accessToken,
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
          },
        })
      );
    } catch (err) {
      console.log(err);
      res.status(400).json({
        message: "Login failed",
      });
    }
  },

  async logout(req, res, next) {
    try {
      res.json(customResponse(200, "Logged Out"));
    } catch (err) {
      console.log(err);
      return next(createError.InternalServerError());
    }
  },

  // register function
  async register(req, res, next) {
    try {
      // name , password , phonenumber , email -> for register
      const resp = { ...req.body };
      delete resp.confirmPassword;

      // Normalize classname
      if (resp.classname) {
        resp.classname = resp.classname.trim();
        if (resp.classname === "10") {
          resp.classname = "Class 10";
        }
      }

      const existingUser = await prisma.user.findUnique({
        where: {
          email: resp.email,
        },
      });

      if (existingUser) {
        return res.status(400).json({
          message: "User already exists",
        });
      }

      // salting and hashing password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(resp.password, salt);
      const data = {
        ...resp,
        password: hashedPassword,
      };
      const createduser = await prisma.user.create({
        data,
      });

      // generating jwt tokens for the registered user
      const accessToken = jwt.sign(
        { id: createduser.id, email: createduser.email },
        process.env.USER_ACCESS_SECRET,
        { expiresIn: "7d" }
      );

      res.status(200).json({
        message: "User created successfully",
        accessToken,
        user: {
          id: createduser.id,
          name: createduser.name,
          email: createduser.email,
          role: createduser.role,
        },
      });
    } catch (err) {
      console.log(err);
      res.status(400).json({ message: "Registration failed", error: err.message });
    }
  },
};
export default loginController;

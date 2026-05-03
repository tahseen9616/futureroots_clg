import dotenv from "dotenv";
import path from "path";

// Resolve .env from the project root (backend folder), regardless of CWD
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });

export default {};

import axios from "axios";
import { useQuery } from "@tanstack/react-query";

const AuthAPI = () => {
  if (typeof window !== "undefined") {
    return axios.create({
      baseURL: import.meta.env.VITE_BACKEND_URL || `http://localhost:5000/v1/`,
      headers: {
        authorization: `Bearer ${localStorage.getItem("token")}`,
        "Content-Type": "application/json",
      },
    });
  } else {
    return axios.create({
      baseURL: import.meta.env.VITE_BACKEND_URL || `http://localhost:5000/v1/`,
      headers: {
        authorization: `Bearer `,
        "Content-Type": "application/json",
      },
    });
  }
};

const getCoursesByClass = async (classname) => {
  const { data } = await AuthAPI().get(
    `/user/get-course?classname=${classname}`
  );
  return data;
};

const getCoursesQuery = (classId) =>
  useQuery({
    queryKey: ["courses", classId],
    queryFn: () => getCoursesByClass(classId),
    select: (data) => data.message,
    enabled: !!classId,
  });

const createCourse = async (courseData) => {
  const { data } = await AuthAPI().post("/user/create-course", courseData);
  return data;
};

const GetMentorCourses = async () => {
  const { data } = await AuthAPI().get("/user/get-mentor-courses");
  return data;
};

const GetMentorCoursesQuery = () =>
  useQuery({
    queryKey: ["mentor-courses"],
    queryFn: () => GetMentorCourses(),
    select: (data) => data.message,
  });

const updateCourse = async ({ id, ...courseData }) => {
  const { data } = await AuthAPI().put(`/user/update-course?id=${id}`, courseData);
  return data;
};

export { getCoursesQuery, createCourse, GetMentorCoursesQuery, updateCourse };

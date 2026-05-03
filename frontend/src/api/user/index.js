import axios from "axios";
import { useQuery } from "@tanstack/react-query";



const AuthAPI = () => {
  if (typeof window !== "undefined") {
    return axios.create({
      baseURL: import.meta.env.VITE_BACKEND_URL || `http://localhost:5001/v1/`,
      headers: {
        authorization: `Bearer ${localStorage.getItem("token")}`,
        "Content-Type": "application/json",
      },
    });
  } else {
    return axios.create({
      baseURL: import.meta.env.VITE_BACKEND_URL || `http://localhost:5001/v1/`,
      headers: {
        authorization: `Bearer `,
        "Content-Type": "application/json",
      },
    });
  }
};
const GetUser = async () => {
  const { data } = await AuthAPI().get("/user/user-details");
  return data;
};
const GetUserQuery = () =>
  useQuery({
    queryKey: ["user-details"],
    queryFn: () => GetUser(),
    select: (data) => {
      const res = data.message;
      console.log("Res:",res);
      return res;

    },
  });

const updateProfile = async (profileData) => {
  const { data } = await AuthAPI().put("/user/update-profile", profileData);
  return data;
};

const GetLeaderboard = async () => {
  const { data } = await AuthAPI().get("/user/leaderboard");
  return data;
};

const GetLeaderboardQuery = () =>
  useQuery({
    queryKey: ["leaderboard"],
    queryFn: () => GetLeaderboard(),
    select: (data) => data.message,
  });

const GetStudentStats = async () => {
  const { data } = await AuthAPI().get("/user/get-stats");
  return data;
};

const GetStudentStatsQuery = () =>
  useQuery({
    queryKey: ["student-stats"],
    queryFn: () => GetStudentStats(),
    select: (data) => data.message,
  });

export { GetUserQuery, updateProfile, GetLeaderboardQuery, GetStudentStatsQuery };

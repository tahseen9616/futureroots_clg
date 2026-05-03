import React, { useEffect, useState } from "react";
import { Navigate, Outlet, useNavigate } from "react-router-dom";
import { GetUserQuery } from "../api/user";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const ProtectedRoute = () => {
  const navigate = useNavigate();
  const data = GetUserQuery();
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (data?.data) {
      setUser(data.data);
    }
  }, [data?.data]);

  useEffect(() => {
    if (user && user.role !== "mentor") {
      toast.error("You are not authorized to access this page.");
      setTimeout(() => {
        navigate("/");
      }, 3000);
    }
  }, [user, navigate]);

  const isMentor = user && user.role === "mentor";

  return (
    <>
      <ToastContainer />
      {isMentor ? <Outlet /> : null}
    </>
  );
};

export default ProtectedRoute;

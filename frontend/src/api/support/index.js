import axios from "axios";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5001/v1";

const submitContactMessage = async (formData) => {
  const { data } = await axios.post(`${BACKEND_URL}/support/contact`, formData);
  return data;
};

export { submitContactMessage };

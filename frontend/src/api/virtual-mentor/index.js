import axios from "axios";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5001/v1";

const AskSathiChatBot = async (prompt, model) => {
  const token = localStorage.getItem("token");
  
  const { data } = await axios.post(
    `${BACKEND_URL}/user/open-ai`,
    { prompt, model },
    {
      headers: {
        authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );
  return data;
};

export { AskSathiChatBot };

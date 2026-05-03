import React, { useState, useRef, useEffect } from "react";
import { AskSathiChatBot } from "../../api/virtual-mentor";
import SendIcon from "@mui/icons-material/Send";
import { toast } from "react-hot-toast";

function Sathi() {
  const [inputMessage, setInputMessage] = useState("");
  const [selectedModel, setSelectedModel] = useState("openai/gpt-4o-mini");
  const [messages, setMessages] = useState([
    { 
      role: "chatbot", 
      content: "Hello! I am Sathi, your virtual mentor. How can I help you with your learning journey today?" 
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const models = [
    { id: "openai/gpt-4o-mini", name: "GPT-4o Mini (Fastest)" },
    { id: "openai/gpt-3.5-turbo", name: "GPT-3.5 Turbo" },
    { id: "anthropic/claude-3-haiku", name: "Claude 3 Haiku" },
    { id: "google/gemini-flash-1.5", name: "Gemini 1.5 Flash" },
    { id: "meta-llama/llama-3-8b-instruct", name: "Llama 3 8B" },
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const sendMessage = async () => {
    if (inputMessage.trim() === "" || isLoading) return;

    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Please login to talk to Sathi.");
      return;
    }

    const userMessage = { role: "user", content: inputMessage };
    const updatedMessages = [...messages, userMessage];

    setMessages(updatedMessages);
    setInputMessage("");
    setIsLoading(true);

    try {
      const response = await AskSathiChatBot(inputMessage, selectedModel);
      
      if (response && response.success) {
        setMessages([
          ...updatedMessages,
          { role: "chatbot", content: response.data.content },
        ]);
      } else {
        toast.error(response?.message || "Something went wrong. Please try again.");
      }
    } catch (error) {
      console.error("Chatbot Error:", error);
      const errorMsg = error.response?.data?.message || "Failed to connect to the mentor. Please check your connection.";
      toast.error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (event) => {
    if (event.key === "Enter") {
      sendMessage();
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center py-10 px-4">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-8 flex flex-col items-center">
          <h1 className="text-5xl font-bold text-theme mb-4 font-merri">Sathi Virtual Mentor</h1>
          <p className="text-gray-600 text-lg font-comf mb-6">
            Your personalized AI companion for guidance and support.
          </p>
          
          {/* Model Selector */}
          <div className="flex items-center space-x-3 bg-white p-2 rounded-xl shadow-sm border border-gray-100">
            <span className="text-sm font-semibold text-gray-500 font-comf ml-2">Brain:</span>
            <select 
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="bg-transparent border-none outline-none text-sm font-bold text-theme font-comf cursor-pointer pr-8"
              disabled={isLoading}
            >
              {models.map((model) => (
                <option key={model.id} value={model.id}>
                  {model.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden flex flex-col h-[70vh]">
          {/* Chat Messages Area */}
          <div className="flex-grow p-6 overflow-y-auto space-y-4 bg-gray-50/50">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[80%] flex items-start space-x-3 ${
                    message.role === "user" ? "flex-row-reverse space-x-reverse" : "flex-row"
                  }`}
                >
                  {message.role === "chatbot" && (
                    <div className="w-10 h-10 rounded-full bg-temporary/20 flex items-center justify-center flex-shrink-0">
                      <img
                        className="w-8 h-8 object-contain"
                        src="https://www.iconarchive.com/download/i143625/iconarchive/robot-avatar/Blue-1-Robot-Avatar.1024.png"
                        alt="Sathi"
                      />
                    </div>
                  )}
                  <div
                    className={`p-4 rounded-2xl text-sm md:text-base font-comf ${
                      message.role === "user"
                        ? "bg-theme text-white rounded-tr-none"
                        : "bg-white text-gray-800 shadow-sm border border-gray-100 rounded-tl-none"
                    }`}
                  >
                    {message.content}
                  </div>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="flex items-start space-x-3">
                  <div className="w-10 h-10 rounded-full bg-temporary/20 flex items-center justify-center">
                    <div className="w-2 h-2 bg-theme rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 bg-theme rounded-full animate-bounce mx-1" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 bg-theme rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-4 bg-white border-t border-gray-100">
            <div className="flex items-center space-x-2 bg-gray-100 rounded-xl p-2 focus-within:ring-2 focus-within:ring-theme transition-all">
              <input
                type="text"
                className="flex-grow bg-transparent border-none outline-none p-2 text-gray-700 font-comf"
                placeholder={`Ask Sathi anything...`}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyUp={handleKeyPress}
                disabled={isLoading}
              />
              <button
                onClick={sendMessage}
                disabled={isLoading || !inputMessage.trim()}
                className={`p-2 rounded-lg transition-colors ${
                  isLoading || !inputMessage.trim()
                    ? "text-gray-400 cursor-not-allowed"
                    : "text-theme hover:bg-temporary/10"
                }`}
              >
                <SendIcon />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Sathi;

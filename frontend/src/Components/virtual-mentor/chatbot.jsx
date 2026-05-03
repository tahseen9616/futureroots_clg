import React, { useState } from "react";
import { AskSathiChatBot } from "../../api/virtual-mentor";
import { toast } from "react-hot-toast";

const Chatbot = () => {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleQuestionChange = (e) => {
    setQuestion(e.target.value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!question.trim() || isLoading) return;

    setIsLoading(true);
    try {
      const response = await AskSathiChatBot(question);
      if (response && response.success) {
        setAnswer(response.data.content);
      } else {
        toast.error("Failed to get a response.");
      }
    } catch (error) {
      console.error(error);
      toast.error("Error connecting to AI service.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-white rounded-lg shadow-md max-w-2xl mx-auto mt-10">
      <h2 className="text-2xl font-bold text-green-700 mb-6">Quick AI Assistant</h2>
      
      <div className="w-full mb-6">
        {answer && (
          <div className="bg-gray-50 p-4 rounded-lg mb-4 border border-gray-100">
            <p className="text-sm font-semibold text-gray-500 mb-1">Your Question:</p>
            <p className="text-gray-800 mb-4">{question}</p>
            <p className="text-sm font-semibold text-green-600 mb-1">AI Answer:</p>
            <p className="text-gray-800 leading-relaxed">{answer}</p>
          </div>
        )}
        {!answer && !isLoading && (
          <div className="text-center text-gray-400 py-10">
            Ask me anything to get started!
          </div>
        )}
        {isLoading && (
          <div className="text-center py-10">
            <div className="animate-pulse flex flex-col items-center">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              <p className="text-sm text-gray-400 mt-4">Sathi is thinking...</p>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="w-full flex space-x-2">
        <input
          type="text"
          placeholder="Ask a question..."
          value={question}
          onChange={handleQuestionChange}
          className="flex-grow p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition-all"
          disabled={isLoading}
        />
        <button 
          type="submit" 
          disabled={isLoading || !question.trim()}
          className={`px-6 py-3 rounded-lg font-semibold transition-all ${
            isLoading || !question.trim() 
            ? "bg-gray-300 text-gray-500 cursor-not-allowed" 
            : "bg-green-600 text-white hover:bg-green-700 shadow-sm"
          }`}
        >
          {isLoading ? "Asking..." : "Ask"}
        </button>
      </form>
    </div>
  );
};

export default Chatbot;

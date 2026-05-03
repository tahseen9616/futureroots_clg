import OpenAI from "openai";

const virtualMentor = {
  async openAianswer(req, res, next) {
    console.log("Received AI request with prompt:", req.body.prompt);
    try {
      const { prompt, model } = req.body;
      if (!prompt) {
        console.log("Error: Prompt is missing");
        return res.status(400).json({ success: false, message: "Prompt is required" });
      }

      if (!process.env.OPENAI_API_KEY) {
        console.log("Error: OPENAI_API_KEY is not defined in environment");
        return res.status(500).json({ success: false, message: "API key is missing on the server" });
      }

      const openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
        baseURL: "https://openrouter.ai/api/v1",
        defaultHeaders: {
          "HTTP-Referer": "http://localhost:5173",
          "X-Title": "FutureRoots Virtual Mentor",
        }
      });

      // Use user-selected model or default to gpt-4o-mini
      const selectedModel = model || "openai/gpt-4o-mini";
      console.log(`Calling OpenRouter API with model: ${selectedModel}...`);
      
      const systemPrompt = "You are Sathi, a knowledgeable and encouraging virtual mentor for FutureRoots, an e-learning platform. Your goal is to help students with their studies, provide career guidance, and answer questions about various subjects. Be professional, supportive, and provide clear, concise explanations.";


      const chatCompletion = await openai.chat.completions.create({
        model: selectedModel,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: prompt }
        ],
        max_tokens: 500,
      });

      console.log("AI API response received successfully");

      return res.status(200).json({
        success: true,
        data: chatCompletion.choices[0].message,
      });
    } catch (error) {
      console.error("AI Error:", error);
      
      let errorMessage = "Failed to get response from AI mentor.";
      if (error.status === 401) errorMessage = "Invalid API key.";
      if (error.status === 402) errorMessage = "Insufficient credits on OpenRouter.";
      if (error.status === 429) errorMessage = "Rate limit exceeded.";
      
      return res.status(500).json({ 
        success: false, 
        message: errorMessage,
        error: error.message 
      });
    }
  },
};

export default virtualMentor;

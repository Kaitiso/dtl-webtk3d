// DesignChatBot.tsx - Mini chat bot integrated into Design page
import React, { useState, useRef, useEffect } from "react";
import { MeshyAIService } from "../services/MeshyAIService";
import { GroqAIService } from "../services/GroqAIService";
import { CreditsService } from "../services/CreditsService";
import "./DesignChatBot.css";

type BotMode = "groq" | "meshy";

interface DesignChatBotProps {
  mode: BotMode;
  onModelGenerated: (threeObject: any, modelResult: any) => void;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

const getWelcomeMessage = (mode: BotMode): ChatMessage => {
  const base: ChatMessage = {
    id: "welcome",
    role: "assistant",
    content: "",
    timestamp: new Date().toISOString(),
  };

  if (mode === "groq") {
    return {
      ...base,
      content:
        "Hi! I'm your SMART AI 3D assistant (Groq). I understand complex descriptions and create detailed 3D models with multiple components. Fast and intelligent generation! Try: 'red sports car with spoiler', 'modern house with garden', 'cute robot with LED eyes'...",
    };
  }

  return {
    ...base,
    content:
      "Hi! I'm your VIP AI 3D assistant (Meshy). I create professional quality 3D models from text using Meshy.ai. If Meshy isn't configured, I'll fall back to enhanced primitive models.",
  };
};

export const DesignChatBot: React.FC<DesignChatBotProps> = ({
  mode,
  onModelGenerated,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    getWelcomeMessage(mode),
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [generationProgress, setGenerationProgress] = useState("");
  const [estimatedTime, setEstimatedTime] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Reset welcome message when mode changes
    setMessages([getWelcomeMessage(mode)]);
  }, [mode]);

  useEffect(() => {
    // Auto-initialize APIs based on mode
    if (mode === "meshy") {
      MeshyAIService.initialize();
    } else if (mode === "groq") {
      const groqKey = process.env.REACT_APP_GROQ_API_KEY;
      if (groqKey && !GroqAIService.isInitialized()) {
        GroqAIService.initialize(groqKey);
      }
    }
  }, [mode]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const sendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage = inputValue.trim();
    
    // Kiểm tra credits trước khi sử dụng
    const serviceType = mode === "groq" ? "groq" : "meshy";
    const { canUse, currentCredits, requiredCredits } = await CreditsService.canUseService(serviceType);
    
    if (!canUse) {
      const errorMsg: ChatMessage = {
        id: `error_${Date.now()}`,
        role: "assistant",
        content: `❌ Not enough credits! You have ${currentCredits} credits, but need ${requiredCredits} credits to use this service. Please buy more credits to continue.`,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMsg]);
      return;
    }

    setInputValue("");

    // Add user message
    const userMsg: ChatMessage = {
      id: `user_${Date.now()}`,
      role: "user",
      content: userMessage,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);
    setGenerationProgress("Initializing...");

    try {
      let result: any;

      if (mode === "meshy") {
        // Estimate generation time only for Meshy (cloud rendering)
        const timeEstimate = MeshyAIService.estimateGenerationTime(userMessage);
        setEstimatedTime(timeEstimate);

        if (MeshyAIService.isInitialized()) {
          // Use Meshy.ai for professional 3D models
          setGenerationProgress("Creating professional 3D model with Meshy.ai...");

          try {
            result = await MeshyAIService.generateModel({
              prompt: userMessage,
              artStyle: "realistic",
            });
          } catch (meshyError) {
            console.warn("⚠️ Meshy.ai failed, using fallback:", meshyError);
            setGenerationProgress("Using enhanced fallback generation...");
            result = await MeshyAIService.generateFallbackModel(userMessage);
          }
        } else {
          // Use enhanced fallback models
          setGenerationProgress("Using enhanced fallback generation...");
          result = await MeshyAIService.generateFallbackModel(userMessage);
        }
      } else if (mode === "groq") {
        // SMART mode with Groq intelligent generator
        setGenerationProgress("Generating intelligent 3D model with Groq...");

        try {
          result = await GroqAIService.generateModel(userMessage);
        } catch (groqError) {
          console.warn("⚠️ Groq failed:", groqError);
          throw groqError;
        }
      }

      // Nếu thành công, trừ credits
      const deductSuccess = await CreditsService.deductCredits(
        requiredCredits, 
        serviceType, 
        `${mode === "groq" ? "Groq" : "Meshy"} AI 3D model generation: "${userMessage}"`
      );

      if (deductSuccess) {
        // Trigger credits update event
        window.dispatchEvent(new Event('creditsUpdated'));
        console.log(`✅ Deducted ${requiredCredits} credits for ${serviceType} usage`);
      } else {
        console.warn(`⚠️ Failed to deduct credits for ${serviceType} usage`);
      }

      // Add AI response
      const modelName =
        result?.name || result?.modelSpec?.name || "your 3D model";

      const aiMsg: ChatMessage = {
        id: `ai_${Date.now()}`,
        role: "assistant",
        content: result.threeObject
          ? `✅ Created "${modelName}"! The model has been added to your scene. You can now move, scale, and edit it using the tools. (${requiredCredits} credits used)`
          : "❌ I couldn't create a 3D model from that description. Try something more specific like 'realistic dragon sculpture' or 'modern sports car'.",
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, aiMsg]);

      // Add model to scene if generated successfully
      if (result.threeObject) {
        onModelGenerated(result.threeObject, result);
      }

    } catch (error: any) {
      console.error("Chat error:", error);
      const friendlyMessage =
        mode === "meshy"
          ? MeshyAIService.getErrorMessage(error)
          : GroqAIService.getErrorMessage(error);
      const errorMsg: ChatMessage = {
        id: `error_${Date.now()}`,
        role: "assistant",
        content: friendlyMessage,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
      setGenerationProgress("");
      setEstimatedTime("");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      sendMessage();
    }
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: "2-digit", 
      minute: "2-digit" 
    });
  };

  // Determine bot type for styling
  const botType = mode === "meshy" ? "vip" : "smart";

  return (
    <>
      {/* Floating Chat Button */}
      <button
        className={`chat-bot-toggle ${botType} ${
          isOpen ? "active" : ""
        }`}
        onClick={() => setIsOpen(!isOpen)}
        title={
          mode === "meshy" ? "AI 3D Bot VIP (Meshy)" : 
          "AI 3D Bot SMART (Groq)"
        }
      >
        {mode === "meshy" ? "2.0" : "1.0"}
      </button>

      {/* Chat Panel */}
      <div
        className={`chat-bot-panel ${botType} ${
          isOpen ? "open" : ""
        }`}
      >
        <div className="chat-bot-header">
          <h3>
            {mode === "meshy" ? "👑 AI 3D Bot 2.0 (Meshy)" : 
             "🧠 AI 3D Bot 1.0 (Groq)"}
          </h3>
          <button 
            className="chat-bot-close"
            onClick={() => setIsOpen(false)}
          >
            ×
          </button>
        </div>

        <div className="chat-bot-messages">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`chat-message ${message.role}`}
            >
              <div className="message-content">
                {message.content}
              </div>
              <div className="message-time">
                {formatTime(message.timestamp)}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="chat-message assistant loading">
              <div className="message-content">
                <div className="typing-dots">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
                <div className="loading-info">
                  <div>{generationProgress}</div>
                  {estimatedTime && (
                    <div className="estimated-time">⏱️ Est. time: {estimatedTime}</div>
                  )}
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <div className="chat-bot-input">
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Describe a 3D object..."
            disabled={isLoading}
          />
          <button
            onClick={sendMessage}
            disabled={!inputValue.trim() || isLoading}
            className="send-btn"
          >
            ➤
          </button>
        </div>

        <div className="chat-bot-examples">
          <small>Try: "realistic dragon", "modern car", "medieval castle", "cute robot"</small>
        </div>
      </div>
    </>
  );
};
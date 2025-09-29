import React, { useState, useRef } from "react";

const Chatbot = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // ✅ Updated: call your Gemini backend
  const getBotResponse = async (userMessage) => {
    try {
      const response = await fetch("http://localhost:8000/get-bot-response", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inputText: userMessage }), // match backend
      });
      const data = await response.json();
      return data; // { result: "..." }
    } catch (error) {
      console.error("Error:", error);
      alert("There was an issue with the API request.");
    }
  };

  const sendMessage = async () => {
    if (!input.trim()) return;

    // Add user message
    const newMessages = [...messages, { text: input, type: "user" }];
    setMessages(newMessages);
    setInput("");

    // Get bot response
    const botResponse = await getBotResponse(input);
    if (botResponse && botResponse.result) {
      setMessages((prev) => [
        ...prev,
        { text: botResponse.result, type: "bot" }, // use result key
      ]);
    }

    scrollToBottom();
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") sendMessage();
  };

  return (
    <>
      {/* Chatbot Icon */}
      <div
        id="chatbot-icon"
        onClick={() => {
          const container = document.getElementById("chatbot-container");
          if (container) container.style.display = "flex";
        }}
        style={{
          position: "fixed",
          bottom: 20,
          right: 20,
          width: 65,
          height: 65,
          background: "linear-gradient(135deg, #4caf50, #56d8a4)",
          borderRadius: "50%",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          cursor: "pointer",
          zIndex: 1000,
          boxShadow: "0 4px 8px rgba(0,0,0,0.3)",
        }}
      >
        💬
      </div>

      {/* Chatbot Container */}
      <div
        id="chatbot-container"
        style={{
          position: "fixed",
          bottom: 90,
          right: 20,
          width: 400,
          maxHeight: 500,
          display: "none",
          flexDirection: "column",
          background: "#fff",
          borderRadius: 15,
          boxShadow: "0 8px 16px rgba(0,0,0,0.3)",
          overflow: "hidden",
          zIndex: 1000,
        }}
      >
        <div
          id="chatbot-header"
          style={{
            background: "linear-gradient(135deg, #4caf50, #56d8a4)",
            color: "#fff",
            padding: 15,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span>💬 Chat with us!</span>
          <button
            onClick={() => {
              document.getElementById("chatbot-container").style.display =
                "none";
            }}
            style={{
              background: "none",
              border: "none",
              color: "#fff",
              fontSize: 20,
              cursor: "pointer",
            }}
          >
            &times;
          </button>
        </div>

        <div
          id="chatbot-messages"
          style={{
            padding: 15,
            flex: 1,
            overflowY: "auto",
            backgroundColor: "#f9f9f9",
          }}
        >
          {messages.map((msg, index) => (
            <div
              key={index}
              style={{
                margin: "10px 0",
                padding: "10px 15px",
                borderRadius: 20,
                maxWidth: "80%",
                backgroundColor: msg.type === "user" ? "#e1f7d5" : "#f2f2f2",
                alignSelf: msg.type === "user" ? "flex-end" : "flex-start",
              }}
            >
              {msg.text}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        <div
          id="chatbot-input-container"
          style={{
            display: "flex",
            padding: 10,
            borderTop: "1px solid #ddd",
            backgroundColor: "#fff",
          }}
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message..."
            style={{
              flex: 1,
              padding: 15,
              borderRadius: 25,
              border: "1px solid #ddd",
              marginRight: 10,
            }}
          />
          <button
            onClick={sendMessage}
            style={{
              background: "linear-gradient(135deg, #4caf50, #56d8a4)",
              color: "#fff",
              borderRadius: 25,
              padding: "10px 20px",
              border: "none",
            }}
          >
            Send
          </button>
        </div>
      </div>
    </>
  );
};

export default Chatbot;

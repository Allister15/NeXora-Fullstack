import MainLayout from "../layouts/MainLayout"
import Navbar from "../components/Navbar"

export default function AIAssistant() {

  const messages = [
    {
      id: 1,
      sender: "AI",
      text: "Hello! How can I help your business today?",
    },
    {
      id: 2,
      sender: "User",
      text: "Why are my profits lower this month?",
    },
    {
      id: 3,
      sender: "AI",
      text: "Your operational expenses increased by 18% this month.",
    },
  ]

  return (
    <MainLayout>

      <Navbar title="AI Assistant" />

      <div
        style={{
          backgroundColor: "white",
          padding: "20px",
          borderRadius: "12px",
          height: "70vh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
        }}
      >

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "15px",
            overflowY: "auto",
          }}
        >
          {messages.map((message) => (
            <div
              key={message.id}
              style={{
                alignSelf:
                  message.sender === "User"
                    ? "flex-end"
                    : "flex-start",

                backgroundColor:
                  message.sender === "User"
                    ? "#06b6d4"
                    : "#e5e7eb",

                color:
                  message.sender === "User"
                    ? "white"
                    : "black",

                padding: "12px 16px",
                borderRadius: "12px",
                maxWidth: "60%",
              }}
            >
              {message.text}
            </div>
          ))}
        </div>

        <div
          style={{
            display: "flex",
            gap: "10px",
            marginTop: "20px",
          }}
        >
          <input
            type="text"
            placeholder="Ask Nexora AI..."
            style={{
              flex: 1,
              padding: "14px",
              borderRadius: "10px",
              border: "1px solid #ccc",
            }}
          />

          <button
            style={{
              backgroundColor: "#06b6d4",
              color: "white",
              border: "none",
              padding: "14px 20px",
              borderRadius: "10px",
              cursor: "pointer",
            }}
          >
            Send
          </button>
        </div>

      </div>

    </MainLayout>
  )
}
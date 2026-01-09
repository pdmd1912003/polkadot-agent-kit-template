"use client"

import { type FormEvent, useState } from "react"
import type { AgentWrapper } from "../agent/AgentWrapper"
import "../style/AgentChat.css"
interface AgentChatProps {
  agent: AgentWrapper
  onDisconnect: () => void
}

export default function AgentChat({ agent, onDisconnect }: AgentChatProps) {
  const [chatMessages, setChatMessages] = useState<{ role: "user" | "agent"; content: string }[]>([])
  const [chatInput, setChatInput] = useState("")
  const [chatLoading, setChatLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleChatSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!chatInput.trim()) return

    const userMessage = chatInput.trim()
    setChatMessages((prev) => [...prev, { role: "user", content: userMessage }])
    setChatInput("")
    setChatLoading(true)
    setError(null)

    try {
      const response = await agent.ask(userMessage)

      let agentContent = response.output

      if (response.intermediateSteps.length > 0) {
        const steps = response.intermediateSteps
          .filter((step: any) => step.tool)
          .map((step: any) => {
            const result = step.result || step.error
            let resultText = ""
            if (typeof result === "object") {
              try {
                const parsed = JSON.parse(result.content || result)
                resultText = parsed.data || JSON.stringify(parsed)
              } catch {
                resultText = JSON.stringify(result)
              }
            } else {
              resultText = result
            }
            return `→ ${step.tool}: ${resultText}`
          })
          .join("\n")

        if (steps) {
          agentContent += `\n\n--- Transaction Steps ---\n${steps}`
        }
      }

      setChatMessages((prev) => [...prev, { role: "agent", content: agentContent }])
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unknown error"
      setError(`Agent error: ${msg}`)
    } finally {
      setChatLoading(false)
    }
  }

  return (
    <div className="chat-interface">
      {/* Chat Header */}
      <div className="chat-header">
        <div className="chat-title-group">
          <div className="chat-icon">🤖</div>
          <div>
            <h3 className="chat-title">AI Assistant</h3>
            <p className="chat-subtitle">Polkadot Ecosystem Expert</p>
          </div>
        </div>
        <div className="chat-actions">
          <div className="status-badge">
            <span className="status-dot-active"></span>
            <span>Online</span>
          </div>
          <button
            onClick={onDisconnect}
            className="chat-disconnect-btn"
            title="Disconnect"
          >
            ❌ Disconnect
          </button>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="chat-messages-area">
        {chatMessages.length === 0 && (
          <div className="chat-welcome">
            <div className="welcome-icon">👋</div>
            <h2 className="welcome-title">How can I help you today?</h2>
            <p className="welcome-text">Here are some things I can do for you:</p>
            <div className="suggestion-box">
              <ul className="suggestion-list">
                <li className="suggestion-item">
                  <span className="arrow">→</span> "Join pool with 1 PAS on Paseo AssetHub"
                </li>
                <li className="suggestion-item">
                  <span className="arrow">→</span> "Bond extra 0.5 DOT on Westend"
                </li>
                <li className="suggestion-item">
                  <span className="arrow">→</span> "Unbond 2 PAS"
                </li>
                <li className="suggestion-item">
                  <span className="arrow">→</span> "Withdraw unbonded funds"
                </li>
                <li className="suggestion-item">
                  <span className="arrow">→</span> "Claim my staking rewards"
                </li>
              </ul>
            </div>
          </div>
        )}

        {chatMessages.map((msg, i) => (
          <div key={i} className={`message-row ${msg.role === "user" ? "message-row-user" : "message-row-agent"}`}>
            <div className={`message-bubble ${msg.role === "user" ? "message-bubble-user" : "message-bubble-agent"}`}>
              {msg.role === "agent" && (
                <div className="message-sender">Agent</div>
              )}
              <p className="message-content">{msg.content}</p>
              <p className="message-time">
                {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        ))}

        {chatLoading && (
          <div className="message-row message-row-agent">
            <div className="message-bubble message-bubble-agent loading-bubble">
              <span className="typing-dot">.</span>
              <span className="typing-dot">.</span>
              <span className="typing-dot">.</span>
            </div>
          </div>
        )}

        {error && (
          <div className="chat-error-banner">
            ⚠️ {error}
          </div>
        )}
      </div>

      {/* Chat Input */}
      <form onSubmit={handleChatSubmit} className="chat-input-area">
        <div className="input-group">
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Type your message here..."
            disabled={chatLoading}
            className="chat-input"
          />
          <button
            type="submit"
            disabled={chatLoading || !chatInput.trim()}
            className="chat-send-btn"
          >
           ➤
          </button>
        </div>
      </form>
    </div>
  )
}

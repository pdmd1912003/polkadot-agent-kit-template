"use client"

import { useState } from "react"
import Sidebar from "../components/sidebar"
import AgentConnect from "../components/AgentConnect"
import AgentChat from "../components/AgentChat"
import "../style/App.css"

type View = "configuration" | "chat" | "developer"

export default function Home() {
  const [currentView, setCurrentView] = useState<View>("configuration")
  const [isConnected, setIsConnected] = useState(false)
  const [agentInstance, setAgentInstance] = useState<any>(null)

  const handleConnect = (agent: any) => {
    setAgentInstance(agent)
    setIsConnected(true)
    setCurrentView("chat")
  }

  const handleDisconnect = () => {
    setIsConnected(false)
    setAgentInstance(null)
    setCurrentView("configuration")
  }

  const navigationItems = [
    {
      id: "configuration",
      label: "Configuration",
      icon: "⚙️",
      onClick: () => setCurrentView("configuration"),
    },
    {
      id: "chat",
      label: "AI Chat",
      icon: "💬",
      onClick: () => isConnected && setCurrentView("chat"),
      disabled: !isConnected,
    },
    {
      id: "developer",
      label: "Developer",
      icon: "🛠️",
      onClick: () => setCurrentView("developer"),
    },
  ]

  return (
    <div className="app-container">
      <Sidebar
        navigationItems={navigationItems}
        currentView={currentView}
        status={isConnected ? "Agent Active" : undefined}
      />

      {/* Main Content */}
      <main className="main-content">
        {currentView === "configuration" && <AgentConnect onConnect={handleConnect} />}
        {currentView === "chat" && agentInstance && (
          <AgentChat agent={agentInstance} onDisconnect={handleDisconnect} />
        )}
        {currentView === "developer" && (
          <div className="developer-view">
            <h2>Developer Portal</h2>
            <p>Coming soon...</p>
          </div>
        )}
      </main>
    </div>
  )
}

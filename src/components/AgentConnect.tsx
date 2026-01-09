"use client"

import { useState, type FormEvent, useMemo } from "react"
import { PolkadotAgentKit } from "@polkadot-agent-kit/sdk"
import { AgentWrapper, type AgentProvider } from "../agent/AgentWrapper"
import { getAllSupportedChains } from "@polkadot-agent-kit/common"
import { registerNominationInfoTool } from "../agent/getNominationInfo"
import "../style/AgentConnect.css"

interface AgentConnectProps {
  onConnect: (agent: AgentWrapper) => void
}

const AgentConnect = ({ onConnect }: AgentConnectProps) => {
  const [llmProvider, setLlmProvider] = useState<AgentProvider>("ollama")
  const [model, setModel] = useState("llama3.2")
  const [apiKey, setApiKey] = useState("")
  const [privateKey, setPrivateKey] = useState("")
  const [keyType, setKeyType] = useState<"Sr25519" | "Ed25519" | "Ecdsa">("Sr25519")
  const [selectedChains, setSelectedChains] = useState<string[]>(["westend"])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const availableChains = useMemo(() => {
    const chains = getAllSupportedChains()
    return chains.map((chain: any) => chain.id || chain.name || String(chain))
  }, [])

  const modelSuggestions: Record<AgentProvider, string[]> = {
    openai: ["gpt-4o", "gpt-4-turbo", "gpt-4"],
    ollama: ["llama3.2", "qwen2:latest", "phi3:latest"],
    gemini: ["gemini-2.5-flash", "gemini-2.5-pro"],
  }

  const handleProviderChange = (provider: AgentProvider) => {
    setLlmProvider(provider)
    const suggestions = modelSuggestions[provider]
    setModel(suggestions?.[0] ?? "")
  }

  const requiresApiKey = (provider: AgentProvider): boolean => {
    return provider === "openai" || provider === "gemini"
  }

  const handleChainToggle = (chain: string) => {
    setSelectedChains((prev) => (prev.includes(chain) ? prev.filter((c) => c !== chain) : [...prev, chain]))
  }

  const handleConnect = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      console.log("Creating PolkadotAgentKit instance...")
      const agentKit = new PolkadotAgentKit({
        privateKey,
        keyType: keyType as any,
        chains: selectedChains as any,
      })

      console.log("Initializing blockchain APIs...")
      await agentKit.initializeApi()

      registerNominationInfoTool(agentKit)

      console.log("Setting up LLM agent...")
      const agent = new AgentWrapper(agentKit, {
        provider: llmProvider,
        model,
        apiKey: requiresApiKey(llmProvider) ? apiKey : undefined,
      })

      console.log("Initializing agent executor...")
      await agent.init(
        "You are a helpful Polkadot staking assistant. Interpret natural language requests for nomination pool actions like join_pool, bond_extra, unbond, withdraw_unbonded, and claim_rewards.",
      )

      onConnect(agent)
      console.log("Agent connected and ready!")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to connect agent")
      console.error("Error connecting agent:", err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="connect-page-container">
      <div className="connect-card">
        <div className="connect-header">
          <div className="connect-icon-wrapper">
            ⚙️
          </div>
          <div>
             <h1 className="connect-title">Configuration</h1>
             <p className="connect-subtitle">Configure your LLM provider and blockchain settings</p>
          </div>
        </div>

        <form onSubmit={handleConnect} className="agent-form">
          {/* LLM Configuration Section */}
          <div className="form-section">
            <h3>🔹 LLM Configuration</h3>
            
            <div className="form-group">
            <label>
              LLM Provider
            </label>
            <select
              value={llmProvider}
              onChange={(e) => handleProviderChange(e.target.value as AgentProvider)}
            >
              <option value="openai">OpenAI</option>
              <option value="ollama">Ollama (Local)</option>
              <option value="gemini">Google Gemini</option>
            </select>
            </div>

            <div className="form-group">
            <label>
              Model Name
            </label>
            <input
              type="text"
              list="model-suggestions"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="e.g. gpt-4"
            />
            <datalist id="model-suggestions">
              {modelSuggestions[llmProvider].map((m) => (
                <option key={m} value={m} />
              ))}
            </datalist>
            </div>

            {requiresApiKey(llmProvider) && (
              <div className="form-group">
              <label>
                API Key
              </label>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder={`Enter your ${llmProvider} API key`}
                required
              />
              </div>
            )}
          </div>

          {/* Blockchain Configuration Section */}
          <div className="form-section">
            <h3>🔗 Blockchain Configuration</h3>

            <div className="form-group">
            <label>
              Private Key / Seed Phrase
            </label>
            <input
              type="password"
              value={privateKey}
              onChange={(e) => setPrivateKey(e.target.value)}
              placeholder="0x... or mnemonic seed"
              required
            />
            </div>

            <div className="form-group">
            <label>
              Select Chains
            </label>
            <div className="chains-grid">
              {availableChains.map((chain) => (
                <div
                  key={chain}
                  onClick={() => handleChainToggle(chain)}
                  className={`chain-toggle ${selectedChains.includes(chain) ? "selected" : ""}`}
                >
                  {chain}
                </div>
              ))}
            </div>
            </div>
          </div>
          
          {error && (
            <div className="error-banner">
              ⚠️ {error}
            </div>
          )}

          <div className="connect-actions">
            <button
              type="submit"
              disabled={loading}
              className="connect-btn"
            >
              {loading ? (
                <>
                  <div className="connect-spinner"></div>
                  <span>Connecting...</span>
                </>
              ) : (
                <>
                  🚀 Launch Agent
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AgentConnect

"use client"

interface NavigationItem {
  id: string
  label: string
  icon: string
  onClick: () => void
  disabled?: boolean
}

interface SidebarProps {
  navigationItems: NavigationItem[]
  currentView: string
  status?: string
}

export default function Sidebar({ navigationItems, currentView, status }: SidebarProps) {
  return (
    <aside className="sidebar">
      {/* Header */}
      <div className="sidebar-header">
        <div className="logo-container">
          <div className="logo-icon">
            <span className="logo-symbol">◉</span>
          </div>
          <h1 className="logo-text">Polkadot Agent</h1>
        </div>
        <p className="version-tag">v0.1.0</p>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        <ul className="nav-list">
          {navigationItems.map((item) => {
            const isActive = currentView === item.id
            return (
              <li key={item.id}>
                <button
                  onClick={item.onClick}
                  disabled={item.disabled}
                  className={`nav-item ${isActive ? "active" : ""} ${item.disabled ? "disabled" : ""}`}
                >
                  <span className="nav-icon">{item.icon}</span>
                  <span className="nav-label">{item.label}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* Footer Status */}
      {status && (
        <div className="sidebar-footer">
          <div className="status-indicator">
            <span className="status-dot"></span>
            <span className="status-text">{status}</span>
          </div>
        </div>
      )}
    </aside>
  )
}

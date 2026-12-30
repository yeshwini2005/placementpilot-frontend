import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "./index.css"

import App from "./App.jsx"

import { AuthProvider } from "./context/AuthContext.jsx"
import { ApplicationProvider } from "./context/ApplicationContext.jsx"
import { InterviewProvider } from "./context/InterviewContext.jsx"
import { PreparationProvider } from "./context/PreparationContext.jsx"
import { ProfileProvider } from "./context/ProfileContext.jsx"
import { SettingsProvider } from "./context/SettingsContext.jsx"

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AuthProvider>
      <ApplicationProvider>
        <InterviewProvider>
          <PreparationProvider>
            <ProfileProvider>
              <SettingsProvider>
                <App />
              </SettingsProvider>
            </ProfileProvider>
          </PreparationProvider>
        </InterviewProvider>
      </ApplicationProvider>
    </AuthProvider>
  </StrictMode>
)

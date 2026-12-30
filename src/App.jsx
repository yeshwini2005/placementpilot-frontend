import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"

import AppLayout from "./layouts/AppLayout"
import AddApplication from "./pages/AddApplication"
import Home from "./pages/Home"
import Login from "./pages/Login"
import Register from "./pages/Register"
import Dashboard from "./pages/Dashboard"
import Applications from "./pages/Applications"
import ApplicationDetails from "./pages/ApplicationDetails"
import EditApplication from "./pages/EditApplication"
import Interviews from "./pages/Interviews"
import AddInterview from "./pages/AddInterview"
import InterviewDetails from "./pages/InterviewDetails"
import EditInterview from "./pages/EditInterview"
import Preparation from "./pages/Preparation"
import Profile from "./pages/Profile"
import Settings from "./pages/Settings"
import ProtectedRoute from "./components/ProtectedRoute"

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public pages */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Application pages */}
        <Route element={<ProtectedRoute />}>

          <Route element={<AppLayout />}>

            <Route
              path="/dashboard"
              element={<Dashboard />}
            />

            <Route
              path="/applications"
              element={<Applications />}
            />

            <Route
              path="/applications/add"
              element={<AddApplication />}
            />

            <Route
              path="/applications/:id/edit"
              element={<EditApplication />}
            />

            <Route
              path="/applications/:id"
              element={<ApplicationDetails />}
            />

            <Route
              path="/interviews"
              element={<Interviews />}
            />

            <Route
              path="/interviews/add"
              element={<AddInterview />}
            />

            <Route
              path="/interviews/:id/edit"
              element={<EditInterview />}
            />

            <Route
              path="/interviews/:id"
              element={<InterviewDetails />}
            />

            <Route
              path="/preparation"
              element={<Preparation />}
            />

            <Route
              path="/profile"
              element={<Profile />}
            />

            <Route
              path="/settings"
              element={<Settings />}
            />

          </Route>

        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
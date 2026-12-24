
import './index.css'
import LoginPage from './pages/loginPage'
import NotesPage from './pages/NotesPage'
import Registerpage from './pages/registerPage'
import { Navigate, Route, Routes } from "react-router-dom"

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/register" replace />} />
      <Route path="/register" element={<Registerpage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/notes" element={<NotesPage />} />
    </Routes>
  )
}

export default App

import { Route, Routes } from 'react-router-dom'
import Backup from './pages/Backup.tsx'
import Content from './pages/Content.tsx'
import Dashboard from './pages/Dashboard.tsx'
import Domain from './pages/Domain.tsx'
import ForgotPassword from './pages/ForgotPassword.tsx'
import Login from './pages/Login.tsx'
import Navbar from './pages/Navbar.tsx'
import PageBuilder from './pages/PageBuilder.tsx'
import Pages from './pages/Pages.tsx'
import Register from './pages/Register.tsx'
import ResetPassword from './pages/ResetPassword.tsx'

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/navbar" element={<Navbar />} />
      <Route path="/pages" element={<Pages />} />
      <Route path="/content" element={<Content />} />
      <Route path="/backup" element={<Backup />} />
      <Route path="/domain" element={<Domain />} />
      <Route path="/page-builder" element={<PageBuilder />} />
      <Route path="/page-builder/:id" element={<PageBuilder />} />
    </Routes>
  )
}

export default App

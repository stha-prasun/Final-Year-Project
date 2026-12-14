import { Route, Routes } from 'react-router-dom'
import Dashboard from './pages/Dashboard.jsx'
import Login from './pages/Login.jsx'
import Navbar from './pages/Navbar.jsx'
import PageBuilder from './pages/PageBuilder.jsx'
import Pages from './pages/Pages.jsx'
import Register from './pages/Register.jsx'

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/navbar" element={<Navbar />} />
      <Route path="/pages" element={<Pages />} />
      <Route path="/page-builder" element={<PageBuilder />} />
      <Route path="/page-builder/:id" element={<PageBuilder />} />
    </Routes>
  )
}

export default App

import { Route, Routes } from 'react-router-dom'
import Dashboard from './pages/Dashboard.jsx'
import Login from './pages/Login.jsx'
import Navbar from './pages/Navbar.jsx'
import PageBuilder from './pages/PageBuilder.jsx'

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/navbar" element={<Navbar />} />
      <Route path="/page-builder" element={<PageBuilder />} />
    </Routes>
  )
}

export default App

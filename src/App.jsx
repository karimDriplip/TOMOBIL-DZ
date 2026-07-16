import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home.jsx'
import ConcessionDetail from './pages/ConcessionDetail.jsx'
import CategoryPage from './pages/CategoryPage.jsx'
import AdminPanel from './pages/AdminPanel.jsx'
import ConcessionDashboard from './pages/ConcessionDashboard.jsx'
import Concessionnaires from './pages/Concessionnaires.jsx'
import ScrollToTop from './components/ScrollToTop.jsx'

export default function App() {
  return (
    <>
    <ScrollToTop />
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/concession/:id" element={<ConcessionDetail />} />
      <Route path="/categorie/:slug" element={<CategoryPage />} />
      <Route path="/admin" element={<AdminPanel />} />
      <Route path="/dashboard" element={<ConcessionDashboard />} />
      <Route path="/concessionnaires" element={<Concessionnaires />} />
    </Routes>
    </>
  )
}

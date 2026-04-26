import { BrowserRouter, Routes, Route ,Navigate} from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import Dashboard from './pages/Dashboard'
import ProfilePage from './pages/ProfilePage'
import PrivateRoute from './components/PrivateRoute'
import AnneesPage from './pages/AnneesPage'
import SemestresPage from './pages/SemestresPage'
import UEPage from './pages/UEPage'
import MatieresPage from './pages/MatieresPage'
import StatistiquesPage from './pages/StatistiquesPage'
import SimulateurPage from './pages/SimulateurPage'
import ReleveNotesPage from './pages/ReleveNotesPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/dashboard" element={
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        } />
        <Route path="/profile" element={
          <PrivateRoute>
            <ProfilePage />
          </PrivateRoute>
        } />
        <Route path="/annees" element={
          <PrivateRoute>
            <AnneesPage />
          </PrivateRoute>
        } />
        <Route path="/annees/:anneeId/semestres" element={
          <PrivateRoute>
            <SemestresPage />
          </PrivateRoute>
        } />
        <Route path="/annees/:anneeId/semestres/:semestreId/ue" element={
          <PrivateRoute>
            <UEPage />
          </PrivateRoute>
        } />
        <Route path="/annees/:anneeId/semestres/:semestreId/ue/:ueId/matieres" element={
          <PrivateRoute>
            <MatieresPage />
          </PrivateRoute>
        } />
        <Route path="/statistiques" element={
          <PrivateRoute>
            <StatistiquesPage />
          </PrivateRoute>
        } />
        <Route path="/simulateur" element={
          <PrivateRoute>
            <SimulateurPage />
          </PrivateRoute>
        } />
        <Route path="/releve" element={
          <PrivateRoute>
            <ReleveNotesPage />
          </PrivateRoute>
        } />
        <Route path="/" element={<Navigate to="/login" />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
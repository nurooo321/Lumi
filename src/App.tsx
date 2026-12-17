
import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './auth/AuthContext'
import { AppLayout } from './components/layout/AppLayout'
import { CalendarPage } from './pages/CalendarPage'
import { CategoryDetailPage } from './pages/CategoryDetailPage'
import { DashboardPage } from './pages/DashboardPage'
import { HabitDetailPage } from './pages/HabitDetailPage'
import { HabitsPage } from './pages/HabitsPage'
import { NotesPage } from './pages/NotesPage'
import { SettingsPage } from './pages/SettingsPage'
import { WardrobePage } from './pages/WardrobePage'
import { AuthPage } from './pages/AuthPage'
import { BooksPage } from './pages/BooksPage'

export default function App() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FBF7F2] text-[#9B858B]">
        Lumi hazırlanıyor...
      </div>
    )
  }

  if (!user) {
    return <AuthPage />
  }

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/takvim" element={<CalendarPage />} />
        <Route path="/notlar" element={<NotesPage />} />
        <Route path="/aliskanliklar" element={<HabitsPage />} />
        <Route path="/aliskanliklar/:id" element={<HabitDetailPage />} />
        <Route path="/kitaplik" element={<BooksPage />} />
        <Route path="/gardırop" element={<WardrobePage />} />
        <Route path="/gardrop" element={<WardrobePage />} />
        <Route path="/ayarlar" element={<SettingsPage />} />
        <Route path="/kategori/:id" element={<CategoryDetailPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

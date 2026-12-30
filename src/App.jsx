import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import Armory from './pages/Armory.jsx'
import Battle from './pages/Battle.jsx'
import Chronicle from './pages/Chronicle.jsx'
import Council from './pages/Council.jsx'
import Credits from './pages/Credits.jsx'
import Kingdom from './pages/Kingdom.jsx'
import NotFound from './pages/NotFound.jsx'
import Project from './pages/Project.jsx'
import Realm from './pages/Realm.jsx'
import Simple from './pages/Simple.jsx'
import Title from './pages/Title.jsx'
import Layout from './ui/Layout.jsx'

const UiKit = lazy(() => import('./pages/dev/UiKit.jsx'))

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Title />} />
        <Route path="realm" element={<Realm />} />
        <Route path="kingdom/:id" element={<Kingdom />} />
        <Route path="works/:slug" element={<Project />} />
        <Route path="battle/:id" element={<Battle />} />
        <Route path="armory" element={<Armory />} />
        <Route path="council" element={<Council />} />
        <Route path="chronicle" element={<Chronicle />} />
        <Route path="credits" element={<Credits />} />
        <Route path="simple" element={<Simple />} />
        <Route path="dev/ui" element={<Suspense fallback={null}><UiKit /></Suspense>} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

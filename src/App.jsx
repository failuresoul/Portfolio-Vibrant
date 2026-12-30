import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import Kingdom from './pages/Kingdom.jsx'
import NotFound from './pages/NotFound.jsx'
import Project from './pages/Project.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="realm/:id" element={<Kingdom />} />
        <Route path="works/:slug" element={<Project />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

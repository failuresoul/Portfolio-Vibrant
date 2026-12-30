import { Navigate, useParams } from 'react-router-dom'
import { getProject } from '../lib/content.js'
import NotFound from '../pages/NotFound.jsx'

// Projects used to have their own address
export default function EpisodeRedirect() {
  const item = getProject(useParams().slug)
  return item ? <Navigate to={item.link} replace /> : <NotFound />
}

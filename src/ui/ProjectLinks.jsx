import styles from './ProjectLinks.module.css'

export default function ProjectLinks({ project: { title, demo, code } }) {
  const links = [...(demo?.links ?? []), ...code]
  if (!links.length) return null
  return (
    <div className={styles.links}>
      {links.map(({ label, url }) => (
        <a key={url} href={url} aria-label={`${label}: ${title}`}>
          {label}
        </a>
      ))}
      {demo?.note && <p>{demo.note}</p>}
    </div>
  )
}

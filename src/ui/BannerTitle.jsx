import styles from './BannerTitle.module.css'

export default function BannerTitle({ children, as: Heading = 'h2', sway = true }) {
  return (
    <div className={styles.hanger}>
      <div className={`${styles.swing} ${sway ? styles.sway : ''}`}>
        <div className={styles.cloth}>
          <Heading className={styles.title}>{children}</Heading>
        </div>
      </div>
    </div>
  )
}

import styles from './WarSeal.module.css'

const SIGNS = {
  victory: 'M30 62h40v7H30zM30 58l-6-26 15 11 11-19 11 19 15-11-6 26z',
  siege: 'M28 66V36h8v6h8v-6h12v6h8v-6h8v30H56V54a6 6 0 0 0-12 0v12zM48 22h16l-5 5 5 5H51v4h-3z',
  march: 'M50 26l26 42H57l-7-16-7 16H24zM48 18h12l-4 4 4 4H50z',
  tourney: 'M28 26l6-2 34 38-5 5zM72 26l-6-2-34 38 5 5zM26 60l14 13-4 4-14-13zM74 60L60 73l4 4 14-13z',
}

// A wax seal with a sign, the story name and the plain status next to it
export default function WarSeal({ status: { kind, title, plain } }) {
  return (
    <div className={styles.seal}>
      <svg className={styles[kind]} viewBox="0 0 100 100" aria-hidden="true">
        <path d="M50 3q12-2 20 6 12 1 16 13 9 8 7 20 5 11-3 21 0 12-11 17-6 10-18 10-11 7-21 1-13 1-19-10-11-5-11-17-8-10-3-21-1-13 9-20 4-12 16-14 8-6 18-6z" />
        <circle cx="50" cy="49" r="34" />
        <path className={styles.sign} d={SIGNS[kind]} fillRule="evenodd" />
      </svg>
      <p>
        <strong>{plain}</strong>
        <span>{title}</span>
      </p>
    </div>
  )
}

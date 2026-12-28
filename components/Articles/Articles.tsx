import Link from 'next/link'
import { posts } from './posts'
import styles from './Articles.module.css'

const month = new Intl.DateTimeFormat('en-GB', {
  month: 'short', year: 'numeric', timeZone: 'UTC',
})

export default function Articles() {
  return (
    <ul aria-label="Articles" className="space-y-6 text-sm">
      {Object.entries(posts).map(([slug, { title, date, description }]) => (
        <li key={slug}>
          <Link href={`/${slug}`} className={styles.row}>
            <h2>{title}</h2>
            <time dateTime={date}>{month.format(new Date(date))}</time>
            <p>{description}</p>
          </Link>
        </li>
      ))}
    </ul>
  )
}

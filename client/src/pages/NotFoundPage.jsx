import { Link } from 'react-router-dom'
import useDocumentTitle from '../hooks/useDocumentTitle'
import Card from '../components/ui/Card'

export default function NotFoundPage() {
  useDocumentTitle('Страница не найдена')

  return (
    <Card className="p-10 text-center">
      <p className="text-5xl font-black text-primary dark:text-accent">404</p>
      <h1 className="mt-3 text-xl font-bold text-foreground dark:text-foreground-dark">
        Страница не найдена
      </h1>
      <p className="mt-2 text-sm text-muted dark:text-muted-dark">
        Такого раздела нет. Вернитесь на главную или откройте календарь.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover dark:bg-accent dark:hover:bg-accent-hover"
        >
          На главную
        </Link>
        <Link
          to="/calendar"
          className="rounded-lg border border-border-soft px-4 py-2 text-sm font-semibold text-foreground hover:bg-primary/10 dark:border-border-dark dark:text-foreground-dark"
        >
          Календарь
        </Link>
      </div>
    </Card>
  )
}

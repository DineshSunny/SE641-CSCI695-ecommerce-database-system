import { useState, type FormEvent } from 'react'

type Props = {
  onSignIn: () => void
  onBack: () => void
}

export default function AdminLogin({ onSignIn, onBack }: Props) {
  const [error, setError] = useState(false)

  function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const credentials = new FormData(event.currentTarget)
    if (credentials.get('username') === 'admin' && credentials.get('password') === 'catalog-demo') {
      onSignIn()
      return
    }
    setError(true)
  }

  return (
    <main className="catalog-admin">
      <button className="back-navigation" type="button" onClick={onBack}>← Back to catalog</button>
      <h1>Admin sign in</h1>
      <form className="panel admin-form admin-login" onSubmit={signIn}>
        <label>Username<input name="username" autoComplete="username" required /></label>
        <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
        {error && <p role="alert">Incorrect username or password.</p>}
        <div><button className="primary" type="submit">Sign in</button></div>
      </form>
    </main>
  )
}

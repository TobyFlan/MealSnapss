import { useState } from 'react'
import { supabase } from './supabase'

const authMessage = (error) =>
  /fetch|network/i.test(error.message) ? "Couldn't reach the server. Check your connection and try again." : error.message

function storedInvite() {
  try {
    return JSON.parse(localStorage.getItem('invite') ?? 'null')
  } catch {
    return null
  }
}

export default function Auth() {
  const invite = storedInvite()
  const [signUp, setSignUp] = useState(!!invite)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState()
  const [sentTo, setSentTo] = useState() // set when sign-up is waiting on a confirmation email
  const field = (key) => (e) => setForm({ ...form, [key]: e.target.value })
  // The confirmation link comes back to this app (the URL must be in Supabase's Redirect URLs).
  const emailRedirectTo = location.origin

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setMessage()
    const { name, email, password } = form
    const { data, error } = signUp
      ? await supabase.auth.signUp({ email, password, options: { data: { name: name.trim() }, emailRedirectTo } })
      : await supabase.auth.signInWithPassword({ email, password })
    setBusy(false)
    if (error) setMessage({ error: true, text: authMessage(error) })
    else if (signUp && !data.session) setSentTo(email)
  }

  async function resend() {
    setBusy(true)
    setMessage()
    const { error } = await supabase.auth.resend({ type: 'signup', email: sentTo, options: { emailRedirectTo } })
    setBusy(false)
    setMessage(error ? { error: true, text: authMessage(error) } : { text: 'Sent again.' })
  }

  if (sentTo) {
    return (
      <main className="screen auth">
        <div>
          <h1 className="wordmark">Check your inbox</h1>
          <p className="tagline">
            We sent a confirmation link to <strong>{sentTo}</strong>. Tap the link in that email to finish signing up.
          </p>
        </div>

        <div className="stack">
          <p className="muted">If it hasn't arrived after a few minutes, check your spam folder, then send it again.</p>
          {message && (
          <p className={message.error ? 'error' : 'muted'} role={message.error ? 'alert' : 'status'}>
            {message.text}
          </p>
        )}
          <button className="btn" disabled={busy} onClick={resend}>
            {busy ? 'Sending…' : 'Send the email again'}
          </button>
          <button
            className="btn primary"
            onClick={() => {
              setSentTo()
              setSignUp(false)
              setMessage()
            }}
          >
            Back to sign in
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="screen auth">
      <div className="auth-hero">
        <img className="app-icon" src="/icon-192.png" alt="" width="72" height="72" />
        <h1 className="wordmark">MealSnapss</h1>
        <p className="tagline">Someone else picks the better-looking meal photo, and the loser pays the bill.</p>
        {invite && (
          <p className="invite-note" role="status">
            {invite.from ? `${invite.from} invited you.` : "You've been invited."} Create an account, or sign in, and you'll be
            friends straight away.
          </p>
        )}
      </div>

      <form className="stack" onSubmit={submit}>
        {signUp && (
          <label className="field">
            Your name
            <input required autoComplete="nickname" value={form.name} onChange={field('name')} />
          </label>
        )}
        <label className="field">
          Email
          <input required type="email" autoComplete="email" value={form.email} onChange={field('email')} />
        </label>
        <label className="field">
          Password
          <input
            required
            type="password"
            minLength={6}
            autoComplete={signUp ? 'new-password' : 'current-password'}
            value={form.password}
            onChange={field('password')}
          />
        </label>
        {message && (
          <p className={message.error ? 'error' : 'muted'} role={message.error ? 'alert' : 'status'}>
            {message.text}
          </p>
        )}
        <button className="btn primary" disabled={busy}>
          {busy ? (signUp ? 'Creating account…' : 'Signing in…') : signUp ? 'Create account' : 'Sign in'}
        </button>
        <p className="muted">
          {signUp ? 'Already have an account? ' : 'New here? '}
          <button type="button" className="link-btn" onClick={() => setSignUp(!signUp)}>
            {signUp ? 'Sign in' : 'Create an account'}
          </button>
        </p>
      </form>
    </main>
  )
}

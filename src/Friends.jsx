import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { supabase } from './supabase'
import { useData } from './data'
import { friendly, recordText, shrink, tally, userError } from './lib'
import Avatar from './Avatar'
import { colorOf, playerColors } from './color'
import Icon from './Icon'

async function addFriend(code) {
  const { data, error } = await supabase.rpc('add_friend', { code })
  // Our own database messages ("No one has the friend code …") are written for players.
  if (error) throw /friend code/i.test(error.message) ? userError(error.message) : error
  return data
}

export default function Friends({ invite }) {
  const { me, people, friends, rounds, refresh } = useData()
  const self = people[me]
  const [code, setCode] = useState('')
  const [name, setName] = useState()
  const [message, setMessage] = useState()
  const [inviteResult, setInviteResult] = useState()
  const [profileError, setProfileError] = useState()
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)

  // Opening someone's invite link (#/add/CODE) adds them straight away.
  useEffect(() => {
    if (!invite) return
    addFriend(invite).then(
      (f) => {
        setInviteResult({ text: `${f.name} is now your friend. Challenge them from the list below.` })
        refresh()
      },
      (e) => setInviteResult({ error: true, text: friendly(e, 'add that friend') }),
    )
  }, [invite, refresh])

  async function submitCode(e) {
    e.preventDefault()
    setBusy(true)
    setMessage()
    try {
      const f = await addFriend(code)
      setMessage({ text: `${f.name} is now your friend.` })
      setCode('')
      await refresh()
    } catch (err) {
      setMessage({ error: true, text: friendly(err, 'add that friend') })
    }
    setBusy(false)
  }

  async function share() {
    const link = `${location.origin}/#/add/${self.friend_code}/${encodeURIComponent(self.name)}`
    if (navigator.share) {
      navigator.share({ title: 'MealSnapss', text: `Add me on MealSnapss with the code ${self.friend_code}`, url: link }).catch(() => {})
    } else {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    }
  }

  async function changePhoto(file) {
    setProfileError()
    setUploadingPhoto(true)
    try {
      const path = `${me}/${Date.now()}.jpg`
      const upload = await supabase.storage.from('avatars').upload(path, await shrink(file, 400, true), { contentType: 'image/jpeg' })
      if (upload.error) throw upload.error
      const { error } = await supabase.from('profiles').update({ avatar_path: path }).eq('id', me)
      if (error) throw error
      if (self.avatar_path) await supabase.storage.from('avatars').remove([self.avatar_path])
      await refresh()
    } catch (err) {
      setProfileError(friendly(err, 'change your photo'))
    }
    setUploadingPhoto(false)
  }

  async function saveColor(color) {
    setProfileError()
    const { error } = await supabase.from('profiles').update({ color }).eq('id', me)
    if (error) setProfileError(friendly(error, 'save your colour'))
    else refresh()
  }

  async function saveName(e) {
    e.preventDefault()
    const { error } = await supabase.from('profiles').update({ name: name.trim() }).eq('id', me)
    if (error) setProfileError(friendly(error, 'save your name'))
    else {
      setProfileError()
      setName()
      refresh()
    }
  }

  return (
    <main className="screen">
      <header className="page-head">
        <h1>Friends</h1>
      </header>

      {inviteResult && (
        <p className={`note${inviteResult.error ? ' note-error' : ''}`} role={inviteResult.error ? 'alert' : 'status'}>
          {inviteResult.text}
        </p>
      )}

      {self && (
        <section className="card">
          <div className="profile">
          <label className="avatar-edit">
            <Avatar person={self} size={72} />
            {uploadingPhoto && <span className="avatar-busy spinner" role="progressbar" aria-label="Uploading photo" />}
            <input
              type="file"
              accept="image/*"
              disabled={uploadingPhoto}
              onChange={(e) => e.target.files[0] && changePhoto(e.target.files[0])}
            />
            <span className="avatar-badge" aria-hidden="true">
              <Icon name="camera" size={16} />
            </span>
            <span className="sr-only">Change profile picture</span>
          </label>
          <form className="name-form" onSubmit={saveName}>
            <label className="field">
              Your name
              <input value={name ?? self.name} onChange={(e) => setName(e.target.value)} required pattern=".*\S.*" title="Enter a name" />
            </label>
            <AnimatePresence>
              {name !== undefined && name !== self.name && (
                <motion.button className="btn small" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}>
                  Save
                </motion.button>
              )}
            </AnimatePresence>
          </form>
          </div>
          <fieldset className="colors">
            <legend>Your colour</legend>
            {Object.entries(playerColors).map(([key, hex]) => (
              <label key={key} className="color-swatch" style={{ background: hex }}>
                <input
                  type="radio"
                  name="color"
                  value={key}
                  checked={colorOf(self) === hex}
                  onChange={() => saveColor(key)}
                  aria-label={key}
                />
                {colorOf(self) === hex && <Icon name="check" size={16} />}
              </label>
            ))}
          </fieldset>
          {profileError && (
            <p className="error" role="alert">
              {profileError}
            </p>
          )}
        </section>
      )}

      {/* Friends first: it's what a returning player comes here for. Adding a friend comes after. */}
      <section className="group">
        <h2 className="label">Your friends</h2>
        {friends.length === 0 ? (
          <p className="muted">No friends yet. Share your code below, or enter theirs.</p>
        ) : (
          <ul className="rows">
            {friends.map((f) => {
              const record = recordText(tally(rounds ?? [], me, f))
              return (
                <li key={f} className="row static">
                  <Avatar person={people[f]} size={44} />
                  <span className="row-main">
                    <strong>{people[f]?.name}</strong>
                    <span className="row-sub num" aria-label={`Your record against them: ${record}`}>
                      {record}
                    </span>
                  </span>
                  <a className="btn small tonal" href={`#/new/${f}`}>
                    Challenge
                  </a>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {/* Both halves of adding a friend in one place: give your code, or enter theirs. */}
      <form className="card" onSubmit={submitCode}>
        <h2>Add a friend</h2>
        {self && (
          <>
            <p className="muted">Share your code</p>
            <p className="code num" aria-label={self.friend_code.split('').join(' ')}>
              {self.friend_code}
            </p>
            <button type="button" className="btn primary" onClick={share}>
              <Icon name="share" />
              {copied ? 'Link copied' : 'Share invite link'}
            </button>
          </>
        )}
        <p className="muted divider">or enter theirs</p>
        <div className="inline">
          <input
            placeholder="Their code"
            aria-label="Friend code"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            maxLength={6}
            autoCapitalize="characters"
            autoComplete="off"
            required
          />
          <button className="btn" disabled={busy || code.length < 6}>
            Add
          </button>
        </div>
        {message && (
          <p className={message.error ? 'error' : 'success'} role={message.error ? 'alert' : 'status'}>
            {message.text}
          </p>
        )}
      </form>

      <button className="btn ghost sign-out" onClick={() => supabase.auth.signOut()}>
        <Icon name="signOut" />
        Sign out
      </button>
    </main>
  )
}

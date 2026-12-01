import { Suspense, lazy, useEffect, useState } from 'react'
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'motion/react'
import { supabase } from './supabase'
import { DataProvider, useData } from './data'
import { billDue, needsAttention, opponentOf } from './lib'
import Auth from './Auth'
import Matches from './Matches'
import Stats from './Stats'
import Friends from './Friends'
import NewChallenge from './NewChallenge'
import Round from './Round'
import Avatar from './Avatar'
import Icon from './Icon'

// Leaflet is the biggest dependency, so it loads only when the Map tab opens.
const MapView = lazy(() => import('./MapView'))

// Hash routes (#/round/<id>) so the Android back button walks the app's history.
function useRoute() {
  const [hash, setHash] = useState(location.hash)
  useEffect(() => {
    const onChange = () => setHash(location.hash)
    addEventListener('hashchange', onChange)
    return () => removeEventListener('hashchange', onChange)
  }, [])
  const [, page = '', id] = hash.slice(1).split('/')
  return [page, id]
}

// An invite link (#/add/CODE/Name) is remembered across sign-up and email confirmation,
// then applied once the new player is signed in.
function rememberInvite() {
  const m = location.hash.match(/^#\/add\/([A-Z0-9]{6})(?:\/([^/]+))?/i)
  if (!m) return
  try {
    localStorage.setItem('invite', JSON.stringify({ code: m[1].toUpperCase(), from: m[2] ? decodeURIComponent(m[2]) : '' }))
  } catch {
    // Without storage, the link still works for someone already signed in.
  }
}

function takeInvite() {
  try {
    const invite = JSON.parse(localStorage.getItem('invite') ?? 'null')
    localStorage.removeItem('invite')
    return invite
  } catch {
    return null
  }
}

export default function App() {
  const [session, setSession] = useState()
  useState(rememberInvite)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  if (session === undefined) return null
  return (
    <MotionConfig reducedMotion="user">
      {session ? (
        <DataProvider me={session.user.id}>
          <Shell />
        </DataProvider>
      ) : (
        <Auth />
      )}
    </MotionConfig>
  )
}

const tabs = [
  ['', 'Matches', 'list'],
  ['stats', 'Stats', 'chart'],
  ['map', 'Map', 'map'],
  ['friends', 'Friends', 'users'],
]

function Shell() {
  const [page, id] = useRoute()

  useEffect(() => {
    const invite = takeInvite()
    if (invite && page !== 'add') location.replace(`#/add/${invite.code}`)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const isTab = ['', 'stats', 'map', 'friends', 'add'].includes(page)
  const reduce = useReducedMotion()
  // New challenge grows out of the floating + button, Material's container transform.
  const fromFab = 'circle(28px at calc(100% - 44px) calc(100% - 124px))'
  const enter =
    page === 'new' && !reduce
      ? { initial: { clipPath: fromFab }, animate: { clipPath: 'circle(1400px at calc(100% - 44px) calc(100% - 124px))' } }
      : { initial: isTab ? { opacity: 0 } : { opacity: 0, x: 48 }, animate: { opacity: 1, x: 0 } }
  const activeTab = page === 'add' ? 'friends' : page

  const screen =
    page === 'stats' ? <Stats />
    : page === 'map' ? (
      <Suspense fallback={null}>
        <MapView />
      </Suspense>
    )
    : page === 'friends' ? <Friends />
    : page === 'add' ? <Friends invite={id} />
    : page === 'new' ? <NewChallenge friendId={id} />
    : page === 'round' ? <Round id={id} />
    : <Matches />

  return (
    <>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={`${page}/${id ?? ''}`}
          className="page"
          initial={enter.initial}
          animate={enter.animate}
          exit={{ opacity: 0 }}
          transition={{ duration: page === 'new' ? 0.45 : 0.24, ease: [0.2, 0, 0, 1] }}
        >
          {screen}
        </motion.div>
      </AnimatePresence>
      {isTab && (
        <div className="dock">
          <div className="dock-row">
            {page !== '' && <LiveBanner />}
            <motion.a
              className={`fab${page === '' ? ' extended' : ''}`}
              href="#/new"
              aria-label="Challenge a friend"
              whileTap={{ scale: 0.94 }}
              layout
            >
              <Icon name="plus" />
              {page === '' && <span>Challenge</span>}
            </motion.a>
          </div>
          <nav className="navbar" aria-label="Main">
            {tabs.map(([key, label, icon]) => (
              <a key={key} className="tab" href={`#/${key}`} aria-current={activeTab === key ? 'page' : undefined}>
                <span className="tab-icon">
                  {activeTab === key && (
                    <motion.span layoutId="tab-pill" className="tab-pill" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />
                  )}
                  <Icon name={icon} />
                </span>
                <span>{label}</span>
              </a>
            ))}
          </nav>
        </div>
      )}
    </>
  )
}

// A strip above the tab bar leading back to whatever match is waiting on you.
function LiveBanner() {
  const { me, rounds, people } = useData()
  const live = (rounds ?? []).filter((r) => needsAttention(r, me))
  // What's waiting on me comes first: a challenge to answer, then a bill to enter.
  const urgency = (r) => (r.result === 'invited' && r.player_b === me ? 2 : billDue(r, me) ? 1 : 0)
  live.sort((a, b) => urgency(b) - urgency(a))
  const r = live[0]
  // Your own challenge waiting on a friend isn't something you can act on.
  const needsMe = (x) => !(x.result === 'invited' && x.player_a === me)
  const more = live.slice(1).filter(needsMe).length
  const name = r && (people[opponentOf(r, me)]?.name ?? 'Your friend')
  const text =
    !r ? null
    : billDue(r, me) ? 'You lost: enter the bill'
    : r.result === 'pending' ? `Match with ${name} in progress`
    : r.player_b === me ? `${name} challenged you`
    : `Waiting for ${name} to accept`

  return (
    <AnimatePresence>
      {r && (
        <motion.a
          key={r.id}
          className="banner"
          href={`#/round/${r.id}`}
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 24, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
        >
          <Avatar person={people[opponentOf(r, me)]} size={36} />
          <span className="banner-text">
            <strong>{text}</strong>
            <small>{r.restaurant}</small>
          </span>
          {more > 0 && (
            <span className="banner-count" aria-label={`${more} more ${more === 1 ? 'match needs' : 'matches need'} you`}>
              +{more}
            </span>
          )}
          <Icon name="chevron" />
        </motion.a>
      )}
    </AnimatePresence>
  )
}

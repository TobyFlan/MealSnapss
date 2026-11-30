// Without a photo, each person gets an initial on a fixed colour picked from their id, like a Google account.
const tones = ['#0b57d0', '#b3261e', '#146c2e', '#7c4dbe', '#00639b', '#8c4a00']

function hash(text = '') {
  let h = 0
  for (const c of text) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return h
}

export default function Avatar({ person, size = 40 }) {
  const style = { width: size, height: size, fontSize: size * 0.42 }
  if (person?.avatar) return <img className="avatar" style={style} src={person.avatar} alt="" />
  return (
    <span className="avatar" style={{ ...style, background: tones[hash(person?.id) % tones.length] }} aria-hidden="true">
      {person?.name?.[0]?.toUpperCase()}
    </span>
  )
}

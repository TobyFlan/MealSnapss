import { colorOf } from './color'

export default function Avatar({ person, size = 40 }) {
  const style = { width: size, height: size, fontSize: size * 0.42, '--ring': colorOf(person) }
  if (person?.avatar) return <img className="avatar" style={style} src={person.avatar} alt="" />
  return (
    <span className="avatar" style={{ ...style, background: colorOf(person) }} aria-hidden="true">
      {person?.name?.[0]?.toUpperCase()}
    </span>
  )
}

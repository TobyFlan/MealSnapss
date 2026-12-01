export const isDecided = (r) => ['a_won', 'b_won', 'void'].includes(r.result)
export const isLive = (r) => r.result === 'invited' || r.result === 'pending'
export const opponentOf = (round, me) => (round.player_a === me ? round.player_b : round.player_a)

// I lost and the bill hasn't been entered yet.
export const billDue = (r, me) => isDecided(r) && r.result !== 'void' && r.bill_amount == null && !sides(r, me)[0].won
// Matches that still need something from me or my friend.
export const needsAttention = (r, me) => isLive(r) || billDue(r, me)

// The current user's side first.
export function sides(round, me) {
  const a = { id: round.player_a, url: round.url_a, key: 'photo_a', won: round.result === 'a_won' }
  const b = { id: round.player_b, url: round.url_b, key: 'photo_b', won: round.result === 'b_won' }
  return round.player_b === me ? [b, a] : [a, b]
}

// Decided matches, oldest first, each with the running lead (wins − losses) and running
// money balance (what opponents paid − what I paid, in TWD) up to and including it.
// The loser pays the bill; void matches and unconverted bills don't count.
export function timeline(rounds, me, friend) {
  let lead = 0
  let net = 0
  return rounds
    .filter((r) => isDecided(r) && (!friend || opponentOf(r, me) === friend))
    .sort((x, y) => x.created_at.localeCompare(y.created_at))
    .map((r) => {
      const won = r.result === 'void' ? null : sides(r, me)[0].won
      if (won !== null) lead += won ? 1 : -1
      const bill = won !== null && r.bill_twd != null ? Number(r.bill_twd) : null
      if (bill !== null) net += won ? bill : -bill
      return { round: r, won, bill, lead, net }
    })
}

export function tally(rounds, me, friend) {
  const t = { wins: 0, losses: 0, ties: 0, myPaid: 0, theirPaid: 0 }
  for (const p of timeline(rounds, me, friend)) {
    if (p.won === null) t.ties++
    else if (p.won) t.wins++
    else t.losses++
    if (p.bill !== null) {
      if (p.won) t.theirPaid += p.bill
      else t.myPaid += p.bill
    }
  }
  return t
}

// rates are units of `currency` per 1 TWD.
export const toTwd = (amount, currency, rates) => (rates[currency] ? Math.round(amount / rates[currency]) : null)

// The current run of results against a friend, newest first, ignoring ties.
// { who: 'me' | 'them', count } or null when there's no decided match yet.
export function streak(rounds, me, friend) {
  const results = timeline(rounds, me, friend)
    .filter((p) => p.won !== null)
    .map((p) => p.won)
    .reverse()
  if (!results.length) return null
  let count = 0
  while (count < results.length && results[count] === results[0]) count++
  return { who: results[0] ? 'me' : 'them', count }
}

// The largest converted bill in the filtered history.
export function biggestBill(rounds, me, friend) {
  return timeline(rounds, me, friend)
    .filter((p) => p.bill !== null)
    .reduce((top, p) => (!top || p.bill > top.bill ? p : top), null)
}

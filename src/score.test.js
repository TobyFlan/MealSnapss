import { test } from 'node:test'
import assert from 'node:assert/strict'
import { biggestBill, billDue, sides, streak, tally, timeline, toTwd } from './score.js'

let day = 0
const round = (result, bill_twd, player_a = 'me', player_b = 'sam') => ({
  player_a,
  player_b,
  result,
  bill_twd,
  created_at: `2026-11-${String(++day).padStart(2, '0')}`,
})

const rounds = [
  round('a_won', 1000), // I won vs Sam, Sam paid
  round('a_won', 500, 'sam', 'me'), // Sam won, I paid
  round('void', 900),
  round('pending', null),
  round('invited', null),
  round('b_won', null), // I lost, bill not converted yet
  round('a_won', 300, 'me', 'ana'), // I won vs Ana
]

test('the loser pays; ties, live and unconverted bills are left out', () => {
  assert.deepEqual(tally(rounds, 'me'), { wins: 2, losses: 2, ties: 1, myPaid: 500, theirPaid: 1300 })
})

test('filters by friend', () => {
  assert.deepEqual(tally(rounds, 'me', 'ana'), { wins: 1, losses: 0, ties: 0, myPaid: 0, theirPaid: 300 })
})

test('running lead and balance, oldest first', () => {
  const points = timeline(rounds, 'me', 'sam')
  assert.deepEqual(
    points.map((p) => [p.lead, p.net]),
    [
      [1, 1000],
      [0, 500],
      [0, 500],
      [-1, 500],
    ],
  )
})

test('my side is always first', () => {
  assert.equal(sides(round('b_won', 0), 'sam')[0].won, true)
  assert.equal(sides(round('b_won', 0), 'me')[0].won, false)
})

test('converts to TWD with rates per TWD', () => {
  assert.equal(toTwd(4380, 'JPY', { JPY: 4.63, TWD: 1 }), 946)
  assert.equal(toTwd(10, 'XXX', { TWD: 1 }), null)
})

test('a bill is due only from the loser of a decided match', () => {
  assert.equal(billDue(round('b_won', null), 'me'), true)
  assert.equal(billDue(round('b_won', null), 'sam'), false)
  assert.equal(billDue({ ...round('b_won', null), bill_amount: 500 }, 'me'), false)
  assert.equal(billDue(round('void', null), 'me'), false)
  assert.equal(billDue(round('pending', null), 'me'), false)
})

test('streak counts the latest run against a friend, skipping ties', () => {
  // vs Sam, oldest first: I won, Sam won, tie, Sam won (unconverted bill)
  assert.deepEqual(streak(rounds, 'me', 'sam'), { who: 'them', count: 2 })
  assert.deepEqual(streak(rounds, 'me', 'ana'), { who: 'me', count: 1 })
  assert.equal(streak(rounds, 'me', 'nobody'), null)
})

test('biggest bill ignores unconverted and tied bills', () => {
  assert.equal(biggestBill(rounds, 'me').bill, 1000)
})

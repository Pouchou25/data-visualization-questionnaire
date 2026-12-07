// Deterministically maps a Participant Number (1-72) to a visualization type
// and a presentation order for the 4 real questions (content slots 2-5).
// 3 types x 4! = 24 orderings = 72 fully-crossed combinations.

function permutations(arr) {
  if (arr.length <= 1) return [arr]
  const result = []
  for (let i = 0; i < arr.length; i++) {
    const rest = [...arr.slice(0, i), ...arr.slice(i + 1)]
    for (const perm of permutations(rest)) {
      result.push([arr[i], ...perm])
    }
  }
  return result
}

export const QUESTION_ORDERS = permutations([2, 3, 4, 5])
export const VISUALIZATION_TYPES = ['word-scale', 'full-size', 'written']
export const PARTICIPANT_COUNT = VISUALIZATION_TYPES.length * QUESTION_ORDERS.length

export function resolveParticipant(participantNumber) {
  if (!Number.isInteger(participantNumber) || participantNumber < 1 || participantNumber > PARTICIPANT_COUNT) {
    throw new Error(`Participant number must be an integer between 1 and ${PARTICIPANT_COUNT}.`)
  }
  const n = participantNumber - 1
  const typeIndex = Math.floor(n / QUESTION_ORDERS.length)
  const orderIndex = n % QUESTION_ORDERS.length
  return {
    type: VISUALIZATION_TYPES[typeIndex],
    order: QUESTION_ORDERS[orderIndex],
  }
}

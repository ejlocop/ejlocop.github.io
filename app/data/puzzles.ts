export const games = {
  sum: {
    title: 'Sum Trail',
    rules: 'Tap a path up, down or across to make 10. Clear every tile.',
  },
  mosaic: {
    title: 'Mosaic Turn',
    rules: 'Turn four tiles with each arrow. Match the shapes in each row.',
  },
}

export type Game = keyof typeof games
export const shapes = ['circle', 'diamond', 'arch', 'triangle']
export const pivots = [0, 1, 2, 4, 5, 6, 8, 9, 10]

// Each path covers the board once. Every group along it totals ten.
const trails = [
  [0, 1, 2, 3, 7, 6, 5, 4, 8, 9, 10, 11, 15, 14, 13, 12],
  [3, 7, 11, 15, 14, 10, 6, 2, 1, 5, 9, 13, 12, 8, 4, 0],
  [5, 6, 10, 9, 8, 4, 0, 1, 2, 3, 7, 11, 15, 14, 13, 12],
]

const groups = [
  [[3, 7], [2, 3, 5], [6, 4], [1, 5, 4], [8, 2], [2, 1, 4, 3]],
  [[6, 1, 3], [5, 5], [2, 4, 4], [7, 3], [1, 6, 3], [4, 2, 4]],
  [[2, 1, 7], [3, 4, 1, 2], [5, 2, 3], [4, 6], [1, 3, 2, 4]],
]

// Scramble a solved board with the inverse of each turn.
const turns = [[0, 6, 9], [2, 5, 8, 1], [9, 4, 2, 5, 0], [6, 8, 1, 5, 10, 4]]

export function rotate(board: number[], pivot: number, reverse = false) {
  const next = board.slice()
  const ring = [pivot, pivot + 1, pivot + 5, pivot + 4]
  ring.forEach((cell, i) => {
    next[ring[(i + (reverse ? 3 : 1)) % 4]!] = board[cell]!
  })
  return next
}

export function puzzle(game: Game, level: number) {
  const board = Array.from({ length: 16 }, (_, i) => i)
  if (game === 'mosaic') {
    return turns[level % turns.length]!.reduceRight((state, pivot) => rotate(state, pivot, true), board)
  }
  const values = groups[level % groups.length]!.flat()
  trails[(level + Math.floor(level / groups.length)) % trails.length]!.forEach((cell, i) => {
    board[cell] = values[i]!
  })
  return board
}

export function symbolAt(tile: number) {
  return shapes[Math.floor(tile / 4)]!
}

export function solved(game: Game, board: number[]) {
  return game === 'sum'
    ? board.every(value => value === 0)
    : board.every((tile, i) => symbolAt(tile) === symbolAt(board[i - i % 4]!))
}

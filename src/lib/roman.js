const NUMERALS = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]

export function roman(number) {
  let rest = number
  return NUMERALS.reduce((text, [value, letter]) => {
    const count = Math.floor(rest / value)
    rest -= count * value
    return text + letter.repeat(count)
  }, '')
}

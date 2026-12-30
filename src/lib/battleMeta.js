// ["Shared task", "BLP-2027"]: the year is left out when the venue already contains it
export const battleParts = ({ status, venue, year }) => [status, venue, !venue?.includes(year) && year].filter(Boolean)
export const battleMeta = (battle) => battleParts(battle).join(', ')

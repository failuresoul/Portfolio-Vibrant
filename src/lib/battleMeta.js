// "Shared task, BLP-2027": the year is left out when the venue already contains it
export const battleMeta = ({ status, venue, year }) =>
  [status, venue, !venue?.includes(year) && year].filter(Boolean).join(', ')

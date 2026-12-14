import { createTheme } from '@mui/material'

const ink = '#172033'
const line = '#DDE2EA'

export const theme = createTheme({
  palette: {
    primary: { main: '#2547D0' },
    secondary: { main: '#E0405E' },
    text: { primary: ink, secondary: '#5B6578' },
    background: { default: '#F3F5F8', paper: '#FFFFFF' },
    divider: line,
  },
  typography: {
    fontFamily: '"Bricolage Grotesque", system-ui, sans-serif',
    h4: { fontWeight: 700, letterSpacing: '-0.02em' },
    h5: { fontWeight: 700, letterSpacing: '-0.01em' },
    h6: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: { borderRadius: 10 },
  components: {
    MuiButton: { defaultProps: { disableElevation: true } },
    MuiPaper: { defaultProps: { variant: 'outlined' } },
    MuiAppBar: {
      defaultProps: { elevation: 0, color: 'inherit' },
      styleOverrides: { root: { borderBottom: `1px solid ${line}` } },
    },
  },
})

/** Each category gets a stable tint, so unknown categories created by an admin are covered too. */
const CATEGORY_COLORS = [
  { color: '#2547D0', tint: '#E4EAFC' },
  { color: '#A32E52', tint: '#F8E4EB' },
  { color: '#1C7556', tint: '#DFF2EA' },
  { color: '#A36000', tint: '#FAEDD9' },
  { color: '#6B3FB5', tint: '#EEE6FA' },
]

export function categoryColors(category: string) {
  const hash = [...category.toLowerCase()].reduce((sum, char) => sum + char.charCodeAt(0), 0)
  return CATEGORY_COLORS[hash % CATEGORY_COLORS.length]
}

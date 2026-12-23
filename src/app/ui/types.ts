/** Tom visual partilhado por pills, callouts e estados de registo. */
export type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'danger'

export type UiButtonVariant = 'primary' | 'ghost'

export type StatusMeta = {
  label: string
  tone: Tone
}

export type NavItem = {
  to: string
  label: string
  icon: string
  exact?: boolean
  mobile?: boolean
}

export type ActionMenuItem = {
  value: string
  title: string
  icon: string
  to?: string
  danger?: boolean
}

export type UiSelectOption = {
  value: string
  label: string
}

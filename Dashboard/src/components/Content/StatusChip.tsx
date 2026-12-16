import type { EntryStatus } from './types'

type StatusChipProps = {
  status: EntryStatus
  dark?: boolean
}

const StatusChip = ({ status, dark = false }: StatusChipProps) => (
  <span
    className={`chip ${status === 'published' ? 'chip-pub' : 'chip-draft'}${dark ? ' dark' : ''}`}
  >
    {status === 'published' ? 'Published' : 'Draft'}
  </span>
)

export default StatusChip

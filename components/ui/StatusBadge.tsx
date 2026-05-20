import { cn } from '@/lib/utils'
import type { ProposalStatus } from '@/lib/types'

const config: Record<ProposalStatus, { label: string; className: string }> = {
  draft: {
    label: 'Draft',
    className: 'bg-white/5 text-white/40 border-white/10',
  },
  sent: {
    label: 'Sent',
    className: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  },
  approved: {
    label: 'Approved',
    className: 'bg-green-500/10 text-green-400 border-green-500/20',
  },
}

export function StatusBadge({ status }: { status: ProposalStatus }) {
  const { label, className } = config[status]
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide border',
        className
      )}
    >
      {label}
    </span>
  )
}

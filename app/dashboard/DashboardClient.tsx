'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { nanoid } from 'nanoid'
import { createClient } from '@/lib/supabase/client'
import { Logo } from '@/components/ui/Logo'
import { Button } from '@/components/ui/Button'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { makeDefaultBlocks, getProposalTitle } from '@/lib/utils'
import type { Proposal } from '@/lib/types'
import { Plus, Copy, Pencil, Trash2, Settings, LogOut, FileText } from 'lucide-react'

interface Props { proposals: Proposal[] }

export function DashboardClient({ proposals: initial }: Props) {
  const router = useRouter()
  const supabase = createClient()
  const [proposals, setProposals] = useState(initial)
  const [creating, setCreating] = useState(false)

  async function handleNew() {
    setCreating(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }

    const id = nanoid(10)
    const { error } = await supabase.from('proposals').insert({
      id,
      user_id: user.id,
      internal_title: 'New Proposal',
      client_name: '',
      event_name: '',
      blocks: makeDefaultBlocks(),
      status: 'draft',
    })
    if (!error) router.push(`/proposals/${id}`)
    else setCreating(false)
  }

  async function handleDuplicate(p: Proposal) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const id = nanoid(10)
    await supabase.from('proposals').insert({
      id,
      user_id: user.id,
      internal_title: `${p.internal_title} (copy)`,
      client_name: p.client_name,
      event_name: p.event_name,
      blocks: p.blocks,
      status: 'draft',
    })
    router.refresh()
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this proposal? This cannot be undone.')) return
    await supabase.from('proposals').delete().eq('id', id)
    setProposals(prev => prev.filter(p => p.id !== id))
  }

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  function copyLink(id: string) {
    const url = `${window.location.origin}/p/${id}`
    navigator.clipboard.writeText(url)
  }

  return (
    <div className="min-h-screen">
      {/* Top nav */}
      <header className="sticky top-0 z-20 glass border-b border-white/[0.06]">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <Logo size={28} />
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => router.push('/settings')}>
              <Settings size={15} /> Settings
            </Button>
            <Button variant="ghost" size="sm" onClick={handleSignOut}>
              <LogOut size={15} /> Sign out
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10">
        {/* Page heading */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">Proposals</h1>
            <p className="text-white/40 text-sm mt-1">{proposals.length} total</p>
          </div>
          <Button onClick={handleNew} disabled={creating} size="md">
            <Plus size={16} />
            {creating ? 'Creating…' : 'New Proposal'}
          </Button>
        </div>

        {/* Empty state */}
        {proposals.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 text-center animate-fade-up">
            <div className="w-16 h-16 rounded-2xl gradient-bg flex items-center justify-center mb-5">
              <FileText size={28} className="text-white" />
            </div>
            <h2 className="text-lg font-semibold mb-2">No proposals yet</h2>
            <p className="text-white/40 text-sm mb-6 max-w-xs">
              Create your first proposal and send a beautiful branded link to your client.
            </p>
            <Button onClick={handleNew} disabled={creating}>
              <Plus size={15} /> Create first proposal
            </Button>
          </div>
        )}

        {/* Proposal grid */}
        {proposals.length > 0 && (
          <div className="grid gap-4">
            {proposals.map((p, i) => (
              <div
                key={p.id}
                className="group animate-fade-up rounded-xl border border-white/[0.07] bg-white/[0.03] hover:bg-white/[0.05] transition-colors"
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <div className="p-5 flex items-center gap-4">
                  {/* Cover thumbnail */}
                  <div className="w-14 h-14 rounded-lg flex-shrink-0 overflow-hidden gradient-bg opacity-40 flex items-center justify-center">
                    <FileText size={22} className="text-white" />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold truncate">{getProposalTitle(p.blocks) || p.internal_title}</span>
                      <StatusBadge status={p.status} />
                    </div>
                    <div className="text-sm text-white/40 truncate">
                      {p.client_name || 'No client'} · Updated {new Date(p.updated_at).toLocaleDateString('en-SA')}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost" size="sm"
                      onClick={() => copyLink(p.id)}
                      aria-label="Copy client link"
                      title="Copy client link"
                    >
                      <Copy size={14} />
                    </Button>
                    <Button
                      variant="ghost" size="sm"
                      onClick={() => handleDuplicate(p)}
                      aria-label="Duplicate proposal"
                      title="Duplicate"
                    >
                      <FileText size={14} />
                    </Button>
                    <Button
                      variant="ghost" size="sm"
                      onClick={() => router.push(`/proposals/${p.id}`)}
                      aria-label="Edit proposal"
                      title="Edit"
                    >
                      <Pencil size={14} />
                    </Button>
                    <Button
                      variant="danger" size="sm"
                      onClick={() => handleDelete(p.id)}
                      aria-label="Delete proposal"
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>

                  {/* Edit button always visible on mobile */}
                  <Button
                    variant="outline" size="sm"
                    className="sm:hidden"
                    onClick={() => router.push(`/proposals/${p.id}`)}
                  >
                    Edit
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

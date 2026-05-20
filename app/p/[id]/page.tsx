import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ProposalView } from './ProposalView'
import type { Metadata } from 'next'

interface Props { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const supabase = await createClient()
  const { data } = await supabase.from('proposals').select('event_name, client_name').eq('id', id).single()
  return {
    title: data ? `${data.event_name} — The Touch Proposal` : 'Event Proposal',
    description: data ? `Event proposal for ${data.client_name}` : 'Event proposal by The Touch',
    themeColor: '#12122A',
  }
}

export default async function ProposalPublicPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()
  const { data: proposal } = await supabase
    .from('proposals')
    .select('*')
    .eq('id', id)
    .single()

  if (!proposal) notFound()

  return <ProposalView proposal={proposal} />
}

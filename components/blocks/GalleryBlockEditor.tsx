'use client'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import type { GalleryBlock } from '@/lib/types'

interface Props { block: GalleryBlock; onChange: (c: Partial<GalleryBlock>) => void }

const inputCls = "bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors w-full"

export function GalleryBlockEditor({ block, onChange }: Props) {
  function updateImage(index: number, url: string) {
    const images = [...block.images]
    images[index] = url
    onChange({ images })
  }
  function removeImage(index: number) {
    onChange({ images: block.images.filter((_, i) => i !== index) })
  }
  function addImage() {
    onChange({ images: [...block.images, ''] })
  }

  return (
    <div className="flex flex-col gap-2.5">
      {block.images.map((url, i) => (
        <div key={i} className="flex gap-2 items-center">
          <input type="url" className={inputCls} placeholder="Image URL"
            value={url} onChange={e => updateImage(i, e.target.value)}
            aria-label={`Gallery image ${i + 1} URL`} />
          <Button variant="danger" size="sm" onClick={() => removeImage(i)} aria-label={`Remove image ${i + 1}`}>
            <Trash2 size={12} />
          </Button>
        </div>
      ))}
      {block.images.length < 3 && (
        <Button variant="outline" size="sm" onClick={addImage} className="border-dashed">
          <Plus size={13} /> Add image {block.images.length > 0 ? `(${block.images.length}/3)` : ''}
        </Button>
      )}
      <p className="text-[11px] text-white/25">Paste image URLs — direct upload coming in next update.</p>
    </div>
  )
}

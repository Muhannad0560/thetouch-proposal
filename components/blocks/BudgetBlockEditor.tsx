'use client'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { formatSAR, calcBudget } from '@/lib/utils'
import type { BudgetBlock, LineItem } from '@/lib/types'

interface Props { block: BudgetBlock; onChange: (c: Partial<BudgetBlock>) => void }

const inputCls = "bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors"

export function BudgetBlockEditor({ block, onChange }: Props) {
  function updateItem(id: string, changes: Partial<LineItem>) {
    onChange({ items: block.items.map(i => i.id === id ? { ...i, ...changes } : i) })
  }
  function addItem() {
    onChange({ items: [...block.items, { id: crypto.randomUUID(), service: '', vendor: '', amountSAR: 0 }] })
  }
  function removeItem(id: string) {
    onChange({ items: block.items.filter(i => i.id !== id) })
  }

  const { subtotal, vat, total } = calcBudget(block)

  return (
    <div className="flex flex-col gap-3">
      {/* Column headers */}
      <div className="grid grid-cols-[1fr_1fr_100px_32px] gap-2 px-1">
        <span className="text-[10px] uppercase tracking-[1.5px] text-white/25 font-semibold">Service</span>
        <span className="text-[10px] uppercase tracking-[1.5px] text-white/25 font-semibold">Vendor</span>
        <span className="text-[10px] uppercase tracking-[1.5px] text-white/25 font-semibold">SAR</span>
        <span />
      </div>

      {/* Line items */}
      {block.items.map((item) => (
        <div key={item.id} className="grid grid-cols-[1fr_1fr_100px_32px] gap-2 items-center">
          <input type="text" className={inputCls} placeholder="Service name" value={item.service}
            onChange={e => updateItem(item.id, { service: e.target.value })} aria-label="Service name" />
          <input type="text" className={inputCls} placeholder="Vendor" value={item.vendor}
            onChange={e => updateItem(item.id, { vendor: e.target.value })} aria-label="Vendor name" />
          <input type="number" className={`${inputCls} tabular-nums`} placeholder="0" min={0}
            value={item.amountSAR || ''} onChange={e => updateItem(item.id, { amountSAR: parseFloat(e.target.value) || 0 })}
            aria-label="Amount in SAR" />
          <Button variant="danger" size="sm" onClick={() => removeItem(item.id)} aria-label="Remove line item">
            <Trash2 size={12} />
          </Button>
        </div>
      ))}

      <Button variant="outline" size="sm" onClick={addItem} className="border-dashed mt-1">
        <Plus size={13} /> Add line item
      </Button>

      {/* Totals */}
      <div className="border-t border-white/10 pt-3 mt-1 flex flex-col gap-1 text-sm">
        <div className="flex justify-between text-white/40">
          <span>Subtotal</span>
          <span className="tabular-nums">SAR&nbsp;{formatSAR(subtotal)}</span>
        </div>
        <div className="flex justify-between text-white/40">
          <span className="flex items-center gap-2">
            VAT (15%)
            <button
              onClick={() => onChange({ showVatLine: !block.showVatLine })}
              className="text-[10px] text-purple-400 underline"
              aria-label={block.showVatLine ? 'Hide VAT line on proposal' : 'Show VAT line on proposal'}
            >
              {block.showVatLine ? 'shown' : 'hidden'}
            </button>
          </span>
          <span className="tabular-nums">SAR&nbsp;{formatSAR(vat)}</span>
        </div>
        <div className="flex justify-between font-bold text-base mt-1">
          <span>Total</span>
          <span className="tabular-nums gradient-text">SAR&nbsp;{formatSAR(total)}</span>
        </div>
      </div>
    </div>
  )
}

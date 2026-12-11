import { GripVertical, Plus } from 'lucide-react'
import type { DragEvent } from 'react'
import { PALETTE_SECTIONS } from '../data/presets'
import type { BlockCategory, BlockType, DragSource } from '../types/scratch'

interface BlockPaletteProps {
  onDragStartSource: (source: DragSource) => void
  onDragEndSource: () => void
  onQuickAddBlock: (blockType: BlockType) => void
}

const CATEGORY_STYLES: Record<
  BlockCategory,
  { bg: string; border: string; pill: string }
> = {
  motion: {
    bg: 'bg-[#4C97FF] hover:bg-[#3B87F5]',
    border: 'border-[#3373CC]',
    pill: 'bg-white/95 text-[#1E293B]',
  },
  looks: {
    bg: 'bg-[#9966FF] hover:bg-[#8A52F7]',
    border: 'border-[#774DCB]',
    pill: 'bg-white/95 text-[#1E293B]',
  },
  control: {
    bg: 'bg-[#FFAB19] hover:bg-[#F59E0B]',
    border: 'border-[#CF8B17]',
    pill: 'bg-white/95 text-[#1E293B]',
  },
}

function renderPaletteBlockLabel(
  type: BlockType,
  pillClass: string,
) {
  switch (type) {
    case 'move':
      return (
        <span className="flex flex-wrap items-center gap-1.5">
          <span>Move</span>
          <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${pillClass}`}>
            10
          </span>
          <span>steps</span>
        </span>
      )
    case 'turn':
      return (
        <span className="flex flex-wrap items-center gap-1.5">
          <span>Turn</span>
          <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${pillClass}`}>
            15
          </span>
          <span>degrees</span>
        </span>
      )
    case 'goto':
      return (
        <span className="flex flex-wrap items-center gap-1.5">
          <span>Go to x:</span>
          <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${pillClass}`}>
            0
          </span>
          <span>y:</span>
          <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${pillClass}`}>
            0
          </span>
        </span>
      )
    case 'say':
      return (
        <span className="flex flex-wrap items-center gap-1.5">
          <span>Say</span>
          <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${pillClass}`}>
            Hello!
          </span>
          <span>for</span>
          <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${pillClass}`}>
            2
          </span>
          <span>seconds</span>
        </span>
      )
    case 'think':
      return (
        <span className="flex flex-wrap items-center gap-1.5">
          <span>Think</span>
          <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${pillClass}`}>
            Hmm...
          </span>
          <span>for</span>
          <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${pillClass}`}>
            2
          </span>
          <span>seconds</span>
        </span>
      )
    case 'repeat':
      return (
        <span className="flex flex-wrap items-center gap-1.5">
          <span>Repeat</span>
          <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${pillClass}`}>
            10
          </span>
          <span>times</span>
        </span>
      )
  }
}

export function BlockPalette({
  onDragStartSource,
  onDragEndSource,
  onQuickAddBlock,
}: BlockPaletteProps) {
  const handleDragStart = (
    e: DragEvent<HTMLDivElement>,
    blockType: BlockType,
  ) => {
    e.dataTransfer.effectAllowed = 'copy'
    e.dataTransfer.setData('text/plain', `palette:${blockType}`)
    onDragStartSource({ kind: 'palette', blockType })
  }

  return (
    <aside className="flex h-full flex-col border-r border-slate-200 bg-white">
      <div className="border-b border-slate-200 px-4 py-3">
        <h2 className="text-sm font-bold tracking-wide text-slate-800 uppercase">
          Blocks
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Drag blocks into the workspace
        </p>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto p-4">
        {PALETTE_SECTIONS.map((section) => {
          const style = CATEGORY_STYLES[section.category]
          return (
            <div key={section.category}>
              <div className="mb-2.5 flex items-center gap-2">
                <span
                  className="inline-block h-3 w-3 rounded-full"
                  style={{ backgroundColor: section.accentHex }}
                />
                <h3 className="text-xs font-bold tracking-wider text-slate-600 uppercase">
                  {section.title}
                </h3>
              </div>

              <div className="space-y-2.5">
                {section.blocks.map((blk) => (
                  <div
                    key={blk.type}
                    draggable
                    onDragStart={(e) => handleDragStart(e, blk.type)}
                    onDragEnd={onDragEndSource}
                    className={`group relative flex cursor-grab items-center justify-between gap-2 rounded-lg border-b-4 px-2.5 py-2 text-[13px] font-semibold text-white shadow-sm transition active:cursor-grabbing active:scale-[0.98] ${style.bg} ${style.border}`}
                  >
                    <div className="flex items-center gap-1.5 select-none">
                      <GripVertical className="h-3.5 w-3.5 shrink-0 opacity-70" />
                      {renderPaletteBlockLabel(blk.type, style.pill)}
                    </div>
                    <button
                      type="button"
                      title="Append block to script"
                      onClick={() => onQuickAddBlock(blk.type)}
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-black/15 text-white opacity-80 transition hover:bg-black/25 hover:opacity-100"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </aside>
  )
}

import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { SPRITE_TEMPLATES } from '../data/presets'
import type { SpriteKind, SpriteState } from '../types/scratch'
import { SpriteArtwork } from './SpriteArtwork'

interface SpriteManagerProps {
  sprites: SpriteState[]
  selectedSpriteId: string
  flashingSpriteIds: Set<string>
  onSelectSprite: (spriteId: string) => void
  onAddSprite: (kind: SpriteKind) => void
  onDeleteSprite: (spriteId: string) => void
}

export function SpriteManager({
  sprites,
  selectedSpriteId,
  flashingSpriteIds,
  onSelectSprite,
  onAddSprite,
  onDeleteSprite,
}: SpriteManagerProps) {
  const [pickerOpen, setPickerOpen] = useState(false)

  return (
    <div className="flex flex-1 flex-col overflow-hidden bg-slate-50">
      <div className="relative flex items-center justify-between border-b border-slate-200 bg-white px-4 py-2.5">
        <div>
          <h3 className="text-xs font-bold tracking-wider text-slate-700 uppercase">
            Sprites ({sprites.length})
          </h3>
        </div>

        <button
          type="button"
          onClick={() => setPickerOpen((prev) => !prev)}
          className="inline-flex items-center gap-1 rounded-lg bg-[#4C97FF] px-3 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#3B87F5] active:scale-95"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Sprite
        </button>

        {pickerOpen && (
          <div className="absolute top-12 right-4 z-40 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
            <p className="px-2 py-1 text-[11px] font-bold tracking-wide text-slate-400 uppercase">
              Choose a Sprite
            </p>
            <div className="mt-1 grid grid-cols-2 gap-1.5">
              {SPRITE_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.kind}
                  type="button"
                  onClick={() => {
                    onAddSprite(tpl.kind)
                    setPickerOpen(false)
                  }}
                  className="flex flex-col items-center gap-1 rounded-lg border border-slate-200 bg-slate-50/70 p-2 text-xs font-semibold text-slate-700 transition hover:border-sky-300 hover:bg-sky-50"
                >
                  <SpriteArtwork kind={tpl.kind} size={36} />
                  <span>{tpl.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-3.5">
        <div className="grid grid-cols-2 gap-2.5">
          {sprites.map((sprite) => {
            const isSelected = sprite.id === selectedSpriteId
            const isFlashing = flashingSpriteIds.has(sprite.id)

            return (
              <div
                key={sprite.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelectSprite(sprite.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    onSelectSprite(sprite.id)
                  }
                }}
                className={`group relative flex cursor-pointer items-center gap-2.5 rounded-xl border-2 bg-white p-2.5 text-left transition ${
                  isFlashing
                    ? 'border-amber-400 bg-amber-50/70 shadow-sm'
                    : isSelected
                      ? 'border-[#4C97FF] bg-sky-50/40 shadow-sm'
                      : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-slate-100/80">
                  <div
                    style={{
                      transform: `scaleX(${sprite.flipX ? -1 : 1})`,
                    }}
                  >
                    <SpriteArtwork kind={sprite.kind} size={38} />
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <p className="truncate text-xs font-bold text-slate-800">
                      {sprite.name}
                    </p>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-x-2 gap-y-0.5 text-[11px] font-medium text-slate-500">
                    <span>x: {Math.round(sprite.x)}</span>
                    <span>y: {Math.round(sprite.y)}</span>
                    <span>rot: {Math.round(sprite.rotation)}°</span>
                  </div>
                </div>

                {sprites.length > 1 && (
                  <button
                    type="button"
                    title={`Delete ${sprite.name}`}
                    onClick={(e) => {
                      e.stopPropagation()
                      onDeleteSprite(sprite.id)
                    }}
                    className="absolute top-1.5 right-1.5 rounded-md p-1 text-slate-400 opacity-0 transition group-hover:opacity-100 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

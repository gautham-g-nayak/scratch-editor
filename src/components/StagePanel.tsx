import { Play, RotateCcw, Square, Zap } from 'lucide-react'
import { useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import {
  HALF_STAGE_H,
  HALF_STAGE_W,
  SPRITE_SIZE,
  STAGE_HEIGHT,
  STAGE_WIDTH,
} from '../data/presets'
import type { CollisionEvent, SpriteState } from '../types/scratch'
import { SpriteArtwork } from './SpriteArtwork'

interface StagePanelProps {
  sprites: SpriteState[]
  selectedSpriteId: string
  isPlaying: boolean
  collisionEvent: CollisionEvent | null
  flashingSpriteIds: Set<string>
  onPlayAll: () => void
  onStopAll: () => void
  onResetPositions: () => void
  onSelectSprite: (spriteId: string) => void
  onMoveSpritePosition: (spriteId: string, x: number, y: number) => void
}

export function StagePanel({
  sprites,
  selectedSpriteId,
  isPlaying,
  collisionEvent,
  flashingSpriteIds,
  onPlayAll,
  onStopAll,
  onResetPositions,
  onSelectSprite,
  onMoveSpritePosition,
}: StagePanelProps) {
  const stageRef = useRef<HTMLDivElement | null>(null)
  const [draggingSpriteId, setDraggingSpriteId] = useState<string | null>(null)
  const dragOffsetRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 })

  const handleSpritePointerDown = (
    e: PointerEvent<HTMLDivElement>,
    sprite: SpriteState,
  ) => {
    e.stopPropagation()
    onSelectSprite(sprite.id)

    const rect = stageRef.current?.getBoundingClientRect()
    if (!rect) return

    const pointerStageX = e.clientX - rect.left - HALF_STAGE_W
    const pointerStageY = HALF_STAGE_H - (e.clientY - rect.top)
    dragOffsetRef.current = {
      dx: sprite.x - pointerStageX,
      dy: sprite.y - pointerStageY,
    }

    setDraggingSpriteId(sprite.id)
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const handleSpritePointerMove = (
    e: PointerEvent<HTMLDivElement>,
    spriteId: string,
  ) => {
    if (draggingSpriteId !== spriteId) return
    const rect = stageRef.current?.getBoundingClientRect()
    if (!rect) return

    const pointerStageX = e.clientX - rect.left - HALF_STAGE_W
    const pointerStageY = HALF_STAGE_H - (e.clientY - rect.top)

    onMoveSpritePosition(
      spriteId,
      pointerStageX + dragOffsetRef.current.dx,
      pointerStageY + dragOffsetRef.current.dy,
    )
  }

  const handleSpritePointerUp = (
    e: PointerEvent<HTMLDivElement>,
    spriteId: string,
  ) => {
    if (draggingSpriteId !== spriteId) return
    setDraggingSpriteId(null)
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
  }

  return (
    <div className="flex flex-col border-b border-slate-200 bg-white p-3">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onPlayAll}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold text-white shadow-sm transition active:scale-95 ${
              isPlaying
                ? 'bg-emerald-600 ring-2 ring-emerald-300'
                : 'bg-emerald-500 hover:bg-emerald-600'
            }`}
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            Play All
          </button>

          <button
            type="button"
            onClick={onStopAll}
            disabled={!isPlaying}
            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-rose-600 active:scale-95 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none"
          >
            <Square className="h-3.5 w-3.5 fill-current" />
            Stop
          </button>

          <button
            type="button"
            onClick={onResetPositions}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 active:scale-95"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Positions
          </button>
        </div>

        <span className="text-[11px] font-medium text-slate-400">
          Stage: {STAGE_WIDTH}×{STAGE_HEIGHT} · (0,0) center
        </span>
      </div>

      <div className="flex justify-center">
        <div
          ref={stageRef}
          style={{ width: STAGE_WIDTH, height: STAGE_HEIGHT }}
          className="relative shrink-0 overflow-hidden rounded-xl border-2 border-slate-200 bg-white shadow-inner select-none"
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-45"
            style={{
              backgroundImage:
                'linear-gradient(to right, #e2e8f0 1px, transparent 1px), linear-gradient(to bottom, #e2e8f0 1px, transparent 1px)',
              backgroundSize: '40px 40px',
              backgroundPosition: `${HALF_STAGE_W}px ${HALF_STAGE_H}px`,
            }}
          />
          <div className="pointer-events-none absolute top-0 bottom-0 left-1/2 w-px bg-slate-300/80" />
          <div className="pointer-events-none absolute right-0 left-0 top-1/2 h-px bg-slate-300/80" />
          <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded bg-white/80 px-1 text-[9px] font-semibold text-slate-400">
            0,0
          </div>

          {collisionEvent && (
            <div
              key={collisionEvent.id}
              className="pointer-events-none absolute top-2.5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50/95 px-3 py-1 text-xs font-bold text-amber-800 shadow-md backdrop-blur-xs"
            >
              <Zap className="h-3.5 w-3.5 fill-amber-400 text-amber-600" />
              <span>
                Collision Swap: {collisionEvent.spriteAName} ⇄{' '}
                {collisionEvent.spriteBName}
              </span>
            </div>
          )}

          {sprites.map((sprite) => {
            const left = HALF_STAGE_W + sprite.x
            const top = HALF_STAGE_H - sprite.y
            const isSelected = sprite.id === selectedSpriteId
            const isFlashing = flashingSpriteIds.has(sprite.id)
            const isDragging = draggingSpriteId === sprite.id

            return (
              <div
                key={sprite.id}
                onPointerDown={(e) => handleSpritePointerDown(e, sprite)}
                onPointerMove={(e) => handleSpritePointerMove(e, sprite.id)}
                onPointerUp={(e) => handleSpritePointerUp(e, sprite.id)}
                onPointerCancel={(e) => handleSpritePointerUp(e, sprite.id)}
                style={{
                  left,
                  top,
                  width: SPRITE_SIZE,
                  height: SPRITE_SIZE,
                  transform: 'translate(-50%, -50%)',
                }}
                className={`absolute flex cursor-grab items-center justify-center touch-none active:cursor-grabbing ${
                  isSelected ? 'z-20' : 'z-10'
                } ${
                  isDragging
                    ? ''
                    : 'transition-[left,top] duration-100 ease-linear'
                }`}
              >
                {sprite.bubble && (
                  <div className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 -translate-x-1/2">
                    {sprite.bubble.type === 'say' ? (
                      <div className="relative min-w-[72px] max-w-[160px] rounded-2xl border-2 border-slate-300 bg-white px-3 py-1.5 text-center text-xs font-semibold break-words text-slate-800 shadow-md">
                        {sprite.bubble.text}
                        <span className="absolute -bottom-2 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-r-2 border-b-2 border-slate-300 bg-white" />
                      </div>
                    ) : (
                      <div className="relative flex flex-col items-center">
                        <div className="min-w-[72px] max-w-[160px] rounded-3xl border-2 border-slate-300 bg-white px-3 py-1.5 text-center text-xs font-semibold break-words text-slate-800 shadow-md">
                          {sprite.bubble.text}
                        </div>
                        <span className="mt-0.5 h-2.5 w-2.5 rounded-full border-2 border-slate-300 bg-white shadow-xs" />
                        <span className="mt-0.5 ml-2 h-1.5 w-1.5 rounded-full border border-slate-300 bg-white" />
                      </div>
                    )}
                  </div>
                )}

                <div
                  className={`flex h-full w-full items-center justify-center rounded-full ${
                    isFlashing
                      ? 'animate-collision-flash ring-2 ring-amber-400 bg-amber-100/40'
                      : isSelected
                        ? 'ring-2 ring-sky-400/70 ring-offset-1'
                        : ''
                  }`}
                >
                  <div
                    style={{
                      transform: `rotate(${sprite.rotation}deg) scaleX(${
                        sprite.flipX ? -1 : 1
                      })`,
                    }}
                    className={
                      isDragging
                        ? ''
                        : 'transition-transform duration-100 ease-linear'
                    }
                  >
                    <SpriteArtwork kind={sprite.kind} size={SPRITE_SIZE} />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

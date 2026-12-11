import { Eraser, Trash2 } from 'lucide-react'
import { useState } from 'react'
import type { DragEvent } from 'react'
import type {
  BlockType,
  DragSource,
  DropLocation,
  ScriptBlock,
  SpriteState,
} from '../types/scratch'
import { DropSlot, ScriptBlockView } from './ScriptBlockView'
import { SpriteArtwork } from './SpriteArtwork'

interface ScriptWorkspaceProps {
  sprite: SpriteState | null
  activeBlockId: string | null
  isFlashing: boolean
  draggingSource: DragSource | null
  onDragStartWorkspaceBlock: (source: DragSource) => void
  onDragEndSource: () => void
  onInsertPaletteBlock: (
    blockType: BlockType,
    parentId: string | null,
    index: number,
  ) => void
  onMoveWorkspaceBlock: (
    blockId: string,
    targetParentId: string | null,
    targetIndex: number,
  ) => void
  onUpdateBlock: (blockId: string, patch: Partial<ScriptBlock>) => void
  onDeleteBlock: (blockId: string) => void
  onClearScript: () => void
}

export function ScriptWorkspace({
  sprite,
  activeBlockId,
  isFlashing,
  draggingSource,
  onDragStartWorkspaceBlock,
  onDragEndSource,
  onInsertPaletteBlock,
  onMoveWorkspaceBlock,
  onUpdateBlock,
  onDeleteBlock,
  onClearScript,
}: ScriptWorkspaceProps) {
  const [activeDrop, setActiveDrop] = useState<DropLocation | null>(null)
  const [isTrashOver, setIsTrashOver] = useState(false)

  if (!sprite) {
    return (
      <section className="flex h-full items-center justify-center bg-slate-50 text-sm text-slate-400">
        Select or add a sprite to edit its script.
      </section>
    )
  }

  const handleDragStartBlock = (
    e: DragEvent<HTMLDivElement>,
    blockId: string,
  ) => {
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', `workspace:${blockId}`)
    onDragStartWorkspaceBlock({ kind: 'workspace', blockId })
  }

  const handleDragEndBlock = () => {
    setActiveDrop(null)
    setIsTrashOver(false)
    onDragEndSource()
  }

  const handleDragOverSlot = (
    e: DragEvent<HTMLDivElement>,
    loc: DropLocation,
  ) => {
    e.preventDefault()
    e.stopPropagation()
    e.dataTransfer.dropEffect =
      draggingSource?.kind === 'palette' ? 'copy' : 'move'
    setActiveDrop(loc)
  }

  const handleDropAt = (e: DragEvent<HTMLDivElement>, loc: DropLocation) => {
    e.preventDefault()
    e.stopPropagation()

    if (draggingSource?.kind === 'palette') {
      onInsertPaletteBlock(draggingSource.blockType, loc.parentId, loc.index)
    } else if (draggingSource?.kind === 'workspace') {
      onMoveWorkspaceBlock(draggingSource.blockId, loc.parentId, loc.index)
    } else {
      const raw = e.dataTransfer.getData('text/plain')
      if (raw.startsWith('palette:')) {
        const blockType = raw.slice('palette:'.length) as BlockType
        onInsertPaletteBlock(blockType, loc.parentId, loc.index)
      } else if (raw.startsWith('workspace:')) {
        const blockId = raw.slice('workspace:'.length)
        onMoveWorkspaceBlock(blockId, loc.parentId, loc.index)
      }
    }

    setActiveDrop(null)
    setIsTrashOver(false)
    onDragEndSource()
  }

  const handleCanvasDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.dataTransfer.dropEffect =
      draggingSource?.kind === 'palette' ? 'copy' : 'move'
    setActiveDrop({ parentId: null, index: sprite.blocks.length })
  }

  const handleCanvasDrop = (e: DragEvent<HTMLDivElement>) => {
    handleDropAt(e, { parentId: null, index: sprite.blocks.length })
  }

  const handleTrashDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    if (draggingSource?.kind === 'workspace') {
      onDeleteBlock(draggingSource.blockId)
    }
    setActiveDrop(null)
    setIsTrashOver(false)
    onDragEndSource()
  }

  return (
    <section
      className={`flex h-full min-w-0 flex-col border-r border-slate-200 bg-slate-50 transition-colors ${
        isFlashing ? 'bg-amber-50/70' : ''
      }`}
    >
      <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50">
            <SpriteArtwork kind={sprite.kind} size={26} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-slate-800">
                {sprite.name} Script
              </h2>
              {isFlashing && (
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                  Swapped!
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">
              {sprite.blocks.length === 0
                ? 'Empty script'
                : `${sprite.blocks.length} top-level ${
                    sprite.blocks.length === 1 ? 'block' : 'blocks'
                  }`}
            </p>
          </div>
        </div>

        {sprite.blocks.length > 0 && (
          <button
            type="button"
            onClick={onClearScript}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
          >
            <Eraser className="h-3.5 w-3.5" />
            Clear
          </button>
        )}
      </div>

      <div
        onDragOver={handleCanvasDragOver}
        onDrop={handleCanvasDrop}
        onDragLeave={() => setActiveDrop(null)}
        className="relative flex-1 overflow-y-auto p-5"
        style={{
          backgroundImage:
            'radial-gradient(circle, #cbd5e1 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      >
        {sprite.blocks.length === 0 ? (
          <div
            className={`flex h-full min-h-[240px] flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition ${
              activeDrop !== null
                ? 'border-sky-400 bg-sky-50/80 text-sky-700'
                : 'border-slate-300 bg-white/70 text-slate-500'
            }`}
          >
            <p className="text-sm font-semibold">
              Drag blocks from the left panel here
            </p>
            <p className="mt-1 text-xs opacity-80">
              Stack Motion, Looks, and Repeat blocks to animate {sprite.name}.
            </p>
          </div>
        ) : (
          <div className="mx-auto max-w-md pb-12">
            {sprite.blocks.map((block, index) => (
              <div key={block.id}>
                <DropSlot
                  parentId={null}
                  index={index}
                  isDragging={draggingSource !== null}
                  isActiveDrop={
                    activeDrop?.parentId === null && activeDrop.index === index
                  }
                  onDragOverSlot={handleDragOverSlot}
                  onDropSlot={handleDropAt}
                  onDragLeaveSlot={() => setActiveDrop(null)}
                />
                <ScriptBlockView
                  block={block}
                  activeBlockId={activeBlockId}
                  draggingSource={draggingSource}
                  activeDrop={activeDrop}
                  onDragStartBlock={handleDragStartBlock}
                  onDragEndBlock={handleDragEndBlock}
                  onDragOverSlot={handleDragOverSlot}
                  onDropSlot={handleDropAt}
                  onDragLeaveSlot={() => setActiveDrop(null)}
                  onUpdateBlock={onUpdateBlock}
                  onDeleteBlock={onDeleteBlock}
                />
              </div>
            ))}
            <DropSlot
              parentId={null}
              index={sprite.blocks.length}
              isDragging={draggingSource !== null}
              isActiveDrop={
                activeDrop?.parentId === null &&
                activeDrop.index === sprite.blocks.length
              }
              onDragOverSlot={handleDragOverSlot}
              onDropSlot={handleDropAt}
              onDragLeaveSlot={() => setActiveDrop(null)}
            />
          </div>
        )}
      </div>

      {draggingSource?.kind === 'workspace' && (
        <div
          onDragOver={(e) => {
            e.preventDefault()
            e.stopPropagation()
            setIsTrashOver(true)
          }}
          onDragLeave={() => setIsTrashOver(false)}
          onDrop={handleTrashDrop}
          className={`mx-4 mb-3 flex items-center justify-center gap-2 rounded-xl border-2 border-dashed py-3 text-xs font-bold transition ${
            isTrashOver
              ? 'border-rose-500 bg-rose-100 text-rose-700'
              : 'border-rose-300 bg-rose-50 text-rose-600'
          }`}
        >
          <Trash2 className="h-4 w-4" />
          Drop block here to delete
        </div>
      )}
    </section>
  )
}

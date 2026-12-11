import { Sparkles } from 'lucide-react'
import { useState } from 'react'
import type { DragEvent } from 'react'
import { BlockPalette } from './components/BlockPalette'
import { ScriptWorkspace } from './components/ScriptWorkspace'
import { SpriteManager } from './components/SpriteManager'
import { StagePanel } from './components/StagePanel'
import { useScratchEngine } from './hooks/useScratchEngine'
import type { BlockType, DragSource } from './types/scratch'

export default function App() {
  const {
    sprites,
    selectedSprite,
    selectedSpriteId,
    setSelectedSpriteId,
    isPlaying,
    activeBlockIds,
    collisionEvent,
    flashingSpriteIds,
    playAll,
    stopAll,
    resetPositions,
    addSprite,
    deleteSprite,
    moveSpritePosition,
    insertPaletteBlock,
    moveWorkspaceBlock,
    deleteWorkspaceBlock,
    updateWorkspaceBlock,
    clearSpriteScript,
  } = useScratchEngine()

  const [draggingSource, setDraggingSource] = useState<DragSource | null>(null)

  const handleQuickAddBlock = (blockType: BlockType) => {
    if (!selectedSprite) return
    insertPaletteBlock(
      selectedSprite.id,
      blockType,
      null,
      selectedSprite.blocks.length,
    )
  }

  const handlePaletteDragOver = (e: DragEvent<HTMLDivElement>) => {
    if (draggingSource?.kind === 'workspace') {
      e.preventDefault()
      e.dataTransfer.dropEffect = 'move'
    }
  }

  const handlePaletteDrop = (e: DragEvent<HTMLDivElement>) => {
    if (draggingSource?.kind === 'workspace' && selectedSprite) {
      e.preventDefault()
      deleteWorkspaceBlock(selectedSprite.id, draggingSource.blockId)
      setDraggingSource(null)
    }
  }

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-slate-100 text-slate-900">
      <header className="flex h-12 shrink-0 items-center justify-between bg-[#4C97FF] px-5 text-white shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/20 font-black">
            <Sparkles className="h-4 w-4 text-amber-200" />
          </div>
          <h1 className="text-base font-extrabold tracking-tight">
            Scratch Editor
          </h1>
        </div>

        <div className="text-xs font-medium text-white/90">
          Drag blocks into a sprite&apos;s script and click Play All
        </div>
      </header>

      <main className="grid min-h-0 flex-1 grid-cols-[252px_minmax(260px,1fr)_508px] overflow-x-auto">
        <div
          className="min-h-0"
          onDragOver={handlePaletteDragOver}
          onDrop={handlePaletteDrop}
        >
          <BlockPalette
            onDragStartSource={setDraggingSource}
            onDragEndSource={() => setDraggingSource(null)}
            onQuickAddBlock={handleQuickAddBlock}
          />
        </div>

        <div className="min-h-0 min-w-0">
          <ScriptWorkspace
            sprite={selectedSprite}
            activeBlockId={
              selectedSprite ? (activeBlockIds[selectedSprite.id] ?? null) : null
            }
            isFlashing={
              selectedSprite ? flashingSpriteIds.has(selectedSprite.id) : false
            }
            draggingSource={draggingSource}
            onDragStartWorkspaceBlock={setDraggingSource}
            onDragEndSource={() => setDraggingSource(null)}
            onInsertPaletteBlock={(blockType, parentId, index) => {
              if (!selectedSprite) return
              insertPaletteBlock(selectedSprite.id, blockType, parentId, index)
            }}
            onMoveWorkspaceBlock={(blockId, targetParentId, targetIndex) => {
              if (!selectedSprite) return
              moveWorkspaceBlock(
                selectedSprite.id,
                blockId,
                targetParentId,
                targetIndex,
              )
            }}
            onUpdateBlock={(blockId, patch) => {
              if (!selectedSprite) return
              updateWorkspaceBlock(selectedSprite.id, blockId, patch)
            }}
            onDeleteBlock={(blockId) => {
              if (!selectedSprite) return
              deleteWorkspaceBlock(selectedSprite.id, blockId)
            }}
            onClearScript={() => {
              if (!selectedSprite) return
              clearSpriteScript(selectedSprite.id)
            }}
          />
        </div>

        <aside className="flex min-h-0 flex-col bg-slate-50">
          <StagePanel
            sprites={sprites}
            selectedSpriteId={selectedSpriteId}
            isPlaying={isPlaying}
            collisionEvent={collisionEvent}
            flashingSpriteIds={flashingSpriteIds}
            onPlayAll={playAll}
            onStopAll={stopAll}
            onResetPositions={resetPositions}
            onSelectSprite={setSelectedSpriteId}
            onMoveSpritePosition={moveSpritePosition}
          />
          <SpriteManager
            sprites={sprites}
            selectedSpriteId={selectedSpriteId}
            flashingSpriteIds={flashingSpriteIds}
            onSelectSprite={setSelectedSpriteId}
            onAddSprite={addSprite}
            onDeleteSprite={deleteSprite}
          />
        </aside>
      </main>
    </div>
  )
}

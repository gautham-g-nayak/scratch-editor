import { GripVertical, Trash2 } from 'lucide-react'
import { useState } from 'react'
import type { DragEvent } from 'react'
import type {
  BlockCategory,
  DragSource,
  DropLocation,
  ScriptBlock,
} from '../types/scratch'

interface NumberPillInputProps {
  value: number
  onChange: (next: number) => void
  onInteractChange: (interacting: boolean) => void
  widthClass?: string
  ariaLabel: string
}

function NumberPillInput({
  value,
  onChange,
  onInteractChange,
  widthClass = 'w-14',
  ariaLabel,
}: NumberPillInputProps) {
  const [draft, setDraft] = useState(String(value))
  const [isFocused, setIsFocused] = useState(false)

  const displayedValue = isFocused ? draft : String(value)

  return (
    <input
      type="text"
      inputMode="decimal"
      aria-label={ariaLabel}
      value={displayedValue}
      onMouseEnter={() => onInteractChange(true)}
      onMouseLeave={() => {
        if (!isFocused) onInteractChange(false)
      }}
      onFocus={(e) => {
        setDraft(String(value))
        setIsFocused(true)
        onInteractChange(true)
        e.currentTarget.select()
      }}
      onBlur={() => {
        setIsFocused(false)
        onInteractChange(false)
        const parsed = Number(draft)
        if (draft.trim() !== '' && !Number.isNaN(parsed)) {
          onChange(parsed)
        }
      }}
      onChange={(e) => {
        const nextRaw = e.target.value
        setDraft(nextRaw)
        const parsed = Number(nextRaw)
        if (
          nextRaw.trim() !== '' &&
          nextRaw !== '-' &&
          !nextRaw.endsWith('.') &&
          !Number.isNaN(parsed)
        ) {
          onChange(parsed)
        }
      }}
      onMouseDown={(e) => e.stopPropagation()}
      className={`${widthClass} rounded-full bg-white px-2 py-0.5 text-center text-xs font-bold text-slate-900 shadow-inner outline-none ring-1 ring-black/10 focus:ring-2 focus:ring-sky-300`}
    />
  )
}

interface TextPillInputProps {
  value: string
  onChange: (next: string) => void
  onInteractChange: (interacting: boolean) => void
  ariaLabel: string
}

function TextPillInput({
  value,
  onChange,
  onInteractChange,
  ariaLabel,
}: TextPillInputProps) {
  const [isFocused, setIsFocused] = useState(false)

  return (
    <input
      type="text"
      aria-label={ariaLabel}
      value={value}
      onMouseEnter={() => onInteractChange(true)}
      onMouseLeave={() => {
        if (!isFocused) onInteractChange(false)
      }}
      onFocus={() => {
        setIsFocused(true)
        onInteractChange(true)
      }}
      onBlur={() => {
        setIsFocused(false)
        onInteractChange(false)
      }}
      onChange={(e) => onChange(e.target.value)}
      onMouseDown={(e) => e.stopPropagation()}
      className="w-24 rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-slate-900 shadow-inner outline-none ring-1 ring-black/10 focus:ring-2 focus:ring-sky-300"
    />
  )
}

export interface DropSlotProps {
  parentId: string | null
  index: number
  isActiveDrop: boolean
  isDragging: boolean
  onDragOverSlot: (e: DragEvent<HTMLDivElement>, loc: DropLocation) => void
  onDropSlot: (e: DragEvent<HTMLDivElement>, loc: DropLocation) => void
  onDragLeaveSlot: () => void
  compact?: boolean
}

export function DropSlot({
  parentId,
  index,
  isActiveDrop,
  isDragging,
  onDragOverSlot,
  onDropSlot,
  onDragLeaveSlot,
  compact = false,
}: DropSlotProps) {
  return (
    <div
      onDragOver={(e) => onDragOverSlot(e, { parentId, index })}
      onDrop={(e) => onDropSlot(e, { parentId, index })}
      onDragLeave={onDragLeaveSlot}
      className={`transition-all ${
        isActiveDrop
          ? 'my-1 h-7 rounded-md border-2 border-dashed border-sky-500 bg-sky-100/90'
          : isDragging
            ? compact
              ? 'my-0.5 h-3 rounded'
              : 'my-0.5 h-3.5 rounded'
            : 'h-1.5'
      }`}
    />
  )
}

const CATEGORY_COLOR: Record<
  BlockCategory,
  { header: string; border: string }
> = {
  motion: {
    header: 'bg-[#4C97FF]',
    border: 'border-[#3373CC]',
  },
  looks: {
    header: 'bg-[#9966FF]',
    border: 'border-[#774DCB]',
  },
  control: {
    header: 'bg-[#FFAB19]',
    border: 'border-[#CF8B17]',
  },
}

interface ScriptBlockViewProps {
  block: ScriptBlock
  activeBlockId: string | null
  draggingSource: DragSource | null
  activeDrop: DropLocation | null
  onDragStartBlock: (e: DragEvent<HTMLDivElement>, blockId: string) => void
  onDragEndBlock: () => void
  onDragOverSlot: (e: DragEvent<HTMLDivElement>, loc: DropLocation) => void
  onDropSlot: (e: DragEvent<HTMLDivElement>, loc: DropLocation) => void
  onDragLeaveSlot: () => void
  onUpdateBlock: (blockId: string, patch: Partial<ScriptBlock>) => void
  onDeleteBlock: (blockId: string) => void
}

export function ScriptBlockView({
  block,
  activeBlockId,
  draggingSource,
  activeDrop,
  onDragStartBlock,
  onDragEndBlock,
  onDragOverSlot,
  onDropSlot,
  onDragLeaveSlot,
  onUpdateBlock,
  onDeleteBlock,
}: ScriptBlockViewProps) {
  const [inputInteracting, setInputInteracting] = useState(false)
  const isExecuting = activeBlockId === block.id
  const isBeingDragged =
    draggingSource?.kind === 'workspace' && draggingSource.blockId === block.id
  const color = CATEGORY_COLOR[block.category]

  const handleDragStart = (e: DragEvent<HTMLDivElement>) => {
    if (inputInteracting) {
      e.preventDefault()
      return
    }
    e.stopPropagation()
    onDragStartBlock(e, block.id)
  }

  if (block.type === 'repeat') {
    const children = block.children ?? []
    const isEndDropActive =
      activeDrop?.parentId === block.id && activeDrop.index === children.length

    return (
      <div
        draggable={!inputInteracting}
        onDragStart={handleDragStart}
        onDragEnd={onDragEndBlock}
        className={`group rounded-lg transition ${
          isBeingDragged ? 'opacity-45' : 'opacity-100'
        } ${
          isExecuting
            ? 'ring-3 ring-yellow-300 shadow-[0_0_16px_rgba(250,204,21,0.8)]'
            : ''
        }`}
      >
        <div
          className={`flex cursor-grab items-center justify-between gap-2 rounded-t-lg rounded-br-lg border-b-2 px-2.5 py-2 text-[13px] font-semibold text-white shadow-sm active:cursor-grabbing ${color.header} ${color.border}`}
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <GripVertical className="h-3.5 w-3.5 shrink-0 opacity-75" />
            <span>Repeat</span>
            <NumberPillInput
              ariaLabel="Repeat times"
              value={block.times ?? 10}
              onChange={(times) => onUpdateBlock(block.id, { times })}
              onInteractChange={setInputInteracting}
            />
            <span>times</span>
          </div>
          <button
            type="button"
            title="Delete block"
            onClick={(e) => {
              e.stopPropagation()
              onDeleteBlock(block.id)
            }}
            className="rounded p-1 text-white/80 transition hover:bg-black/20 hover:text-white"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="border-l-[14px] border-[#FFAB19] bg-amber-50/40 pl-2.5 pr-1 py-1.5">
          {children.length === 0 ? (
            <div
              onDragOver={(e) => {
                e.stopPropagation()
                onDragOverSlot(e, { parentId: block.id, index: 0 })
              }}
              onDrop={(e) => {
                e.stopPropagation()
                onDropSlot(e, { parentId: block.id, index: 0 })
              }}
              onDragLeave={onDragLeaveSlot}
              className={`flex min-h-[40px] items-center justify-center rounded-md border-2 border-dashed text-xs font-medium transition ${
                activeDrop?.parentId === block.id
                  ? 'border-sky-500 bg-sky-100/90 text-sky-700'
                  : 'border-amber-300/80 bg-white/70 text-amber-700/70'
              }`}
            >
              Drop blocks inside Repeat
            </div>
          ) : (
            <div>
              {children.map((child, idx) => (
                <div key={child.id}>
                  <DropSlot
                    parentId={block.id}
                    index={idx}
                    compact
                    isDragging={draggingSource !== null}
                    isActiveDrop={
                      activeDrop?.parentId === block.id &&
                      activeDrop.index === idx
                    }
                    onDragOverSlot={onDragOverSlot}
                    onDropSlot={onDropSlot}
                    onDragLeaveSlot={onDragLeaveSlot}
                  />
                  <ScriptBlockView
                    block={child}
                    activeBlockId={activeBlockId}
                    draggingSource={draggingSource}
                    activeDrop={activeDrop}
                    onDragStartBlock={onDragStartBlock}
                    onDragEndBlock={onDragEndBlock}
                    onDragOverSlot={onDragOverSlot}
                    onDropSlot={onDropSlot}
                    onDragLeaveSlot={onDragLeaveSlot}
                    onUpdateBlock={onUpdateBlock}
                    onDeleteBlock={onDeleteBlock}
                  />
                </div>
              ))}
              <DropSlot
                parentId={block.id}
                index={children.length}
                compact
                isDragging={draggingSource !== null}
                isActiveDrop={isEndDropActive}
                onDragOverSlot={onDragOverSlot}
                onDropSlot={onDropSlot}
                onDragLeaveSlot={onDragLeaveSlot}
              />
            </div>
          )}
        </div>

        <div
          className={`h-4 w-full rounded-b-lg rounded-tr-md border-b-4 shadow-sm ${color.header} ${color.border}`}
        />
      </div>
    )
  }

  return (
    <div
      draggable={!inputInteracting}
      onDragStart={handleDragStart}
      onDragEnd={onDragEndBlock}
      className={`group flex cursor-grab items-center justify-between gap-2 rounded-lg border-b-4 px-2.5 py-2 text-[13px] font-semibold text-white shadow-sm transition active:cursor-grabbing ${color.header} ${color.border} ${
        isBeingDragged ? 'opacity-45' : 'opacity-100'
      } ${
        isExecuting
          ? 'ring-3 ring-yellow-300 shadow-[0_0_16px_rgba(250,204,21,0.85)]'
          : ''
      }`}
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <GripVertical className="h-3.5 w-3.5 shrink-0 opacity-75" />

        {block.type === 'move' && (
          <>
            <span>Move</span>
            <NumberPillInput
              ariaLabel="Move steps"
              value={block.steps ?? 10}
              onChange={(steps) => onUpdateBlock(block.id, { steps })}
              onInteractChange={setInputInteracting}
            />
            <span>steps</span>
          </>
        )}

        {block.type === 'turn' && (
          <>
            <span>Turn</span>
            <NumberPillInput
              ariaLabel="Turn degrees"
              value={block.degrees ?? 15}
              onChange={(degrees) => onUpdateBlock(block.id, { degrees })}
              onInteractChange={setInputInteracting}
            />
            <span>degrees</span>
          </>
        )}

        {block.type === 'goto' && (
          <>
            <span>Go to x:</span>
            <NumberPillInput
              ariaLabel="Go to X"
              value={block.x ?? 0}
              onChange={(x) => onUpdateBlock(block.id, { x })}
              onInteractChange={setInputInteracting}
            />
            <span>y:</span>
            <NumberPillInput
              ariaLabel="Go to Y"
              value={block.y ?? 0}
              onChange={(y) => onUpdateBlock(block.id, { y })}
              onInteractChange={setInputInteracting}
            />
          </>
        )}

        {(block.type === 'say' || block.type === 'think') && (
          <>
            <span>{block.type === 'say' ? 'Say' : 'Think'}</span>
            <TextPillInput
              ariaLabel={`${block.type} text`}
              value={block.text ?? (block.type === 'say' ? 'Hello!' : 'Hmm...')}
              onChange={(text) => onUpdateBlock(block.id, { text })}
              onInteractChange={setInputInteracting}
            />
            <span>for</span>
            <NumberPillInput
              ariaLabel={`${block.type} duration seconds`}
              value={block.seconds ?? 2}
              widthClass="w-12"
              onChange={(seconds) => onUpdateBlock(block.id, { seconds })}
              onInteractChange={setInputInteracting}
            />
            <span>seconds</span>
          </>
        )}
      </div>

      <button
        type="button"
        title="Delete block"
        onClick={(e) => {
          e.stopPropagation()
          onDeleteBlock(block.id)
        }}
        className="rounded p-1 text-white/80 transition hover:bg-black/20 hover:text-white"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}

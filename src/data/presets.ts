import type {
  BlockCategory,
  BlockType,
  PaletteBlockDef,
  ScriptBlock,
  SpriteKind,
  SpriteState,
} from '../types/scratch'

export const STAGE_WIDTH = 480
export const STAGE_HEIGHT = 360
export const HALF_STAGE_W = STAGE_WIDTH / 2
export const HALF_STAGE_H = STAGE_HEIGHT / 2
export const SPRITE_SIZE = 64
export const HITBOX_SIZE = 52
export const STEP_DELAY_MS = 120

let uidCounter = 1

export function nextId(prefix = 'id'): string {
  uidCounter += 1
  return `${prefix}-${Date.now().toString(36)}-${uidCounter}`
}

export const BLOCK_CATEGORY_BY_TYPE: Record<BlockType, BlockCategory> = {
  move: 'motion',
  turn: 'motion',
  goto: 'motion',
  repeat: 'control',
  say: 'looks',
  think: 'looks',
}

export const PALETTE_SECTIONS: ReadonlyArray<{
  category: BlockCategory
  title: string
  accentHex: string
  blocks: PaletteBlockDef[]
}> = [
  {
    category: 'motion',
    title: 'Motion',
    accentHex: '#4C97FF',
    blocks: [
      { type: 'move', category: 'motion', label: 'Move 10 steps' },
      { type: 'turn', category: 'motion', label: 'Turn 15 degrees' },
      { type: 'goto', category: 'motion', label: 'Go to x: 0 y: 0' },
    ],
  },
  {
    category: 'looks',
    title: 'Looks',
    accentHex: '#9966FF',
    blocks: [
      { type: 'say', category: 'looks', label: 'Say Hello! for 2 seconds' },
      { type: 'think', category: 'looks', label: 'Think Hmm... for 2 seconds' },
    ],
  },
  {
    category: 'control',
    title: 'Controls',
    accentHex: '#FFAB19',
    blocks: [{ type: 'repeat', category: 'control', label: 'Repeat 10 times' }],
  },
]

export function createBlock(
  type: BlockType,
  overrides: Partial<ScriptBlock> = {},
): ScriptBlock {
  const category = BLOCK_CATEGORY_BY_TYPE[type]
  const id = nextId('blk')

  switch (type) {
    case 'move':
      return { id, type, category, steps: 10, ...overrides }
    case 'turn':
      return { id, type, category, degrees: 15, ...overrides }
    case 'goto':
      return { id, type, category, x: 0, y: 0, ...overrides }
    case 'repeat':
      return {
        id,
        type,
        category,
        times: 10,
        children: overrides.children ?? [],
        ...overrides,
      }
    case 'say':
      return { id, type, category, text: 'Hello!', seconds: 2, ...overrides }
    case 'think':
      return { id, type, category, text: 'Hmm...', seconds: 2, ...overrides }
  }
}

export function cloneBlocks(blocks: ScriptBlock[]): ScriptBlock[] {
  return blocks.map((block) => ({
    ...block,
    id: nextId('blk'),
    children: block.children ? cloneBlocks(block.children) : undefined,
  }))
}

export const SPRITE_TEMPLATES: ReadonlyArray<{
  kind: SpriteKind
  label: string
  defaultFlipX?: boolean
}> = [
  { kind: 'cat', label: 'Cat' },
  { kind: 'dog', label: 'Dog', defaultFlipX: true },
  { kind: 'ball', label: 'Ball' },
  { kind: 'rocket', label: 'Rocket' },
]

export function createInitialSprites(): SpriteState[] {
  return [
    {
      id: 'sprite-cat',
      name: 'Cat',
      kind: 'cat',
      x: -100,
      y: 0,
      rotation: 0,
      initialX: -100,
      initialY: 0,
      initialRotation: 0,
      flipX: false,
      bubble: null,
      scriptGeneration: 0,
      blocks: [],
    },
    {
      id: 'sprite-dog',
      name: 'Dog',
      kind: 'dog',
      x: 100,
      y: 0,
      rotation: 0,
      initialX: 100,
      initialY: 0,
      initialRotation: 0,
      flipX: true,
      bubble: null,
      scriptGeneration: 0,
      blocks: [],
    },
  ]
}

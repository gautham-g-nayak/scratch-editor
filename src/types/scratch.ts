export type BlockCategory = 'motion' | 'looks' | 'control'

export type BlockType =
  | 'move'
  | 'turn'
  | 'goto'
  | 'repeat'
  | 'say'
  | 'think'

export type SpriteKind = 'cat' | 'dog' | 'ball' | 'rocket'

export interface ScriptBlock {
  id: string
  type: BlockType
  category: BlockCategory
  steps?: number
  degrees?: number
  x?: number
  y?: number
  times?: number
  text?: string
  seconds?: number
  children?: ScriptBlock[]
}

export interface SpriteBubble {
  type: 'say' | 'think'
  text: string
}

export interface SpriteState {
  id: string
  name: string
  kind: SpriteKind
  x: number
  y: number
  rotation: number
  initialX: number
  initialY: number
  initialRotation: number
  flipX?: boolean
  bubble: SpriteBubble | null
  blocks: ScriptBlock[]
  scriptGeneration: number
}

export interface CollisionEvent {
  id: string
  spriteAName: string
  spriteBName: string
  spriteAId: string
  spriteBId: string
  timestamp: number
}

export interface PaletteBlockDef {
  type: BlockType
  category: BlockCategory
  label: string
}

export type DragSource =
  | {
      kind: 'palette'
      blockType: BlockType
    }
  | {
      kind: 'workspace'
      blockId: string
    }

export interface DropLocation {
  parentId: string | null
  index: number
}

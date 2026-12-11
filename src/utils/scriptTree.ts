import type { ScriptBlock } from '../types/scratch'

export function containsBlockId(block: ScriptBlock, targetId: string): boolean {
  if (block.id === targetId) return true
  if (!block.children) return false
  return block.children.some((child) => containsBlockId(child, targetId))
}

export function findBlockParentAndIndex(
  blocks: ScriptBlock[],
  blockId: string,
  parentId: string | null = null,
): { parentId: string | null; index: number; block: ScriptBlock } | null {
  for (let i = 0; i < blocks.length; i += 1) {
    const blk = blocks[i]
    if (blk.id === blockId) {
      return { parentId, index: i, block: blk }
    }
    if (blk.children) {
      const found = findBlockParentAndIndex(blk.children, blockId, blk.id)
      if (found) return found
    }
  }
  return null
}

export function removeBlockFromTree(
  blocks: ScriptBlock[],
  blockId: string,
): { nextBlocks: ScriptBlock[]; removed: ScriptBlock | null } {
  let removed: ScriptBlock | null = null
  const nextBlocks: ScriptBlock[] = []

  for (const blk of blocks) {
    if (blk.id === blockId) {
      removed = blk
      continue
    }
    if (blk.children) {
      const childResult = removeBlockFromTree(blk.children, blockId)
      if (childResult.removed) {
        removed = childResult.removed
        nextBlocks.push({ ...blk, children: childResult.nextBlocks })
        continue
      }
    }
    nextBlocks.push(blk)
  }

  return { nextBlocks, removed }
}

export function insertBlockInTree(
  blocks: ScriptBlock[],
  newBlock: ScriptBlock,
  parentId: string | null,
  index: number,
): ScriptBlock[] {
  if (parentId === null) {
    const clampedIndex = Math.max(0, Math.min(index, blocks.length))
    const copy = [...blocks]
    copy.splice(clampedIndex, 0, newBlock)
    return copy
  }

  return blocks.map((blk) => {
    if (blk.id === parentId) {
      const existingChildren = blk.children ?? []
      const clampedIndex = Math.max(0, Math.min(index, existingChildren.length))
      const nextChildren = [...existingChildren]
      nextChildren.splice(clampedIndex, 0, newBlock)
      return { ...blk, children: nextChildren }
    }
    if (blk.children) {
      return {
        ...blk,
        children: insertBlockInTree(blk.children, newBlock, parentId, index),
      }
    }
    return blk
  })
}

export function moveBlockInTree(
  blocks: ScriptBlock[],
  blockId: string,
  targetParentId: string | null,
  targetIndex: number,
): ScriptBlock[] {
  const source = findBlockParentAndIndex(blocks, blockId)
  if (!source) return blocks

  if (
    targetParentId !== null &&
    containsBlockId(source.block, targetParentId)
  ) {
    return blocks
  }

  const { nextBlocks, removed } = removeBlockFromTree(blocks, blockId)
  if (!removed) return blocks

  let adjustedIndex = targetIndex
  if (source.parentId === targetParentId && source.index < targetIndex) {
    adjustedIndex -= 1
  }

  return insertBlockInTree(nextBlocks, removed, targetParentId, adjustedIndex)
}

export function updateBlockInTree(
  blocks: ScriptBlock[],
  blockId: string,
  patch: Partial<ScriptBlock>,
): ScriptBlock[] {
  return blocks.map((blk) => {
    if (blk.id === blockId) {
      return { ...blk, ...patch }
    }
    if (blk.children) {
      return {
        ...blk,
        children: updateBlockInTree(blk.children, blockId, patch),
      }
    }
    return blk
  })
}

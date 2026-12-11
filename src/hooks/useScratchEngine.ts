import { useCallback, useEffect, useRef, useState } from 'react'
import {
  cloneBlocks,
  createBlock,
  createInitialSprites,
  HALF_STAGE_H,
  HALF_STAGE_W,
  HITBOX_SIZE,
  nextId,
  SPRITE_TEMPLATES,
  STEP_DELAY_MS,
} from '../data/presets'
import type {
  BlockType,
  CollisionEvent,
  ScriptBlock,
  SpriteKind,
  SpriteState,
} from '../types/scratch'
import {
  insertBlockInTree,
  moveBlockInTree,
  removeBlockFromTree,
  updateBlockInTree,
} from '../utils/scriptTree'

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val))
}

function roundCoord(val: number): number {
  return Math.round(val * 10) / 10
}

function normalizeRotation(deg: number): number {
  return ((deg % 360) + 360) % 360
}

export function useScratchEngine() {
  const [sprites, setSprites] = useState<SpriteState[]>(() =>
    createInitialSprites(),
  )
  const [selectedSpriteId, setSelectedSpriteId] = useState<string>(
    'sprite-cat',
  )
  const [isPlaying, setIsPlaying] = useState(false)
  const [activeBlockIds, setActiveBlockIds] = useState<
    Record<string, string | null>
  >({})
  const [collisionEvent, setCollisionEvent] = useState<CollisionEvent | null>(
    null,
  )
  const [flashingSpriteIds, setFlashingSpriteIds] = useState<Set<string>>(
    () => new Set(),
  )

  const spritesRef = useRef<SpriteState[]>(sprites)
  const isPlayingRef = useRef<boolean>(false)
  const sessionIdRef = useRef<number>(0)
  const activeRunnersRef = useRef<Set<string>>(new Set())
  const wakeupsRef = useRef<Map<string, () => void>>(new Map())
  const activeCollisionsRef = useRef<Set<string>>(new Set())
  const pairCooldownRef = useRef<Map<string, number>>(new Map())
  const bannerTimeoutRef = useRef<number | null>(null)
  const flashTimeoutRef = useRef<number | null>(null)

  const commitSprites = useCallback(
    (updater: (prev: SpriteState[]) => SpriteState[]) => {
      const next = updater(spritesRef.current)
      spritesRef.current = next
      setSprites(next)
      return next
    },
    [],
  )

  const setActiveBlockForSprite = useCallback(
    (spriteId: string, blockId: string | null) => {
      setActiveBlockIds((prev) => {
        if (prev[spriteId] === blockId) return prev
        return { ...prev, [spriteId]: blockId }
      })
    },
    [],
  )

  const sleepForSprite = useCallback((spriteId: string, ms: number) => {
    if (ms <= 0) return Promise.resolve()
    return new Promise<void>((resolve) => {
      let settled = false
      const finish = () => {
        if (settled) return
        settled = true
        window.clearTimeout(timer)
        if (wakeupsRef.current.get(spriteId) === finish) {
          wakeupsRef.current.delete(spriteId)
        }
        resolve()
      }
      wakeupsRef.current.set(spriteId, finish)
      const timer = window.setTimeout(finish, ms)
    })
  }, [])

  const wakeSprite = useCallback((spriteId: string) => {
    const wake = wakeupsRef.current.get(spriteId)
    if (wake) wake()
  }, [])

  const wakeAllSprites = useCallback(() => {
    const wakes = Array.from(wakeupsRef.current.values())
    for (const wake of wakes) {
      wake()
    }
  }, [])

  const triggerCollisionIndicator = useCallback(
    (spriteA: SpriteState, spriteB: SpriteState) => {
      const evt: CollisionEvent = {
        id: nextId('col'),
        spriteAId: spriteA.id,
        spriteBId: spriteB.id,
        spriteAName: spriteA.name,
        spriteBName: spriteB.name,
        timestamp: Date.now(),
      }
      setCollisionEvent(evt)
      setFlashingSpriteIds(new Set([spriteA.id, spriteB.id]))

      if (bannerTimeoutRef.current !== null) {
        window.clearTimeout(bannerTimeoutRef.current)
      }
      bannerTimeoutRef.current = window.setTimeout(() => {
        setCollisionEvent(null)
      }, 2200)

      if (flashTimeoutRef.current !== null) {
        window.clearTimeout(flashTimeoutRef.current)
      }
      flashTimeoutRef.current = window.setTimeout(() => {
        setFlashingSpriteIds(new Set())
      }, 950)
    },
    [],
  )

  const launchSpriteRunnerRef = useRef<
    ((spriteId: string, sessionId: number, delayBeforeStart?: boolean) => void) | null
  >(null)

  const checkAllCollisions = useCallback(() => {
    const list = spritesRef.current
    const now = Date.now()
    const pairsToSwap: Array<[SpriteState, SpriteState]> = []

    for (let i = 0; i < list.length; i += 1) {
      for (let j = i + 1; j < list.length; j += 1) {
        const a = list[i]
        const b = list[j]
        const pairKey = a.id < b.id ? `${a.id}::${b.id}` : `${b.id}::${a.id}`

        const overlaps =
          Math.abs(a.x - b.x) < HITBOX_SIZE &&
          Math.abs(a.y - b.y) < HITBOX_SIZE

        if (!overlaps) {
          activeCollisionsRef.current.delete(pairKey)
          continue
        }

        if (!activeCollisionsRef.current.has(pairKey)) {
          const lastSwap = pairCooldownRef.current.get(pairKey) ?? 0
          if (now - lastSwap >= 250) {
            activeCollisionsRef.current.add(pairKey)
            pairCooldownRef.current.set(pairKey, now)
            pairsToSwap.push([a, b])
          }
        }
      }
    }

    if (pairsToSwap.length === 0) return

    for (const [a, b] of pairsToSwap) {
      const currentA = spritesRef.current.find((s) => s.id === a.id)
      const currentB = spritesRef.current.find((s) => s.id === b.id)
      if (!currentA || !currentB) continue

      const swappedForA = cloneBlocks(currentB.blocks)
      const swappedForB = cloneBlocks(currentA.blocks)

      commitSprites((prev) =>
        prev.map((sprite) => {
          if (sprite.id === currentA.id) {
            return {
              ...sprite,
              blocks: swappedForA,
              bubble: null,
              scriptGeneration: sprite.scriptGeneration + 1,
            }
          }
          if (sprite.id === currentB.id) {
            return {
              ...sprite,
              blocks: swappedForB,
              bubble: null,
              scriptGeneration: sprite.scriptGeneration + 1,
            }
          }
          return sprite
        }),
      )

      triggerCollisionIndicator(currentA, currentB)

      wakeSprite(currentA.id)
      wakeSprite(currentB.id)

      if (isPlayingRef.current) {
        const currentSession = sessionIdRef.current
        if (!activeRunnersRef.current.has(currentA.id)) {
          launchSpriteRunnerRef.current?.(currentA.id, currentSession, true)
        }
        if (!activeRunnersRef.current.has(currentB.id)) {
          launchSpriteRunnerRef.current?.(currentB.id, currentSession, true)
        }
      }
    }
  }, [commitSprites, triggerCollisionIndicator, wakeSprite])

  const executeBlockList = useCallback(
    (
      initialBlocks: ScriptBlock[],
      spriteId: string,
      sessionId: number,
      expectedGen: number,
    ): Promise<'completed' | 'interrupted'> => {
      const isInterrupted = () => {
        if (!isPlayingRef.current || sessionIdRef.current !== sessionId) {
          return true
        }
        const current = spritesRef.current.find((s) => s.id === spriteId)
        return !current || current.scriptGeneration !== expectedGen
      }

      const runList = async (
        blocks: ScriptBlock[],
      ): Promise<'completed' | 'interrupted'> => {
        for (const block of blocks) {
          if (isInterrupted()) return 'interrupted'

          setActiveBlockForSprite(spriteId, block.id)

          switch (block.type) {
            case 'move': {
              const steps = block.steps ?? 10
              commitSprites((prev) =>
                prev.map((sprite) => {
                  if (sprite.id !== spriteId) return sprite
                  const rad = (sprite.rotation * Math.PI) / 180
                  const nextX = clamp(
                    roundCoord(sprite.x + steps * Math.cos(rad)),
                    -HALF_STAGE_W,
                    HALF_STAGE_W,
                  )
                  const nextY = clamp(
                    roundCoord(sprite.y - steps * Math.sin(rad)),
                    -HALF_STAGE_H,
                    HALF_STAGE_H,
                  )
                  return { ...sprite, x: nextX, y: nextY }
                }),
              )

              checkAllCollisions()
              if (isInterrupted()) return 'interrupted'

              await sleepForSprite(spriteId, STEP_DELAY_MS)
              if (isInterrupted()) return 'interrupted'
              break
            }

            case 'turn': {
              const degrees = block.degrees ?? 15
              commitSprites((prev) =>
                prev.map((sprite) => {
                  if (sprite.id !== spriteId) return sprite
                  return {
                    ...sprite,
                    rotation: normalizeRotation(sprite.rotation + degrees),
                  }
                }),
              )

              await sleepForSprite(spriteId, STEP_DELAY_MS)
              if (isInterrupted()) return 'interrupted'
              break
            }

            case 'goto': {
              const targetX = clamp(block.x ?? 0, -HALF_STAGE_W, HALF_STAGE_W)
              const targetY = clamp(block.y ?? 0, -HALF_STAGE_H, HALF_STAGE_H)
              commitSprites((prev) =>
                prev.map((sprite) => {
                  if (sprite.id !== spriteId) return sprite
                  return { ...sprite, x: targetX, y: targetY }
                }),
              )

              checkAllCollisions()
              if (isInterrupted()) return 'interrupted'

              await sleepForSprite(spriteId, STEP_DELAY_MS)
              if (isInterrupted()) return 'interrupted'
              break
            }

            case 'say':
            case 'think': {
              const text =
                block.text ?? (block.type === 'say' ? 'Hello!' : 'Hmm...')
              const seconds = Math.max(0, block.seconds ?? 2)
              const bubbleType = block.type

              commitSprites((prev) =>
                prev.map((sprite) => {
                  if (sprite.id !== spriteId) return sprite
                  return {
                    ...sprite,
                    bubble: { type: bubbleType, text },
                  }
                }),
              )

              await sleepForSprite(spriteId, seconds * 1000)

              if (isInterrupted()) {
                commitSprites((prev) =>
                  prev.map((sprite) =>
                    sprite.id === spriteId && sprite.bubble !== null
                      ? { ...sprite, bubble: null }
                      : sprite,
                  ),
                )
                return 'interrupted'
              }

              commitSprites((prev) =>
                prev.map((sprite) =>
                  sprite.id === spriteId ? { ...sprite, bubble: null } : sprite,
                ),
              )
              break
            }

            case 'repeat': {
              const times = Math.max(0, Math.floor(block.times ?? 10))
              const children = block.children ?? []

              for (let iter = 0; iter < times; iter += 1) {
                if (isInterrupted()) return 'interrupted'
                if (children.length === 0) {
                  await sleepForSprite(spriteId, STEP_DELAY_MS)
                  continue
                }
                const status = await runList(children)
                if (status === 'interrupted') return 'interrupted'
              }
              break
            }
          }
        }

        return 'completed'
      }

      return runList(initialBlocks)
    },
    [checkAllCollisions, commitSprites, setActiveBlockForSprite, sleepForSprite],
  )

  const launchSpriteRunner = useCallback(
    (spriteId: string, sessionId: number, delayBeforeStart = false) => {
      if (activeRunnersRef.current.has(spriteId)) return
      activeRunnersRef.current.add(spriteId)

      void (async () => {
        try {
          if (delayBeforeStart) {
            await sleepForSprite(spriteId, STEP_DELAY_MS)
          }

          while (isPlayingRef.current && sessionIdRef.current === sessionId) {
            const sprite = spritesRef.current.find((s) => s.id === spriteId)
            if (!sprite || sprite.blocks.length === 0) break

            const gen = sprite.scriptGeneration
            const result = await executeBlockList(
              sprite.blocks,
              spriteId,
              sessionId,
              gen,
            )

            if (!isPlayingRef.current || sessionIdRef.current !== sessionId) {
              break
            }

            const updated = spritesRef.current.find((s) => s.id === spriteId)
            if (
              result === 'interrupted' &&
              updated &&
              updated.scriptGeneration !== gen
            ) {
              await sleepForSprite(spriteId, STEP_DELAY_MS)
              continue
            }

            break
          }
        } finally {
          activeRunnersRef.current.delete(spriteId)
          setActiveBlockForSprite(spriteId, null)

          if (
            isPlayingRef.current &&
            sessionIdRef.current === sessionId &&
            activeRunnersRef.current.size === 0
          ) {
            isPlayingRef.current = false
            setIsPlaying(false)
          }
        }
      })()
    },
    [executeBlockList, setActiveBlockForSprite, sleepForSprite],
  )

  useEffect(() => {
    launchSpriteRunnerRef.current = launchSpriteRunner
  }, [launchSpriteRunner])

  useEffect(() => {
    return () => {
      isPlayingRef.current = false
      wakeAllSprites()
      if (bannerTimeoutRef.current !== null) {
        window.clearTimeout(bannerTimeoutRef.current)
      }
      if (flashTimeoutRef.current !== null) {
        window.clearTimeout(flashTimeoutRef.current)
      }
    }
  }, [wakeAllSprites])

  const stopAll = useCallback(() => {
    isPlayingRef.current = false
    sessionIdRef.current += 1
    setIsPlaying(false)
    wakeAllSprites()
    activeRunnersRef.current.clear()
    activeCollisionsRef.current.clear()
    pairCooldownRef.current.clear()
    setActiveBlockIds({})
    commitSprites((prev) =>
      prev.map((sprite) =>
        sprite.bubble !== null ? { ...sprite, bubble: null } : sprite,
      ),
    )
  }, [commitSprites, wakeAllSprites])

  const playAll = useCallback(() => {
    if (isPlayingRef.current) {
      stopAll()
    }

    const nextSession = sessionIdRef.current + 1
    sessionIdRef.current = nextSession
    activeCollisionsRef.current.clear()
    pairCooldownRef.current.clear()

    const spritesWithScripts = spritesRef.current.filter(
      (s) => s.blocks.length > 0,
    )
    if (spritesWithScripts.length === 0) return

    isPlayingRef.current = true
    setIsPlaying(true)

    for (const sprite of spritesWithScripts) {
      launchSpriteRunner(sprite.id, nextSession, false)
    }
  }, [launchSpriteRunner, stopAll])

  const resetPositions = useCallback(() => {
    stopAll()
    setCollisionEvent(null)
    setFlashingSpriteIds(new Set())
    commitSprites((prev) =>
      prev.map((sprite) => ({
        ...sprite,
        x: sprite.initialX,
        y: sprite.initialY,
        rotation: sprite.initialRotation,
        bubble: null,
      })),
    )
  }, [commitSprites, stopAll])

  const addSprite = useCallback(
    (kind: SpriteKind) => {
      const template =
        SPRITE_TEMPLATES.find((t) => t.kind === kind) ?? SPRITE_TEMPLATES[0]
      const count =
        spritesRef.current.filter((s) => s.kind === kind).length + 1
      const name = count === 1 ? template.label : `${template.label} ${count}`
      const offsetIndex = spritesRef.current.length
      const startX = ((offsetIndex % 5) - 2) * 35
      const startY = (Math.floor(offsetIndex / 5) % 3) * 40 - 20

      const newSprite: SpriteState = {
        id: nextId('sprite'),
        name,
        kind,
        x: startX,
        y: startY,
        rotation: 0,
        initialX: startX,
        initialY: startY,
        initialRotation: 0,
        flipX: template.defaultFlipX ?? false,
        bubble: null,
        blocks: [],
        scriptGeneration: 0,
      }

      commitSprites((prev) => [...prev, newSprite])
      setSelectedSpriteId(newSprite.id)
    },
    [commitSprites],
  )

  const deleteSprite = useCallback(
    (spriteId: string) => {
      if (spritesRef.current.length <= 1) return
      const remaining = commitSprites((prev) =>
        prev.filter((s) => s.id !== spriteId),
      )
      setSelectedSpriteId((curr) =>
        curr === spriteId ? (remaining[0]?.id ?? '') : curr,
      )
    },
    [commitSprites],
  )

  const moveSpritePosition = useCallback(
    (spriteId: string, x: number, y: number, updateInitial = false) => {
      const clampedX = clamp(Math.round(x), -HALF_STAGE_W, HALF_STAGE_W)
      const clampedY = clamp(Math.round(y), -HALF_STAGE_H, HALF_STAGE_H)

      commitSprites((prev) =>
        prev.map((sprite) => {
          if (sprite.id !== spriteId) return sprite
          return {
            ...sprite,
            x: clampedX,
            y: clampedY,
            ...(updateInitial
              ? { initialX: clampedX, initialY: clampedY }
              : {}),
          }
        }),
      )
    },
    [commitSprites],
  )

  const insertPaletteBlock = useCallback(
    (
      spriteId: string,
      blockType: BlockType,
      parentId: string | null,
      index: number,
    ) => {
      const block = createBlock(blockType)
      commitSprites((prev) =>
        prev.map((sprite) =>
          sprite.id === spriteId
            ? {
                ...sprite,
                blocks: insertBlockInTree(
                  sprite.blocks,
                  block,
                  parentId,
                  index,
                ),
                scriptGeneration: sprite.scriptGeneration + 1,
              }
            : sprite,
        ),
      )
      if (isPlayingRef.current) wakeSprite(spriteId)
    },
    [commitSprites, wakeSprite],
  )

  const moveWorkspaceBlock = useCallback(
    (
      spriteId: string,
      blockId: string,
      targetParentId: string | null,
      targetIndex: number,
    ) => {
      commitSprites((prev) =>
        prev.map((sprite) =>
          sprite.id === spriteId
            ? {
                ...sprite,
                blocks: moveBlockInTree(
                  sprite.blocks,
                  blockId,
                  targetParentId,
                  targetIndex,
                ),
                scriptGeneration: sprite.scriptGeneration + 1,
              }
            : sprite,
        ),
      )
      if (isPlayingRef.current) wakeSprite(spriteId)
    },
    [commitSprites, wakeSprite],
  )

  const deleteWorkspaceBlock = useCallback(
    (spriteId: string, blockId: string) => {
      commitSprites((prev) =>
        prev.map((sprite) => {
          if (sprite.id !== spriteId) return sprite
          const { nextBlocks } = removeBlockFromTree(sprite.blocks, blockId)
          return {
            ...sprite,
            blocks: nextBlocks,
            scriptGeneration: sprite.scriptGeneration + 1,
          }
        }),
      )
      if (isPlayingRef.current) wakeSprite(spriteId)
    },
    [commitSprites, wakeSprite],
  )

  const updateWorkspaceBlock = useCallback(
    (spriteId: string, blockId: string, patch: Partial<ScriptBlock>) => {
      commitSprites((prev) =>
        prev.map((sprite) =>
          sprite.id === spriteId
            ? {
                ...sprite,
                blocks: updateBlockInTree(sprite.blocks, blockId, patch),
              }
            : sprite,
        ),
      )
    },
    [commitSprites],
  )

  const clearSpriteScript = useCallback(
    (spriteId: string) => {
      commitSprites((prev) =>
        prev.map((sprite) =>
          sprite.id === spriteId
            ? {
                ...sprite,
                blocks: [],
                scriptGeneration: sprite.scriptGeneration + 1,
              }
            : sprite,
        ),
      )
      if (isPlayingRef.current) wakeSprite(spriteId)
    },
    [commitSprites, wakeSprite],
  )

  const selectedSprite =
    sprites.find((s) => s.id === selectedSpriteId) ?? sprites[0] ?? null

  return {
    sprites,
    selectedSprite,
    selectedSpriteId: selectedSprite?.id ?? '',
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
  }
}

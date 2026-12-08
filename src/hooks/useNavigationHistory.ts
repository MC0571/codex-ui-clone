import { useCallback, useMemo, useRef, useState } from 'react'

export interface NavigationHistory {
  threadBackStack: string[]
  threadForwardStack: string[]
  canGoBack: boolean
  canGoForward: boolean
  recordVisit: (fromThreadId: string | null) => void
  goBack: (currentThreadId: string | null) => string | null
  goForward: (currentThreadId: string | null) => string | null
  clearStacks: () => void
}

/**
 * Manages back/forward navigation stacks for chat threads.
 */
export function useNavigationHistory(): NavigationHistory {
  const [threadBackStack, setThreadBackStack] = useState<string[]>([])
  const [threadForwardStack, setThreadForwardStack] = useState<string[]>([])
  const backRef = useRef<string[]>(threadBackStack)
  const forwardRef = useRef<string[]>(threadForwardStack)
  backRef.current = threadBackStack
  forwardRef.current = threadForwardStack

  const recordVisit = useCallback((fromThreadId: string | null) => {
    if (!fromThreadId) return
    backRef.current = [...backRef.current, fromThreadId]
    forwardRef.current = []
    setThreadBackStack((previous) => [...previous, fromThreadId])
    setThreadForwardStack([])
  }, [])

  const goBack = useCallback((currentThreadId: string | null): string | null => {
    const currentBack = backRef.current
    if (currentBack.length === 0) return null
    const target = currentBack[currentBack.length - 1]
    backRef.current = currentBack.slice(0, -1)
    setThreadBackStack((previous) => previous.slice(0, -1))
    if (currentThreadId) {
      forwardRef.current = [currentThreadId, ...forwardRef.current]
      setThreadForwardStack((previous) => [currentThreadId, ...previous])
    }
    return target
  }, [])

  const goForward = useCallback((currentThreadId: string | null): string | null => {
    const currentForward = forwardRef.current
    if (currentForward.length === 0) return null
    const target = currentForward[0]
    forwardRef.current = currentForward.slice(1)
    setThreadForwardStack((previous) => previous.slice(1))
    if (currentThreadId) {
      backRef.current = [...backRef.current, currentThreadId]
      setThreadBackStack((previous) => [...previous, currentThreadId])
    }
    return target
  }, [])

  const clearStacks = useCallback(() => {
    backRef.current = []
    forwardRef.current = []
    setThreadBackStack([])
    setThreadForwardStack([])
  }, [])

  return useMemo(
    () => ({
      threadBackStack,
      threadForwardStack,
      canGoBack: threadBackStack.length > 0,
      canGoForward: threadForwardStack.length > 0,
      recordVisit,
      goBack,
      goForward,
      clearStacks,
    }),
    [threadBackStack, threadForwardStack, recordVisit, goBack, goForward, clearStacks],
  )
}

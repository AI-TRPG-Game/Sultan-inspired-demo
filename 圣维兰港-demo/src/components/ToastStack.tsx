import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useGameStore, type Toast } from '../store/useGameStore'

/**
 * 顶部居中的事件提示栈：新事件出现 / 过期 / 派对开放等
 * 结算面板 / 插曲占据画面中心时不显示，等画面空出来再浮现
 */
export function ToastStack() {
  const toasts = useGameStore((s) => s.toasts)
  const removeToast = useGameStore((s) => s.removeToast)
  const resultQueue = useGameStore((s) => s.resultQueue)
  const activeInterludeId = useGameStore((s) => s.activeInterludeId)
  const interludeResult = useGameStore((s) => s.interludeResult)
  const blocked = resultQueue.length > 0 || !!activeInterludeId || !!interludeResult
  if (blocked || !toasts.length) return null
  return (
    <div className="toast-stack">
      <AnimatePresence>
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onRemove={removeToast} />
        ))}
      </AnimatePresence>
    </div>
  )
}

function ToastItem({ toast, onRemove }: { toast: Toast; onRemove: (id: string) => void }) {
  useEffect(() => {
    const timer = window.setTimeout(() => onRemove(toast.id), 4000)
    return () => window.clearTimeout(timer)
  }, [toast.id, onRemove])
  return (
    <motion.div
      className={`toast tone--${toast.tone}`}
      initial={{ opacity: 0, y: -16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.98 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
    >
      <i className="toast-dot" />
      <span>{toast.text}</span>
    </motion.div>
  )
}

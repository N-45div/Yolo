import { useRouter } from 'expo-router'
import { useShareIntentContext } from 'expo-share-intent'
import { useEffect } from 'react'

// When something is shared into OpenStock, go straight to its verdict.
export function ShareIntentRouter() {
  const router = useRouter()
  const { hasShareIntent, shareIntent, resetShareIntent } = useShareIntentContext()

  useEffect(() => {
    if (!hasShareIntent) return
    const q = [shareIntent.text, shareIntent.webUrl].find((v) => v?.trim())?.trim()
    resetShareIntent()
    if (q) router.push({ pathname: '/verdict', params: { q } })
  }, [hasShareIntent, shareIntent, resetShareIntent, router])

  return null
}

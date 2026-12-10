import { getShareExtensionKey } from 'expo-share-intent'

// A share from another app (X, Telegram...) arrives as a system deep link that
// isn't a real route. Send it home; ShareIntentRouter then opens the verdict.
export function redirectSystemPath({ path }: { path: string; initial: boolean }) {
  try {
    if (path.includes(`dataUrl=${getShareExtensionKey()}`)) return '/'
    return path
  } catch {
    return '/'
  }
}

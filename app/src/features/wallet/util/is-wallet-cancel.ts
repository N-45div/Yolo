/** The user closing or declining the wallet prompt is a normal outcome, not an error to show. */
export function isWalletCancel(error: unknown) {
  const code = error !== null && typeof error === 'object' && 'code' in error ? String(error.code) : ''
  const message = error instanceof Error ? error.message : ''
  return (
    code === 'ERROR_ASSOCIATION_CANCELLED' ||
    message.includes('CancellationException') ||
    message.includes('Local association cancelled by user') ||
    message.toLowerCase().includes('declined')
  )
}

import { assertIsSignature, type GetBlockHeightApi, type GetSignatureStatusesApi, type Rpc } from '@solana/kit'

// Submission is not confirmation: poll until confirmed, failed, or the blockhash expires.
export async function confirmSignature({
  lastValidBlockHeight,
  rpc,
  signature,
}: {
  lastValidBlockHeight: bigint
  rpc: Rpc<GetBlockHeightApi & GetSignatureStatusesApi>
  signature: string
}) {
  assertIsSignature(signature)
  let expired = false
  let rpcFailures = 0

  for (;;) {
    let status
    try {
      ;({
        value: [status],
      } = await rpc.getSignatureStatuses([signature]).send())
      rpcFailures = 0
    } catch (error) {
      // Public RPCs rate-limit; a few misses must not turn a landed trade into an error.
      if (++rpcFailures >= 5) throw error
      await new Promise((resolve) => setTimeout(resolve, 1500))
      continue
    }

    if (status?.err) {
      throw new Error(`Transaction failed on chain: ${JSON.stringify(status.err)}`)
    }
    if (status?.confirmationStatus === 'confirmed' || status?.confirmationStatus === 'finalized') {
      return signature
    }
    if (expired) {
      throw new Error('Not confirmed before its blockhash expired. Check Solscan, then try again.')
    }

    expired = await rpc
      .getBlockHeight({ commitment: 'confirmed' })
      .send()
      .then((height) => height > lastValidBlockHeight)
      .catch(() => false)

    await new Promise((resolve) => setTimeout(resolve, 1000))
  }
}

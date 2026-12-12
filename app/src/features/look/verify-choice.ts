import { address, getBase64Encoder, getPublicKeyFromAddress, verifySignature, type SignatureBytes } from '@solana/kit'

import { choiceMessage, SIGNATURE_BYTES, type StockChoice } from './stock-choice'

/** True only if the record's own wallet signed exactly this stock, issuer, address and time. */
export async function verifyChoice(c: StockChoice): Promise<boolean> {
  try {
    const signature = getBase64Encoder().encode(c.signature)
    if (signature.length !== SIGNATURE_BYTES) return false
    const key = await getPublicKeyFromAddress(address(c.owner))
    return await verifySignature(
      key,
      new Uint8Array(signature) as SignatureBytes,
      new TextEncoder().encode(choiceMessage(c)),
    )
  } catch {
    return false
  }
}

import { useLocalSearchParams } from 'expo-router'

import { LookFeatureVerdict } from '@/features/look/look-feature-verdict'

// Also reachable as a deep link: openstock://verdict?q=$TSLAX
export default function VerdictScreen() {
  const { q } = useLocalSearchParams<{ q?: string }>()
  return <LookFeatureVerdict q={q ?? ''} />
}

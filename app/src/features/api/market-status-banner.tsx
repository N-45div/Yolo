import { Text, View } from 'react-native'

import { useMarketStatus } from '@/features/api/use-market-status'

// Day 1: proves app -> proxy connectivity. Becomes the home-screen hero on Day 4.
export function MarketStatusBanner() {
  const { data, error, isLoading } = useMarketStatus()

  if (isLoading) {
    return <Text className="text-center text-gray-500">Checking markets…</Text>
  }
  if (error || !data) {
    return <Text className="text-center text-red-500">Cannot reach the OpenStock server</Text>
  }

  return (
    <View className="flex-row justify-center gap-3">
      <Pill label="Wall Street" open={data.wallStreetOpen} />
      <Pill label="Solana" open={data.solanaOpen} />
    </View>
  )
}

function Pill({ label, open }: { label: string; open: boolean }) {
  return (
    <View className={`rounded-full px-3 py-1 ${open ? 'bg-green-100 dark:bg-green-900' : 'bg-gray-200 dark:bg-gray-800'}`}>
      <Text className={open ? 'text-green-800 dark:text-green-200' : 'text-gray-700 dark:text-gray-300'}>
        {label}: {open ? 'OPEN' : 'CLOSED'}
      </Text>
    </View>
  )
}

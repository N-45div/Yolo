import { Stack } from 'expo-router/stack'

import { useTheme } from '@/features/shell/data-access/use-theme'

export default function LookLayout() {
  const { navigationHeaderOptions } = useTheme()

  return (
    <Stack screenOptions={{ gestureEnabled: true, ...navigationHeaderOptions }}>
      <Stack.Screen name="index" options={{ headerShown: false, title: 'Yolo' }} />
      <Stack.Screen name="verdict" options={{ title: '' }} />
    </Stack>
  )
}

import { ScrollView, View } from 'react-native'
import type { PropsWithChildren } from 'react'
import { cn } from 'heroui-native/utils'

import { C } from '@/features/look/ui/yolo'

type ShellUiPageProps = PropsWithChildren<{
  centered?: boolean
  contentClassName?: string
  contentContainerClassName?: string
}>

export function ShellUiPage({ centered, contentClassName, contentContainerClassName, children }: ShellUiPageProps) {
  return (
    <ScrollView
      className="flex-1"
      contentContainerStyle={{ flexGrow: 1 }}
      style={{ backgroundColor: C.bg }}
      contentContainerClassName={cn(
        'gap-6 px-6 pb-8 pt-2',
        {
          'flex-grow justify-center ': centered,
        },
        contentContainerClassName,
      )}
      contentInsetAdjustmentBehavior="automatic"
    >
      <View className={cn('gap-6', contentClassName)}>{children}</View>
    </ScrollView>
  )
}

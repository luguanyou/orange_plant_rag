<template>
  <view class="min-h-screen bg-slate-100 p-4">
    <view class="mx-auto max-w-md space-y-4">
      <view class="rounded-2xl bg-gradient-to-r from-blue-500 to-cyan-400 p-4 text-white shadow-lg">
        <text class="text-lg font-bold">Tailwind CSS 测试页</text>
        <text class="mt-1 block text-sm opacity-90">如果你看到渐变、圆角、阴影，说明 Tailwind 已生效。</text>
      </view>

      <view class="rounded-xl bg-white p-4 shadow">
        <text class="mb-3 block text-base font-semibold text-slate-800">快速检查项</text>
        <view class="space-y-2">
          <text class="block text-sm text-emerald-600">1. 这行应为绿色文字（text-emerald-600）</text>
          <text class="block text-sm line-through text-rose-500">2. 这行应有删除线和红色（line-through + text-rose-500）</text>
          <view class="h-2 w-full rounded bg-slate-200">
            <view class="h-2 w-2/3 rounded bg-indigo-500"></view>
          </view>
          <text class="block text-xs text-slate-500">3. 上方进度条应显示 2/3 的靛蓝填充</text>
        </view>
      </view>

      <view class="grid grid-cols-2 gap-3">
        <view class="rounded-lg bg-amber-300 p-3 text-center text-sm font-medium text-amber-900">卡片 A</view>
        <view class="rounded-lg bg-lime-300 p-3 text-center text-sm font-medium text-lime-900">卡片 B</view>
      </view>
    </view>
  </view>
</template>

<template>
  <view class="px-4 py-3 bg-white border-b border-gray-100 shadow-sm">
    <!-- 树龄 (必选) -->
    <view class="flex items-center mb-3">
      <text class="text-sm font-bold text-gray-700 w-16 shrink-0">🌳 树龄<text class="text-red-500 ml-0.5">*</text></text>
      <scroll-view scroll-x class="flex-1 whitespace-nowrap" :show-scrollbar="false">
        <view class="inline-flex gap-2 pb-1 pr-4">
          <view v-for="age in treeAges" :key="age"
                @click="$emit('update:selectedAge', age)"
                class="px-3 py-1.5 rounded-full text-xs font-medium border transition-colors inline-block"
                :class="selectedAge === age ? 'bg-green-500 text-white border-green-500 shadow-sm' : 'bg-gray-50 text-gray-600 border-gray-200'">
            {{ age }}
          </view>
        </view>
      </scroll-view>
    </view>
    
    <!-- 现状 (可选) -->
    <view class="flex items-center">
      <text class="text-sm font-bold text-gray-700 w-16 shrink-0">🍂 现状</text>
      <scroll-view scroll-x class="flex-1 whitespace-nowrap" :show-scrollbar="false">
        <view class="inline-flex gap-2 pb-1 pr-4">
          <view v-for="status in statuses" :key="status"
                @click="$emit('update:selectedStatus', selectedStatus === status ? '' : status)"
                class="px-3 py-1.5 rounded-full text-xs font-medium border transition-colors inline-block"
                :class="selectedStatus === status ? 'bg-orange-400 text-white border-orange-400 shadow-sm' : 'bg-gray-50 text-gray-600 border-gray-200'">
            {{ status }}
          </view>
        </view>
      </scroll-view>
    </view>
  </view>
</template>

<script setup lang="ts">
defineProps<{ treeAges: string[]; statuses: string[]; selectedAge: string; selectedStatus: string; }>();
defineEmits(['update:selectedAge', 'update:selectedStatus']);
</script>
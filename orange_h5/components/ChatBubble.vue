<template>
  <view class="flex w-full" :class="msg.role === 'user' ? 'justify-end' : 'justify-start'">
    <!-- AI 头像 -->
    <view v-if="msg.role === 'ai'" class="w-8 h-8 rounded-full bg-green-100 shrink-0 flex items-center justify-center text-green-600 mr-2 border border-green-200">
      <text class="text-sm">🤖</text>
    </view>

    <!-- 消息气泡容器 -->
    <view class="max-w-[85%] flex flex-col gap-2" :class="msg.role === 'user' ? 'items-end' : 'items-start'">
      <!-- 气泡本体 -->
      <view class="px-4 py-2.5 rounded-2xl shadow-sm text-sm leading-relaxed"
            :class="msg.role === 'user' 
              ? 'bg-green-500 text-white rounded-tr-none' 
              : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'">
        
        <!-- 普通文本或追问 (使用 rich-text 渲染以支持粗体等) -->
        <rich-text v-if="msg.type === 'text' || msg.type === 'question'" :nodes="msg.content"></rich-text>
        
        <!-- 最终处方卡片 -->
        <view v-if="msg.type === 'prescription'">
          <view class="border-b border-gray-100 pb-2 mb-2 flex items-center">
            <text class="bg-green-100 text-green-700 px-2 py-0.5 rounded text-xs font-bold mr-2">方案生成</text>
            <text class="text-gray-500 text-xs">基于《赣南脐橙防裂果手册》</text>
          </view>
          
          <rich-text :nodes="msg.content"></rich-text>
          
          <!-- 来源折叠面板 -->
          <view class="mt-3 pt-2 border-t border-gray-100">
            <view @click="toggleSource" class="text-xs text-gray-500 flex items-center gap-1 active:text-green-600">
              <text>{{ msg.showSource ? '🔽' : '▶️' }}</text> 
              <text>查看参考来源溯源</text>
            </view>
            <view v-show="msg.showSource" class="mt-2 text-xs bg-gray-50 p-2 rounded text-gray-600 border border-gray-100 leading-tight">
              <text class="mr-1">📖</text> 摘自《赣南脐橙黄化防治指南》第12页：“初果期叶片黄化，常因挂果量大导致树体营养透支，推荐施用高氮高钾复合肥配合微量元素......”
            </view>
          </view>

          <!-- 复制按钮 -->
          <view class="mt-3 flex justify-end">
            <view @click="onCopy" class="bg-green-50 text-green-600 border border-green-200 px-3 py-1.5 rounded-full text-xs font-medium active:bg-green-100 transition-colors flex items-center gap-1">
              <text>📋</text> 一键复制方案发给客户
            </view>
          </view>
        </view>
      </view>

      <!-- 动态快捷选项 -->
      <view v-if="msg.quickReplies && msg.quickReplies.length > 0 && isLast && !isTyping" class="flex flex-wrap gap-2 mt-1">
        <view v-for="reply in msg.quickReplies" :key="reply" 
              @click="$emit('quick-reply', reply)"
              class="bg-white border border-green-400 text-green-600 px-3 py-1.5 rounded-full text-xs font-medium shadow-sm active:bg-green-50 transition-colors">
          {{ reply }}
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import type { Message } from '../../hooks/useChat';

const props = defineProps<{ msg: Message; isLast: boolean; isTyping: boolean; }>();
const emit = defineEmits(['quick-reply', 'copy']);

const toggleSource = () => { props.msg.showSource = !props.msg.showSource; };
const onCopy = () => { emit('copy', props.msg.content); };
</script>
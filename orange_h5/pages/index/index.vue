<template>
  <view class="bg-gray-50 h-screen flex flex-col overflow-hidden">
    <!-- 顶部导航栏 -->
    <view class="bg-white px-4 py-3 shadow-sm z-10 flex justify-between items-center shrink-0">
      <view class="flex items-center gap-2">
        <view class="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
          <text>🍊</text>
        </view>
        <view>
          <text class="font-bold text-gray-800 text-base block">脐橙农技助手</text>
          <view class="text-xs text-green-600 flex items-center gap-1 mt-0.5">
            <view class="w-2 h-2 rounded-full bg-green-500"></view>
            <text>专家知识库已连接</text>
          </view>
        </view>
      </view>
      <view @click="resetChat" class="text-gray-500 active:text-green-600 p-2">
        <text class="text-xl">➕</text>
      </view>
    </view>

    <!-- 聊天主区域 -->
    <scroll-view 
      scroll-y 
      class="flex-1 bg-gray-50 px-4 pt-4 box-border" 
      :scroll-top="scrollTop"
      :scroll-with-animation="true"
      style="height: 0;">
      
      <view class="flex flex-col gap-6">
        <ChatBubble 
          v-for="(msg, index) in messages" 
          :key="index"
          :msg="msg"
          :is-last="index === messages.length - 1"
          :is-typing="isTyping"
          @quick-reply="sendQuickReply"
          @copy="copyPrescription"
        />
        <TypingIndicator v-if="isTyping" />
      </view>
      
      <view class="h-6"></view> <!-- 底部留白占位 -->
    </scroll-view>

    <!-- 底部输入区 -->
    <view class="bg-gray-50 border-t border-gray-200 shrink-0 w-full pb-safe z-20">
      <!-- 诊断上下文结构化面板 -->
      <ContextPanel 
        v-if="showContextPanel && !isTyping && (!messages[messages.length-1].quickReplies || messages[messages.length-1].quickReplies.length === 0)"
        :tree-ages="treeAges"
        :statuses="statuses"
        :selected-age="selectedAge"
        :selected-status="selectedStatus"
        @update:selected-age="selectedAge = $event"
        @update:selected-status="selectedStatus = $event"
      />

      <view class="p-3 flex items-end gap-2 bg-white">
        <!-- 扩展按钮 -->
        <view class="flex gap-1 pb-1">
          <view @click="showToast('语音输入开发中，敬请期待')" class="w-8 h-8 flex items-center justify-center text-gray-400 active:text-gray-600 rounded-full">
            <text>🎤</text>
          </view>
          <view @click="showToast('病害图片识别开发中，敬请期待')" class="w-8 h-8 flex items-center justify-center text-gray-400 active:text-gray-600 rounded-full">
            <text>🖼️</text>
          </view>
        </view>

        <!-- 输入框 -->
        <view class="flex-1 bg-gray-100 rounded-2xl flex items-center border border-gray-200 transition-all overflow-hidden py-1 px-3">
          <textarea 
            v-model="inputText" 
            :placeholder="showContextPanel ? '可继续输入补充描述...' : '输入果农的问题，如：裂果怎么办？'" 
            class="w-full bg-transparent border-none text-sm py-1.5 max-h-24 leading-relaxed"
            :auto-height="true"
            :show-confirm-bar="false"
            cursor-spacing="20"
            @confirm="sendMessage"
            style="min-height: 20px;"></textarea>
        </view>

        <!-- 发送按钮 -->
        <view 
          @click="sendMessage"
          class="w-10 h-10 flex items-center justify-center rounded-full shrink-0 transition-colors mb-0.5"
          :class="canSend ? 'bg-green-500 text-white shadow-md' : 'bg-gray-200 text-gray-400'">
          <text class="text-sm">🚀</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import ChatBubble from '../../components/ChatBubble.vue';
import ContextPanel from '../../components/ContextPanel.vue';
import TypingIndicator from '../../components/TypingIndicator.vue';
import { useChat } from '../../hooks/useChat';

const {
  messages, inputText, isTyping, showContextPanel, selectedAge, selectedStatus,
  treeAges, statuses, scrollTop, sendMessage, sendQuickReply, resetChat, copyPrescription, showToast
} = useChat();

const canSend = computed(() => {
  if (isTyping.value) return false;
  if (showContextPanel.value) return !!selectedAge.value;
  return !!inputText.value.trim();
});
</script>

<style>
/* 适配苹果底部安全区 */
.pb-safe {
  padding-bottom: env(safe-area-inset-bottom);
}
</style>
import { ref, nextTick, onMounted } from 'vue';

export interface Message {
  role: 'user' | 'ai';
  type: 'text' | 'question' | 'prescription';
  content: string;
  quickReplies?: string[];
  showSource?: boolean;
}

// 封装 Promise 化的 uni.request
const request = <T = any>(url: string, method: 'GET' | 'POST', data?: any): Promise<T> => {
  return new Promise((resolve, reject) => {
    uni.request({
      url: `http://localhost:8000/api/v1${url}`, // 加上全局的前缀 /api/v1
      method,
      data,
      success: (res: any) => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data);
        } else {
          reject(new Error(res.data?.message || `请求失败 (${res.statusCode})`));
        }
      },
      fail: (err) => {
        reject(new Error('网络请求超时或失败'));
      }
    });
  });
};

export function useChat() {
  const treeAges = ['1-3年 (幼树)', '3-5年 (初果)', '5年以上 (盛果)'];
  const statuses = ['🍂 叶子发黄', '🍎 严重裂果', '🐛 有红蜘蛛', '🌧️ 刚下暴雨'];

  const initialMessages: Message[] = [
    {
      role: 'ai',
      type: 'text',
      content: '您好！我是本店的 AI 农技助手。为了更准确地为您开方，请先选择上方必选的<strong>树龄</strong>，然后选择现状或直接输入问题。',
      quickReplies: []
    }
  ];

  const messages = ref<Message[]>([...initialMessages]);
  const inputText = ref('');
  const isTyping = ref(false);
  const showContextPanel = ref(true);
  const selectedAge = ref('');
  const selectedStatus = ref('');
  const scrollTop = ref(0);
  const sessionId = ref<number | null>(null);

  // 初始化会话
  const initSession = async () => {
    try {
      const res = await request<{id: number, created_at: string}>('/chat/sessions', 'POST');
      sessionId.value = res.id;
    } catch (err: any) {
      showToast(err.message || '获取会话失败');
    }
  };

  // 页面加载时初始化会话
  onMounted(() => {
    initSession();
  });

  // 滚动到底部 (Uni-app 专属处理)
  const scrollToBottom = () => {
    nextTick(() => {
      // 赋予一个极大的值触发 scroll-view 滚动
      scrollTop.value = 99999 + Math.random(); 
    });
  };

  const showToast = (title: string) => {
    uni.showToast({ title, icon: 'none', duration: 2000 });
  };

  // 一键复制处方
  const copyPrescription = (htmlContent: string) => {
    // 剥离 HTML 标签获取纯文本
    const plainText = htmlContent.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ');
    uni.setClipboardData({
      data: plainText,
      success: () => showToast('已复制纯净方案，可直接去微信粘贴'),
      fail: () => showToast('复制失败')
    });
  };

  const resetChat = async () => {
    messages.value = [...initialMessages];
    inputText.value = '';
    selectedAge.value = '';
    selectedStatus.value = '';
    showContextPanel.value = true;
    scrollToBottom();
    await initSession();
    showToast('已开启新诊断');
  };

  const sendQuickReply = (text: string) => {
    inputText.value = text;
    // 点击快捷词后，清除上一条AI的动态追问（用后即焚）
    const lastMsg = messages.value[messages.value.length - 1];
    if (lastMsg && lastMsg.quickReplies) {
      lastMsg.quickReplies = [];
    }
    sendMessage();
  };

  const sendMessage = async () => {
    const text = inputText.value.trim();

    // 校验拦截
    if (showContextPanel.value) {
      if (!selectedAge.value) return showToast('请先选择必选项：树龄');
      if (!text && !selectedStatus.value) return showToast('请选择现状或输入您的问题补充');
    } else {
      if (!text || isTyping.value) return;
    }

    if (isTyping.value) return;
    if (sessionId.value === null) {
      return showToast('会话未初始化，请稍后再试');
    }

    // 组装用户消息气泡显示内容
    let displayContent = '';
    if (showContextPanel.value) {
      displayContent += `<div style="margin-bottom: 6px; display: flex; flex-wrap: wrap; gap: 6px;">`;
      displayContent += `<span style="background: rgba(255,255,255,0.25); border: 1px solid rgba(255,255,255,0.4); color: white; font-size: 11px; padding: 2px 8px; border-radius: 99px;">${selectedAge.value}</span>`;
      if (selectedStatus.value) {
        displayContent += `<span style="background: rgba(255,255,255,0.25); border: 1px solid rgba(255,255,255,0.4); color: white; font-size: 11px; padding: 2px 8px; border-radius: 99px;">${selectedStatus.value}</span>`;
      }
      displayContent += `</div>`;
      displayContent += `<div style="margin-top: 4px;">${text || '请基于以上情况给出建议。'}</div>`;
    } else {
      displayContent = text;
    }

    const fullContextText = showContextPanel.value 
      ? `${selectedAge.value || ''} ${selectedStatus.value || ''} ${text}`.trim()
      : text;

    messages.value.push({ role: 'user', type: 'text', content: displayContent });
    
    inputText.value = '';
    showContextPanel.value = false;
    scrollToBottom();
    isTyping.value = true;

    // 格式化 Markdown 为简易 HTML，以便 rich-text 组件正确渲染并换行
    const formatMarkdown = (str: string) => {
      let html = str.replace(/### (.*?)(\n|$)/g, '<div style="margin-top: 12px; margin-bottom: 4px; font-weight: bold; color: #15803d; font-size: 15px;">$1</div>');
      html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
      html = html.replace(/- (.*?)(\n|$)/g, '<li style="margin-left: 16px; margin-bottom: 4px;">$1</li>');
      html = html.replace(/\n/g, '<br>');
      return html;
    };

    try {
      // 流式请求开始前，先推入一个空的 AI 气泡
      const msgIndex = messages.value.length;
      messages.value.push({
        role: 'ai',
        type: 'text',
        content: '...', // 初始占位符
        showSource: false
      });
      
      const response = await fetch(`http://localhost:8000/api/v1/chat/message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          session_id: sessionId.value,
          message: fullContextText
        })
      });

      if (!response.ok) {
        throw new Error(`请求失败 (${response.status})`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';
      let aiContent = '';
      let isComplete = false;

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) {
            // 处理最后遗留在 buffer 中的数据
            if (buffer) {
              const lines = buffer.split('\n');
              for (const line of lines) {
                if (line.startsWith('data: ')) {
                  const jsonStr = line.replace('data: ', '').trim();
                  if (jsonStr) {
                    try {
                      const data = JSON.parse(jsonStr);
                      if (data.chunk) {
                        aiContent += data.chunk;
                        messages.value[msgIndex].content = formatMarkdown(aiContent);
                      }
                      if (data.is_complete !== undefined) {
                        isComplete = data.is_complete;
                        messages.value[msgIndex].type = isComplete ? 'prescription' : 'text';
                        messages.value[msgIndex].showSource = isComplete;
                      }
                    } catch (e) {
                      console.error('SSE JSON 解析错误:', e, jsonStr);
                    }
                  }
                }
              }
            }
            break;
          }
          
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          // 最后一行可能不完整，保留到下一次解析
          buffer = lines.pop() || '';
          
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const jsonStr = line.replace('data: ', '').trim();
              if (jsonStr) {
                try {
                  const data = JSON.parse(jsonStr);
                  if (data.chunk) {
                    aiContent += data.chunk;
                    // 实时映射更新到界面
                    messages.value[msgIndex].content = formatMarkdown(aiContent);
                  }
                  if (data.is_complete !== undefined) {
                    isComplete = data.is_complete;
                    messages.value[msgIndex].type = isComplete ? 'prescription' : 'text';
                    messages.value[msgIndex].showSource = isComplete;
                  }
                  scrollToBottom();
                } catch (e) {
                  console.error('SSE JSON 解析错误:', e, jsonStr);
                }
              }
            }
          }
        }
      }
    } catch (err: any) {
      showToast(err.message || '请求失败，请稍后重试');
      // 如果请求直接失败，移除占位气泡
      if (messages.value[messages.value.length - 1].content === '...') {
        messages.value.pop();
      }
    } finally {
      isTyping.value = false;
      scrollToBottom();
    }
  };

  return {
    messages, inputText, isTyping, showContextPanel, selectedAge, selectedStatus,
    treeAges, statuses, scrollTop,
    sendMessage, sendQuickReply, resetChat, copyPrescription, showToast
  };
}
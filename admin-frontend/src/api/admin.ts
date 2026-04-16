import request from './request';

// 定义单条对话日志的数据结构（前端展示用）
export interface ChatLogItem {
  id: string | number;
  query: string;
  response: string;
  created_at: string;
}

// 后端返回的消息结构
export interface AdminMessageItem {
  id: number;
  role: string;
  content: string;
  created_at: string;
}

// 后端返回的会话结构
export interface AdminSessionLogResponse {
  session_id: number;
  created_at: string;
  messages: AdminMessageItem[];
}

// 获取对话日志列表的请求参数
export interface GetChatLogsParams {
  skip: number;
  limit: number;
}

// 接口返回的带有分页的数据结构
export interface ChatLogsResponse {
  total: number;
  items: AdminSessionLogResponse[];
}

/**
 * 管理员相关的 API 接口
 */
export const adminApi = {
  // 分页获取对话日志
  getChatLogs: (params: GetChatLogsParams) => {
    // 后端现在返回了标准的 { total, items } 结构
    return request.get<any, ChatLogsResponse>('/admin/chat/logs', { params });
  }
};

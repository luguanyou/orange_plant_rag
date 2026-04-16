import request from './request';

// 定义知识库 QA 项的数据结构
export interface QAItem {
  question: string;
  answer: string;
}

// 提交 QA 数据的请求参数类型（一个 QAItem 数组）
export type SubmitQAParams = QAItem[];

/**
 * 知识库管理相关的 API 接口
 */
export const knowledgeApi = {
  // 1. 批量提交 QA 数据
  submitQA: (data: SubmitQAParams) => {
    return request.post('/kb/qa', data);
  },

  // 2. 一键重置知识库
  resetKB: () => {
    return request.post('/kb/reset');
  },
};

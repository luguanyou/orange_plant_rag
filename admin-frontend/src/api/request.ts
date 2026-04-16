import axios from 'axios';
import type { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import { message } from 'antd';

// 定义接口返回数据的标准格式（根据你后端的实际情况调整）
export interface ApiResponse<T = any> {
  code?: number;
  data: T;
  message?: string;
}

// 1. 创建 axios 实例
const request: AxiosInstance = axios.create({
  // baseURL: 配合 Vite 的 proxy 配置，我们只需要写 /api/v1 即可解决跨域问题
  baseURL: '/api/v1', 
  timeout: 10000, // 请求超时时间 10s
});

// 2. 请求拦截器 (Request Interceptor)
request.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // 这里是发起请求前会经过的地方
    // 如果系统后续需要 Token，可以在这里从 localStorage 获取并放入 headers 中
    // const token = localStorage.getItem('token');
    // if (token && config.headers) {
    //   config.headers.Authorization = `Bearer ${token}`;
    // }
    return config;
  },
  (error: any) => {
    return Promise.reject(error);
  }
);

// 3. 响应拦截器 (Response Interceptor)
request.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => {
    // 直接解构出我们需要的数据部分
    const res = response.data;
    
    // 假设后端约定的成功状态码是 200，或者没有 code 字段直接返回内容
    // 根据你的实际情况灵活调整，目前做最基础的透传
    return res as any; 
  },
  (error: any) => {
    // 统一处理 HTTP 错误状态码
    const status = error.response?.status;
    switch (status) {
      case 401:
        message.error('登录过期，请重新登录');
        break;
      case 403:
        message.error('没有权限访问');
        break;
      case 404:
        message.error('请求的资源不存在');
        break;
      case 500:
        message.error('服务器内部错误，请稍后重试');
        break;
      default:
        message.error(error.message || '网络连接异常');
    }
    return Promise.reject(error);
  }
);

export default request;

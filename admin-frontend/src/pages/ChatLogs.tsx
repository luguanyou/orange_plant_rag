import React, { useState, useEffect } from 'react';
import { Table, Card, Typography, Tooltip, Tag } from 'antd';
import type { TablePaginationConfig } from 'antd/es/table';
import { adminApi } from '../api/admin';
import type { ChatLogItem } from '../api/admin';

const { Title, Text } = Typography;

const ChatLogs: React.FC = () => {
  // 表格数据流
  const [data, setData] = useState<ChatLogItem[]>([]);
  // 表格加载状态
  const [loading, setLoading] = useState(false);
  
  // 分页配置状态
  const [pagination, setPagination] = useState<TablePaginationConfig>({
    current: 1,      // 当前页码
    pageSize: 10,    // 每页条数
    total: 0,        // 数据总数
    showSizeChanger: true, // 允许改变每页条数
    showTotal: (total) => `共 ${total} 条对话记录`,
  });

  // 核心拉取数据方法
  const fetchLogs = async (page: number, pageSize: number) => {
    setLoading(true);
    try {
      // 转换前端的 page 和 pageSize 为后端的 skip 和 limit 参数
      const skip = (page - 1) * pageSize;
      const limit = pageSize;
      
      const res = await adminApi.getChatLogs({ skip, limit });
      
      // 因为后端返回了标准的 { total, items } 结构，我们直接使用 res.items 遍历
      const formattedData: ChatLogItem[] = res.items.map(session => {
        // 提取用户的所有问题，用换行或竖线连接
        const userMsgs = session.messages
          .filter(m => m.role === 'user')
          .map(m => m.content)
          .join(' | ');
        
        // 提取 AI 的所有回答
        const aiMsgs = session.messages
          .filter(m => m.role === 'assistant')
          .map(m => m.content)
          .join(' | ');

        return {
          id: session.session_id,
          query: userMsgs || '无问题',
          response: aiMsgs || '无回答',
          created_at: session.created_at
        };
      });

      // 更新表格数据
      setData(formattedData);

      // 更新分页器的状态
      setPagination((prev) => ({
        ...prev,
        current: page,
        pageSize: pageSize,
        total: res.total || 0, // 直接使用后端返回的真实总数
      }));
    } catch (error) {
      console.error('获取对话日志失败:', error);
    } finally {
      setLoading(false);
    }
  };

  // 组件首次挂载时，主动拉取第一页数据
  useEffect(() => {
    fetchLogs(pagination.current || 1, pagination.pageSize || 10);
  }, []);

  // 表格翻页、改变每页条数时的回调
  const handleTableChange = (newPagination: TablePaginationConfig) => {
    fetchLogs(newPagination.current || 1, newPagination.pageSize || 10);
  };

  // 定义 Ant Design Table 的列
  const columns = [
    {
      title: '提问时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 180,
      render: (text: string) => (
        // 如果后端返回的是 ISO 格式，可以在这里格式化显示
        <Text type="secondary">
          {text ? new Date(text).toLocaleString() : '-'}
        </Text>
      ),
    },
    {
      title: '用户问题 (Query)',
      dataIndex: 'query',
      key: 'query',
      width: '25%',
      render: (text: string) => <Tag color="blue">{text}</Tag>,
    },
    {
      title: 'AI 回复 (Response)',
      dataIndex: 'response',
      key: 'response',
      render: (text: string) => (
        // 对于很长的 AI 回复，使用单行截断 + Tooltip 悬浮完整显示的方案
        <Tooltip title={text} placement="topLeft" overlayInnerStyle={{ maxWidth: 600 }}>
          <div style={{
            maxWidth: 400,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            color: '#333'
          }}>
            {text}
          </div>
        </Tooltip>
      ),
    }
  ];

  return (
    <Card title={<Title level={4} style={{ margin: 0 }}>对话日志审计</Title>}>
      <Table
        columns={columns}
        dataSource={data}
        // 指定每一行数据的唯一标识，React 渲染列表时需要
        rowKey={(record) => record.id || Math.random().toString()}
        pagination={pagination}
        loading={loading}
        onChange={handleTableChange}
        bordered
      />
    </Card>
  );
};

export default ChatLogs;

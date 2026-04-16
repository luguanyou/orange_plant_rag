import React, { useState } from 'react';
import { 
  Form, 
  Input, 
  Button, 
  Card, 
  Popconfirm, 
  message, 
  Typography,
  Divider
} from 'antd';
import { 
  MinusCircleOutlined, 
  PlusOutlined, 
  WarningOutlined,
  SaveOutlined
} from '@ant-design/icons';
import { knowledgeApi } from '../api/knowledge';
import type { SubmitQAParams } from '../api/knowledge';

const { Title, Text } = Typography;
const { TextArea } = Input;

const QAEntry: React.FC = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [resetting, setResetting] = useState(false);

  // 处理表单提交
  const onFinish = async (values: { qas: SubmitQAParams }) => {
    // 如果没有数据，则不提交
    if (!values.qas || values.qas.length === 0) {
      message.warning('请至少添加一条 QA 记录');
      return;
    }

    try {
      setLoading(true);
      // 调用我们在 src/api/knowledge.ts 中封装好的接口
      await knowledgeApi.submitQA(values.qas);
      message.success('QA 数据录入成功！');
      // 提交成功后清空表单
      form.resetFields();
    } catch (error) {
      // 错误已经在 axios 拦截器中处理，这里只需要捕获即可
      console.error('提交 QA 失败:', error);
    } finally {
      setLoading(false);
    }
  };

  // 处理一键重置知识库
  const handleResetKB = async () => {
    try {
      setResetting(true);
      await knowledgeApi.resetKB();
      message.success('知识库已成功重置！');
    } catch (error) {
      console.error('重置知识库失败:', error);
    } finally {
      setResetting(false);
    }
  };

  return (
    <Card 
      title={<Title level={4} style={{ margin: 0 }}>高频 QA 手工录入</Title>}
      extra={
        <Popconfirm
          title="确定要重置整个知识库吗？"
          description="此操作不可逆，将清空所有已存入向量数据库的知识！"
          onConfirm={handleResetKB}
          okText="确认重置"
          cancelText="取消"
          okButtonProps={{ danger: true, loading: resetting }}
        >
          <Button danger type="primary" icon={<WarningOutlined />}>
            一键重置知识库
          </Button>
        </Popconfirm>
      }
    >
      <div style={{ marginBottom: 24 }}>
        <Text type="secondary">
          在此处录入高频的“问题-标准答案”对（如常见爆款配方、标准防治方案等）。系统会将这些数据向量化，在对话时赋予最高检索权重。
        </Text>
      </div>

      <Form
        form={form}
        name="dynamic_qa_form"
        onFinish={onFinish}
        autoComplete="off"
        layout="vertical"
        // 默认先给出一个空的输入框
        initialValues={{ qas: [{ question: '', answer: '' }] }}
      >
        {/* Form.List 是 Ant Design 提供的专门用于动态增减表单项的组件 */}
        <Form.List name="qas">
          {(fields, { add, remove }) => (
            <>
              {fields.map(({ key, name, ...restField }, index) => (
                <div key={key} style={{ position: 'relative', background: '#fafafa', padding: 16, marginBottom: 16, borderRadius: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <Text strong>QA 记录 #{index + 1}</Text>
                    {/* 当有多于一条记录时，才显示删除按钮 */}
                    {fields.length > 1 && (
                      <MinusCircleOutlined 
                        style={{ color: '#ff4d4f', fontSize: 16, cursor: 'pointer' }} 
                        onClick={() => remove(name)} 
                      />
                    )}
                  </div>
                  
                  <Form.Item
                    {...restField}
                    name={[name, 'question']}
                    label="用户问题 (Question)"
                    rules={[{ required: true, message: '请输入用户可能提问的问题' }]}
                  >
                    <Input placeholder="例如：脐橙红蜘蛛用什么药？" />
                  </Form.Item>

                  <Form.Item
                    {...restField}
                    name={[name, 'answer']}
                    label="标准答案 (Answer)"
                    rules={[{ required: true, message: '请输入对应的标准解答' }]}
                    style={{ marginBottom: 0 }}
                  >
                    <TextArea 
                      rows={4} 
                      placeholder="例如：推荐使用阿维菌素+螺螨酯，重点喷洒叶片背面..." 
                    />
                  </Form.Item>
                </div>
              ))}
              
              <Form.Item>
                <Button 
                  type="dashed" 
                  onClick={() => add()} 
                  block 
                  icon={<PlusOutlined />}
                  style={{ height: 48 }}
                >
                  继续添加一条 QA
                </Button>
              </Form.Item>
            </>
          )}
        </Form.List>

        <Divider />

        <Form.Item style={{ marginBottom: 0, textAlign: 'center' }}>
          <Button 
            type="primary" 
            htmlType="submit" 
            icon={<SaveOutlined />}
            loading={loading}
            size="large"
            style={{ width: 200 }}
          >
            批量录入知识库
          </Button>
        </Form.Item>
      </Form>
    </Card>
  );
};

export default QAEntry;

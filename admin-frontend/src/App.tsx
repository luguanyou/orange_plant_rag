import { RouterProvider } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import router from './router';

function App() {
  return (
    // ConfigProvider 用于全局配置 Ant Design，这里设置为中文语言包
    <ConfigProvider locale={zhCN}>
      {/* 注入我们配置好的路由 */}
      <RouterProvider router={router} />
    </ConfigProvider>
  );
}

export default App;

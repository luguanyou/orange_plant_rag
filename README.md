# 脐橙农技 AI 辅助开方系统 (Orange Plant RAG)

这是一个面向农资店员工和农技员的垂直领域 RAG（检索增强生成）智能问答系统。项目基于 FastAPI + ChromaDB + SQLite 构建后端，结合 uni-app H5 用户端和 React 管理端，实现前后端分离架构。

系统围绕脐橙种植场景，将农业知识库、本地向量检索、多轮槽位追问和大模型生成结合起来，帮助用户在信息不完整时先追问关键条件，在条件齐备后输出更专业、可靠的农技建议。

## 🌟 项目特色 / 核心功能

1. **槽位填充式问诊流程**：当用户输入模糊问题（如“叶子黄了”）时，系统会先识别缺失的关键字段（如树龄、症状），自动追问缺失信息，而不是直接生成不可靠的答案。
2. **高精度检索架构**：采用“检索内容存 Question、返回内容存 Answer Metadata”的设计。将问题作为检索索引，答案作为附加信息传入大模型，兼顾检索精度和生成质量。
3. **多轮对话与会话管理**：支持上下文记忆，基于历史消息进行连续追问，对话连续性体验佳。
4. **SSE 流式输出**：后端采用 Server-Sent Events 流式返回生成结果，前端实时渲染打字机效果，提升交互流畅度，避免长时间无响应。
5. **多端支持与管理能力**：提供移动端 H5 聊天界面供农资店员工使用，同时提供管理端界面用于知识库维护、QA 录入和日志审计。

## 🛠️ 技术栈

* **后端服务 (`orange_rag`)**: Python 3, FastAPI, SQLAlchemy, Pydantic, SSE
* **数据存储**: SQLite (轻量级业务数据), ChromaDB (向量数据库)
* **AI 与大模型**: OpenAI 兼容接口, RAG
* **Embedding 模型**: `shibing624/text2vec-base-chinese`
* **移动端前端 (`orange_h5`)**: uni-app, Vue 3, TypeScript, Tailwind CSS
* **管理端前端 (`admin-frontend`)**: React 19, TypeScript, Ant Design, Vite
* **工程化与工具**: uv (Python 包管理), HBuilderX

## 📂 项目结构

```text
orange_plant_rag/
├── orange_rag/        # FastAPI 后端核心服务
│   ├── app/           # 业务逻辑代码 (API, Models, Schemas, Services)
│   ├── tests/         # 单元测试
│   └── 知识库.md       # 农业问答原始语料库
├── orange_h5/         # uni-app 移动端用户 H5 界面
│   ├── pages/         # 页面视图 (聊天交互、UI)
│   ├── components/    # 聊天气泡、输入框等复用组件
│   └── docs/          # 前端需求与 API 文档
└── admin-frontend/    # React 运营管理后台界面
    ├── src/pages/     # 问答录入、聊天日志等页面
    └── src/api/       # 后端接口请求定义
```

## 🚀 快速开始

### 1. 启动后端 (`orange_rag`)

推荐使用 `uv` 进行依赖管理。详细教程可参考 [orange_rag/教程.md](./orange_rag/教程.md)。

```bash
cd orange_rag
# 使用 uv 创建虚拟环境
uv venv
# 激活虚拟环境 (Windows)
.venv\Scripts\activate
# 安装依赖
uv pip install -r requirements.txt
# 启动 FastAPI 服务
uvicorn app.main:app --reload --port 8000
```

### 2. 启动用户端 H5 (`orange_h5`)

推荐使用 HBuilderX 导入 `orange_h5` 目录进行开发和运行，或使用命令行启动：

```bash
cd orange_h5
npm install
npm run dev:h5
```

### 3. 启动管理后台 (`admin-frontend`)

```bash
cd admin-frontend
npm install
npm run dev
```

## 💡 设计原理与学习理念

本项目强调“知其然，知其所以然”的开发理念：
- **为什么不用单纯的 GPT？**：通用大模型容易产生幻觉。引入 RAG 本地知识库能让回答基于农业专家的真实语料，做到有据可依。
- **为什么要分离 Question 和 Answer？**：在 ChromaDB 中，我们将用户可能提问的“问题”进行向量化（用于相似度检索），而把具体的“解决方案”存入 Metadata 中提取给大模型，这能极大减少语义干扰，提升检索精度。
- **为什么要槽位追问？**：农业诊断就像医生看病，仅凭“叶子黄了”无法开药，必须追问“树龄”、“施肥情况”、“伴随症状”等。收集齐关键要素后生成的建议，才具备真正的业务指导价值。

## 📚 文档指引

除了本 README，项目中还沉淀了丰富的教程和设计文档供查阅：
- [项目核心介绍与简历参考](./项目介绍.md)
- [Git 代码上传远程仓库教程](./git上传教程.md)
- [后端详细 API 文档](./orange_rag/API文档.md)
- [后端开发完整教程](./orange_rag/教程.md)

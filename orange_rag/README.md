# 🍊 脐橙农技 AI 辅助开方系统 (Orange Plant RAG)

## 📖 项目概况
本项目是一个基于检索增强生成（RAG）技术的 AI 辅助开方系统，专为脐橙种植提供智能化的农技问答与病虫害诊断服务。
通过结合大语言模型（LLM）的意图识别能力和本地知识库（向量检索），系统能够精准地向农户或农技人员追问关键信息（如“病症表现”和“树龄”），并最终给出科学的农资处方。

本项目不仅是一个实用的业务系统，也是一个**教学导向**的实战项目，旨在帮助新手掌握从零到一构建企业级 RAG 系统的全流程。

## ✨ 核心功能
目前，系统主要围绕以下核心功能展开：
1. **🤖 智能多轮对话与意图识别（槽位填充）**
   - 使用 LLM 的结构化输出（Structured Output）功能进行农技咨询的“槽位填充”。
   - 当用户提供的信息不足时，系统会自动追问关键诊断信息（如病症详情、果树树龄），避免无效的向量检索。
2. **📚 向量化知识库（RAG 检索基础）**
   - 集成了轻量级的 ChromaDB 向量数据库。
   - 采用 `shibing624/text2vec-base-chinese` 作为中文嵌入模型。
   - 支持将农技 QA 问答对（`page_content` 存问题，`metadata` 存答案）向量化存入，以实现精准的语义检索。
3. **💾 对话历史持久化**
   - 使用 SQLAlchemy ORM 管理 SQLite 关系型数据库，应用启动时自动建表。
   - 完整记录用户的对话历史，支持上下文连贯的多轮交互体验。
4. **🚀 工业级后端架构**
   - 基于高性能异步框架 FastAPI 构建。
   - 采用严格的路由分发（APIRouter）与模块化分层设计，彻底告别“面条代码”。
   - 敏感配置（如 API Key）通过 `pydantic-settings` 结合 `.env` 文件进行安全管理。

## 🛠️ 技术栈
- **开发语言**: Python
- **Web 框架**: FastAPI
- **包管理工具**: uv (极速的 Python 包管理器)
- **关系型数据库**: SQLite + SQLAlchemy ORM
- **向量数据库**: ChromaDB
- **嵌入模型 (Embedding)**: `shibing624/text2vec-base-chinese`
- **大模型接口**: 支持结构化输出的 LLM (如 OpenAI 兼容接口)

## 🚀 新人快速运行指南

### 1. 环境准备
确保你的电脑上已经安装了 [Python](https://www.python.org/) (推荐 3.10+) 和高效的包管理工具 [uv](https://github.com/astral-sh/uv)。

### 2. 克隆与依赖安装
在项目根目录（`orange_rag`）下，打开终端并运行以下命令创建虚拟环境并安装依赖：
```bash
# 使用 uv 创建虚拟环境
uv venv

# 激活虚拟环境 (Windows PowerShell)
.venv\Scripts\activate

# 安装依赖 (如果有 requirements.txt 或者是 pyproject.toml)
uv pip install -r requirements.txt
# 或者如果你使用的是 uv 同步：
# uv sync
```

### 3. 配置环境变量
在项目根目录创建一个名为 `.env` 的文件，填入你的大模型 API 密钥及其他敏感配置（系统会通过 `pydantic-settings` 自动读取）：
```env
OPENAI_API_KEY=your_api_key_here
# 根据你的实际需求配置其他的环境变量
```

### 4. 启动服务
在激活了虚拟环境的终端中，输入以下命令启动 FastAPI 开发服务器：
```bash
uvicorn app.main:app --reload
```
服务启动后，你可以在浏览器中访问自动生成的交互式 API 文档，直接在网页上测试各个接口：
- **Swagger UI (推荐测试用)**: http://127.0.0.1:8000/docs
- **ReDoc (推荐阅读用)**: http://127.0.0.1:8000/redoc

## 📂 项目结构说明
为了保证代码的可维护性，本项目采用了清晰的模块化分层设计：

```text
orange_rag/
├── app/
│   ├── api/          # 路由层：使用 APIRouter 分发不同模块的 API 接口
│   ├── models/       # 数据层：SQLAlchemy 数据表模型与 Pydantic 校验模型
│   ├── services/     # 业务层：核心逻辑，如 LLM 交互、向量检索、数据库操作
│   ├── core/         # 核心层：全局配置（Settings）、数据库依赖注入等
│   └── main.py       # FastAPI 应用主入口
├── .env              # 环境变量配置文件（本地创建，不提交到代码仓库）
├── README.md         # 你正在看的项目说明文档
└── 教程.md           # 核心学习资源！记录了每一步的设计决策与原理
```

## 🎓 学习与进阶建议（必看）
如果你是刚接触这个项目的新人，**强烈建议你在成功运行项目后，仔细阅读项目根目录下的 `教程.md`。**

`教程.md` 是本项目的核心灵魂。它不仅仅教你“怎么做”，更重要的是解释了“为什么这么做”。里面详细记录了从项目初始化、数据库设计、向量库接入，到利用 LLM 进行槽位填充（意图识别）的设计决策和原理剖析。结合代码阅读这份教程，你将能够完全独立复现并掌握一整套企业级 RAG 系统的开发思路！

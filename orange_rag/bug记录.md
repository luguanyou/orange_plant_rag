# 脐橙农技 AI 系统 —— 接口调试 Bug 记录

## 背景

项目是一个基于 FastAPI + RAG 的脐橙种植辅助开方系统，使用 DeepSeek 作为 LLM 后端，ChromaDB + HuggingFace Embeddings 作为向量数据库。在对所有接口进行联调测试时，依次遇到了以下几个问题。

---

## Bug 1：API Key 无效（401 认证失败）

**现象**

调用 `/api/v1/chat/message` 接口时，LLM 服务返回降级回复"抱歉，我的大脑暂时断线了"。查看日志：

```
Error code: 401 - {'error': {'message': 'Authentication Fails, Your api key: ****g8hU is invalid'}}
```

**原因**

`.env` 文件中的 `OPENAI_API_KEY` 已过期失效。

**修复**

登录 [platform.deepseek.com](https://platform.deepseek.com) 重新生成 API Key，更新 `.env` 文件。

---

## Bug 2：DeepSeek 不支持 `beta.chat.completions.parse`（400 错误）

**现象**

更换有效 Key 后，仍然报错：

```
Error code: 400 - {'error': {'message': 'This response_format type is unavailable now'}}
```

**原因**

原代码使用了 OpenAI 专属的 Beta 结构化输出接口：

```python
response = client.beta.chat.completions.parse(
    model=settings.OPENAI_MODEL_NAME,
    messages=messages,
    response_format=IntentSlot,  # Pydantic 模型直接传入
)
```

DeepSeek 虽然兼容 OpenAI SDK，但不支持该 Beta API。

**修复**

改用标准的 `json_object` 模式，手动解析 JSON：

```python
response = client.chat.completions.create(
    model=settings.OPENAI_MODEL_NAME,
    messages=messages,
    response_format={"type": "json_object"},
)
import json
data = json.loads(response.choices[0].message.content)
return IntentSlot(**data)
```

---

## Bug 3：使用 `json_object` 时 Prompt 必须包含 "json" 关键词（400 错误）

**现象**

修改为 `json_object` 模式后，再次报错：

```
Error code: 400 - {'error': {'message': "Prompt must contain the word 'json' in some form to use 'response_format' of type 'json_object'."}}
```

**原因**

DeepSeek（及 OpenAI）规定：使用 `response_format: json_object` 时，System Prompt 中必须出现 "json" 字样，否则拒绝请求。原 System Prompt 中没有提到 JSON。

**修复**

在 System Prompt 中明确说明返回格式为 JSON：

```python
system_prompt = """你是一个专业的脐橙农业专家助手。
...
请根据用户的输入，提取这些信息，并以 JSON 格式返回，包含以下字段：
- symptom: 症状描述，没有则为 null
- tree_age: 树龄，没有则为 null
- is_complete: 两个信息都齐全则为 true，否则为 false
- reply: is_complete 为 false 时追问缺失信息；为 true 时回复'信息已收集完毕'
"""
```

---

## Bug 4：缺少 `sentence-transformers` 依赖（RAG 触发时 500 错误）

**现象**

当对话信息收集完整、触发 RAG 检索时，接口返回 500 Internal Server Error。直接测试向量库：

```
ModuleNotFoundError: No module named 'sentence_transformers'
ImportError: Could not import sentence_transformers python package.
```

**原因**

项目使用 `HuggingFaceEmbeddings` 作为向量化模型，依赖 `sentence-transformers` 包，但该包未被安装到虚拟环境中。

**修复**

项目使用 `uv` 管理依赖，执行：

```bash
uv add sentence-transformers
```

安装完成后重启服务即可。

---

## 最终接口状态

| 接口 | 方法 | 状态 |
|------|------|------|
| `/api/v1/ping` | GET | ✅ 正常 |
| `/api/v1/chat/sessions` | POST | ✅ 正常 |
| `/api/v1/chat/message` | POST | ✅ 正常（追问 + RAG 均工作） |
| `/api/v1/kb/qa` | POST | ✅ 依赖修复后正常 |
| `/api/v1/admin/chat/logs` | GET | ✅ 正常 |

---

## 经验总结

1. **第三方兼容 OpenAI SDK 的服务不一定支持所有 Beta API**，使用 DeepSeek/智谱等国产模型时，优先用标准 `chat.completions.create` 接口。
2. **使用 `json_object` 模式时，Prompt 中必须包含 "json" 字样**，否则请求会被拒绝。
3. **依赖管理要完整**，RAG 相关的 `sentence-transformers` 体积较大，容易被遗漏，建议在 `pyproject.toml` 中显式声明。

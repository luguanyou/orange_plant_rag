from openai import OpenAI
from pydantic import BaseModel, Field
from app.core.config import settings

# 初始化 OpenAI 客户端
client = OpenAI(
    api_key=settings.OPENAI_API_KEY,
    base_url=settings.OPENAI_BASE_URL
)

# 核心概念：结构化输出 (Structured Output) 的数据模型
# 我们告诉大模型：“你必须严格按照这个类的格式返回 JSON 给我！”
class IntentSlot(BaseModel):
    symptom: str | None = Field(None, description="脐橙表现出的症状，例如：叶子发黄、掉果、有虫子。如果没有明确提到则为 null")
    tree_age: str | None = Field(None, description="脐橙树的树龄或生长期，例如：3年、幼树、结果期。如果没有明确提到则为 null")
    is_complete: bool = Field(..., description="如果既有【症状】又有【树龄】，则为 true；否则为 false")
    reply: str = Field(..., description="如果 is_complete 为 false，生成一句委婉自然的追问话术（如：请问树龄几年了？）；如果为 true，则输出'信息已收集完毕'")

def analyze_intent(user_input: str, history_messages: list = None) -> IntentSlot:
    """
    意图与槽位识别核心逻辑
    通过分析用户的当前输入（及历史），判断是否集齐了必须的【槽位】
    """
    # 编写 System Prompt，给大模型立规矩
    system_prompt = """你是一个专业的脐橙农业专家助手。
你的任务是与农户交流，并收集开处方必须的两个关键信息（槽位）：【症状】和【树龄】。
请根据用户的输入，提取这些信息，并以 JSON 格式返回，包含以下字段：
- symptom: 症状描述，没有则为 null
- tree_age: 树龄，没有则为 null
- is_complete: 两个信息都齐全则为 true，否则为 false
- reply: is_complete 为 false 时追问缺失信息；为 true 时回复'信息已收集完毕'
每次只追问一个最关键的缺失信息。"""

    # 组装对话历史
    messages = [{"role": "system", "content": system_prompt}]
    if history_messages:
        # history_messages 是之前存在数据库里的字典 [{"role": "user", "content": "..."}, ...]
        messages.extend(history_messages)
    messages.append({"role": "user", "content": user_input})

    try:
        response = client.chat.completions.create(
            model=settings.OPENAI_MODEL_NAME,
            messages=messages,
            response_format={"type": "json_object"},
        )
        import json
        data = json.loads(response.choices[0].message.content)
        return IntentSlot(**data)
    except Exception as e:
        print(f"LLM 接口调用失败: {e}")
        return IntentSlot(symptom=None, tree_age=None, is_complete=False, reply="抱歉，我的大脑暂时断线了，请稍后再试。")

def generate_prescription(symptom: str, tree_age: str, knowledge_list: list) -> str:
    """
    RAG 生成阶段：结合用户症状、树龄和检索到的知识，生成最终处方
    """
    # 将检索到的知识列表拼接成字符串
    knowledge_text = "\n\n".join(knowledge_list)
    
    system_prompt = f"""你是一个资深的脐橙农业专家。
现在有一个农户向你求助，请你根据他的具体情况和以下【参考知识】，为他开具一份专业的【农业配方】。

【农户情况】
- 症状：{symptom}
- 树龄/阶段：{tree_age}

【参考知识】
{knowledge_text}

【要求】
1. 你的回答必须专业、友好、易懂。
2. 优先参考提供的【参考知识】进行解答，不要编造未知的农药或用量。
3. 如果参考知识中没有完全对症的解答，请凭借你的农业知识给出通用的排查建议，并说明参考知识中未提及。
4. 格式建议：先简述诊断，再分点给出处理措施（如：用药、施肥、修剪等）。
"""

    messages = [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": "请帮我开一份具体的处理配方吧！"}
    ]

    try:
        response = client.chat.completions.create(
            model=settings.OPENAI_MODEL_NAME,
            messages=messages,
            temperature=0.7 # 稍微加点温度，让语气自然点，但不要太高以免瞎编
        )
        return response.choices[0].message.content
    except Exception as e:
        print(f"RAG LLM 接口调用失败: {e}")
        return "抱歉，配方生成失败，请稍后重试。"

def generate_prescription_stream(symptom: str, tree_age: str, knowledge_list: list):
    """
    流式输出 RAG 生成阶段：结合用户症状、树龄和检索到的知识，生成最终处方
    返回一个生成器，逐块 yield 生成的文本。
    """
    knowledge_text = "\n\n".join(knowledge_list)
    
    system_prompt = f"""你是一个资深的脐橙农业专家。
现在有一个农户向你求助，请你根据他的具体情况和以下【参考知识】，为他开具一份专业的【农业配方】。

【农户情况】
- 症状：{symptom}
- 树龄/阶段：{tree_age}

【参考知识】
{knowledge_text}

【要求】
1. 你的回答必须专业、友好、易懂。
2. 优先参考提供的【参考知识】进行解答，不要编造未知的农药或用量。
3. 如果参考知识中没有完全对症的解答，请凭借你的农业知识给出通用的排查建议，并说明参考知识中未提及。
4. 格式建议：先简述诊断，再分点给出处理措施（如：用药、施肥、修剪等）。
"""

    messages = [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": "请帮我开一份具体的处理配方吧！"}
    ]

    try:
        response = client.chat.completions.create(
            model=settings.OPENAI_MODEL_NAME,
            messages=messages,
            temperature=0.7,
            stream=True  # 开启流式输出
        )
        for chunk in response:
            if chunk.choices[0].delta.content is not None:
                yield chunk.choices[0].delta.content
    except Exception as e:
        print(f"RAG LLM 流式接口调用失败: {e}")
        yield "抱歉，配方生成失败，请稍后重试。"


toolName: search_codebase
            
status: success
          
query: How to switch language model/provider in OpenClaw via CLI (e.g., minimax, openai, qwen, glm). Look for commands, config keys, flags like --model, --provider, config set paths, docs references.
          

        
            
toolName: search_codebase
            
status: success
          
query: Find Qwen provider name and CLI setup in OpenClaw (e.g., qwen provider doc).
          

        
            
toolName: search_codebase
            
status: success
          
query: Find MiniMax provider doc and CLI usage for switching models in OpenClaw.
          

        
            
toolName: search_codebase
            
status: success
          
query: Find examples of using `openclaw config set` to set agents.defaults.model.primary via CLI.
          

        
            
toolName: search_codebase
            
status: success
          
query: Find docs on `openclaw config set agents.defaults.model.primary` syntax examples.
          

        
            
toolName: search_codebase
            
status: success
          
query: Find zh-CN doc page for OpenAI provider.
          

        
            
toolName: search_codebase
            
status: success
          
query: Find CLI command for setting model aliases (e.g., `openclaw models aliases set`).
          
**切换方式概览**
- 会话内即时切换（不改默认）：在聊天里用斜杠命令
- 修改默认模型（持久化配置）：用 CLI 的 models 子命令

**会话内即时切换**
- 列表与状态
  - /model
  - /model list
  - /model status
- 指定模型（provider/model）
  - /model openai/gpt-5.2
  - /model minimax/MiniMax-M2.1
  - /model qwen-portal/coder-model
  - /model zai/glm-4.7
- 说明
  - 模型引用统一用 provider/model；若模型本身含有斜杠（如 OpenRouter 风格），必须写全 provider 前缀
  - 若配置了 allowlist（agents.defaults.models），/model 只能选择白名单内的模型

**修改默认模型（CLI）**
- 查看与设置
  - 列出：openclaw models list
  - 设置默认：openclaw models set <provider/model>
  - 检查认证与可用性：openclaw models status
- 常用示例
  - OpenAI：openclaw models set openai/gpt-5.2
  - MiniMax：openclaw models set minimax/MiniMax-M2.1
  - Qwen（门户插件）：openclaw models set qwen-portal/coder-model
  - GLM（Z.AI）：openclaw models set zai/glm-4.7
- 交互式向导
  - openclaw configure — 在“Model/auth”里选择默认模型与白名单
  - openclaw onboard — 引导认证与常见提供商初始配置

**各提供商快速上手**
- OpenAI
  - 认证（二选一）
    - API Key：openclaw onboard --auth-choice openai-api-key
    - Codex 订阅 OAuth：openclaw models auth login --provider openai-codex
  - 设置默认：openclaw models set openai/gpt-5.2
- MiniMax
  - 认证与配置
    - 推荐通过 openclaw configure 选择 MiniMax M2.1
    - 或在配置中添加 models.providers.minimax（Anthropic/OpenAI 兼容端点）
  - 设置默认：openclaw models set minimax/MiniMax-M2.1
  - 提示：MiniMax 模型 ID区分大小写（如 MiniMax-M2.1）
- Qwen（免费层门户 OAuth）
  - 启用插件：openclaw plugins enable qwen-portal-auth
  - 登录：openclaw models auth login --provider qwen-portal --set-default
  - 设置默认：openclaw models set qwen-portal/coder-model
- GLM（通过 Z.AI）
  - 认证：openclaw onboard --auth-choice zai-api-key
  - 设置默认：openclaw models set zai/glm-4.7
  - 说明：GLM 的 provider 是 zai，不是 glm；别名 z.ai/* 会归一化为 zai/*

**别名与白名单（可选）**
- 为常用模型加别名，便于 /model gpt 这类快速切换
  - openclaw models aliases add gpt openai/gpt-5.2
  - openclaw models aliases add minimax minimax/MiniMax-M2.1
- 如果你设置了 agents.defaults.models，它既充当白名单也承载别名；不在白名单的模型会报 “Model is not allowed”

**常见排错**
- Unknown model 或无法切换
  - 先确认认证：openclaw models status（必要时加 --probe）
  - 确认模型存在于 allowlist（agents.defaults.models），或移除白名单限制
  - MiniMax 名称大小写要精确；GLM 用 zai/provider 前缀；Qwen 用 qwen-portal/

**参考文档**
- Chinese
  - https://docs.openclaw.ai/zh-CN/concepts/models
  - https://docs.openclaw.ai/zh-CN/concepts/model-providers
  - https://docs.openclaw.ai/zh-CN/cli/models
  - https://docs.openclaw.ai/zh-CN/providers/openai
  - https://docs.openclaw.ai/zh-CN/providers/minimax
  - https://docs.openclaw.ai/zh-CN/providers/qwen
  - https://docs.openclaw.ai/zh-CN/providers/glm
- English (若需)
  - https://docs.openclaw.ai/concepts/models
  - https://docs.openclaw.ai/concepts/model-providers
  - https://docs.openclaw.ai/cli/models
  - https://docs.openclaw.ai/providers/openai
  - https://docs.openclaw.ai/providers/minimax
  - https://docs.openclaw.ai/providers/qwen
  - https://docs.openclaw.ai/providers/glm
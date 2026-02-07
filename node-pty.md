好，这里我帮你把**整个 node-pty 问题的排查 & 解决过程**捋成一条**清晰、可复盘的技术记录**，方便你之后写 issue / PR / README / 自查笔记都能直接用 👌

---

## node-pty 在 auth-ui 中被 pnpm 忽略构建的排查与处理过程

### 1️⃣ 现象背景

在 `openclaw/openclaw/auth-ui` 目录中执行依赖安装时：

```bash
pnpm install --ignore-workspace
```

安装完成后出现 **pnpm 警告**：

```text
Ignored build scripts: node-pty@1.1.0
Run "pnpm approve-builds" to pick which dependencies should be allowed to run scripts.
```

说明：
**node-pty 是一个包含 native addon 的包，其 postinstall / build script 被 pnpm 安全机制拦截，没有执行。**

---

### 2️⃣ 尝试的解决手段与结果

#### ✅ 2.1 显式关闭 ignore-scripts（无效）

```bash
pnpm install --ignore-workspace --config.ignore-scripts=false
```

结果：

- pnpm 仍然提示 `Ignored build scripts: node-pty@1.1.0`
- 说明 **pnpm v10 的 build approval 机制优先级高于 ignore-scripts 配置**

📌 结论：

> `ignore-scripts=false` **无法绕过 pnpm 的 build-approval 白名单机制**

---

#### ✅ 2.2 尝试 approve-builds（未生效）

```bash
pnpm approve-builds node-pty
```

返回：

```text
There are no packages awaiting approval
```

原因分析：

- `node-pty` **已经被安装完成**
- pnpm 在 install 阶段已经“跳过并标记”为 ignored
- approve-builds **只对“待批准状态”的依赖生效**

📌 结论：

> approve-builds 不能 retroactively 触发已忽略的 native build

---

#### ✅ 2.3 手动重建 native 模块（生效）

```bash
pnpm rebuild node-pty
```

效果：

- 手动触发 `node-gyp` / `prebuild-install`
- 正确编译 `node-pty.node`
- 不再依赖 install 阶段的 script approval

📌 **这是本次真正生效的关键步骤**

---

### 3️⃣ Workspace 过滤失败的原因说明（旁路问题）

```bash
pnpm install --filter ./auth-ui
```

报错：

```text
No projects matched the filters
```

原因：

- `auth-ui` **不是 workspace 中声明的 package**
- pnpm filter 只能作用于 `pnpm-workspace.yaml` 中注册的项目

📌 解决方式：
直接进入目录使用：

```bash
pnpm install --ignore-workspace
```

---

### 4️⃣ 最终可行 & 推荐的标准解决流程

> 适用于 **pnpm v9+ / v10 + native addon（node-pty）**

```bash
cd openclaw/auth-ui

pnpm install --ignore-workspace
pnpm rebuild node-pty
```

如果需要验证：

```bash
pnpm list node-pty
ls node_modules/node-pty/build/Release
```

---

### 5️⃣ 根因总结（重点）

- pnpm v10 **默认启用 build scripts approval**
- `node-pty` 属于 **native addon**
- 即使 `ignore-scripts=false`，**仍需显式 rebuild**
- approve-builds **只在 install 前有效**

📌 一句话总结：

> **node-pty 安装成功 ≠ node-pty 可用，必须 rebuild 才算真正完成**

---

### 6️⃣ 可选优化建议（如果你想更优雅）

#### 🔧 方案 A：项目级允许 native build（pnpm config）

```bash
pnpm config set allow-builds node-pty
```

然后重新 install（需要删 node_modules）

#### 🔧 方案 B：在 README / bootstrap 脚本中明确写死

```bash
pnpm install --ignore-workspace
pnpm rebuild node-pty
```

避免踩坑 🔥

---

如果你愿意，我可以直接帮你整理成：

- ✅ **GitHub Issue 模板**
- ✅ **README “开发环境启动说明”段落**
- ✅ **CI / bootstrap.sh 自动化脚本**

你选一个，我直接给你成品。

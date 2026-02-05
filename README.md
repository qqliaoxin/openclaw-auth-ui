## Auth UI

The Auth UI is a simple web application that allows users to authenticate themselves using a username and password.

### Prerequisites

- Node.js
- pnpm

### Installation

1. Clone the repository:

    ```bash
    git clone https://github.com/openclaw/auth-ui.git
    ```

2. Navigate to the project directory:

    ```bash
    cd auth-ui
    ```

3. Install dependencies:

    ```bash
    pnpm install
    ```

### Usage

1. Build the application:

    ```bash
    pnpm build
    ```

2. Start the server:

    ```bash
    构建与启动：
    - pnpm build
    - HOST=localhost PORT=3213 BASE_PATH=/auth pnpm start:dist
    ```

3. Open your web browser and navigate to `http://localhost:3200` to access the Auth UI.

4. Alternatively, you can run the Auth UI using the CLI:

    ```bash
    node bin/cli.js --port=3300 --host=localhost
    ```
### Pack & Local npx

1. 生成构建与 tgz：

    ```bash
    rm -rf dist
    pnpm build
    npm pack
    ```

2. 本地安装再运行：

    ```bash
    npm i ./clawdbot-auth-ui-0.1.0.tgz
    npx clawdbot-auth-ui --port=3300
    ```

3. 直接用 npx 从 tgz 运行：

    ```bash
    npx -p file:/Users/vector/github/openclaw/auth-ui/clawdbot-auth-ui-0.1.0.tgz clawdbot-auth-ui --port=3300
    ```
- 更新版本号并构建
  - pnpm build
- 本地打包产物（生成 .tgz）
  - npm pack
- 发布到 npm（需设置 npm 登录）
  - npm publish
用 npx 启动（已发布到 npm 后）

- 默认端口 3000
  - npx clawdbot-auth-ui
- 指定端口（两种方式）
  - npx clawdbot-auth-ui --port=3300
  - PORT=3300 HOST=localhost npx clawdbot-auth-ui
用 npx 启动（未发布，直接本地运行）

- 临时从当前目录安装并执行
  - npx -p file:. clawdbot-auth-ui --port=3300 --host=localhost --base-path=/auth
- 或先全局链接，再直接运行
  - npm link
  - clawdbot-auth-ui --port=3300

### Configuration

- The server port can be configured using the `PORT` environment variable. Default is `3200`.

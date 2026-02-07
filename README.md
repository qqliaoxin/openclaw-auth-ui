## Auth UI

The Auth UI is a simple web application that allows users to authenticate themselves using a username and password.

### Prerequisites

- Node.js
- pnpm

### Installation

1. Clone the repository:

    ```bash
    git clone https://github.com/openclaw/openclaw-auth-ui.git
    ```

2. Navigate to the project directory:

    ```bash
    cd openclaw-auth-ui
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
    pnpm build
    HOST=localhost PORT=3300 BASE_PATH=/auth pnpm start:dist
    ```

3. Open your web browser and navigate to `http://localhost:3200` to access the Auth UI.

4. Alternatively, you can run the Auth UI using the CLI:

    ```bash
    node bin/cli.js --port=3300 --host=localhost --base-path=/auth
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
    npm i ./openclaw-auth-ui-0.1.0.tgz
    npx openclaw-auth-ui --port=3300
    ```

3. 直接用 npx 从 tgz 运行：

    ```bash
    npx -p file:/path/openclaw-auth-uiopenclaw-auth-ui-0.1.0.tgz openclaw-auth-ui --port=3300
    ```
4. 部署运行：
    ```bash
    ### in the repo
    rm -rf dist
    rm openclaw-auth-ui-0.1.0.tgz
    pnpm install
    pnpm build
    pnpm pack
    ### on the Linux host
    pnpm remove -g openclaw-auth-ui
    pnpm add -g /root/openclaw-auth-ui-0.1.0.tgz
    openclaw-auth-ui --port=3300 --host=localhost --base-path=/auth
    ```
- 更新版本号并构建
  - pnpm build
- 本地打包产物（生成 .tgz）
  - npm pack
- 发布到 npm（需设置 npm 登录）
  - npm publish
用 npx 启动（已发布到 npm 后）

- 默认端口 3000
  - npx openclaw-auth-auth-ui
- 指定端口（两种方式）
  - npx openclaw-auth-auth-ui --port=3300
  - PORT=3300 HOST=localhost npx openclaw-auth-auth-ui
用 npx 启动（未发布，直接本地运行）

- 临时从当前目录安装并执行
  - npx -p file:. openclaw-auth-auth-ui --port=3300 --host=localhost --base-path=/auth
- 或先全局链接，再直接运行
  - npm link
  - openclaw-auth-auth-ui --port=3300

### Configuration

- The server port can be configured using the `PORT` environment variable. Default is `3200`.


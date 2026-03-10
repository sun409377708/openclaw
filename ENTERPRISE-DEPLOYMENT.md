# OpenClaw 企业版部署指南

## 📦 打包成 DMG/EXE 供内部使用

### 一、macOS DMG 打包

#### 1. 准备打包环境

```bash
# 确保在企业定制分支
git checkout enterprise-custom-v2

# 安装依赖
pnpm install

# 编译项目
pnpm build

# 打包 macOS 应用
./scripts/package-mac-app.sh
```

#### 2. 打包输出

打包完成后会生成：

- `dist-mac/OpenClaw.app` - macOS 应用程序
- `dist-mac/OpenClaw-{version}.dmg` - DMG 安装包

#### 3. 分发给用户

将 DMG 文件分发给内部用户，用户双击安装即可。

---

### 二、用户首次使用配置指南

#### **方式 1: 通过 Dashboard 网页配置（推荐）** 🌐

用户安装后首次启动 OpenClaw：

1. **启动应用**
   - 双击 `OpenClaw.app`
   - 应用会自动启动 Gateway 并打开 Dashboard

2. **配置 MiniMax API Key**

   在 Dashboard 中：
   - 点击右上角 **⚙️ 设置图标**
   - 找到 **Config** 标签页
   - 在配置编辑器中找到 `env` 部分
   - 添加或修改：
     ```json
     {
       "env": {
         "MINIMAX_API_KEY": "用户的-minimax-api-key"
       }
     }
     ```
   - 点击 **Save** 保存
   - 重启 Gateway（Dashboard 中有重启按钮）

3. **配置模型**

   在同一个配置页面：

   ```json
   {
     "agents": {
       "defaults": {
         "model": {
           "primary": "minimax/MiniMax-M2.1"
         }
       }
     }
   }
   ```

4. **开始使用**
   - 配置完成后即可在 Dashboard 聊天框中与 AI 对话
   - 可以使用企业埋点查询工具等自定义功能

---

#### **方式 2: 通过命令行配置**

如果用户熟悉命令行：

```bash
# 配置 MiniMax API Key
openclaw config set env.MINIMAX_API_KEY "your-api-key"

# 配置主模型
openclaw config set agents.defaults.model.primary "minimax/MiniMax-M2.1"

# 重启 Gateway
openclaw gateway stop
openclaw gateway run --port 18789
```

---

#### **方式 3: 预配置模板（推荐给企业批量部署）**

在打包 DMG 前，可以创建一个配置模板文件：

**创建 `config-template.json`**:

```json
{
  "agents": {
    "defaults": {
      "model": {
        "primary": "minimax/MiniMax-M2.1"
      },
      "workspace": "/Users/username/openclaw-workspace"
    }
  },
  "gateway": {
    "port": 18789,
    "mode": "local",
    "bind": "loopback",
    "auth": {
      "mode": "token"
    }
  },
  "channels": {
    "whatsapp": {
      "enabled": false
    },
    "imessage": {
      "enabled": false
    }
  },
  "env": {
    "MINIMAX_API_KEY": "请替换为您的 MiniMax API Key"
  }
}
```

**在 DMG 中包含配置向导**:

创建 `首次配置指南.md`:

````markdown
# OpenClaw 企业版首次配置

## 步骤 1: 获取 MiniMax API Key

1. 访问 MiniMax 官网: https://www.minimaxi.com/
2. 注册/登录账号
3. 进入 API 管理页面
4. 创建新的 API Key
5. 复制 API Key（格式：sk-api-xxx...）

## 步骤 2: 配置 OpenClaw

### 方法 A: 通过网页配置（最简单）

1. 启动 OpenClaw 应用
2. 浏览器会自动打开 Dashboard
3. 点击右上角 ⚙️ 设置
4. 找到 Config 标签页
5. 在 `env` 部分填入你的 API Key:
   ```json
   "MINIMAX_API_KEY": "你的-api-key"
   ```
````

6. 点击 Save 保存
7. 重启 Gateway

### 方法 B: 通过命令行配置

打开终端，运行：

```bash
openclaw config set env.MINIMAX_API_KEY "你的-api-key"
```

## 步骤 3: 验证配置

在 Dashboard 聊天框输入：

```
你好，请介绍一下你自己
```

如果 AI 正常回复，说明配置成功！

## 企业工具使用

### 埋点数据查询

在聊天框输入：

```
请帮我查询 main-app 应用的 page_view 事件，
时间范围是 2026-03-01 到 2026-03-06
```

AI 会自动调用企业埋点查询工具返回数据。

## 常见问题

### Q: 提示 "invalid api key"

A: 检查 API Key 是否正确，确保没有多余的空格或换行

### Q: 如何更换 API Key？

A: 重复步骤 2，输入新的 API Key 并重启

### Q: 如何访问 Dashboard？

A: 运行命令 `openclaw dashboard` 会自动打开浏览器

## 技术支持

如有问题，请联系：

- 内部技术支持: xxx@company.com
- 企业定制分支: enterprise-custom-v2

````

---

### 三、企业定制打包流程

#### 1. 修改应用信息

编辑 `package.json`:
```json
{
  "name": "openclaw-enterprise",
  "productName": "OpenClaw 企业版",
  "version": "2026.3.8-enterprise.1",
  "description": "OpenClaw 企业定制版 - 内部使用"
}
````

#### 2. 添加企业 Logo

将公司 Logo 放到：

- `assets/icon.png` (应用图标)
- `assets/dmg-background.png` (DMG 背景)

#### 3. 预置配置

创建 `resources/default-config.json`:

```json
{
  "agents": {
    "defaults": {
      "model": {
        "primary": "minimax/MiniMax-M2.1"
      }
    }
  },
  "env": {
    "MINIMAX_API_KEY": ""
  }
}
```

#### 4. 打包脚本

修改 `scripts/package-mac-app.sh`，添加：

```bash
# 复制配置模板
cp config-template.json dist-mac/OpenClaw.app/Contents/Resources/
cp 首次配置指南.md dist-mac/OpenClaw.app/Contents/Resources/

# 创建 DMG
hdiutil create -volname "OpenClaw 企业版" \
  -srcfolder dist-mac/OpenClaw.app \
  -ov -format UDZO \
  dist-mac/OpenClaw-Enterprise-${VERSION}.dmg
```

#### 5. 执行打包

```bash
# 完整打包流程
pnpm install
pnpm build
./scripts/package-mac-app.sh

# 输出文件
# dist-mac/OpenClaw-Enterprise-2026.3.8.dmg
```

---

### 四、Windows EXE 打包

#### 1. 使用 Electron Builder

安装依赖：

```bash
pnpm add -D electron-builder
```

创建 `electron-builder.yml`:

```yaml
appId: com.company.openclaw-enterprise
productName: OpenClaw 企业版
directories:
  output: dist-win
win:
  target:
    - nsis
  icon: assets/icon.ico
nsis:
  oneClick: false
  allowToChangeInstallationDirectory: true
  createDesktopShortcut: true
  createStartMenuShortcut: true
```

打包命令：

```bash
pnpm electron-builder --win
```

#### 2. 输出文件

- `dist-win/OpenClaw-Enterprise-Setup-2026.3.8.exe`

---

### 五、批量部署方案

#### 方案 A: 预配置 API Key（不推荐，安全风险）

在打包时直接写入公司统一的 API Key：

```bash
# 打包前设置
export MINIMAX_API_KEY="company-shared-key"
./scripts/package-mac-app.sh
```

**⚠️ 安全警告**: 不推荐，API Key 会暴露在安装包中

#### 方案 B: 首次启动配置向导（推荐）

创建首次启动配置向导：

1. 用户首次启动时弹出配置窗口
2. 引导用户输入 API Key
3. 自动保存到配置文件
4. 完成后自动启动 Gateway

#### 方案 C: 内部配置服务器（推荐）

1. 搭建内部配置服务器
2. 用户启动时从服务器获取配置
3. 自动应用企业配置
4. 支持远程更新配置

---

### 六、配置文件位置

用户配置保存在：

- **macOS**: `~/.openclaw/openclaw.json`
- **Windows**: `%USERPROFILE%\.openclaw\openclaw.json`

管理员可以通过脚本批量修改：

```bash
# 批量配置脚本
#!/bin/bash
openclaw config set env.MINIMAX_API_KEY "user-specific-key"
openclaw config set agents.defaults.model.primary "minimax/MiniMax-M2.1"
```

---

### 七、企业工具说明

#### 已集成的企业工具

1. **埋点数据查询工具** (`query_analytics`)
   - 查询应用埋点数据
   - 支持按应用、事件、日期筛选
   - 支持平台、用户、版本过滤

#### 添加新的企业工具

参考 `src/agents/tools/analytics-query.ts`：

```typescript
// 1. 创建新工具文件
// src/agents/tools/jenkins-build.ts

export function createJenkinsBuildTool(_cfg: OpenClawConfig): AnyAgentTool {
  return {
    label: "Jenkins Build",
    name: "jenkins_build",
    description: "触发 Jenkins 构建任务",
    parameters: JenkinsBuildSchema,
    execute: async (_toolCallId, args) => {
      // 实现构建逻辑
      return jsonResult({ status: "success" });
    },
  };
}

// 2. 注册到 openclaw-tools.ts
import { createJenkinsBuildTool } from "./tools/jenkins-build.js";

const jenkinsTool = options?.config ? createJenkinsBuildTool(options.config) : null;

return [...tools, ...(jenkinsTool ? [jenkinsTool] : [])];
```

---

### 八、更新和维护

#### 发布新版本

```bash
# 1. 更新版本号
npm version patch  # 或 minor, major

# 2. 提交更改
git add .
git commit -m "chore: release v2026.3.8-enterprise.2"
git tag v2026.3.8-enterprise.2

# 3. 重新打包
pnpm build
./scripts/package-mac-app.sh

# 4. 分发新版本
# 将 DMG 上传到内部文件服务器
```

#### 用户更新流程

用户可以通过以下方式更新：

1. 下载新的 DMG
2. 拖动覆盖旧的应用
3. 配置会自动保留（在 `~/.openclaw/` 中）

---

## 📝 总结

### 用户配置 API Key 的三种方式

1. **Dashboard 网页配置** ⭐ 推荐
   - 最简单，图形化界面
   - 适合所有用户

2. **命令行配置**
   - 适合技术用户
   - 可以脚本化批量配置

3. **手动编辑配置文件**
   - 适合高级用户
   - 直接编辑 `~/.openclaw/openclaw.json`

### 企业部署建议

- ✅ 使用配置向导引导用户首次配置
- ✅ 提供详细的配置文档
- ✅ 考虑使用内部配置服务器统一管理
- ✅ 定期更新和维护企业版本
- ⚠️ 不要在安装包中硬编码 API Key

---

## 🔗 相关文档

- OpenClaw 官方文档: https://docs.openclaw.ai
- 企业定制分支: `enterprise-custom-v2`
- 配置参考: `docs/gateway/configuration-reference.md`
- 工具开发: `docs/tools/`

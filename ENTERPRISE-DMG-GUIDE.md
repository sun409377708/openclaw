# OpenClaw 企业版 DMG 打包和分发指南

## 📦 一、DMG 打包流程

### 1. 准备打包环境

```bash
# 确保在企业定制分支
cd /Users/jianqin/Desktop/ModelTrain/MoltBoltUse/moltbot
git checkout enterprise-custom-v2

# 安装依赖
pnpm install

# 编译项目
pnpm build
```

### 2. 执行打包

```bash
# 打包 macOS 应用
./scripts/package-mac-app.sh

# 或使用完整打包脚本
./scripts/package-mac-dist.sh
```

### 3. 打包输出

打包完成后会生成：

```
dist-mac/
├── OpenClaw.app                    # macOS 应用程序
└── OpenClaw-2026.3.8.dmg          # DMG 安装包
```

---

## 🎁 二、创建企业定制 DMG

### 方案 A: 预配置 API Key（推荐给企业内部）

如果企业统一使用一个 API Key，可以预先配置：

#### 1. 创建默认配置文件

```bash
cat > /Users/jianqin/Desktop/ModelTrain/MoltBoltUse/moltbot/resources/enterprise-config.json << 'EOF'
{
  "gateway": {
    "mode": "local",
    "port": 18789,
    "auth": {
      "token": "自动生成的token"
    }
  },
  "agents": {
    "defaults": {
      "model": {
        "primary": "minimax/MiniMax-M2.1"
      }
    }
  },
  "models": {
    "providers": {
      "minimax": {
        "api": "openai-completions",
        "baseUrl": "https://api.minimax.chat/v1",
        "apiKey": "MINIMAX_API_KEY",
        "models": [
          {
            "id": "MiniMax-M2.1",
            "name": "MiniMax M2.1"
          }
        ]
      }
    }
  },
  "env": {
    "vars": {
      "MINIMAX_API_KEY": "企业统一的-api-key"
    }
  }
}
EOF
```

#### 2. 修改打包脚本

编辑 `scripts/package-mac-app.sh`，在打包时复制配置：

```bash
# 在打包脚本中添加
mkdir -p dist-mac/OpenClaw.app/Contents/Resources/
cp resources/enterprise-config.json \
   dist-mac/OpenClaw.app/Contents/Resources/default-config.json
```

#### 3. 修改启动脚本

让应用首次启动时自动使用默认配置：

```bash
# 在应用启动脚本中添加
if [ ! -f ~/.openclaw/openclaw.json ]; then
  mkdir -p ~/.openclaw
  cp /Applications/OpenClaw.app/Contents/Resources/default-config.json \
     ~/.openclaw/openclaw.json
fi
```

---

### 方案 B: 让用户自己配置（推荐给外部分发）

#### 1. 创建配置向导文档

````bash
cat > /Users/jianqin/Desktop/ModelTrain/MoltBoltUse/moltbot/首次配置指南.md << 'EOF'
# OpenClaw 企业版首次配置指南

## 📝 步骤 1: 获取 MiniMax API Key

1. 访问 MiniMax 官网: https://platform.minimax.io/
2. 注册/登录账号
3. 进入 **API Keys** 页面
4. 点击 **Create API Key**
5. 复制生成的 API Key（格式：`sk-api-xxx...`）

---

## ⚙️ 步骤 2: 配置 OpenClaw

### 方法 A: 通过网页配置（最简单）✅

1. **启动应用**
   - 双击 `OpenClaw.app`
   - 应用会自动启动并打开浏览器

2. **进入配置页面**
   - 点击右上角 **⚙️ 设置图标**
   - 选择 **Config** 标签页

3. **添加 API Key**

   在配置编辑器中找到 `env` 部分，添加：
   ```json
   {
     "env": {
       "vars": {
         "MINIMAX_API_KEY": "粘贴你的API Key"
       }
     }
   }
````

4. **保存并重启**
   - 点击 **Save** 保存
   - 点击 **Restart Gateway** 重启

---

### 方法 B: 通过命令行配置

打开终端，运行：

```bash
# 配置 API Key
openclaw config set env.vars.MINIMAX_API_KEY "你的-api-key"

# 配置主模型
openclaw config set agents.defaults.model.primary "minimax/MiniMax-M2.1"

# 重启 Gateway
openclaw gateway stop
openclaw gateway run --port 18789
```

---

## ✅ 步骤 3: 验证配置

在 Dashboard 聊天框输入：

```
你好，请介绍一下你自己
```

如果 AI 正常回复，说明配置成功！🎉

---

## 🛠️ 企业工具使用

### 埋点数据查询

在聊天框输入：

```
请帮我查询 main-app 应用的 page_view 事件，
时间范围是 2026-03-01 到 2026-03-06
```

AI 会自动调用企业埋点查询工具返回数据。

---

## ❓ 常见问题

### Q: 提示 "invalid api key"

**A:**

1. 检查 API Key 是否正确复制（没有多余空格）
2. 确认 API Key 未过期
3. 重启 Gateway 后再试

### Q: 如何更换 API Key？

**A:** 重复步骤 2，输入新的 API Key 并重启

### Q: 如何访问 Dashboard？

**A:** 运行命令 `openclaw dashboard` 会自动打开浏览器

### Q: Dashboard 提示需要认证？

**A:** 运行 `openclaw dashboard --no-open` 获取带 token 的完整 URL

---

## 📞 技术支持

如有问题，请联系：

- 内部技术支持: support@company.com
- 企业定制版本: enterprise-custom-v2
  EOF

````

#### 2. 将文档打包到 DMG

```bash
# 修改打包脚本，包含配置指南
cp 首次配置指南.md dist-mac/
cp 首次配置指南.md dist-mac/OpenClaw.app/Contents/Resources/
````

---

## 🚀 三、完整打包命令

### 快速打包（使用默认配置）

```bash
cd /Users/jianqin/Desktop/ModelTrain/MoltBoltUse/moltbot

# 1. 编译
pnpm build

# 2. 打包
./scripts/package-mac-app.sh

# 3. 输出
ls -lh dist-mac/*.dmg
```

### 企业定制打包（带预配置）

```bash
# 1. 创建企业配置
cat > resources/enterprise-config.json << 'EOF'
{
  "gateway": {"mode": "local", "port": 18789},
  "agents": {"defaults": {"model": {"primary": "minimax/MiniMax-M2.1"}}},
  "env": {"vars": {"MINIMAX_API_KEY": "企业API Key"}}
}
EOF

# 2. 修改打包脚本（添加配置复制）
# 编辑 scripts/package-mac-app.sh

# 3. 执行打包
pnpm build
./scripts/package-mac-app.sh

# 4. 重命名 DMG
mv dist-mac/OpenClaw-2026.3.8.dmg \
   dist-mac/OpenClaw-Enterprise-2026.3.8.dmg
```

---

## 📤 四、分发给用户

### 1. 准备分发包

```bash
# 创建分发文件夹
mkdir -p OpenClaw-Enterprise-Distribution

# 复制文件
cp dist-mac/OpenClaw-Enterprise-2026.3.8.dmg OpenClaw-Enterprise-Distribution/
cp 首次配置指南.md OpenClaw-Enterprise-Distribution/
cp ENTERPRISE-DEPLOYMENT.md OpenClaw-Enterprise-Distribution/安装说明.md

# 创建 README
cat > OpenClaw-Enterprise-Distribution/README.txt << 'EOF'
OpenClaw 企业版安装包

📦 包含文件：
- OpenClaw-Enterprise-2026.3.8.dmg  (安装包)
- 首次配置指南.md                   (配置教程)
- 安装说明.md                       (详细文档)

🚀 快速开始：
1. 双击 .dmg 文件安装
2. 阅读"首次配置指南.md"
3. 启动应用并配置 API Key

💡 技术支持：support@company.com
EOF

# 打包为 ZIP
zip -r OpenClaw-Enterprise-2026.3.8.zip OpenClaw-Enterprise-Distribution/
```

### 2. 分发方式

#### 方式 1: 内部文件服务器

```bash
# 上传到公司内网
scp OpenClaw-Enterprise-2026.3.8.zip user@fileserver:/shared/software/
```

#### 方式 2: 云存储分享

```bash
# 上传到阿里云 OSS / 腾讯云 COS
# 生成下载链接分享给用户
```

#### 方式 3: U盘分发

```bash
# 直接复制到 U 盘
cp OpenClaw-Enterprise-2026.3.8.zip /Volumes/USB/
```

---

## 🔄 五、版本更新流程

### 1. 发布新版本

```bash
# 1. 更新版本号
# 编辑 package.json: "version": "2026.3.9-enterprise.1"

# 2. 提交代码
git add .
git commit -m "chore: release enterprise v2026.3.9"
git tag v2026.3.9-enterprise.1

# 3. 重新打包
pnpm build
./scripts/package-mac-app.sh

# 4. 分发新版本
```

### 2. 用户升级

用户只需：

1. 下载新版本 DMG
2. 安装覆盖旧版本
3. 配置文件会自动保留（在 `~/.openclaw/`）

---

## 📋 六、配置文件位置

用户的配置保存在：

```
~/.openclaw/openclaw.json          # 主配置文件
~/.openclaw/agents/main/agent/     # Agent 配置
~/.openclaw/logs/                  # 日志文件
```

**重要**：重装应用不会删除配置，用户的 API Key 会保留！

---

## 🎯 七、最佳实践

### 企业内部分发建议

1. **统一 API Key**
   - 使用企业统一的 API Key
   - 预配置在 DMG 中
   - 用户无需手动配置

2. **自动更新**
   - 定期发布新版本
   - 通知用户下载更新
   - 保持配置文件兼容

3. **技术支持**
   - 提供内部技术支持邮箱
   - 准备常见问题文档
   - 建立内部交流群

### 外部分发建议

1. **让用户自己配置 API Key**
   - 提供详细配置指南
   - 支持网页配置（最简单）
   - 提供命令行配置（高级用户）

2. **安全性**
   - 不在 DMG 中包含 API Key
   - 提醒用户保护好 API Key
   - 定期更换 API Key

---

## 📞 支持

如有问题，请参考：

- `ENTERPRISE-DEPLOYMENT.md` - 完整部署文档
- `POC-TEST.md` - 企业工具测试文档
- 技术支持: support@company.com

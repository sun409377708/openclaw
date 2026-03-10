#!/bin/bash

# OpenClaw Gateway 启动脚本
# 自动检测端口占用并强制重启

set -e

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
GATEWAY_PORT=18789

# 配置 MiniMax API Key - 必须 export 才能被子进程继承
export MINIMAX_API_KEY="sk-api-ad7m2S0uNBOUL-39YsiB_Uc6HCM39MQI63bnuYSCTE4711NQhgwt9QbTGX40xQDlV69wguxHiQGFY77UQ9_IALbH5FIGTDlXN_2RCEGggUP0-WB_Si2ysJ8"

# 配置代理 - 用于访问 Telegram API
# Clash Verge 代理端口: 7897 (mixed-port)
export HTTPS_PROXY=http://127.0.0.1:7897
export HTTP_PROXY=http://127.0.0.1:7897
export ALL_PROXY=http://127.0.0.1:7897

echo "🦞 启动 OpenClaw Gateway..."
echo "🔧 代理配置: $HTTPS_PROXY"

# 检查端口是否被占用
if lsof -Pi :$GATEWAY_PORT -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    echo "⚠️  端口 $GATEWAY_PORT 已被占用，正在强制关闭旧进程..."
    
    # 获取占用端口的进程 PID
    PID=$(lsof -Pi :$GATEWAY_PORT -sTCP:LISTEN -t)
    
    if [ -n "$PID" ]; then
        echo "   正在杀死进程 PID: $PID"
        kill -9 $PID 2>/dev/null || true
        sleep 2
        echo "   ✓ 旧进程已关闭"
    fi
fi

# 额外检查：杀死所有 openclaw-gateway 进程
if pgrep -f "openclaw-gateway" >/dev/null 2>&1; then
    echo "⚠️  发现残留的 openclaw-gateway 进程，正在清理..."
    pkill -9 -f "openclaw-gateway" 2>/dev/null || true
    sleep 1
    echo "   ✓ 残留进程已清理"
fi

# 切换到项目目录
cd "$PROJECT_DIR"

# 启动 Gateway
echo "🚀 正在启动 Gateway (端口: $GATEWAY_PORT)..."
# 使用 node 直接启动，避免 pnpm 的环境变量过滤
nohup node scripts/run-node.mjs gateway --port $GATEWAY_PORT > /tmp/openclaw-gateway.log 2>&1 &
GATEWAY_PID=$!

# 等待启动（增加等待时间以确保完全启动）
echo "   等待 Gateway 启动..."
sleep 5

# 验证是否启动成功
if ps -p $GATEWAY_PID > /dev/null 2>&1; then
    if lsof -Pi :$GATEWAY_PORT -sTCP:LISTEN -t >/dev/null 2>&1 ; then
        PID=$(lsof -Pi :$GATEWAY_PORT -sTCP:LISTEN -t)
        echo "✅ Gateway 启动成功！"
        echo "   PID: $PID"
        echo "   端口: $GATEWAY_PORT"
        echo "   日志: /tmp/openclaw-gateway.log"
        echo ""
        echo "📊 Dashboard URL:"
        echo "   http://127.0.0.1:$GATEWAY_PORT/?token=be7cc3d00de942d03c82f2e36e66bf5a7d6b92ee96d023ab"
        echo ""
        echo "💡 查看日志: tail -f /tmp/openclaw-gateway.log"
        echo "💡 停止 Gateway: ./stop-gateway.sh"
    else
        echo "⚠️  Gateway 进程已启动，但端口 $GATEWAY_PORT 尚未监听"
        echo "   这可能是正常的启动延迟，请稍等片刻后检查"
        echo "   查看日志: tail -f /tmp/openclaw-gateway.log"
    fi
else
    echo "❌ Gateway 启动失败！进程已退出"
    echo "   请查看日志："
    echo "   tail -n 50 /tmp/openclaw-gateway.log"
    exit 1
fi

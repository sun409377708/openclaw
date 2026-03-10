#!/bin/bash

# OpenClaw Gateway 关闭脚本
# 优雅关闭或强制杀死进程

set -e

GATEWAY_PORT=18789
PROJECT_DIR="/Users/jianqin/Desktop/ModelTrain/MoltBoltUse/moltbot"

echo "🦞 关闭 OpenClaw Gateway..."

cd "$PROJECT_DIR"

# 方法 1: 尝试使用 moltbot 命令优雅关闭
echo "⏳ 尝试优雅关闭..."
pnpm openclaw gateway stop 2>/dev/null || echo "   (moltbot stop 命令未生效)"

sleep 2

# 方法 2: 检查端口是否还被占用
if lsof -Pi :$GATEWAY_PORT -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    echo "⚠️  端口 $GATEWAY_PORT 仍被占用，正在强制关闭..."
    
    PID=$(lsof -Pi :$GATEWAY_PORT -sTCP:LISTEN -t)
    
    if [ -n "$PID" ]; then
        echo "   正在杀死进程 PID: $PID"
        kill -9 $PID 2>/dev/null || true
        sleep 1
        echo "   ✓ 进程已强制关闭"
    fi
fi

# 方法 3: 杀死所有 openclaw-gateway 进程
if pgrep -f "openclaw-gateway" >/dev/null 2>&1; then
    echo "⚠️  发现残留的 openclaw-gateway 进程，正在清理..."
    pkill -9 -f "openclaw-gateway" 2>/dev/null || true
    sleep 1
    echo "   ✓ 残留进程已清理"
fi

# 验证是否完全关闭
if lsof -Pi :$GATEWAY_PORT -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    echo "❌ Gateway 关闭失败！端口 $GATEWAY_PORT 仍被占用"
    echo "   请手动检查："
    echo "   lsof -i :$GATEWAY_PORT"
    exit 1
elif pgrep -f "moltbot-gateway" >/dev/null 2>&1; then
    echo "❌ Gateway 关闭失败！仍有 moltbot-gateway 进程在运行"
    echo "   请手动检查："
    echo "   ps aux | grep moltbot-gateway"
    exit 1
else
    echo "✅ Gateway 已完全关闭"
    echo "   端口 $GATEWAY_PORT 已释放"
fi

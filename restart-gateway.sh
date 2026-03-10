#!/bin/bash
# 快速重启 Gateway 脚本

echo "🔄 正在重启 Gateway..."
./stop-gateway.sh
sleep 2
./start-gateway.sh
echo "✅ Gateway 已重启"

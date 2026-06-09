#!/bin/bash

# Synapse Portal - Cloudflare R2 デプロイスクリプト
# 使用方法: ./deploy.sh [production|staging]

set -e

ENVIRONMENT=${1:-production}

echo "🚀 Synapse Portal デプロイ開始..."
echo "📌 環境: $ENVIRONMENT"

# 1. ビルド
echo ""
echo "📦 ビルド中..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ ビルドに失敗しました"
    exit 1
fi

echo "✅ ビルド完了"

# 2. Wranglerでデプロイ
echo ""
echo "☁️ Cloudflare R2 にデプロイ中..."

if [ "$ENVIRONMENT" = "production" ]; then
    npx wrangler pages deploy dist --project-name=synapse-portal
else
    npx wrangler pages deploy dist --project-name=synapse-portal --branch=staging
fi

if [ $? -ne 0 ]; then
    echo "❌ デプロイに失敗しました"
    exit 1
fi

echo ""
echo "✅ デプロイ完了！"
echo ""
echo "📝 次のステップ:"
echo "   1. Cloudflare Dashboard でカスタムドメインを設定"
echo "   2. DNS設定を確認"
echo "   3. 本番URLでアクセスを確認"

#!/bin/bash

# log-agg 发布脚本
# 用于发布到 npm 和 GitHub

set -e

echo "🚀 log-agg 发布脚本"
echo "=================="

# 检查是否登录 npm
echo ""
echo "📦 检查 npm 登录状态..."
if npm whoami &> /dev/null; then
    echo "✓ 已登录 npm as: $(npm whoami)"
else
    echo "✗ 未登录 npm"
    echo "  请运行: npm login"
    echo "  用户名需要是 'mazhu' 或有权限发布到 @mazhu scope"
    exit 1
fi

# 检查是否登录 GitHub
echo ""
echo "🐙 检查 GitHub 登录状态..."
if gh auth status &> /dev/null; then
    echo "✓ 已登录 GitHub"
else
    echo "✗ 未登录 GitHub CLI"
    echo "  请运行: gh auth login"
    exit 1
fi

# 运行测试
echo ""
echo "🧪 运行测试..."
npm test

# 发布到 npm
echo ""
echo "📦 发布到 npm..."
npm publish --access public

# 推送到 GitHub
echo ""
echo "🐙 推送到 GitHub..."
git push origin main

# 创建 GitHub Release
echo ""
echo "🏷️  创建 GitHub Release..."
VERSION=$(node -p "require('./package.json').version")
gh release create "v$VERSION" --title "v$VERSION" --notes-file CHANGELOG.md

echo ""
echo "✅ 发布完成！"
echo "   npm: https://www.npmjs.com/package/@mazhu/log-agg"
echo "   GitHub: https://github.com/deepdadou/log-agg"

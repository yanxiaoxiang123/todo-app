# Todo App - Vibe Coding Edition

> 一个完全凭直觉开发的 Todo 应用，代码可能不那么"规范"，但功能完整且好用。

## 关于这个项目

这是一个** vibe coding** 项目的实践案例。

什么是 vibe coding？就是凭感觉写代码，想到哪写到哪。不拘泥于完美的架构，不追求教科书般的代码规范，开心最重要。

## 技术栈

| 类别 | 技术 |
|------|------|
| 前端框架 | React 18 + TypeScript |
| 桌面框架 | Tauri 2.0 |
| 样式 | Tailwind CSS |
| UI 组件 | Radix UI + shadcn/ui |
| 构建工具 | Vite |
| 状态管理 | Zustand ( hooks 风格) |

## 功能特性

- [x] 待办事项的增删改查
- [x] 优先级设置
- [x] 截止日期管理
- [x] 项目分类
- [x] 标签系统
- [x] 归档功能
- [x] 深色模式
- [x] 桌面窗口控制
- [x] 数据持久化

## Vibe Coding 特点

1. **先实现，再优化** - 功能跑通了再说
2. **命名随性** - 能看懂就行
3. **重构是常态** - 写着写着就想改了
4. **开心最重要** - 不为规范牺牲乐趣

## 快速开始

```bash
# 安装依赖
pnpm install

# 开发模式
pnpm dev

# 构建桌面应用
pnpm build
```

## 项目结构

```
src/
├── components/     # 组件（想加就加）
├── hooks/          # hooks（方便复用就整一个）
├── lib/            # 工具函数
├── services/       # 服务层
├── types/          # 类型定义
└── App.tsx         # 主文件（越写越小）
```

## 许可证

MIT - 开心就好

---

**Made with vibes, not pressure.**

# Vibing.md - 开发过程记录

> 这是一个关于如何凭直觉（和冲动）开发一个 Todo 应用的真实故事。

## 开始

某天，我突然想："搞个 Todo App 玩玩吧。"

于是就有了这个项目。

没有详细的需求文档，没有 UML 图，没有技术选型会议。
只有一个想法：**整一个能用的 Todo 软件**。

## 选型纠结

一开始想用 Electron，但听说 Tauri 更轻量。
然后开始学 Rust... 学了两天发现不对头：
> "我是来写 Todo App 的，不是来学 Rust 的。"

果断放弃 Rust 后端部分，Tauri 的 JS API 够了。

## 这个 Session 实际做了什么

### 1. 代码审查与优化

这次主要做了代码审查，发现了几个问题：

**问题1：异步函数缺少错误处理**
```typescript
// 原来的代码
const loadTodosData = async () => {
  setTodos(await loadTodos())  // 没有错误处理
}
```

**问题2：重复的 TodoList 渲染逻辑**
代码里有两个地方渲染 TodoList，违反了 DRY 原则。

### 2. 解决方案

创建了一个 `FilteredTodoList` 组件来统一处理：
- 空状态显示
- 活跃/已完成 todo 的分离
- "显示已完成"按钮的显示/隐藏

```tsx
function FilteredTodoListInner({
  todos,
  filter,
  showCompleted,
  onShowCompletedChange,
  ...
}: FilteredTodoListProps) {
  const activeTodos = todos.filter((todo) => !todo.completed)
  const completedTodos = todos.filter((todo) => todo.completed)

  if (todos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-12 text-slate-400">
        <p className="text-sm">
          {filter === 'all' && t('emptyAll')}
          ...
        </p>
        ...
      </div>
    )
  }

  return (
    <>
      <TodoList todos={activeTodos} ... />
      {completedTodos.length > 0 && (
        <>
          <button onClick={() => onShowCompletedChange(!showCompleted)}>
            {showCompleted ? t('hideCompleted') : t('showCompleted')}
          </button>
          {showCompleted && <TodoList todos={completedTodos} ... />}
        </>
      )}
    </>
  )
}
```

### 3. 国际化

原来代码里很多地方直接写中文，于是加了个 i18n 系统：

```typescript
// src/lib/i18n.ts
const zh = {
  emptyAll: '暂无待办事项',
  emptyPending: '没有待办事项',
  hideCompleted: '隐藏已完成',
  showCompleted: '显示已完成',
  // ... 更多翻译
}
```

### 4. 文档更新

最后还写了两个文件：
- **README.md** - 介绍项目是 vibe coding 风格
- **vibing.md** - 记录开发过程

然后推送到 GitHub：
```bash
git add README.md vibing.md
git commit -m "docs: 添加 README.md 和 vibing.md"
git push origin main
```

## 悟出的道理

1. **先完成，再完美** - 功能跑通了再说
2. **命名随性但一致** - 能看懂就行
3. **重构是常态** - 写着写着就想改了
4. **文档很重要** - 哪怕是 vibe coding 也要有文档
5. **代码审查很有用** - 哪怕是自己审自己的代码

## 那些"不应该"但我做了的事

- 在生产环境直接改代码
- commit 信息很随意
- 有些类型 any 了再说
- 复制粘贴比封装快的时候，就复制粘贴

## 那些"应该"但我没做的事

- 单元测试（主要是懒）
- CI/CD（还不会）
- 详细的文档（看代码吧）
- 完美的错误处理（基本有了）

## 心态变化

```
Day 1: 我要做一个完美的 Todo App！
Day 3: 算了，能用就行
Day 7: 好像有点丑，改改UI
Day 14: 代码好乱啊，重构吧
Day 30: 就这样吧，挺好
Day 31: 又加了新功能，重构吧...
```

## 建议

如果你也想 vibe coding：

1. **不要怕烂代码** - 写出来才知道有多烂
2. **不要怕重构** - 昨天的我不是今天的我
3. **不要怕问问题** - Google 和 AI 都是好朋友
4. **不要怕放弃** - 换个方向也是进步
5. **记得写文档** - 哪怕只是给自己看

## 最后

这个项目可能不符合任何"最佳实践"，
代码可能让资深开发者皱眉，
但**它完成了，它能跑，我写得很开心**。

这就够了。

---

*"Code is poetry, but sometimes it's also a shitpost."*

---

**本记录生成时间**: 2026-02-03
**当前代码行数**: ~400 行 (App.tsx)
**GitHub**: https://github.com/yanxiaoxiang123/todo-app

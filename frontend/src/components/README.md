# Components - 可复用组件

本目录存放前端可复用的 React 组件。

## 目录结构

```
components/
├── common/          # 通用组件
│   ├── DataTable.tsx      # 数据表格组件
│   ├── FileUpload.tsx     # 文件上传组件
│   └── VersionDiff.tsx    # 版本对比组件
└── layout/          # 布局组件
    ├── Header.tsx         # 页头
    └── Sidebar.tsx        # 侧边栏
```

## 开发规范

- 每个组件独立文件
- 使用 TypeScript
- 导出默认组件
- 附带 PropTypes 或 TypeScript 类型定义

## 待开发组件清单

### Common 组件
- [ ] DataTable - 通用数据表格（支持排序、分页、筛选）
- [ ] FileUpload - 文件上传（支持拖拽、进度条）
- [ ] VersionDiff - 版本差异对比展示
- [ ] Loading - 加载状态
- [ ] ErrorBoundary - 错误边界

### Layout 组件
- [ ] Header - 顶部导航栏
- [ ] Sidebar - 侧边栏菜单
- [ ] PageContainer - 页面容器

---
**状态**: 📐 设计中

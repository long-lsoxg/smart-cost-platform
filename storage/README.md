# Storage - 文件存储

本目录用于本地文件存储（开发环境）。

## 目录结构

```
storage/
├── drawings/    # 上传的图纸文件（PDF/DWG）
├── exports/     # 导出的台账文件（CSV/Excel）
└── temp/        # 临时文件
```

## 说明

- **开发环境**: 使用本地文件系统存储
- **生产环境**: 使用 MinIO 或云 OSS 存储

## .gitignore

本目录应加入 `.gitignore`，不提交文件到版本控制。

---
**状态**: ✅ 已创建

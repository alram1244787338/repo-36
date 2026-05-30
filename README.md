# 版本崩溃样本标注复核台

移动端崩溃样本批量标注与复核管理平台。

## 项目简介

本项目是一个纯前端应用，用于 QA、客服质检和移动端工程师对崩溃样本进行快速标注和批量复核。系统使用 localStorage 保存数据，支持 JSON/CSV 导入、批量标注、冲突检测和导出功能。

## 技术栈

- **React 18** - UI 框架
- **TypeScript** - 类型安全
- **Vite** - 构建工具
- **Ant Design 5** - UI 组件库
- **Vitest** - 测试框架

## 项目结构

```
B00052/
├── src/
│   ├── app/                 # 应用入口
│   │   └── App.tsx         # 主应用组件
│   ├── components/         # 通用组件
│   │   ├── SampleCard/      # 样本卡片
│   │   ├── ProgressBar/     # 进度条
│   │   ├── FilterPanel/     # 筛选面板
│   │   ├── BatchAnnotationModal/  # 批量标注弹窗
│   │   ├── ConflictAlert/   # 冲突提醒
│   │   └── ReproPathCard/  # 复现路径卡片
│   ├── features/            # 功能模块
│   │   ├── import/          # 导入模块
│   │   ├── export/         # 导出模块
│   │   └── annotation/     # 标注模块
│   ├── pages/              # 页面
│   │   ├── Dashboard/      # 仪表盘
│   │   ├── Annotation/     # 标注页面
│   │   └── Review/         # 复核管理
│   ├── services/            # 数据服务
│   │   └── storage.ts      # localStorage 封装
│   ├── stores/             # 状态管理
│   │   └── index.ts        # React Hooks
│   ├── types/              # 类型定义
│   │   └── index.ts
│   ├── utils/              # 领域工具
│   │   └── index.ts        # 验证、筛选、导出
│   ├── seed/               # 种子数据
│   │   └── index.ts        # 初始化数据
│   ├── styles/             # 样式
│   │   └── global.css
│   └── main.tsx            # 入口文件
├── tests/                  # 测试
│   ├── unit/               # 单元测试
│   │   └── utils.test.ts
│   ├── component/          # 组件测试
│   │   └── ProgressBar.test.tsx
│   └── setup.ts            # 测试配置
├── public/
│   └── assets/             # 静态资源
├── package.json
├── tsconfig.json
├── vite.config.ts
└── vitest.config.ts
```

## 安装依赖

```bash
npm install
```

## 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000

## 构建生产版本

```bash
npm run build
```

## 运行测试

```bash
npm test
```

## 核心功能

### 1. 样本导入区
- 支持 JSON 和 CSV 格式导入
- 自动验证数据完整性
- 缺少版本或机型的样本自动进入信息缺口组

### 2. 待标注队列
- 筛选：版本、设备、状态、关键词搜索
- 批量勾选支持
- 冲突样本高亮显示

### 3. 已知簇匹配
- 自动根据版本、错误签名匹配已知簇
- 显示匹配的簇信息

### 4. 复现路径卡片
- 记录复现步骤
- 信心度评分 (1-5)
- 附件链接

### 5. 批量标注
- 批量添加/移除标签
- 保留标注历史和前后差异

### 6. 冲突标注提醒
- 已知簇 vs 新簇候选 冲突
- 可复现 vs 不可复现 冲突
- 修复候选状态冲突

### 7. 标注进度条
- 显示总样本数、已标注、已确认、信息缺口
- 进度百分比

### 8. 复核导出
- 支持 JSON 和 CSV 格式
- 可选导出字段

## 业务规则

1. **信息缺口**: 缺少版本或机型的样本自动标记为 `info_gap` 状态
2. **冲突检测**: 
   - 同一样本不能同时标注为"已知簇"和"新簇候选"
   - 复现信心低于阈值(3)时不能进入修复候选
3. **批量标注**: 保留前后标注差异记录

## 数据模型

### crash_sample
| 字段 | 类型 | 描述 |
|------|------|------|
| id | string | 唯一标识 |
| sampleNo | string | 样本编号 |
| version | string | App 版本 |
| device | string | 设备型号 |
| crashTime | string | 崩溃时间 |
| stackTrace | string | 堆栈跟踪 |
| errorMessage | string | 错误信息 |
| occurrenceCount | number | 发生次数 |
| status | SampleStatus | 状态 |

### known_cluster
| 字段 | 类型 | 描述 |
|------|------|------|
| id | string | 唯一标识 |
| signature | string | 错误签名 |
| title | string | 标题 |
| description | string | 描述 |
| affectedVersions | string[] | 影响版本 |
| affectedDevices | string[] | 影响设备 |
| status | ClusterStatus | 状态 |

### label_record
| 字段 | 类型 | 描述 |
|------|------|------|
| id | string | 唯一标识 |
| sampleId | string | 样本 ID |
| labels | AnnotationLabel[] | 标签列表 |
| annotator | string | 标注人 |
| previousLabels | AnnotationLabel[] | 历史标签 |

### repro_note
| 字段 | 类型 | 描述 |
|------|------|------|
| id | string | 唯一标识 |
| sampleId | string | 样本 ID |
| steps | string | 复现步骤 |
| confidence | number | 信心度 (1-5) |
| attachments | string[] | 附件 |

## 示例数据

项目启动时会自动初始化 33 条崩溃样本数据和 7 个已知簇。可在仪表盘点击"重置数据"恢复初始状态。

## 导入数据格式

### JSON 格式
```json
[
  {
    "sampleNo": "CRASH-2025-00001",
    "version": "8.5.2",
    "device": "iPhone 14 Pro",
    "crashTime": "2025-01-01T00:00:00Z",
    "stackTrace": "java.lang.NullPointerException...",
    "errorMessage": "NullPointerException",
    "occurrenceCount": 1523,
    "appChannel": "App Store",
    "osVersion": "iOS 17.2"
  }
]
```

### CSV 格式
```csv
sampleNo,version,device,crashTime,stackTrace,errorMessage,occurrenceCount,appChannel,osVersion
CRASH-2025-00001,8.5.2,iPhone 14 Pro,2025-01-01T00:00:00Z,java.lang.NullPointerException...,NullPointerException,1523,App Store,iOS 17.2
```

## 重置数据

在仪表盘页面点击"重置数据"按钮可以清除所有数据并恢复初始种子数据。

## 注意事项

- 本项目为纯前端应用，数据存储在浏览器 localStorage 中
- 切换浏览器或清除缓存将导致数据丢失
- 不实现账号登录、安全校验或角色分级

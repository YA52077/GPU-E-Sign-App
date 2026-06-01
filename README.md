# GPU E-Sign App

一个基于 **uni-app + Vue 2 + uView UI** 的 GPU 算力下单与电子签章前端项目，覆盖商品浏览、订单创建、支付凭证上传、电子合同签署、合同邮寄、物流查看与订单状态跟踪等完整业务流程。

## 项目特性

- GPU 商品展示与下单
- 订单价格试算与实时金额联动
- 支付凭证上传、删除、提交
- 合同生成中 / 未签署 / 已签署状态展示
- 合同电子签署与已签合同预览
- 合同邮寄申请、批量邮寄、物流查看
- 我的订单多状态管理
- H5 场景适配与移动端风格展示

## 技术栈

- **uni-app**
- **Vue 2**
- **Vuex**
- **uView UI**
- **luch-request**
- **pdfjs-dist**
- **ESLint**

## 目录结构

```text
电子签章/
├─ main.js                     # 项目入口
├─ App.vue                     # 应用根组件
├─ pages.json                  # 页面注册与分包配置
├─ package.json                # 依赖与脚本
├─ README.md                   # 项目说明文档
├─ common/
│  ├─ api.js                   # 后端 API 封装
│  ├─ config.js                # 接口基础配置
│  ├─ route.js                 # 页面路由映射
│  ├─ mixin.js                 # 全局混入
│  └─ props.js                 # 公共配置/属性
├─ util/
│  ├─ utils.js                 # 页面跳转、手机号脱敏等工具
│  └─ request/
│     ├─ index.js              # 请求初始化入口
│     ├─ requestInterceptors.js    # 请求拦截器
│     └─ responseInterceptors.js   # 响应拦截器
├─ store/
│  └─ index.js                 # Vuex 全局状态
├─ components/
│  └─ payment-password-drawer/ # 公共抽屉组件
├─ pages/
│  ├─ index/                   # 首页
│  ├─ login/                   # 登录
│  ├─ forgot-password/         # 忘记密码
│  ├─ me/                      # 个人中心
│  ├─ splash-screen/           # 启动画面
│  ├─ test/                    # 测试页
│  └─ subcontracting/          # 主要业务分包
├─ static/                     # 静态资源
├─ uni_modules/                # uni 插件与 uView UI
└─ dist/                       # 打包产物
```

## 核心业务流程

1. 用户登录系统
2. 浏览首页 GPU 商品
3. 进入 GPU 详情并创建订单
4. 上传支付凭证
5. 等待后端异步生成合同
6. 进行电子签字与电子签章
7. 查看订单审核状态
8. 提交合同邮寄信息
9. 查看物流与最终完成状态

## 主要页面说明

### 基础页面

- [pages/index/index.vue](pages/index/index.vue)：首页，展示 banner 与 GPU 商品列表
- [pages/login/login.vue](pages/login/login.vue)：登录页，支持密码登录与验证码登录
- [pages/forgot-password/forgot-password.vue](pages/forgot-password/forgot-password.vue)：找回密码与验证码校验
- [pages/me/me.vue](pages/me/me.vue)：个人中心入口页

### GPU 下单与合同流程

- [pages/subcontracting/gpu/detail/detail.vue](pages/subcontracting/gpu/detail/detail.vue)
  - GPU 详情展示
  - 购买数量调整
  - 价格试算接口联动
  - 创建订单

- [pages/subcontracting/gpu/order-detail/order-detail.vue](pages/subcontracting/gpu/order-detail/order-detail.vue)
  - 订单详情展示
  - 承接支付、签署、邮寄等入口

- [pages/subcontracting/gpu/voucher/voucher.vue](pages/subcontracting/gpu/voucher/voucher.vue)
  - 上传/删除支付凭证
  - 展示合同列表与签署状态
  - 支持合同生成中实时轮询刷新
  - 支持复制收款账户

- [pages/subcontracting/gpu/sign/sign.vue](pages/subcontracting/gpu/sign/sign.vue)
  - 电子签字内容生成

- [pages/subcontracting/gpu/contract/contract.vue](pages/subcontracting/gpu/contract/contract.vue)
- [pages/subcontracting/gpu/contract/contract-s.vue](pages/subcontracting/gpu/contract/contract-s.vue)
  - 合同签署 / 合同预览
  - PDF 加载与签章信息展示

- [pages/subcontracting/gpu/success-order/success-order.vue](pages/subcontracting/gpu/success-order/success-order.vue)
  - 支付凭证提交成功结果页

### 订单与审核

- [pages/subcontracting/order/all/all.vue](pages/subcontracting/order/all/all.vue)
  - 多状态订单列表
  - 按 tab 拉取不同订单数据

- [pages/subcontracting/order/review/review.vue](pages/subcontracting/order/review/review.vue)
  - 支付审核 / 合同签署状态展示

### 合同邮寄

- [pages/subcontracting/mail/mail.vue](pages/subcontracting/mail/mail.vue)
  - 合同邮寄状态页
  - 顶部抽屉邮寄申请
  - 单个/批量邮寄
  - 查看物流、下载合同、跳转签署/预览

- [pages/subcontracting/mail/logistics/logistics.vue](pages/subcontracting/mail/logistics/logistics.vue)
  - 物流轨迹与邮寄状态查询

### 用户资料与配置

- [pages/subcontracting/address/address.vue](pages/subcontracting/address/address.vue)
- [pages/subcontracting/address/add.vue](pages/subcontracting/address/add.vue)
  - 地址管理

- [pages/subcontracting/corporate-information/corporate-information.vue](pages/subcontracting/corporate-information/corporate-information.vue)
  - 企业信息展示/维护

- [pages/subcontracting/up-mobile/up-mobile.vue](pages/subcontracting/up-mobile/up-mobile.vue)
  - 修改手机号

- [pages/subcontracting/set-password/set-password.vue](pages/subcontracting/set-password/set-password.vue)
  - 设置或修改密码

- [pages/subcontracting/seal/seal.vue](pages/subcontracting/seal/seal.vue)
  - 印章上传与管理

## 请求封装说明

### 请求入口
- [util/request/index.js](util/request/index.js)

### 请求拦截器
- [util/request/requestInterceptors.js](util/request/requestInterceptors.js)
- 功能：
  - 设置默认请求头
  - 自动带 token
  - 自动加时间戳
  - 默认显示全局 loading
  - 支持通过 `config.custom.loading = false` 关闭 loading

### 响应拦截器
- [util/request/responseInterceptors.js](util/request/responseInterceptors.js)
- 功能：
  - 自动关闭 loading
  - 统一处理业务错误
  - 登录过期自动清 token 并跳登录
  - 默认返回 `data.data`

## API 模块

接口统一封装在 [common/api.js](common/api.js)。主要包括：

- 登录 / 忘记密码 / 验证码
- 首页 banner 与 GPU 商品
- GPU 详情与价格试算
- 订单创建、订单详情、订单列表
- 上传支付凭证、提交支付信息
- 合同预览、签署元数据、合同下载
- 合同邮寄申请
- 快递公司列表
- 用户信息与印章管理

## 路由与工具

### 路由映射
- [common/route.js](common/route.js)

页面内部通过：
- `this.$routeMap`
- `this.$utils.openUrl()`
- `this.$utils.openUrlTo()`

实现统一跳转。

### 工具函数
- [util/utils.js](util/utils.js)

主要包括：
- `openUrl(url)`
- `openUrlTo(url)`
- `hidePhone(phone)`

## 全局状态管理

- [store/index.js](store/index.js)

当前主要维护：
- 用户信息 `$userInfo`

## 环境与配置

### 接口配置文件
- [common/config.js](common/config.js)

当前逻辑：
- H5 环境默认走相对路径
- 非 H5 环境拼接测试服务地址

建议后续升级为：
- 开发 / 测试 / 生产 多环境配置

## 本地开发

### 安装依赖
```bash
npm install
```

### 代码检查
```bash
npm run test
```

### 运行方式
建议使用 **HBuilderX** 或支持 uni-app 的开发环境运行：

- 运行到 H5
- 运行到微信小程序
- 运行到 App

## 维护建议

- 补充接口字段映射文档
- 统一订单/合同/邮寄状态常量
- 提炼订单卡片、合同列表、状态标签等公共组件
- 增加多环境配置与部署说明

## 关键文件索引

- 项目入口： [main.js](main.js)
- 根组件： [App.vue](App.vue)
- 页面配置： [pages.json](pages.json)
- 路由映射： [common/route.js](common/route.js)
- 接口封装： [common/api.js](common/api.js)
- 请求拦截： [util/request/requestInterceptors.js](util/request/requestInterceptors.js)
- 响应拦截： [util/request/responseInterceptors.js](util/request/responseInterceptors.js)
- 首页： [pages/index/index.vue](pages/index/index.vue)
- GPU 详情页： [pages/subcontracting/gpu/detail/detail.vue](pages/subcontracting/gpu/detail/detail.vue)
- 上传支付凭证页： [pages/subcontracting/gpu/voucher/voucher.vue](pages/subcontracting/gpu/voucher/voucher.vue)
- 合同邮寄页： [pages/subcontracting/mail/mail.vue](pages/subcontracting/mail/mail.vue)
- 订单列表页： [pages/subcontracting/order/all/all.vue](pages/subcontracting/order/all/all.vue)

## 说明

本 README 适合作为：
- 项目交接文档
- 新成员入门文档
- 接口联调参考
- GitHub 仓库首页说明

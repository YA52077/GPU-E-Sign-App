# 电子签章项目说明

## 1. 项目简介

本项目是一个基于 **uni-app + Vue 2 + uView UI** 的前端应用，主要面向 GPU 算力采购与电子合同签署场景，覆盖从浏览商品、创建订单、上传支付凭证、电子签署合同，到合同邮寄、物流查看、订单查询的完整业务流程。

当前项目同时支持 H5 环境，并通过 uni-app 的页面与分包机制组织业务模块。

---

## 2. 技术栈

- **uni-app**：跨端应用开发框架
- **Vue 2**：页面与组件开发
- **Vuex**：全局状态管理
- **uView UI**：UI 组件库与请求封装
- **luch-request**：uView 底层 HTTP 请求能力
- **pdfjs-dist**：PDF 预览相关能力
- **ESLint**：代码规范检查

相关入口文件：
- [main.js](main.js)
- [package.json](package.json)

---

## 3. 项目目录结构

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

---

## 4. 页面与业务模块说明

### 4.1 基础页面

#### 首页
- 页面： [pages/index/index.vue](pages/index/index.vue)
- 功能：
  - 展示首页 banner
  - 拉取 GPU 商品列表
  - 支持自动轮播与手动切换 banner
  - 点击进入 GPU 详情页

#### 登录页
- 页面： [pages/login/login.vue](pages/login/login.vue)
- 功能：
  - 密码登录
  - 验证码登录
  - 跳转忘记密码

#### 忘记密码页
- 页面： [pages/forgot-password/forgot-password.vue](pages/forgot-password/forgot-password.vue)
- 功能：
  - 手机号校验
  - 获取短信验证码
  - 本地验证码校验后进入重置密码步骤
  - 提交新密码

#### 个人中心
- 页面： [pages/me/me.vue](pages/me/me.vue)
- 功能：
  - 个人信息展示
  - 跳转企业信息、修改手机号、地址管理、印章管理、订单等页面

---

### 4.2 GPU 下单与合同业务

#### GPU 详情页
- 页面： [pages/subcontracting/gpu/detail/detail.vue](pages/subcontracting/gpu/detail/detail.vue)
- 功能：
  - 展示 GPU 商品图片、标题、简介、库存
  - 支持购买数量加减
  - 通过价格试算接口实时计算价格
  - 创建订单并跳转订单详情

#### 订单详情页
- 页面： [pages/subcontracting/gpu/order-detail/order-detail.vue](pages/subcontracting/gpu/order-detail/order-detail.vue)
- 功能：
  - 展示订单状态、合同、支付信息
  - 承接支付凭证上传、合同签署、邮寄等后续流程入口

#### 上传支付凭证页
- 页面： [pages/subcontracting/gpu/voucher/voucher.vue](pages/subcontracting/gpu/voucher/voucher.vue)
- 功能：
  - 上传/删除支付凭证图片
  - 展示合同列表与当前合同状态
  - 合同状态支持：
    - 合同生成中
    - 未签署
    - 已签署
  - 在存在“合同生成中”时自动轮询刷新合同状态
  - 可复制收款方账户

#### 签字页
- 页面： [pages/subcontracting/gpu/sign/sign.vue](pages/subcontracting/gpu/sign/sign.vue)
- 功能：
  - 生成并保存签字内容
  - 用于后续合同电子签署

#### 合同签署页 / 合同预览页
- 页面：
  - [pages/subcontracting/gpu/contract/contract.vue](pages/subcontracting/gpu/contract/contract.vue)
  - [pages/subcontracting/gpu/contract/contract-s.vue](pages/subcontracting/gpu/contract/contract-s.vue)
- 功能：
  - 加载合同 PDF
  - 展示签章元数据
  - 完成电子签署或预览已签署合同

#### 提交成功页
- 页面： [pages/subcontracting/gpu/success-order/success-order.vue](pages/subcontracting/gpu/success-order/success-order.vue)
- 功能：
  - 支付凭证提交成功后的结果展示
  - 提示后续审核流程

---

### 4.3 订单与审核模块

#### 我的订单
- 页面： [pages/subcontracting/order/all/all.vue](pages/subcontracting/order/all/all.vue)
- 功能：
  - 按不同 tab 查看订单
  - 包括付款中、支付审核、合同邮寄、合同审核、已完成等状态
  - 支持下拉刷新
  - 根据接口 tab 精确拉取对应状态数据

#### 支付审核页
- 页面： [pages/subcontracting/order/review/review.vue](pages/subcontracting/order/review/review.vue)
- 功能：
  - 查看支付审核相关订单
  - 展示合同签署状态
  - 区分未签署 / 已签署文案与颜色

---

### 4.4 合同邮寄模块

#### 邮寄页
- 页面： [pages/subcontracting/mail/mail.vue](pages/subcontracting/mail/mail.vue)
- 功能：
  - 展示合同邮寄状态
  - 支持单合同邮寄与批量邮寄
  - 顶部抽屉填写邮寄信息
  - 收件人信息由后端订单详情返回
  - 快递公司通过接口拉取并选择
  - 支持查看物流、下载合同、跳转签署/预览

#### 物流页
- 页面： [pages/subcontracting/mail/logistics/logistics.vue](pages/subcontracting/mail/logistics/logistics.vue)
- 功能：
  - 查看合同邮寄物流状态与物流轨迹

---

### 4.5 用户与资料管理模块

#### 地址管理
- 页面：
  - [pages/subcontracting/address/address.vue](pages/subcontracting/address/address.vue)
  - [pages/subcontracting/address/add.vue](pages/subcontracting/address/add.vue)
- 功能：
  - 地址列表查看
  - 新增地址

#### 企业信息
- 页面： [pages/subcontracting/corporate-information/corporate-information.vue](pages/subcontracting/corporate-information/corporate-information.vue)
- 功能：
  - 展示或维护企业资料

#### 修改手机号
- 页面： [pages/subcontracting/up-mobile/up-mobile.vue](pages/subcontracting/up-mobile/up-mobile.vue)
- 功能：
  - 修改绑定手机号

#### 语言选择
- 页面： [pages/subcontracting/language/language.vue](pages/subcontracting/language/language.vue)
- 功能：
  - 选择语言（当前为业务基础页）

#### 设置密码
- 页面： [pages/subcontracting/set-password/set-password.vue](pages/subcontracting/set-password/set-password.vue)
- 功能：
  - 登录态下设置/更新密码

#### 印章管理
- 页面： [pages/subcontracting/seal/seal.vue](pages/subcontracting/seal/seal.vue)
- 功能：
  - 上传、保存用户印章
  - 为合同签署提供印章资源

---

## 5. 路由组织方式

项目通过 [common/route.js](common/route.js) 维护页面路径映射，页面内部普遍通过：

- `this.$routeMap`
- `this.$utils.openUrl()`
- `this.$utils.openUrlTo()`

进行统一跳转。

这种方式的优点：
- 避免页面里硬编码大量路径字符串
- 方便统一维护页面层级关系
- 对嵌套路由场景更清晰

---

## 6. 请求封装说明

### 6.1 请求初始化
- 文件： [util/request/index.js](util/request/index.js)
- 作用：
  - 初始化 `uni.$u.http`
  - 注入 `baseURL`
  - 注册请求/响应拦截器

### 6.2 请求拦截器
- 文件： [util/request/requestInterceptors.js](util/request/requestInterceptors.js)
- 功能：
  - 设置默认请求头
  - 自动带上 token
  - 自动追加 `request_no` 时间戳
  - 默认显示全局 `加载中...`
  - 支持通过 `config.custom.loading = false` 关闭加载

### 6.3 响应拦截器
- 文件： [util/request/responseInterceptors.js](util/request/responseInterceptors.js)
- 功能：
  - 统一关闭 loading
  - 统一处理接口返回码
  - 登录过期自动清 token 并跳登录
  - 默认弹出错误提示 toast
  - 成功时默认返回 `data.data`

---

## 7. API 模块说明

API 封装集中在 [common/api.js](common/api.js)，主要包括以下几类：

### 7.1 认证相关
- 密码登录
- 验证码登录
- 获取短信验证码
- 设置密码
- 忘记密码
- 退出登录

### 7.2 首页与商品相关
- 首页轮播图列表/详情
- GPU 配置列表
- GPU 配置详情
- 订单价格试算

### 7.3 订单相关
- 创建订单
- 获取订单详情
- 获取订单列表
- 取消订单

### 7.4 用户资料相关
- 获取用户信息
- 获取/保存印章
- 上传印章

### 7.5 支付相关
- 上传支付凭证图片
- 提交支付凭证

### 7.6 合同相关
- 获取合同预览信息
- 获取签署元数据
- 提交合同签署
- 下载合同
- 提交合同邮寄信息
- 上传合同签字图片

### 7.7 邮寄相关
- 获取快递公司列表

---

## 8. 全局状态管理

全局状态使用 Vuex，入口文件为 [store/index.js](store/index.js)。

当前主要维护：
- `$userInfo`：登录用户信息

已提供 mutation：
- `setUserInfo`

如果后续业务继续扩展，建议将订单、签署态、邮寄态等进一步模块化拆分管理。

---

## 9. 工具函数

工具函数位于 [util/utils.js](util/utils.js)，当前主要提供：

- `openUrl(url)`：保留当前页跳转
- `openUrlTo(url)`：关闭当前页并跳转
- `hidePhone(phone)`：手机号脱敏显示

---

## 10. 配置说明

### 接口地址配置
- 文件： [common/config.js](common/config.js)

当前测试服务地址：
- `http://192.168.1.11:8080`

逻辑说明：
- H5 环境默认走相对路径
- 非 H5 环境拼接测试服务器地址

如需切换环境，建议优先改造为：
- 开发 / 测试 / 生产 多环境配置
- 通过环境变量区分不同 baseUrl

---

## 11. 运行与开发

### 安装依赖
```bash
npm install
```

### 代码检查
```bash
npm run test
```

### 本地开发
建议使用 **HBuilderX** 或支持 uni-app 的开发环境运行项目。

常见开发方式：
- 运行到 H5
- 运行到微信小程序
- 运行到 App

---

## 12. 当前业务特征总结

这个项目的核心业务链路可以概括为：

1. 用户登录系统
2. 浏览首页 GPU 商品
3. 进入 GPU 详情并创建订单
4. 在订单中上传支付凭证
5. 等待后端生成合同
6. 进行电子签字与电子签章
7. 查看订单审核状态
8. 提交合同邮寄信息
9. 查看物流与最终完成状态

也就是说，这是一个典型的：

**商品下单 + 支付审核 + 电子合同签署 + 合同邮寄 + 订单流转**

一体化前端项目。

---

## 13. 后续维护建议

### 建议一：拆分 API 文档与页面字段映射说明
当前接口字段映射分散在各页面方法中，建议后续补充：
- 页面字段来源说明
- 状态码与状态文案对照表
- 订单流转图

### 建议二：补充环境配置规范
建议将 `common/config.js` 升级成多环境配置，避免测试地址写死。

### 建议三：统一页面状态常量
例如：
- 合同状态
- 订单状态
- 邮寄状态
- 审核状态

集中维护会更利于后续扩展。

### 建议四：补充组件层抽象
当前大部分页面以页面内实现为主，后续可以考虑把以下内容逐步抽公共组件：
- 订单卡片
- 合同列表项
- 金额摘要卡片
- 状态标签

---

## 14. 关键文件索引

- 项目入口： [main.js](main.js)
- 页面配置： [pages.json](pages.json)
- 路由映射： [common/route.js](common/route.js)
- 接口封装： [common/api.js](common/api.js)
- 接口配置： [common/config.js](common/config.js)
- 请求初始化： [util/request/index.js](util/request/index.js)
- 请求拦截： [util/request/requestInterceptors.js](util/request/requestInterceptors.js)
- 响应拦截： [util/request/responseInterceptors.js](util/request/responseInterceptors.js)
- 全局状态： [store/index.js](store/index.js)
- 首页： [pages/index/index.vue](pages/index/index.vue)
- GPU 详情页： [pages/subcontracting/gpu/detail/detail.vue](pages/subcontracting/gpu/detail/detail.vue)
- 上传支付凭证页： [pages/subcontracting/gpu/voucher/voucher.vue](pages/subcontracting/gpu/voucher/voucher.vue)
- 合同邮寄页： [pages/subcontracting/mail/mail.vue](pages/subcontracting/mail/mail.vue)
- 我的订单页： [pages/subcontracting/order/all/all.vue](pages/subcontracting/order/all/all.vue)

---

## 15. 说明

本说明文档基于当前代码结构整理，重点描述项目用途、模块划分、页面职责、请求封装与维护建议，适合作为项目交接、二次开发、接口联调和新成员入门文档。

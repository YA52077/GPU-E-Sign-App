# App 模块接口文档（前端阅读版）

- 文档来源：`app-openapi.json`
- OpenAPI 标题：Quark App API
- 文档说明：经销商前端接口文档
- 版本：1.0.0
- 服务地址：http://127.0.0.1:8081
- 接口数量：28

> 说明：本文件按接口分组展开，整理了请求参数、请求体字段、返回字段及中文说明，便于前端直接查阅。
## App首页接口
经销商前端首页与配置相关接口

### 获取快递公司列表
- 请求方式：`GET`
- 接口路径：`/api/app/express-companies`
- 鉴权：Bearer Token
- 接口说明：返回快递公司字典列表，供邮寄录入等场景选择。

#### Query / Path 参数
无

#### 请求体字段
无

#### 响应说明
- 响应描述：返回快递公司列表

#### 返回字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| code | integer(int32) | 否 | 业务状态码，1表示成功，0表示普通错误，400表示登录失效需要退出登录 | 1 |
| msg | string | 否 | 响应消息 | 操作成功 |
| data | array<AppExpressCompanyVO> | 否 | 响应数据 |  |
| data[].id | integer(int32) | 否 | 快递公司ID | 1 |
| data[].companyName | string | 否 | 快递公司名称 | 顺丰速运 |
| data[].companyCode | string | 否 | 快递公司编码 | SF |

### 获取GPU配置详情
- 请求方式：`GET`
- 接口路径：`/api/app/gpu-config/detail`
- 鉴权：Bearer Token
- 接口说明：根据 GPU 配置主键ID返回指定字段详情。

#### Query / Path 参数
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| id | integer(int64) | 是 | GPU配置主键ID | 1 |

#### 请求体字段
无

#### 响应说明
- 响应描述：返回GPU配置详情

#### 返回字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| code | integer(int32) | 否 | 业务状态码，1表示成功，0表示普通错误，400表示登录失效需要退出登录 | 1 |
| msg | string | 否 | 响应消息 | 操作成功 |
| data | AppGpuConfigDetailVO | 否 |  |  |
| data.id | integer(int64) | 否 | GPU配置ID | 1 |
| data.logo | string | 否 | 显卡Logo地址 | http://127.0.0.1:8080/storage/gpu-logo.png |
| data.name | string | 否 | 显卡名称 | RTX 4090 |
| data.content | string | 否 | 显卡介绍 | <p>旗舰级显卡配置</p> |
| data.description | string | 否 | 显卡描述 | 旗舰级显卡配置 |
| data.price | number | 否 | 单价 | 12999.0 |
| data.stock | integer(int32) | 否 | 库存数量 | 10 |
| data.memory_size | string | 否 | 显存容量 | 24GB |

### 获取GPU配置列表
- 请求方式：`GET`
- 接口路径：`/api/app/gpu-configs`
- 鉴权：Bearer Token
- 接口说明：返回启用状态的 GPU 配置列表，仅包含主键、Logo地址和描述。

#### Query / Path 参数
无

#### 请求体字段
无

#### 响应说明
- 响应描述：返回GPU配置列表

#### 返回字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| code | integer(int32) | 否 | 业务状态码，1表示成功，0表示普通错误，400表示登录失效需要退出登录 | 1 |
| msg | string | 否 | 响应消息 | 操作成功 |
| data | array<AppGpuConfigVO> | 否 | 响应数据 |  |
| data[].id | integer(int64) | 否 | GPU配置ID | 1 |
| data[].logoUrl | string | 否 | 显卡Logo地址 | http://127.0.0.1:8080/storage/gpu-logo.png |
| data[].description | string | 否 | 显卡描述 | 旗舰级显卡配置 |

### 获取首页轮播图详情
- 请求方式：`GET`
- 接口路径：`/api/app/home/banner/detail`
- 鉴权：Bearer Token
- 接口说明：根据轮播图主键ID返回富文本内容，前端可直接渲染。

#### Query / Path 参数
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| id | integer(int64) | 是 | 轮播图主键ID | 1 |

#### 请求体字段
无

#### 响应说明
- 响应描述：返回首页轮播图详情

#### 返回字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| code | integer(int32) | 否 | 业务状态码，1表示成功，0表示普通错误，400表示登录失效需要退出登录 | 1 |
| msg | string | 否 | 响应消息 | 操作成功 |
| data | AppHomeBannerDetailVO | 否 |  |  |
| data.content | string | 否 | 富文本内容，前端可直接渲染 | <p>欢迎使用</p> |

### 获取首页轮播图列表
- 请求方式：`GET`
- 接口路径：`/api/app/home/banners`
- 鉴权：Bearer Token
- 接口说明：返回启用状态的首页轮播图列表，仅包含轮播图ID和图片地址。

#### Query / Path 参数
无

#### 请求体字段
无

#### 响应说明
- 响应描述：返回首页轮播图列表

#### 返回字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| code | integer(int32) | 否 | 业务状态码，1表示成功，0表示普通错误，400表示登录失效需要退出登录 | 1 |
| msg | string | 否 | 响应消息 | 操作成功 |
| data | array<AppHomeBannerVO> | 否 | 响应数据 |  |
| data[].id | integer(int64) | 否 | 轮播图ID | 1 |
| data[].imageUrl | string | 否 | 轮播图图片地址 | http://127.0.0.1:8080/storage/banner.png |


## App通用上传接口
App端通用图片上传接口

### 上传图片
- 请求方式：`POST`
- 接口路径：`/api/app/upload/image`
- 鉴权：Bearer Token
- 接口说明：上传 App 业务图片并返回标准附件对象，支付凭证等多图场景可直接复用。

#### Query / Path 参数
无

#### 请求体字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| file | string | 是 |  |  |

#### 响应说明
- 响应描述：返回上传结果

#### 返回字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| code | integer(int32) | 否 | 业务状态码，1表示成功，0表示普通错误，400表示登录失效需要退出登录 | 1 |
| msg | string | 否 | 响应消息 | 操作成功 |
| data | AppDealerSealUploadVO | 否 |  |  |
| data.id | integer(int64) | 否 | 附件ID | 1 |
| data.contentType | string | 否 | 文件MIME类型 | image/png |
| data.ext | string | 否 | 文件扩展名 | png |
| data.hash | string | 否 | 文件哈希值 |  |
| data.name | string | 否 | 上传后文件名 | 4f4a0ef9b8a54f30a74d36fce2a0f78d.png |
| data.path | string | 否 | 文件存储路径 | public/storage/images/20260509/4f4a0ef9b8a54f30a74d36fce2a0f78d.png |
| data.size | integer(int64) | 否 | 文件大小（字节） | 102400 |
| data.url | string | 否 | 文件访问地址 | http://127.0.0.1:8080/storage/images/20260509/4f4a0ef9b8a54f30a74d36fce2a0f78d.png |
| data.extra | object | 否 | 图片附加信息 |  |


## App签章管理接口
经销商登录后的签章管理接口

### 获取当前经销商签章列表
- 请求方式：`GET`
- 接口路径：`/api/app/dealer-seal/list`
- 鉴权：Bearer Token
- 接口说明：返回当前登录经销商自己的签章列表，当前业务限制最多只保留一条。

#### Query / Path 参数
无

#### 请求体字段
无

#### 响应说明
- 响应描述：返回当前经销商签章列表

#### 返回字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| code | integer(int32) | 否 | 业务状态码，1表示成功，0表示普通错误，400表示登录失效需要退出登录 | 1 |
| msg | string | 否 | 响应消息 | 操作成功 |
| data | array<AppDealerSealVO> | 否 | 响应数据 |  |
| data[].id | integer(int64) | 否 | 签章ID | 1 |
| data[].name | string | 否 | 签章名称 | 公司签章 |
| data[].sealImageUrl | string | 否 | 签章图片地址 | http://127.0.0.1:8080/storage/seal.png |
| data[].sealFile | object | 否 | 签章文件原始值，便于前端编辑回显 |  |
| data[].status | boolean | 否 | 状态，true为启用，false为禁用 | True |
| data[].isDefault | boolean | 否 | 是否默认签章 | True |
| data[].remark | string | 否 | 备注 | 用于合同盖章 |

### 保存签章
- 请求方式：`POST`
- 接口路径：`/api/app/dealer-seal/save`
- 鉴权：Bearer Token
- 接口说明：创建和编辑共用一个接口：不传id表示新建，传id表示编辑。当前登录经销商最多只允许保存一条签章。

#### Query / Path 参数
无

#### 请求体字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| id | integer(int64) | 否 | 签章ID，传值表示编辑，不传表示新建 | 1 |
| name | string | 是 | 签章名称 | 公司签章 |
| sealFile | object | 是 | 签章文件JSON，沿用上传接口返回结构 |  |
| remark | string | 否 | 备注 | 用于合同盖章 |

#### 响应说明
- 响应描述：返回保存后的签章数据

#### 返回字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| code | integer(int32) | 否 | 业务状态码，1表示成功，0表示普通错误，400表示登录失效需要退出登录 | 1 |
| msg | string | 否 | 响应消息 | 操作成功 |
| data | AppDealerSealVO | 否 |  |  |
| data.id | integer(int64) | 否 | 签章ID | 1 |
| data.name | string | 否 | 签章名称 | 公司签章 |
| data.sealImageUrl | string | 否 | 签章图片地址 | http://127.0.0.1:8080/storage/seal.png |
| data.sealFile | object | 否 | 签章文件原始值，便于前端编辑回显 |  |
| data.status | boolean | 否 | 状态，true为启用，false为禁用 | True |
| data.isDefault | boolean | 否 | 是否默认签章 | True |
| data.remark | string | 否 | 备注 | 用于合同盖章 |

### 上传签章图片
- 请求方式：`POST`
- 接口路径：`/api/app/dealer-seal/upload`
- 鉴权：Bearer Token
- 接口说明：上传当前登录经销商的签章图片，返回的文件JSON结构可直接提交给保存签章接口。

#### Query / Path 参数
无

#### 请求体字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| file | string | 是 |  |  |

#### 响应说明
- 响应描述：返回上传结果

#### 返回字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| code | integer(int32) | 否 | 业务状态码，1表示成功，0表示普通错误，400表示登录失效需要退出登录 | 1 |
| msg | string | 否 | 响应消息 | 操作成功 |
| data | AppDealerSealUploadVO | 否 |  |  |
| data.id | integer(int64) | 否 | 附件ID | 1 |
| data.contentType | string | 否 | 文件MIME类型 | image/png |
| data.ext | string | 否 | 文件扩展名 | png |
| data.hash | string | 否 | 文件哈希值 |  |
| data.name | string | 否 | 上传后文件名 | 4f4a0ef9b8a54f30a74d36fce2a0f78d.png |
| data.path | string | 否 | 文件存储路径 | public/storage/images/20260509/4f4a0ef9b8a54f30a74d36fce2a0f78d.png |
| data.size | integer(int64) | 否 | 文件大小（字节） | 102400 |
| data.url | string | 否 | 文件访问地址 | http://127.0.0.1:8080/storage/images/20260509/4f4a0ef9b8a54f30a74d36fce2a0f78d.png |
| data.extra | object | 否 | 图片附加信息 |  |


## App认证接口
经销商前端登录认证相关接口

### 经销商验证码登录
- 请求方式：`POST`
- 接口路径：`/api/app/auth/code-login`
- 鉴权：无需鉴权
- 接口说明：使用登录手机号与短信验证码登录，成功后返回 JWT 令牌，经销商信息统一通过 /api/app/user/info 获取。

#### Query / Path 参数
无

#### 请求体字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| loginMobile | string | 是 | 登录手机号 | 13800138000 |
| code | string | 是 | 短信验证码 | 123456 |

#### 响应说明
- 响应描述：验证码登录成功或登录失败的业务响应

#### 返回字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| code | integer(int32) | 否 | 业务状态码，1表示成功，0表示普通错误，400表示登录失效需要退出登录 | 1 |
| msg | string | 否 | 响应消息 | 操作成功 |
| data | AppLoginVO | 否 |  |  |
| data.token | string | 否 | JWT访问令牌 | eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9... |

### 忘记密码
- 请求方式：`POST`
- 接口路径：`/api/app/auth/forgot-password`
- 鉴权：无需鉴权
- 接口说明：校验手机号与短信验证码后，重置 dealers 表中的 login_password 字段。

#### Query / Path 参数
无

#### 请求体字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| loginMobile | string | 是 | 登录手机号 | 13800138000 |
| code | string | 是 | 短信验证码 | 123456 |
| loginPassword | string | 是 | 新密码 | Abcd@1234 |

#### 响应说明
- 响应描述：密码重置成功或业务错误

#### 返回字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| code | integer(int32) | 否 | 业务状态码，1表示成功，0表示普通错误，400表示登录失效需要退出登录 | 1 |
| msg | string | 否 | 响应消息 | 操作成功 |
| data | object | 否 | 响应数据 |  |

### 经销商密码登录
- 请求方式：`POST`
- 接口路径：`/api/app/auth/login`
- 鉴权：无需鉴权
- 接口说明：使用 dealers 表中的 login_mobile 和 login_password 登录，成功后返回 JWT 令牌，经销商信息统一通过 /api/app/user/info 获取。

#### Query / Path 参数
无

#### 请求体字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| loginMobile | string | 是 | 登录手机号 | 13800138000 |
| loginPassword | string | 是 | 登录密码 | Abcd@1234 |

#### 响应说明
- 响应描述：登录成功或登录失败的业务响应

#### 返回字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| code | integer(int32) | 否 | 业务状态码，1表示成功，0表示普通错误，400表示登录失效需要退出登录 | 1 |
| msg | string | 否 | 响应消息 | 操作成功 |
| data | AppLoginVO | 否 |  |  |
| data.token | string | 否 | JWT访问令牌 | eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9... |

### 退出登录
- 请求方式：`POST`
- 接口路径：`/api/app/auth/logout`
- 鉴权：Bearer Token
- 接口说明：前端退出登录接口，当前阶段为无状态 JWT 退出，接口返回成功即可。

#### Query / Path 参数
无

#### 请求体字段
无

#### 响应说明
- 响应描述：退出成功

#### 返回字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| code | integer(int32) | 否 | 业务状态码，1表示成功，0表示普通错误，400表示登录失效需要退出登录 | 1 |
| msg | string | 否 | 响应消息 | 操作成功 |
| data | object | 否 | 响应数据 |  |

### 登录态设置密码
- 请求方式：`POST`
- 接口路径：`/api/app/auth/set-password`
- 鉴权：Bearer Token
- 接口说明：已登录用户校验短信验证码后设置或修改登录密码，手机号不由前端传入，直接使用当前登录账号绑定的 login_mobile。

#### Query / Path 参数
无

#### 请求体字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| code | string | 是 | 短信验证码 | 123456 |
| loginPassword | string | 是 | 新密码 | Abcd@1234 |

#### 响应说明
- 响应描述：密码设置成功或业务错误

#### 返回字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| code | integer(int32) | 否 | 业务状态码，1表示成功，0表示普通错误，400表示登录失效需要退出登录 | 1 |
| msg | string | 否 | 响应消息 | 操作成功 |
| data | object | 否 | 响应数据 |  |

### 登录态获取设置密码验证码
- 请求方式：`POST`
- 接口路径：`/api/app/auth/set-password/sms-code`
- 鉴权：Bearer Token
- 接口说明：已登录用户获取设置密码短信验证码，手机号不由前端传入，直接使用当前登录账号绑定的 login_mobile。

#### Query / Path 参数
无

#### 请求体字段
无

#### 响应说明
- 响应描述：返回短信验证码或业务错误

#### 返回字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| code | integer(int32) | 否 | 业务状态码，1表示成功，0表示普通错误，400表示登录失效需要退出登录 | 1 |
| msg | string | 否 | 响应消息 | 操作成功 |
| data | AppSmsCodeVO | 否 |  |  |
| data.code | string | 否 | 短信验证码，当前阶段用于前端联调 | 123456 |

### 获取短信验证码
- 请求方式：`POST`
- 接口路径：`/api/app/auth/sms-code`
- 鉴权：无需鉴权
- 接口说明：根据手机号生成6位短信验证码并写入缓存，当前阶段仅用于前端联调，不对接真实短信通道。

#### Query / Path 参数
无

#### 请求体字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| loginMobile | string | 是 | 登录手机号 | 13800138000 |

#### 响应说明
- 响应描述：返回短信验证码或业务错误

#### 返回字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| code | integer(int32) | 否 | 业务状态码，1表示成功，0表示普通错误，400表示登录失效需要退出登录 | 1 |
| msg | string | 否 | 响应消息 | 操作成功 |
| data | AppSmsCodeVO | 否 |  |  |
| data.code | string | 否 | 短信验证码，当前阶段用于前端联调 | 123456 |


## App订单合同接口
显卡订单、合同签署、支付、邮寄相关接口

### 取消订单
- 请求方式：`POST`
- 接口路径：`/api/app/order/cancel`
- 鉴权：Bearer Token
- 接口说明：仅待支付和支付审核驳回状态允许取消，已签署未邮寄及之后阶段不允许直接取消。

#### Query / Path 参数
无

#### 请求体字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| orderId | integer(int64) | 是 | 订单ID | 1 |
| cancelReason | string | 否 | 取消原因 | 用户暂不购买 |

#### 响应说明
- 响应描述：取消结果

#### 返回字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| code | integer(int32) | 否 | 业务状态码，1表示成功，0表示普通错误，400表示登录失效需要退出登录 | 1 |
| msg | string | 否 | 响应消息 | 操作成功 |
| data | object | 否 | 响应数据 |  |

### 下载合同文件
- 请求方式：`GET`
- 接口路径：`/api/app/order/contract/download`
- 鉴权：Bearer Token
- 接口说明：当前实现与查看合同共用同一文件返回结构，前端可直接使用 fileUrl 下载。

#### Query / Path 参数
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| orderId | integer(int64) | 是 | 订单ID | 1 |
| contractId | integer(int64) | 否 | 合同ID，多合同订单必传以指定具体合同 | 1 |

#### 请求体字段
无

#### 响应说明
- 响应描述：合同文件信息

#### 返回字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| code | integer(int32) | 否 | 业务状态码，1表示成功，0表示普通错误，400表示登录失效需要退出登录 | 1 |
| msg | string | 否 | 响应消息 | 操作成功 |
| data | AppGpuOrderFileVO | 否 |  |  |
| data.id | integer(int64) | 否 | 文件ID | 1 |
| data.fileType | string | 否 | 文件类型 | 已签署合同 |
| data.fileTypeCode | string | 否 | 文件类型编码 | SIGNED_PDF |
| data.fileName | string | 否 | 文件名称 | HT20260510123000.pdf |
| data.fileUrl | string | 否 | 文件访问地址 | http://127.0.0.1:8080/storage/contracts/pdf/20260510/HT20260510123000.pdf |
| data.fileSize | integer(int64) | 否 | 文件大小，单位字节 | 102400 |
| data.fileSizeText | string | 否 | 文件大小展示文案 | 100 KB |
| data.latest | boolean | 否 | 是否当前最新文件 | True |

### 提交合同邮寄信息
- 请求方式：`POST`
- 接口路径：`/api/app/order/contract/post`
- 鉴权：Bearer Token
- 接口说明：电子签署完成后提交纸质回执合同邮寄信息，订单进入待收件阶段。

#### Query / Path 参数
无

#### 请求体字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| orderId | integer(int64) | 是 | 订单ID | 1 |
| contractId | integer(int64) | 是 | 合同ID | 1 |
| expressCompany | string | 是 | 快递公司 | 顺丰速运 |
| expressNo | string | 是 | 快递单号 | SF1234567890 |
| postedAt | string | 否 | 寄件时间，格式 yyyy-MM-dd HH:mm:ss | 2026-05-10 18:30:00 |
| postReceiptFile | object | 否 | 寄件凭证文件JSON，沿用上传组件返回结构 |  |
| remark | string | 否 | 寄件备注 | 已按要求寄出 |

#### 响应说明
- 响应描述：提交结果

#### 返回字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| code | integer(int32) | 否 | 业务状态码，1表示成功，0表示普通错误，400表示登录失效需要退出登录 | 1 |
| msg | string | 否 | 响应消息 | 操作成功 |
| data | object | 否 | 响应数据 |  |

### 获取合同回执地址
- 请求方式：`GET`
- 接口路径：`/api/app/order/contract/receipt-address`
- 鉴权：Bearer Token
- 接口说明：返回当前经销商指定合同的回执地址快照信息。

#### Query / Path 参数
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| orderId | integer(int64) | 是 | 订单ID | 1 |
| contractId | integer(int64) | 否 | 合同ID，多合同订单必传以指定具体合同 | 1 |

#### 请求体字段
无

#### 响应说明
- 响应描述：合同回执地址

#### 返回字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| code | integer(int32) | 否 | 业务状态码，1表示成功，0表示普通错误，400表示登录失效需要退出登录 | 1 |
| msg | string | 否 | 响应消息 | 操作成功 |
| data | AppGpuOrderReceiptAddressVO | 否 |  |  |
| data.contractId | integer(int64) | 否 | 合同ID | 1 |
| data.receiptAddress | string | 否 | 回执地址 | 上海市浦东新区XXX路100号 |
| data.receiptContact | string | 否 | 回执联系人 | 李四 |
| data.receiptPhone | string | 否 | 回执联系电话 | 13800000000 |

### 提交合同签署
- 请求方式：`POST`
- 接口路径：`/api/app/order/contract/sign`
- 鉴权：Bearer Token
- 接口说明：前端上传签名文件后提交签署，后端叠加乙方签名和经销商默认签章，生成签署版合同。

#### Query / Path 参数
无

#### 请求体字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| orderId | integer(int64) | 是 | 订单ID | 1 |
| contractId | integer(int64) | 是 | 合同ID | 1 |
| signFile | object | 是 | 签名文件JSON，沿用上传组件返回结构 |  |
| signerName | string | 否 | 签署人姓名 | 张三 |
| signTraceJson | string | 否 | 签字轨迹JSON | [] |
| signPositionJson | string | 否 | 前端传入的用户签名坐标JSON，模板未配置时使用 | [{"page":1,"x":100,"y":120,"width":120,"height":50}] |
| sealPositionJson | string | 否 | 前端传入的用户签章坐标JSON，模板未配置时使用 | [{"page":1,"x":320,"y":120,"width":120,"height":120}] |

#### 响应说明
- 响应描述：签署结果

#### 返回字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| code | integer(int32) | 否 | 业务状态码，1表示成功，0表示普通错误，400表示登录失效需要退出登录 | 1 |
| msg | string | 否 | 响应消息 | 操作成功 |
| data | object | 否 | 响应数据 |  |

### 获取合同签署元数据
- 请求方式：`GET`
- 接口路径：`/api/app/order/contract/sign-meta`
- 鉴权：Bearer Token
- 接口说明：返回合同预览地址、签署坐标、乙方签章是否已配置和回执地址信息。

#### Query / Path 参数
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| orderId | integer(int64) | 是 | 订单ID | 1 |
| contractId | integer(int64) | 否 | 合同ID，多合同订单必传以指定具体合同 | 1 |

#### 请求体字段
无

#### 响应说明
- 响应描述：合同签署元数据

#### 返回字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| code | integer(int32) | 否 | 业务状态码，1表示成功，0表示普通错误，400表示登录失效需要退出登录 | 1 |
| msg | string | 否 | 响应消息 | 操作成功 |
| data | AppGpuOrderSignMetaVO | 否 |  |  |
| data.orderId | integer(int64) | 否 | 订单ID | 1 |
| data.contractId | integer(int64) | 否 | 合同ID | 1 |
| data.contractNo | string | 否 | 合同编号 | HT20260510123000EFGH5678 |
| data.previewUrl | string | 否 | 合同预览地址 | http://127.0.0.1:8080/storage/contracts/pdf/20260510/HT20260510123000.pdf |
| data.partyASealReady | boolean | 否 | 甲方签章是否已处理 | True |
| data.partyBSealConfigured | boolean | 否 | 乙方签章是否已配置 | True |
| data.signerPositionJson | string | 否 | 乙方签名坐标JSON |  |
| data.signPositionJson | string | 否 | 乙方签名坐标JSON，签署接口 signPositionJson 可直接使用 |  |
| data.sealPositionJson | string | 否 | 乙方签章坐标JSON，签署接口 sealPositionJson 可直接使用 |  |
| data.receiptAddress | string | 否 | 回执地址 | 上海市浦东新区XXX路100号 |
| data.receiptContact | string | 否 | 回执联系人 | 李四 |
| data.receiptPhone | string | 否 | 回执联系电话 | 13800000000 |

### 查看合同文件
- 请求方式：`GET`
- 接口路径：`/api/app/order/contract/view`
- 鉴权：Bearer Token
- 接口说明：返回订单当前有效合同文件信息，可直接用于预览或下载。

#### Query / Path 参数
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| orderId | integer(int64) | 是 | 订单ID | 1 |
| contractId | integer(int64) | 否 | 合同ID，多合同订单必传以指定具体合同 | 1 |

#### 请求体字段
无

#### 响应说明
- 响应描述：合同文件信息

#### 返回字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| code | integer(int32) | 否 | 业务状态码，1表示成功，0表示普通错误，400表示登录失效需要退出登录 | 1 |
| msg | string | 否 | 响应消息 | 操作成功 |
| data | AppGpuOrderFileVO | 否 |  |  |
| data.id | integer(int64) | 否 | 文件ID | 1 |
| data.fileType | string | 否 | 文件类型 | 已签署合同 |
| data.fileTypeCode | string | 否 | 文件类型编码 | SIGNED_PDF |
| data.fileName | string | 否 | 文件名称 | HT20260510123000.pdf |
| data.fileUrl | string | 否 | 文件访问地址 | http://127.0.0.1:8080/storage/contracts/pdf/20260510/HT20260510123000.pdf |
| data.fileSize | integer(int64) | 否 | 文件大小，单位字节 | 102400 |
| data.fileSizeText | string | 否 | 文件大小展示文案 | 100 KB |
| data.latest | boolean | 否 | 是否当前最新文件 | True |

### 创建显卡订单
- 请求方式：`POST`
- 接口路径：`/api/app/order/create`
- 鉴权：Bearer Token
- 接口说明：提交订单后立即生成合同PDF，并返回订单和合同主键信息。

#### Query / Path 参数
无

#### 请求体字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| productId | integer(int64) | 是 | 商品ID | 1 |
| quantity | integer(int32) | 是 | 购买数量 | 2 |
| remark | string | 否 | 订单备注 | 请尽快处理 |

#### 响应说明
- 响应描述：创建订单结果

#### 返回字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| code | integer(int32) | 否 | 业务状态码，1表示成功，0表示普通错误，400表示登录失效需要退出登录 | 1 |
| msg | string | 否 | 响应消息 | 操作成功 |
| data | AppGpuOrderCreateVO | 否 |  |  |
| data.orderId | integer(int64) | 否 | 订单ID | 1 |
| data.orderNo | string | 否 | 订单编号 | GPUO20260510123000ABCD1234 |
| data.orderStatus | string | 否 | 订单主状态 | 待付款处理 |
| data.orderStatusCode | integer(int32) | 否 | 订单主状态码 | 1 |
| data.contractStatus | string | 否 | 合同状态 | 待电子签署 |
| data.contractStatusCode | integer(int32) | 否 | 合同状态码 | 2 |
| data.contracts | array<AppGpuOrderContractVO> | 否 | 本次下单生成的合同列表 |  |
| data.contracts[].id | integer(int64) | 否 | 合同ID | 1 |
| data.contracts[].contractNo | string | 否 | 合同编号 | HT20260510123000EFGH5678 |
| data.contracts[].contractName | string | 否 | 合同名称，优先使用合同模板名称 | 嘉兴量子云板科技有限公司采购合同 |
| data.contracts[].contractStatus | string | 否 | 合同状态 | 待电子签署 |
| data.contracts[].contractStatusCode | integer(int32) | 否 | 合同状态码 | 2 |
| data.contracts[].receiptAddress | string | 否 | 回执地址 | 上海市浦东新区XXX路100号 |
| data.contracts[].receiptContact | string | 否 | 回执联系人 | 李四 |
| data.contracts[].receiptPhone | string | 否 | 回执联系电话 | 13800000000 |
| data.contracts[].signedAt | string | 否 | 合同签署时间 | 2026-05-10 12:30:00 |
| data.contracts[].currentFile | AppGpuOrderFileVO | 否 |  |  |
| data.contracts[].currentFile.id | integer(int64) | 否 | 文件ID | 1 |
| data.contracts[].currentFile.fileType | string | 否 | 文件类型 | 已签署合同 |
| data.contracts[].currentFile.fileTypeCode | string | 否 | 文件类型编码 | SIGNED_PDF |
| data.contracts[].currentFile.fileName | string | 否 | 文件名称 | HT20260510123000.pdf |
| data.contracts[].currentFile.fileUrl | string | 否 | 文件访问地址 | http://127.0.0.1:8080/storage/contracts/pdf/20260510/HT20260510123000.pdf |
| data.contracts[].currentFile.fileSize | integer(int64) | 否 | 文件大小，单位字节 | 102400 |
| data.contracts[].currentFile.fileSizeText | string | 否 | 文件大小展示文案 | 100 KB |
| data.contracts[].currentFile.latest | boolean | 否 | 是否当前最新文件 | True |
| data.contracts[].contractPost | AppGpuOrderContractPostVO | 否 |  |  |
| data.contracts[].contractPost.id | integer(int64) | 否 | 邮寄记录ID | 1 |
| data.contracts[].contractPost.postStatus | string | 否 | 邮寄状态 | 已邮寄待收件 |
| data.contracts[].contractPost.postStatusCode | integer(int32) | 否 | 邮寄状态码 | 2 |
| data.contracts[].contractPost.expressCompany | string | 否 | 快递公司 | 顺丰速运 |
| data.contracts[].contractPost.expressNo | string | 否 | 快递单号 | SF1234567890 |
| data.contracts[].contractPost.postedAt | string | 否 | 寄件时间 | 2026-05-10 18:30:00 |
| data.contracts[].contractPost.postReceiptFile | object | 否 | 寄件凭证文件原始值 |  |
| data.contracts[].contractPost.postReceiptFileUrl | string | 否 | 寄件凭证访问地址 | http://127.0.0.1:8080/storage/post-receipt.png |
| data.contracts[].contractPost.postRemark | string | 否 | 寄件备注 | 已按要求寄出 |
| data.contracts[].contractPost.receiveStatus | string | 否 | 收件状态 | 待收件 |
| data.contracts[].contractPost.receiveStatusCode | integer(int32) | 否 | 收件状态码 | 1 |
| data.contracts[].contractPost.receivedAt | string | 否 | 收件时间 | 2026-05-12 09:00:00 |
| data.contracts[].contractPost.receiveRemark | string | 否 | 收件备注 | 待管理员收件 |

### 获取订单详情
- 请求方式：`GET`
- 接口路径：`/api/app/order/detail`
- 鉴权：Bearer Token
- 接口说明：返回订单摘要、合同文件、支付凭证、回执地址、邮寄信息和审核记录。

#### Query / Path 参数
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| id | integer(int64) | 是 | 订单ID | 1 |

#### 请求体字段
无

#### 响应说明
- 响应描述：订单详情

#### 返回字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| code | integer(int32) | 否 | 业务状态码，1表示成功，0表示普通错误，400表示登录失效需要退出登录 | 1 |
| msg | string | 否 | 响应消息 | 操作成功 |
| data | AppGpuOrderDetailVO | 否 |  |  |
| data.orderId | integer(int64) | 否 | 订单ID | 1 |
| data.orderNo | string | 否 | 订单编号 | GPUO20260510123000ABCD1234 |
| data.displayStatus | string | 否 | 页面顶部统一展示状态 | 待电子签署 |
| data.displayStatusCode | integer(int32) | 否 | 页面顶部统一展示状态码 | 20 |
| data.displayStatusType | string | 否 | 页面顶部统一展示状态来源：PAYMENT CONTRACT ORDER | CONTRACT |
| data.orderStatus | string | 否 | 订单主状态 | 待付款处理 |
| data.orderStatusCode | integer(int32) | 否 | 订单主状态码 | 1 |
| data.paymentStatus | string | 否 | 支付状态 | 待支付 |
| data.paymentStatusCode | integer(int32) | 否 | 支付状态码 | 1 |
| data.contractStatus | string | 否 | 合同聚合状态 | 待电子签署 |
| data.contractStatusCode | integer(int32) | 否 | 合同聚合状态码 | 2 |
| data.paymentVoucher | AppGpuOrderPaymentVoucherVO | 否 |  |  |
| data.paymentVoucher.submitted | boolean | 否 | 是否已提交支付凭证 | True |
| data.paymentVoucher.reviewStatus | string | 否 | 审核状态 | 审核通过 |
| data.paymentVoucher.reviewStatusCode | integer(int32) | 否 | 审核状态码 | 5 |
| data.paymentVoucher.reviewComment | string | 否 | 支付驳回原因 | 支付凭证信息不清晰，请重新上传 |
| data.paymentVoucher.files | array<AppAttachmentFileVO> | 否 | 支付凭证图片列表 |  |
| data.paymentVoucher.files[].id | integer(int64) | 否 | 附件ID | 101 |
| data.paymentVoucher.files[].name | string | 否 | 文件名 | payment-1.png |
| data.paymentVoucher.files[].url | string | 否 | 文件访问地址 |  |
| data.paymentVoucher.files[].size | integer(int64) | 否 | 文件大小，单位字节 | 12345 |
| data.paymentVoucher.files[].sizeText | string | 否 | 文件大小展示文案 | 12 KB |
| data.paymentVoucher.files[].ext | string | 否 | 文件扩展名 | png |
| data.contracts | array<AppGpuOrderContractVO> | 否 | 订单合同列表 |  |
| data.contracts[].id | integer(int64) | 否 | 合同ID | 1 |
| data.contracts[].contractNo | string | 否 | 合同编号 | HT20260510123000EFGH5678 |
| data.contracts[].contractName | string | 否 | 合同名称，优先使用合同模板名称 | 嘉兴量子云板科技有限公司采购合同 |
| data.contracts[].contractStatus | string | 否 | 合同状态 | 待电子签署 |
| data.contracts[].contractStatusCode | integer(int32) | 否 | 合同状态码 | 2 |
| data.contracts[].receiptAddress | string | 否 | 回执地址 | 上海市浦东新区XXX路100号 |
| data.contracts[].receiptContact | string | 否 | 回执联系人 | 李四 |
| data.contracts[].receiptPhone | string | 否 | 回执联系电话 | 13800000000 |
| data.contracts[].signedAt | string | 否 | 合同签署时间 | 2026-05-10 12:30:00 |
| data.contracts[].currentFile | AppGpuOrderFileVO | 否 |  |  |
| data.contracts[].currentFile.id | integer(int64) | 否 | 文件ID | 1 |
| data.contracts[].currentFile.fileType | string | 否 | 文件类型 | 已签署合同 |
| data.contracts[].currentFile.fileTypeCode | string | 否 | 文件类型编码 | SIGNED_PDF |
| data.contracts[].currentFile.fileName | string | 否 | 文件名称 | HT20260510123000.pdf |
| data.contracts[].currentFile.fileUrl | string | 否 | 文件访问地址 | http://127.0.0.1:8080/storage/contracts/pdf/20260510/HT20260510123000.pdf |
| data.contracts[].currentFile.fileSize | integer(int64) | 否 | 文件大小，单位字节 | 102400 |
| data.contracts[].currentFile.fileSizeText | string | 否 | 文件大小展示文案 | 100 KB |
| data.contracts[].currentFile.latest | boolean | 否 | 是否当前最新文件 | True |
| data.contracts[].contractPost | AppGpuOrderContractPostVO | 否 |  |  |
| data.contracts[].contractPost.id | integer(int64) | 否 | 邮寄记录ID | 1 |
| data.contracts[].contractPost.postStatus | string | 否 | 邮寄状态 | 已邮寄待收件 |
| data.contracts[].contractPost.postStatusCode | integer(int32) | 否 | 邮寄状态码 | 2 |
| data.contracts[].contractPost.expressCompany | string | 否 | 快递公司 | 顺丰速运 |
| data.contracts[].contractPost.expressNo | string | 否 | 快递单号 | SF1234567890 |
| data.contracts[].contractPost.postedAt | string | 否 | 寄件时间 | 2026-05-10 18:30:00 |
| data.contracts[].contractPost.postReceiptFile | object | 否 | 寄件凭证文件原始值 |  |
| data.contracts[].contractPost.postReceiptFileUrl | string | 否 | 寄件凭证访问地址 | http://127.0.0.1:8080/storage/post-receipt.png |
| data.contracts[].contractPost.postRemark | string | 否 | 寄件备注 | 已按要求寄出 |
| data.contracts[].contractPost.receiveStatus | string | 否 | 收件状态 | 待收件 |
| data.contracts[].contractPost.receiveStatusCode | integer(int32) | 否 | 收件状态码 | 1 |
| data.contracts[].contractPost.receivedAt | string | 否 | 收件时间 | 2026-05-12 09:00:00 |
| data.contracts[].contractPost.receiveRemark | string | 否 | 收件备注 | 待管理员收件 |
| data.summary | AppGpuOrderSummaryVO | 否 |  |  |
| data.summary.productName | string | 否 | 资源配置 | H800/80G |
| data.summary.quantity | integer(int32) | 否 | 购买数量 | 1 |
| data.summary.payableAmount | string | 否 | 订单总额 | 100.59 |
| data.summary.payeeName | string | 否 | 收款方 | 嘉兴量宇云枢科技有限公司 |
| data.summary.payeeBankName | string | 否 | 收款方开户行 | 招商银行股份有限公司嘉兴分行 |
| data.summary.payeeBankAccount | string | 否 | 收款方账号 | 573902757810006 |
| data.summary.payeeAddress | string | 否 | 收款方地址 | 浙江省嘉兴市经济技术开发区长水街道嘉南美地1幢2602室 |
| data.actions | AppGpuOrderActionsVO | 否 |  |  |
| data.actions.canUploadPaymentVoucher | boolean | 否 | 是否允许上传或重新上传支付凭证 | True |
| data.actions.canSignContract | boolean | 否 | 是否存在可签署合同 | True |
| data.actions.canCancel | boolean | 否 | 是否允许取消订单 | True |

### 获取订单列表
- 请求方式：`GET`
- 接口路径：`/api/app/order/list`
- 鉴权：Bearer Token
- 接口说明：按列表页 Tab 状态分页获取当前经销商订单卡片数据。

#### Query / Path 参数
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| tab | string | 否 | 列表 Tab：ALL PAYING PAY_REVIEW CONTRACT_POST CONTRACT_REVIEW COMPLETED | CONTRACT_POST |
| page | integer(int64) | 否 | 页码 | 1 |
| limit | integer(int64) | 否 | 每页条数 | 10 |

#### 请求体字段
无

#### 响应说明
- 响应描述：订单分页结果

#### 返回字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| code | integer(int32) | 否 | 业务状态码，1表示成功，0表示普通错误，400表示登录失效需要退出登录 | 1 |
| msg | string | 否 | 响应消息 | 操作成功 |
| data | AppGpuOrderPageVO | 否 |  |  |
| data.list | array<AppGpuOrderListItemVO> | 否 | 当前页订单列表 |  |
| data.list[].orderId | integer(int64) | 否 | 订单ID | 1 |
| data.list[].orderNo | string | 否 | 订单编号 | GPUO20260510123000ABCD1234 |
| data.list[].displayStatus | string | 否 | 列表卡片统一展示状态 | 部分邮寄 |
| data.list[].displayStatusCode | integer(int32) | 否 | 列表卡片统一展示状态码 | 22 |
| data.list[].displayStatusType | string | 否 | 列表卡片统一展示状态来源：PAYMENT CONTRACT ORDER | CONTRACT |
| data.list[].productName | string | 否 | 商品名称 | H800/80GB |
| data.list[].productModel | string | 否 | 商品型号 | 80GB |
| data.list[].productImage | string | 否 | 商品图片地址 |  |
| data.list[].quantity | integer(int32) | 否 | 购买数量 | 2 |
| data.list[].payableAmount | string | 否 | 应付金额 | 265.23 |
| data.list[].contracts | array<AppGpuOrderListContractVO> | 否 | 订单合同列表 |  |
| data.list[].contracts[].contractId | integer(int64) | 否 | 合同ID | 1 |
| data.list[].contracts[].contractNo | string | 否 | 合同编号 | HT20260510123000EFGH5678 |
| data.list[].contracts[].contractName | string | 否 | 合同名称 | 销售合同.pdf |
| data.list[].contracts[].contractStatus | string | 否 | 合同流程状态 | 已签署待邮寄 |
| data.list[].contracts[].contractStatusCode | integer(int32) | 否 | 合同流程状态码 | 3 |
| data.list[].contracts[].fileName | string | 否 | 当前合同文件名 | 销售合同.pdf |
| data.list[].contracts[].fileUrl | string | 否 | 当前合同文件访问地址 |  |
| data.list[].contracts[].fileSize | integer(int64) | 否 | 当前合同文件大小，单位字节 | 3774873 |
| data.list[].contracts[].fileSizeText | string | 否 | 当前合同文件大小展示文案 | 3.6 MB |
| data.list[].contracts[].latest | boolean | 否 | 是否当前最新文件 | True |
| data.list[].contracts[].actions | AppGpuOrderListContractActionsVO | 否 |  |  |
| data.list[].contracts[].actions.canSign | boolean | 否 | 是否可电子签署 | False |
| data.list[].contracts[].actions.canPost | boolean | 否 | 是否可提交邮寄信息 | True |
| data.list[].contracts[].actions.canDownload | boolean | 否 | 是否可下载合同 | True |
| data.list[].contracts[].actions.canViewLogistics | boolean | 否 | 是否可查看物流 | False |
| data.list[].actions | AppGpuOrderListActionsVO | 否 |  |  |
| data.list[].actions.canViewDetail | boolean | 否 | 是否可查看详情 | True |
| data.list[].actions.canPostContract | boolean | 否 | 是否可前往邮寄 | True |
| data.list[].actions.canViewLogistics | boolean | 否 | 是否可查看物流 | True |
| data.current | integer(int64) | 否 | 当前页码 | 1 |
| data.pageSize | integer(int64) | 否 | 每页条数 | 10 |
| data.total | integer(int64) | 否 | 总记录数 | 20 |
| data.pages | integer(int64) | 否 | 总页数 | 2 |

### 提交支付凭证
- 请求方式：`POST`
- 接口路径：`/api/app/order/payment/submit`
- 鉴权：Bearer Token
- 接口说明：提交多张支付凭证图片后，订单进入支付资料已提交状态，等待后台审核。

#### Query / Path 参数
无

#### 请求体字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| orderId | integer(int64) | 是 | 订单ID | 1 |
| voucherFiles | object | 是 | 支付凭证图片数组，沿用上传组件返回结构 |  |

#### 响应说明
- 响应描述：提交结果

#### 返回字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| code | integer(int32) | 否 | 业务状态码，1表示成功，0表示普通错误，400表示登录失效需要退出登录 | 1 |
| msg | string | 否 | 响应消息 | 操作成功 |
| data | object | 否 | 响应数据 |  |


## App用户接口
经销商登录后的用户信息接口

### 获取当前登录用户信息
- 请求方式：`GET`
- 接口路径：`/api/app/user/info`
- 鉴权：Bearer Token
- 接口说明：登录成功后，通过 JWT 鉴权获取当前 dealers 用户信息。

#### Query / Path 参数
无

#### 请求体字段
无

#### 响应说明
- 响应描述：返回当前登录用户信息

#### 返回字段
| 字段 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| code | integer(int32) | 否 | 业务状态码，1表示成功，0表示普通错误，400表示登录失效需要退出登录 | 1 |
| msg | string | 否 | 响应消息 | 操作成功 |
| data | AppDealerVO | 否 |  |  |
| data.id | integer(int64) | 否 | 经销商ID | 1 |
| data.loginMobile | string | 否 | 登录手机号 | 13800138000 |
| data.companyName | string | 否 | 公司名称 | 杭州示例科技有限公司 |
| data.creditCode | string | 否 | 统一社会信用代码 | 91330100MA12345678 |
| data.legalPerson | string | 否 | 法人姓名 | 张三 |
| data.contactPhone | string | 否 | 联系电话 | 0571-88886666 |
| data.email | string | 否 | 邮箱 | dealer@example.com |
| data.address | string | 否 | 地址 | 浙江省杭州市西湖区文三路1号 |
| data.remark | string | 否 | 备注 | 重点合作经销商 |
| data.status | boolean | 否 | 状态，true为启用，false为禁用 | True |
| data.dealerLevelId | integer(int64) | 否 | 经销商等级ID | 2 |
| data.dealerLevelName | string | 否 | 经销商等级名称 | 金牌经销商 |



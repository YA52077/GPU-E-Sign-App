const { http } = uni.$u
import config from '@/common/config'

// 密码登录。
export const appPasswordLogin = (params, config = {}) => http.post('/api/app/auth/login', params, {
	...config,
	header: {
		'Content-Type': 'application/json',
		...(config.header || {})
	}
})

// 验证码登录。
export const appCodeLogin = (params, config = {}) => http.post('/api/app/auth/code-login', params, {
	...config,
	header: {
		'Content-Type': 'application/json',
		...(config.header || {})
	}
})

// 获取登录验证码。
export const appSendSmsCode = (params, config = {}) => http.post('/api/app/auth/sms-code', params, {
	...config,
	header: {
		'Content-Type': 'application/json',
		...(config.header || {})
	}
})

// 登录态下获取设置密码验证码。
export const appSendSetPasswordCode = (params = {}, config = {}) => http.post('/api/app/auth/set-password/sms-code', params, {
	...config,
	header: {
		'Content-Type': 'application/json',
		...(config.header || {})
	}
})

// 登录态下提交设置密码。
export const appSetPassword = (params, config = {}) => http.post('/api/app/auth/set-password', params, {
	...config,
	header: {
		'Content-Type': 'application/json',
		...(config.header || {})
	}
})

// 提交忘记密码请求。
export const appForgotPassword = (params, config = {}) => http.post('/api/app/auth/forgot-password', params, {
	...config,
	header: {
		'Content-Type': 'application/json',
		...(config.header || {})
	}
})

// 提交退出登录请求。
export const appForgotLogout = (params, config = {}) => http.post('/api/app/auth/logout', params, {
	...config,
	header: {
		'Content-Type': 'application/json',
		...(config.header || {})
	}
})

// 获取首页轮播图列表。
export const appFetchHomeBanners = (params = {}, config = {}) => http.get('/api/app/home/banners', {
	params,
	...config
})

// 获取首页轮播图详情。
export const appFetchHomeBannerDetail = (params, config = {}) => http.get('/api/app/home/banner/detail', {
	params,
	...config
})

// 获取 GPU 配置列表。
export const appFetchGpuConfigs = (params = {}, config = {}) => http.get('/api/app/gpu-configs', {
	params,
	...config
})

// 获取 GPU 配置详情。
export const appFetchGpuConfigDetail = (params, config = {}) => http.get('/api/app/gpu-config/detail', {
	params,
	...config
})

// 获取 GPU 订单价格试算。
export const appFetchOrderPriceTrial = (params, config = {}) => http.get('/api/app/order/price-trial', {
	params,
	...config
})

// 获取快递公司列表。
export const appFetchExpressCompanies = (params = {}, config = {}) => http.get('/api/app/express-companies', {
	params,
	...config
})

// 创建 GPU 订单。
export const appCreateGpuOrder = (params, config = {}) => http.post('/api/app/order/create', params, {
	...config,
	header: {
		'Content-Type': 'application/json',
		...(config.header || {})
	}
})

// 获取订单详情。
export const appFetchOrderDetail = (params, config = {}) => http.get('/api/app/order/detail', {
	params,
	...config
})

// 获取订单列表。
export const appFetchOrderList = (params = {}, config = {}) => http.get('/api/app/order/list', {
	params,
	...config
})


// 取消订单。
export const appCancelOrder = (params, config = {}) => http.post('/api/app/order/cancel', params, {
	...config,
	header: {
		'Content-Type': 'application/json',
		...(config.header || {})
	}
})

// 获取当前登录用户信息。
export const appFetchUserInfo = (params = {}, config = {}) => http.get('/api/app/user/info', {
	params,
	...config
})

// 获取当前登录用户印章列表。
export const appFetchDealerSealList = (params = {}, config = {}) => http.get('/api/app/dealer-seal/list', {
	params,
	...config
})

// 保存当前登录用户印章。
export const appSaveDealerSeal = (params, config = {}) => http.post('/api/app/dealer-seal/save', params, {
	...config,
	header: {
		'Content-Type': 'application/json',
		...(config.header || {})
	}
})

// 上传印章图片。
export const appUploadDealerSeal = (filePath) => {
	const baseUrl = config.baseUrl || ''
	const uploadUrl = process.env.UNI_PLATFORM === 'h5' ? '/api/app/dealer-seal/upload' : baseUrl + '/api/app/dealer-seal/upload'
	const token = uni.getStorageSync('token')
	return new Promise((resolve, reject) => {
		uni.uploadFile({
			url: uploadUrl,
			filePath,
			name: 'file',
			formData: {
				request_no: Date.now()
			},
			header: {
				Authorization: token ? `Bearer ${token}` : ''
			},
			success: (response) => {
				try {
					const result = JSON.parse(response.data || '{}')
					if (result.code === 1) {
						resolve(result.data || {})
						return
					}
					reject(result)
				} catch (error) {
					reject(error)
				}
			},
			fail: (error) => {
				reject(error)
			}
		})
	})
}

// 提交支付凭证。
export const appSubmitOrderPayment = (params, config = {}) => http.post('/api/app/order/payment/submit', params, {
	...config,
	header: {
		'Content-Type': 'application/json',
		...(config.header || {})
	}
})

// 上传支付凭证图片。
export const appUploadAppImage = (filePath) => {
	const baseUrl = config.baseUrl || ''
	const uploadUrl = process.env.UNI_PLATFORM === 'h5' ? '/api/app/upload/image' : baseUrl + '/api/app/upload/image'
	const token = uni.getStorageSync('token')
	return new Promise((resolve, reject) => {
		uni.uploadFile({
			url: uploadUrl,
			filePath,
			name: 'file',
			header: {
				Authorization: token ? `Bearer ${token}` : ''
			},
			success: (response) => {
				try {
					const result = JSON.parse(response.data || '{}')
					if (result.code === 1) {
						resolve(result.data || {})
						return
					}
					reject(result)
				} catch (error) {
					reject(error)
				}
			},
			fail: (error) => {
				reject(error)
			}
		})
	})
}

// 获取合同预览文件信息。
export const appFetchOrderContractView = (params, config = {}) => http.get('/api/app/order/contract/view', {
	params,
	...config
})

// 获取合同签署元数据。
export const appFetchOrderContractSignMeta = (params, config = {}) => http.get('/api/app/order/contract/sign-meta', {
	params,
	...config
})

// 提交合同签署。
export const appSubmitOrderContractSign = (params, config = {}) => http.post('/api/app/order/contract/sign', params, {
	...config,
	header: {
		'Content-Type': 'application/json',
		...(config.header || {})
	}
})

// 获取合同下载文件信息。
export const appDownloadOrderContract = (params, config = {}) => http.get('/api/app/order/contract/download', {
	params,
	...config
})

// 提交合同邮寄信息。
export const appSubmitOrderContractPost = (params, config = {}) => http.post('/api/app/order/contract/post', params, {
	...config,
	header: {
		'Content-Type': 'application/json',
		...(config.header || {})
	}
})

// 上传合同签字图片。
export const appUploadContractSignFile = (filePath) => {
	const baseUrl = config.baseUrl || ''
	const uploadUrl = process.env.UNI_PLATFORM === 'h5' ? '/api/app/dealer-seal/upload' : baseUrl + '/api/app/dealer-seal/upload'
	const token = uni.getStorageSync('token')
	return new Promise((resolve, reject) => {
		uni.uploadFile({
			url: uploadUrl,
			filePath,
			name: 'file',
			formData: {
				request_no: Date.now()
			},
			header: {
				Authorization: token ? `Bearer ${token}` : ''
			},
			success: (response) => {
				try {
					const result = JSON.parse(response.data || '{}')
					if (result.code === 1) {
						resolve(result.data || {})
						return
					}
					reject(result)
				} catch (error) {
					reject(error)
				}
			},
			fail: (error) => {
				reject(error)
			}
		})
	})
}

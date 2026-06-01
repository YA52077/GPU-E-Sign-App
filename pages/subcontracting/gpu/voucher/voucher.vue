<template>
	<view class="voucher-page">
		<scroll-view scroll-y class="voucher-scroll">
			<view class="voucher-content">
				<view class="page-header">
					<view class="page-header-left">
						<text class="page-title">确认订单与合同</text>
						<text class="page-subtitle">订单编号 #{{ orderDetail.orderNo }}</text>
					</view>
					<view class="step-line-group">
						<view class="step-line step-line-active"></view>
						<view class="step-line step-line-active"></view>
						<view class="step-line step-line-active"></view>
					</view>
				</view>

				<view class="voucher-card">
					<view class="card-head">
						<view class="card-icon-box">
							<image class="card-icon-image-s" src="../../../../static/img/xx.png" mode="aspectFit" />
						</view>
						<view class="card-text-block">
							<text class="card-title">支付凭证</text>
							<text class="card-subtitle">企业支付服务</text>
						</view>
					</view>

					<scroll-view scroll-x class="voucher-list-scroll" show-scrollbar="false">
						<view class="voucher-list">
							<view v-for="item in displayVoucherList" :key="item.localKey" class="voucher-item">
								<image class="voucher-image" :src="item.imageUrl" mode="aspectFill" />
								<view class="voucher-remove" @click.stop="handleRemoveVoucher(item.localKey)">×</view>
							</view>
							<view v-if="canUploadVoucher" class="voucher-item voucher-item-upload"
								:class="{ 'voucher-item-upload-disabled': isUploadingVoucher }"
								@click="handleAddVoucher">
								<text class="voucher-upload-icon">+</text>
							</view>
						</view>
					</scroll-view>
				</view>

				<view class="agreement-card">
					<view class="card-head">
						<view class="card-icon-box">
							<image class="card-icon-image" src="../../../../static/img/dp.png" mode="aspectFit" />
						</view>
						<view class="card-text-block">
							<text class="card-title">合同协议</text>
							<text class="card-subtitle">企业服务条款</text>
						</view>
					</view>

					<view class="agreement-list">
						<view v-for="item in contractFileList" :key="item.localKey" class="agreement-item"
							@click="handlePreviewContract(item)">
							<view class="agreement-left">
								<image class="agreement-icon" src="../../../../static/img/pdf.png" mode="aspectFit" />
								<view class="agreement-info">
									<text class="agreement-name">{{ item.fileName }}</text>
									<text class="agreement-meta">{{ item.fileSizeText }} · {{ item.metaText }}</text>
								</view>
							</view>
							<view class="agreement-tag" :class="getAgreementTagClass(item)">
								<image class="d-icon" :class="getAgreementIconClass(item)"
									:src="getAgreementIconSrc(item)" mode="aspectFit" />
								{{ item.statusText }}
							</view>
						</view>
					</view>

					<text class="agreement-tips">签署此文件即表示您同意关于 99.99%可用性和数据主权协议的条款和条件。</text>
				</view>

				<view class="order-card">
					<view class="card-head">
						<view class="card-icon-box">
							<image class="card-icon-image" src="../../../../static/img/fwq.png" mode="aspectFit" />
						</view>
						<view class="card-text-block">
							<text class="card-title">订单摘要</text>
							<text class="card-subtitle">{{ orderDetail.serviceText }}</text>
						</view>
					</view>

					<view class="info-row info-row-first">
						<text class="info-label">资源配置</text>
						<text class="info-value">{{ orderDetail.productName }}</text>
					</view>
					<view class="info-row">
						<text class="info-label">购买数量</text>
						<text class="info-value">{{ orderDetail.quantity }} 片</text>
					</view>
					<view class="info-row info-row-amount">
						<text class="info-label">订单总额</text>
						<view class="amount-value-row">
							<text class="amount-symbol">¥</text>
							<text class="amount-value">{{ orderDetail.amount }}</text>
						</view>
					</view>
					<view class="info-row">
						<text class="info-label">收款方</text>
						<text class="info-value">{{ orderDetail.payeeName }}</text>
					</view>
					<view class="info-row">
						<text class="info-label">收款方开户行</text>
						<text class="info-value">{{ orderDetail.bankName }}</text>
					</view>
					<view class="info-row">
						<text class="info-label">收款方账户</text>
						<text class="info-value">{{ orderDetail.bankAccount }}</text>
						<image class="copy-icon" src="../../../../static/img/copy.png" mode="aspectFit"
							@click="handleCopyBankAccount" />
					</view>
					<view class="info-row info-row-address">
						<text class="info-label">收款方地址</text>
						<text class="info-value info-value-multiline">{{ orderDetail.bankAddress }}</text>
					</view>
				</view>

				<text class="bottom-text">— 到底部了哦 —</text>
			</view>
		</scroll-view>

		<view class="bottom-bar">
			<view class="submit-btn" :class="{ 'submit-btn-disabled': !canSubmitVoucher || isSubmittingVoucher }"
				@click="handleSubmitVoucher">确认提交</view>
		</view>
	</view>
</template>

<script>
import {
	appFetchOrderDetail,
	appSubmitOrderPayment,
	appUploadAppImage
} from '../../../../common/api'

export default {
	data() {
		return {
			// 当前订单 id。
			orderId: '',
			// 页面展示用的订单摘要数据。
			orderDetail: {
				orderNo: '--',
				serviceText: '企业订阅服务',
				productName: '暂无资源配置',
				quantity: '0',
				amount: '0.00',
				payeeName: '暂无收款方',
				bankName: '暂无开户行',
				bankAccount: '暂无收款账户',
				bankAddress: '暂无收款地址'
			},
			// 页面展示用的合同文件列表。
			contractFileList: [],
			// 已存在的支付凭证列表。
			voucherList: [],
			// 本次新增待提交的支付凭证列表。
			pendingVoucherList: [],
			// 当前用于展示的支付凭证列表。
			displayVoucherList: [],
			// 合同状态轮询定时器。
			contractStatusPollTimer: null,
			// 是否正在加载支付凭证页数据。
			isLoadingVoucherDetail: false,
			// 是否正在选择支付凭证图片。
			isUploadingVoucher: false,
			// 是否正在提交支付凭证。
			isSubmittingVoucher: false,
			// 本地支付凭证序号种子。
			voucherLocalSeed: 0,
			// 是否允许上传支付凭证。
			canUploadVoucher: true,
			// 合同状态轮询定时器。
			contractStatusPollTimer: null
		}
	},
	computed: {
		// 当前是否允许提交支付凭证。
		canSubmitVoucher() {
			if (!this.canUploadVoucher || !this.orderId || !this.displayVoucherList.length) {
				return false
			}
			return this.displayVoucherList.every((item) => !!item.voucherFile)
		}
	},
	onLoad(options) {
		// 初始化支付凭证页参数。
		this.initVoucherPage(options)
	},
	onShow() {
		// 从签署页返回后刷新合同状态。
		if (!this.orderId) {
			return
		}
		this.loadVoucherDetail()
	},
	onHide() {
		// 页面隐藏时停止合同状态轮询。
		this.stopContractStatusPolling()
	},
	onUnload() {
		// 页面卸载时停止合同状态轮询。
		this.stopContractStatusPolling()
	},


	methods: {
		// 初始化支付凭证页数据。
		initVoucherPage(options) {
			this.orderId = (options && options.id) || ''
			this.loadVoucherDetail()
		},
		// 加载支付凭证页详情数据。
		async loadVoucherDetail(options = {}) {
			if (!this.orderId) {
				this.stopContractStatusPolling()
				this.updateDisplayVoucherList()
				return
			}
			const silent = !!options.silent
			if (!silent) {
				this.isLoadingVoucherDetail = true
			}
			try {
				const detail = await appFetchOrderDetail({
					id: this.orderId
				}, silent ? {
					custom: {
						loading: false
					}
				} : {})
				this.applyVoucherDetail(detail)
			} catch (error) {
				return
			} finally {
				if (!silent) {
					this.isLoadingVoucherDetail = false
				}
			}
		},
		// 应用接口返回的支付凭证页数据。
		applyVoucherDetail(detail) {
			const orderDetail = this.getOrderDetailData(detail)
			if (!orderDetail || typeof orderDetail !== 'object') {
				this.updateDisplayVoucherList()
				return
			}
			this.orderDetail = {
				orderNo: this.getOrderNo(orderDetail),
				serviceText: this.getServiceText(orderDetail),
				productName: this.getProductName(orderDetail),
				quantity: this.getQuantity(orderDetail),
				amount: this.getAmount(orderDetail),
				payeeName: this.getPayeeName(orderDetail),
				bankName: this.getBankName(orderDetail),
				bankAccount: this.getBankAccount(orderDetail),
				bankAddress: this.getBankAddress(orderDetail)
			}
			this.canUploadVoucher = this.getCanUploadVoucher(orderDetail)
			this.voucherList = this.getVoucherList(orderDetail)
			this.contractFileList = this.getContractFileList(orderDetail)
			this.updateDisplayVoucherList()
			this.syncContractStatusPolling()
		},
		// 获取订单详情主体。
		getOrderDetailData(detail) {
			if (detail && detail.data && typeof detail.data === 'object' && !Array.isArray(detail.data)) {
				return detail.data
			}
			return detail && typeof detail === 'object' ? detail : {}
		},
		// 获取订单编号。
		getOrderNo(detail) {
			return detail.orderNo || detail.order_no || detail.id || '--'
		},
		// 获取订单服务类型。
		getServiceText(detail) {
			return detail.serviceText || detail.productTypeName || detail.orderTypeName || '企业订阅服务'
		},
		// 获取资源配置名称。
		getProductName(detail) {
			const summary = (detail && detail.summary && typeof detail.summary === 'object') ? detail.summary : {}
			return summary.productName || detail.productName || detail.gpuName || detail.resourceName || detail.productConfigName || '暂无资源配置'
		},
		// 获取购买数量。
		getQuantity(detail) {
			const summary = (detail && detail.summary && typeof detail.summary === 'object') ? detail.summary : {}
			const quantity = summary.quantity ?? detail.quantity ?? detail.count ?? detail.buyQuantity ?? 0
			return String(Number(quantity) || 0)
		},
		// 获取订单总额。
		getAmount(detail) {
			const summary = (detail && detail.summary && typeof detail.summary === 'object') ? detail.summary : {}
			const amount = summary.payableAmount ?? detail.amount ?? detail.totalAmount ?? detail.payAmount ?? detail.payableAmountSnapshot ?? detail.amountSnapshot ?? 0
			return Number(amount).toFixed(2)
		},
		// 获取收款方。
		getPayeeName(detail) {
			const summary = (detail && detail.summary && typeof detail.summary === 'object') ? detail.summary : {}
			return summary.payeeName || detail.payeeName || detail.receiptName || detail.payee || '暂无收款方'
		},
		// 获取开户行。
		getBankName(detail) {
			const summary = (detail && detail.summary && typeof detail.summary === 'object') ? detail.summary : {}
			return summary.payeeBankName || detail.bankName || detail.receiptBankName || '暂无开户行'
		},
		// 获取收款账户。
		getBankAccount(detail) {
			const summary = (detail && detail.summary && typeof detail.summary === 'object') ? detail.summary : {}
			return summary.payeeBankAccount || detail.bankAccount || detail.receiptBankAccount || '暂无收款账户'
		},
		// 获取收款地址。
		getBankAddress(detail) {
			const summary = (detail && detail.summary && typeof detail.summary === 'object') ? detail.summary : {}
			return summary.payeeAddress || detail.bankAddress || detail.receiptAddress || detail.address || '暂无收款地址'
		},
		// 获取是否允许上传支付凭证。
		getCanUploadVoucher(detail) {
			const actions = (detail && detail.actions && typeof detail.actions === 'object') ? detail.actions : {}
			if (typeof actions.canUploadPaymentVoucher === 'boolean') {
				return actions.canUploadPaymentVoucher
			}
			return true
		},
		// 获取支付凭证列表。
		getVoucherList(detail) {
			const paymentVoucher = (detail && detail.paymentVoucher && typeof detail.paymentVoucher === 'object') ? detail.paymentVoucher : {}
			const files = Array.isArray(paymentVoucher.files) ? paymentVoucher.files : []
			return files.filter((file) => file && file.url).map((file, index) => ({
				localKey: 'saved-' + (file.id || index),
				imageUrl: file.url,
				fileName: file.name || ('支付凭证' + (index + 1)),
				voucherFile: file,
				isSaved: true
			}))
		},
		// 获取合同文件列表。
		getContractFileList(detail) {
			const contracts = Array.isArray(detail.contracts) ? detail.contracts : []
			return contracts.map((item, index) => {
				const currentFile = (item && item.currentFile && typeof item.currentFile === 'object') ? item.currentFile : {}
				const actions = (item && item.actions && typeof item.actions === 'object') ? item.actions : {}
				const contractId = item.contractId || item.id || ''
				const contractStatusCode = Number(item.contractStatusCode) || 0
				const canSign = typeof actions.canSignContract === 'boolean' ? actions.canSignContract : contractStatusCode === 2
				const fileUrl = currentFile.fileUrl || ''
				return {
					localKey: 'contract-' + (contractId || index),
					contractId,
					contractStatusCode,
					canSign,
					fileName: currentFile.fileName || item.contractName || item.contractNo || ('合同文件' + (index + 1) + '.pdf'),
					fileUrl,
					fileSizeText: currentFile.fileSizeText || this.formatFileSize(currentFile.fileSize || currentFile.size),
					metaText: currentFile.latest === false ? '--' : '最新',
					statusText: this.getContractStatusText({
						fileUrl,
						contractStatusCode,
						canSign
					})
				}
			})
		},
		// 获取合同状态文案。
		getContractStatusText(item) {
			if (this.isGeneratingContract(item)) {
				return '合同生成中'
			}
			return this.isPendingContract(item) ? '未签署' : '已签署'
		},
		// 判断合同是否生成中。
		isGeneratingContract(item) {
			if (!item || typeof item !== 'object') {
				return false
			}
			return !String(item.fileUrl || '').trim()
		},
		// 格式化文件大小。
		hasGeneratingContract() {
			return Array.isArray(this.contractFileList) && this.contractFileList.some((item) => this.isGeneratingContract(item))
		},
		// 同步合同状态轮询。
		syncContractStatusPolling() {
			if (this.hasGeneratingContract()) {
				this.startContractStatusPolling()
				return
			}
			this.stopContractStatusPolling()
		},
		// 启动合同状态轮询。
		startContractStatusPolling() {
			if (this.contractStatusPollTimer || !this.orderId) {
				return
			}
			this.contractStatusPollTimer = setInterval(() => {
				if (this.isLoadingVoucherDetail || !this.hasGeneratingContract()) {
					if (!this.hasGeneratingContract()) {
						this.stopContractStatusPolling()
					}
					return
				}
				this.loadVoucherDetail({
					silent: true
				})
			}, 3000)
		},
		// 停止合同状态轮询。
		stopContractStatusPolling() {
			if (!this.contractStatusPollTimer) {
				return
			}
			clearInterval(this.contractStatusPollTimer)
			this.contractStatusPollTimer = null
		},
		// 格式化文件大小。
		formatFileSize(size) {
			const fileSize = Number(size) || 0
			if (!fileSize) {
				return '--'
			}
			if (fileSize >= 1024 * 1024) {
				return (fileSize / 1024 / 1024).toFixed(1) + ' MB'
			}
			if (fileSize >= 1024) {
				return (fileSize / 1024).toFixed(1) + ' KB'
			}
			return fileSize + ' B'
		},
		// 更新当前展示的支付凭证列表。
		updateDisplayVoucherList() {
			this.displayVoucherList = [...this.voucherList, ...this.pendingVoucherList]
		},
		// 选择支付凭证图片。
		async handleAddVoucher() {
			if (this.isUploadingVoucher || !this.canUploadVoucher) {
				return
			}
			this.isUploadingVoucher = true
			try {
				const chooseResult = await this.chooseVoucherImage()
				const filePaths = this.getChooseImagePaths(chooseResult)
				if (!filePaths.length) {
					return
				}
				const newVoucherList = []
				for (const filePath of filePaths) {
					const uploadResult = await appUploadAppImage(filePath)
					if (!uploadResult || !uploadResult.url) {
						continue
					}
					newVoucherList.push({
						localKey: this.buildVoucherLocalKey(),
						imageUrl: uploadResult.url,
						fileName: uploadResult.name || '',
						isSaved: false,
						voucherFile: uploadResult
					})
				}
				if (!newVoucherList.length) {
					uni.showToast({
						title: '支付凭证上传失败',
						icon: 'none'
					})
					return
				}
				this.pendingVoucherList = [...this.pendingVoucherList, ...newVoucherList]
				this.updateDisplayVoucherList()
			} catch (error) {
				return
			} finally {
				this.isUploadingVoucher = false
			}
		},
		// 选择本地支付凭证图片。
		chooseVoucherImage() {
			return new Promise((resolve, reject) => {
				uni.chooseImage({
					count: 9,
					sizeType: ['compressed'],
					sourceType: ['album', 'camera'],
					success: (result) => {
						resolve(result)
					},
					fail: (error) => {
						reject(error)
					}
				})
			})
		},
		// 获取所选图片路径列表。
		getChooseImagePaths(result) {
			if (!result || !Array.isArray(result.tempFilePaths) || !result.tempFilePaths.length) {
				return []
			}
			return result.tempFilePaths
		},
		// 生成本地支付凭证标识。
		buildVoucherLocalKey() {
			this.voucherLocalSeed += 1
			return 'pending-' + this.voucherLocalSeed
		},
		// 删除指定支付凭证。
		handleRemoveVoucher(localKey) {
			this.pendingVoucherList = this.pendingVoucherList.filter((item) => item.localKey !== localKey)
			this.voucherList = this.voucherList.filter((item) => item.localKey !== localKey)
			this.updateDisplayVoucherList()
		},
		// 判断合同是否待签署。
		isPendingContract(item) {
			if (!item || typeof item !== 'object') {
				return false
			}
			if (this.isGeneratingContract(item)) {
				return false
			}
			if (typeof item.canSign === 'boolean') {
				return item.canSign
			}
			return Number(item.contractStatusCode) === 2
		},
		// 获取合同标签样式。
		getAgreementTagClass(item) {
			if (this.isGeneratingContract(item)) {
				return 'agreement-tag-generating'
			}
			return this.isPendingContract(item) ? 'agreement-tag-pending' : 'agreement-tag-completed'
		},
		// 获取合同图标样式。
		getAgreementIconClass(item) {
			if (this.isGeneratingContract(item)) {
				return 'd-icon-generating'
			}
			return this.isPendingContract(item) ? 'd-icon-pending' : 'd-icon-completed'
		},
		// 获取合同图标地址。
		getAgreementIconSrc(item) {
			if (this.isGeneratingContract(item)) {
				return '../../../../static/img/d-s.png'
			}
			return this.isPendingContract(item) ? '../../../../static/img/d.png' : '../../../../static/img/d-s.png'
		},
		// 预览合同文件。
		handlePreviewContract(item) {
			if (!item || !this.orderId || !item.contractId || this.isGeneratingContract(item)) {
				return
			}
			if (this.isPendingContract(item)) {
				this.$utils.openUrl(this.$routeMap.userHome.gpuDetail.contractMgreement.path + '?id=' + this.orderId + '&contractId=' + item.contractId)
				return
			}
			this.$utils.openUrl(this.$routeMap.userHome.gpuDetail.contractsMgreement.path + '?id=' + this.orderId + '&contractId=' + item.contractId)
		},
		// 获取待提交的支付凭证文件。
		handleCopyBankAccount() {
			const bankAccount = String(this.orderDetail.bankAccount || '').trim()
			if (!bankAccount || bankAccount === '暂无收款账户') {
				uni.showToast({
					title: '暂无可复制账号',
					icon: 'none'
				})
				return
			}
			uni.setClipboardData({
				data: bankAccount,
				success: () => {
					uni.showToast({
						title: '复制成功',
						icon: 'none'
					})
				}
			})
		},
		// 获取待提交的支付凭证文件。
		getSubmitVoucherFiles() {
			return this.displayVoucherList.map((item) => item.voucherFile).filter((item) => !!item)
		},
		// 处理确认提交点击。
		async handleSubmitVoucher() {
			if (this.isSubmittingVoucher) {
				return
			}
			if (!this.canUploadVoucher) {
				return
			}
			if (!this.orderId) {
				uni.showToast({
					title: '订单信息缺失',
					icon: 'none'
				})
				return
			}
			const voucherFiles = this.getSubmitVoucherFiles()
			if (!voucherFiles.length) {
				uni.showToast({
					title: '请先上传支付凭证',
					icon: 'none'
				})
				return
			}
			if (!this.canSubmitVoucher) {
				uni.showToast({
					title: '支付凭证上传中',
					icon: 'none'
				})
				return
			}
			this.isSubmittingVoucher = true
			try {
				await appSubmitOrderPayment({
					orderId: Number(this.orderId),
					voucherFiles
				})
				uni.showToast({
					title: '提交成功',
					icon: 'none'
				})
				setTimeout(() => {
					this.$utils.openUrlTo(this.$routeMap.userHome.gpuDetail.orderDetail.paymentVoucher.successOrder.path + '?id=' + this.orderId)
				}, 500)
			} catch (error) {
				console.log(error)
				return
			} finally {
				this.isSubmittingVoucher = false
			}
		}
	}
}
</script>

<style scoped>
page {
	background: #EAF2FF;
}

.voucher-page {
	height: 100vh;
	background: #EAF2FF;
}

.voucher-scroll {
	height: calc(100vh - 128rpx);
}

.voucher-content {
	padding: 22rpx 20rpx 176rpx;
	box-sizing: border-box;
}

.page-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
}

.page-header-left {
	display: flex;
	flex-direction: column;
}

.page-title {
	font-size: 46rpx;
	line-height: 58rpx;
	font-weight: 700;
	color: #2f3137;
}

.page-subtitle {
	margin-top: 10rpx;
	font-size: 24rpx;
	line-height: 32rpx;
	color: #a3acbb;
}

.step-line-group {
	display: flex;
	align-items: center;
	padding-top: 4rpx;
}

.step-line {
	width: 100rpx;
	height: 15rpx;
	margin-left: 12rpx;
	border-radius: 999rpx;
	background: #cfd5e3;
}

.step-line:first-child {
	margin-left: 0;
}

.step-line-active {
	background: #2f62f2;
}

.voucher-card,
.agreement-card,
.order-card {
	margin-top: 24rpx;
	padding: 20rpx 20rpx 18rpx;
	border-radius: 22rpx;
	background: #ffffff;
	box-shadow: 0 8rpx 26rpx rgba(31, 41, 55, 0.04);
}

.d-icon {
	width: 21.31rpx;
	height: 23.56rpx;
	margin-right: 6rpx;
	flex-shrink: 0;
}

.card-head {
	display: flex;
	align-items: center;
	padding-bottom: 30rpx;
	border-bottom: 1rpx solid #eef2f7;
}

.card-icon-box {
	width: 56rpx;
	height: 56rpx;
	border-radius: 12rpx;
	background: #F4F7FF;
	box-shadow: none;
	flex-shrink: 0;
	display: flex;
	align-items: center;
	justify-content: center;
}

.card-icon-image {
	width: 32rpx;
	height: 32rpx;
}

.card-icon-image-s {
	width: 100rpx;
	height: 100rpx;
}

.card-text-block {
	margin-left: 16rpx;
	display: flex;
	flex-direction: column;
}

.card-title {
	font-size: 34rpx;
	line-height: 40rpx;
	font-weight: 600;
	color: #2f3137;
}

.card-subtitle {
	margin-top: 2rpx;
	font-size: 24rpx;
	line-height: 30rpx;
	color: #b1b8c6;
}

.voucher-list-scroll {
	margin-top: 18rpx;
	white-space: nowrap;
}

.voucher-list {
	display: inline-flex;
	align-items: center;
	padding-top: 2rpx;
}

.voucher-item {
	position: relative;
	width: 188rpx;
	height: 188rpx;
	margin-right: 12rpx;
	border-radius: 8rpx;
	background: #f3f4f7;
	overflow: hidden;
	flex-shrink: 0;
}

.voucher-image {
	width: 100%;
	height: 100%;
}

.copy-icon {
	width: 24rpx;
	height: 24rpx;
	margin-left: 10rpx;
	flex-shrink: 0;
}

.voucher-remove {
	position: absolute;
	right: 8rpx;
	top: 8rpx;
	z-index: 2;
	width: 32rpx;
	height: 32rpx;
	border-radius: 4rpx;
	background: rgba(51, 51, 51, 0.75);
	font-size: 24rpx;
	line-height: 32rpx;
	text-align: center;
	color: #ffffff;
}

.voucher-item-upload {
	border: 2rpx dashed #d9deea;
	background: #f6f7fb;
	display: flex;
	align-items: center;
	justify-content: center;
}

.voucher-item-upload-disabled {
	opacity: 0.7;
}

.voucher-upload-icon {
	font-size: 62rpx;
	line-height: 62rpx;
	color: #aab1bf;
}

.agreement-list {
	margin-top: 18rpx;
}

.agreement-item {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 16rpx 16rpx;
	margin-top: 14rpx;
	border-radius: 16rpx;
	background: #f8f8fa;
	border: 1rpx solid #edf0f6;
}

.agreement-item:first-child {
	margin-top: 0;
}

.agreement-left {
	flex: 1;
	display: flex;
	align-items: center;
	min-width: 0;
}

.agreement-icon {
	width: 100rpx;
	height: 120rpx;
	flex-shrink: 0;
}

.agreement-info {
	margin-left: 14rpx;
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
}

.agreement-name {
	font-size: 28rpx;
	line-height: 36rpx;
	font-weight: 500;
	color: #2f3137;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.agreement-meta {
	margin-top: 4rpx;
	font-size: 24rpx;
	line-height: 30rpx;
	color: #9ea6b5;
}

.agreement-tag {
	margin-left: 14rpx;
	padding: 0 18rpx;
	height: 44rpx;
	border-radius: 22rpx;
	border: 1rpx solid transparent;
	font-size: 22rpx;
	line-height: 44rpx;
	flex-shrink: 0;
	display: flex;
	align-items: center;
	justify-content: center;
}

.agreement-tag-pending {
	background: rgba(255, 94, 94, 0.1);
	border-color: rgba(255, 106, 103, 0.18);
	color: #ff6a67;
}

.agreement-tag-generating {
	background: #f4f6fb;
	border-color: #d7ddea;
	color: #8d97aa;
}

.agreement-tag-completed {
	background: #f6f9ff;
	border-color: #b9d0ff;
	color: #5a8fff;
}

.d-icon-generating {
	opacity: 0.7;
}

.d-icon-pending {
	filter: none;
}


.agreement-tips {
	display: block;
	margin-top: 18rpx;
	font-size: 24rpx;
	line-height: 36rpx;
	color: #979ead;
}

.info-row {
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
	padding: 16rpx 0;
}

.info-row-first {
	padding-top: 18rpx;
}

.info-row-amount {
	align-items: center;
}

.info-row-address {
	padding-bottom: 4rpx;
}

.info-label {
	flex-shrink: 0;
	margin-right: 24rpx;
	font-size: 24rpx;
	line-height: 34rpx;
	color: #939dac;
}

.info-value {
	flex: 1;
	font-size: 28rpx;
	line-height: 36rpx;
	text-align: right;
	color: #2f3137;
	word-break: break-all;
}

.amount-value-row {
	display: flex;
	align-items: center;
}

.amount-symbol,
.amount-value {
	color: #ff5a58;
	font-weight: 700;
}

.amount-symbol {
	font-size: 22rpx;
	line-height: 30rpx;
}

.amount-value {
	margin-left: 4rpx;
	font-size: 42rpx;
	line-height: 48rpx;
}

.info-value-multiline {
	line-height: 38rpx;
}

.bottom-text {
	display: block;
	margin-top: 52rpx;
	font-size: 24rpx;
	line-height: 32rpx;
	text-align: center;
	color: #c0c6d2;
}

.bottom-bar {
	position: fixed;
	left: 0;
	right: 0;
	bottom: 0;
	z-index: 20;
	padding: 16rpx 20rpx 55rpx;
	background: #ffffff;
	box-shadow: 0 -8rpx 24rpx rgba(31, 41, 55, 0.06);
	box-sizing: border-box;
}

.submit-btn {
	height: 82rpx;
	border-radius: 18rpx;
	background: linear-gradient(90deg, #2f62e9 0%, #2b6cff 100%);
	box-shadow: 0 10rpx 20rpx rgba(50, 104, 244, 0.26);
	font-size: 30rpx;
	line-height: 82rpx;
	font-weight: 600;
	text-align: center;
	color: #ffffff;
}

.submit-btn-disabled {
	opacity: 0.7;
}
</style>

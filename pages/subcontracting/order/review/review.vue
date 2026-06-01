<template>
	<view class="review-page">
		<scroll-view scroll-y class="review-scroll" :style="{ height: scrollHeight }">
			<view class="review-content" :class="{ 'review-content-with-bottom': isReviewRejected }">
				<view v-if="showReviewStatusCard" class="review-status-card" :class="isReviewRejected ? 'review-status-card-rejected' : 'review-status-card-reviewing'"
					@click="handleReviewStatusAction">
					<view class="review-status-head">
						<view class="review-status-icon" :class="isReviewRejected ? 'review-status-icon-rejected' : 'review-status-icon-reviewing'">
							<image class="review-status-icon-image" :src="isReviewRejected ? '../../../../static/img/error.png' :'../../../../static/img/cg.png'" mode="aspectFit" />
						</view>
						<text class="review-status-title">{{ reviewStatusText }}</text>
					</view>
					<view v-if="isReviewRejected && rejectReason" class="review-status-reason">
						<text class="review-status-reason-label">驳回原因：</text>
						<text class="review-status-desc">{{ rejectReason }}</text>
					</view>
				</view>

				<view class="section-card voucher-card">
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
								<view v-if="showVoucherUploadEntry" class="voucher-delete-btn" @click.stop="handleRemoveVoucher(item.localKey)">×</view>
							</view>
							<view v-if="showVoucherUploadEntry" class="voucher-item voucher-item-upload" @click="handleOpenVoucherUpload">
								<text class="voucher-upload-icon">+</text>
							</view>
						</view>
					</scroll-view>
				</view>

				<view class="section-card agreement-card">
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
						<view v-for="item in contractList" :key="item.localKey" class="agreement-item" @click="handleContractClick(item)">
							<view class="agreement-left">
								<image class="agreement-icon" src="../../../../static/img/pdf.png" mode="aspectFit" />
								<view class="agreement-info">
									<text class="agreement-name">{{ item.fileName }}</text>
									<text class="agreement-meta">{{ item.fileSizeText }} · {{ item.metaText }}</text>
									<text class="agreement-status" :class="isPendingContract(item) ? 'agreement-status-pending' : 'agreement-status-signed'">{{ item.statusText }}</text>
								</view>
							</view>
							<view v-if="item.canDownload" class="agreement-download-btn" :class="{ 'agreement-download-btn-disabled': isDownloadingContract }"
								@click.stop="handleDownloadContract(item)">
								<image class="xiao-icon" src="../../../../static/img/download.png" mode="aspectFit" />
								下载
							</view>
						</view>
					</view>

					<text class="agreement-tips">签署此文件即表示您同意关于 99.99%可用性和数据主权协议的条款和条件。</text>
				</view>

				<view class="section-card order-card">
					<view class="card-head">
						<view class="card-icon-box">
							<image class="card-icon-image" src="../../../../static/img/fwq.png" mode="aspectFit" />
						</view>
						<view class="card-text-block">
							<text class="card-title">订单摘要</text>
							<text class="card-subtitle">企业订阅服务</text>
						</view>
					</view>

					<view class="info-row info-row-first">
						<text class="info-label">资源配置</text>
						<text class="info-value">{{ orderSummary.productName }}</text>
					</view>
					<view class="info-row">
						<text class="info-label">购买数量</text>
						<text class="info-value">{{ orderSummary.quantity }}片</text>
					</view>
					<view class="info-row info-row-amount">
						<text class="info-label">订单总额</text>
						<view class="amount-value-row">
							<text class="amount-symbol">¥</text>
							<text class="amount-value">{{ orderSummary.amount }}</text>
						</view>
					</view>
					<view class="info-row">
						<text class="info-label">收款方</text>
						<text class="info-value">{{ orderSummary.payeeName }}</text>
					</view>
					<view class="info-row">
						<text class="info-label">收款方开户行</text>
						<text class="info-value">{{ orderSummary.bankName }}</text>
					</view>
					<view class="info-row">
						<text class="info-label">收款方账户</text>
						<view class="copy-value-row" :class="{ 'copy-value-row-disabled': !canCopyBankAccount }" @click="handleCopyBankAccount">
							<text class="info-value copy-value-text">{{ orderSummary.bankAccount }}</text>
							<image class="copy-icon" src="../../../../static/img/copy.png" mode="aspectFit" />
						</view>
					</view>
					<view class="info-row info-row-address">
						<text class="info-label">收款方地址</text>
						<text class="info-value info-value-multiline">{{ orderSummary.bankAddress }}</text>
					</view>
				</view>

				<text class="bottom-text">— 到底了哦 —</text>
			</view>
		</scroll-view>

		<view v-if="isReviewRejected" class="bottom-bar">
			<view class="submit-btn" :class="{ 'submit-btn-disabled': !canSubmitVoucher || isSubmittingVoucher }" @click="handleSubmitVoucher">重新提交</view>
		</view>
	</view>
</template>

<script>
	import {
		appFetchOrderDetail,
		appDownloadOrderContract,
		appSubmitOrderPayment,
		appUploadAppImage
	} from '../../../../common/api'

	export default {
		data() {
			return {
				// 当前订单 id。
				orderId: '',
				// 当前是否正在加载审核详情。
				isLoadingReviewDetail: false,
				// 当前审核状态文案。
				reviewStatusText: '审核中',
				// 当前审核状态码。
				reviewStatusCode: 0,
				// 当前审核驳回原因。
				rejectReason: '',
				// 已存在的支付凭证列表。
				voucherList: [],
				// 本次新增待提交的支付凭证列表。
				pendingVoucherList: [],
				// 当前页面展示的支付凭证列表。
				displayVoucherList: [],
				// 当前合同列表。
				contractList: [],
				// 当前订单摘要。
				orderSummary: {
					productName: '暂无资源配置',
					quantity: '0',
					amount: '0.00',
					payeeName: '暂无收款方',
					bankName: '暂无开户行',
					bankAccount: '暂无收款账户',
					bankAddress: '暂无收款地址'
				},
				// 当前是否正在下载合同。
				isDownloadingContract: false,
				// 当前是否正在上传支付凭证。
				isUploadingVoucher: false,
				// 当前是否正在提交支付凭证。
				isSubmittingVoucher: false,
				// 支付凭证本地序号。
				voucherLocalSeed: 0,
				// 当前是否允许重新上传支付凭证。
				canUploadVoucher: true
			}
		},
		computed: {
			// 当前是否显示审核状态卡。
			showReviewStatusCard() {
				const reviewStatusCode = Number(this.reviewStatusCode)
				return reviewStatusCode === 3 || reviewStatusCode === 4
			},
			// 当前是否为审核驳回状态。
			isReviewRejected() {
				return Number(this.reviewStatusCode) === 4
			},
			// 当前是否显示重新上传入口。
			showVoucherUploadEntry() {
				return this.isReviewRejected && this.canUploadVoucher
			},
			// 当前滚动区域高度。
			scrollHeight() {
				return this.isReviewRejected ? 'calc(100vh - 153rpx)' : '100vh'
			},
			// 当前是否允许复制收款账户。
			canCopyBankAccount() {
				return !!this.orderSummary.bankAccount && this.orderSummary.bankAccount !== '暂无收款账户'
			},
			// 当前是否允许提交支付凭证。
			canSubmitVoucher() {
				if (!this.canUploadVoucher || !this.orderId || !this.displayVoucherList.length) {
					return false
				}
				return this.displayVoucherList.every((item) => !!item.voucherFile)
			}
		},
		onLoad(options) {
			// 初始化支付审核页参数。
			this.initReviewPage(options)
		},
		onShow() {
			// 从签署页或上传页返回后刷新审核状态。
			if (!this.orderId) {
				return
			}
			this.loadReviewDetail()
		},
		methods: {
			// 初始化支付审核页数据。
			initReviewPage(options) {
				this.orderId = (options && options.id) || ''
				this.loadReviewDetail()
			},
			// 加载支付审核详情。
			async loadReviewDetail() {
				if (!this.orderId) {
					this.updateDisplayVoucherList()
					return
				}
				this.isLoadingReviewDetail = true
				try {
					const detail = await appFetchOrderDetail({
						id: this.orderId
					})
					this.applyReviewDetail(detail)
				} catch (error) {
					return
				} finally {
					this.isLoadingReviewDetail = false
				}
			},
			// 应用支付审核详情数据。
			applyReviewDetail(detail) {
				if (!detail || typeof detail !== 'object') {
					this.updateDisplayVoucherList()
					return
				}
				const reviewStatusCode = this.getReviewStatusCode(detail)
				this.reviewStatusCode = reviewStatusCode
				this.reviewStatusText = this.getReviewStatusText(detail)
				this.rejectReason = reviewStatusCode === 4 ? this.getRejectReason(detail) : ''
				this.canUploadVoucher = this.getCanUploadVoucher(detail)
				this.voucherList = this.getVoucherList(detail)
				this.contractList = this.getContractList(detail)
				this.orderSummary = {
					productName: this.getProductName(detail),
					quantity: this.getQuantity(detail),
					amount: this.getAmount(detail),
					payeeName: this.getPayeeName(detail),
					bankName: this.getBankName(detail),
					bankAccount: this.getBankAccount(detail),
					bankAddress: this.getBankAddress(detail)
				}
				this.updateDisplayVoucherList()
			},
			// 获取支付审核状态码。
			getReviewStatusCode(detail) {
				const displayStatusCode = Number(detail && detail.displayStatusCode)
				if (displayStatusCode === 11) {
					return 3
				}
				if (displayStatusCode === 12) {
					return 4
				}
				if (displayStatusCode === 13 || displayStatusCode >= 20) {
					return 5
				}
				const paymentStatusCode = Number(detail && detail.paymentStatusCode)
				if (paymentStatusCode === 4) {
					return 4
				}
				if (paymentStatusCode === 5) {
					return 5
				}
				const actions = (detail && detail.actions && typeof detail.actions === 'object') ? detail.actions : {}
				if (actions.canUploadPaymentVoucher === true) {
					return 4
				}
				return 3
			},
			// 获取支付审核状态文案。
			getReviewStatusText(detail) {
				const reviewStatusCode = this.getReviewStatusCode(detail)
				return reviewStatusCode === 4 ? '审核驳回' : reviewStatusCode === 3 ? '审核中' : ''
			},
			// 获取审核驳回原因。
			getRejectReason(detail) {
				const paymentVoucher = (detail && detail.paymentVoucher && typeof detail.paymentVoucher === 'object') ? detail.paymentVoucher : {}
				const reasonList = [
					paymentVoucher.reviewComment,
					paymentVoucher.reviewRemark,
					paymentVoucher.rejectRemark,
					paymentVoucher.rejectReason,
					detail.reviewComment,
					detail.reviewRemark,
					detail.rejectRemark,
					detail.rejectReason
				]
				const matchedReason = reasonList.find((item) => !!String(item || '').trim())
				return matchedReason ? String(matchedReason).trim() : ''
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
			// 更新当前展示的支付凭证列表。
			updateDisplayVoucherList() {
				this.displayVoucherList = [...this.voucherList, ...this.pendingVoucherList]
			},
			// 处理审核状态卡点击。
			handleReviewStatusAction() {
				if (!this.isReviewRejected) {
					return
				}
				this.handleOpenVoucherUpload()
			},
			// 处理重新上传支付凭证。
			handleOpenVoucherUpload() {
				this.handleAddVoucher()
			},
			// 选择并上传支付凭证图片。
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
			// 获取待提交的支付凭证文件。
			getSubmitVoucherFiles() {
				return this.displayVoucherList.map((item) => item.voucherFile).filter((item) => !!item)
			},
			// 处理重新提交点击。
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
					return
				} finally {
					this.isSubmittingVoucher = false
				}
			},
			// 获取合同列表。
			getContractList(detail) {
				const contracts = Array.isArray(detail.contracts) ? detail.contracts : []
				return contracts.map((item, index) => {
					const currentFile = (item && item.currentFile && typeof item.currentFile === 'object') ? item.currentFile : {}
					const actions = (item && item.actions && typeof item.actions === 'object') ? item.actions : {}
					const contractId = item.contractId || item.id || ''
					const contractStatusCode = Number(item.contractStatusCode) || 0
					const fallbackFileUrl = currentFile.fileUrl || item.fileUrl || ''
					return {
						localKey: 'contract-' + (contractId || index),
						contractId,
						contractStatusCode,
						canSign: typeof actions.canSignContract === 'boolean' ? actions.canSignContract : contractStatusCode === 2,
						canDownload: typeof actions.canDownload === 'boolean' ? actions.canDownload : !!fallbackFileUrl,
						fileName: currentFile.fileName || item.fileName || item.contractName || item.contractNo || ('合同文件' + (index + 1) + '.pdf'),
						fileUrl: fallbackFileUrl,
						fileSizeText: currentFile.fileSizeText || item.fileSizeText || this.formatFileSize(currentFile.fileSize || currentFile.size || item.fileSize || item.size),
						metaText: currentFile.latest === false ? '--' : '最新',
						statusText: this.getContractStatusText({
							contractStatusCode,
							canSign: typeof actions.canSignContract === 'boolean' ? actions.canSignContract : contractStatusCode === 2
						})
					}
				})
			},
			// 获取合同状态文案。
			getContractStatusText(item) {
				return this.isPendingContract(item) ? '未签署' : '已签署'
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
			// 判断合同是否待签署。
			isPendingContract(item) {
				if (!item || typeof item !== 'object') {
					return false
				}
				if (typeof item.canSign === 'boolean') {
					return item.canSign
				}
				return Number(item.contractStatusCode) === 1 || Number(item.contractStatusCode) === 2 || Number(item.contractStatusCode) === 6
			},
			// 判断合同是否待签署。
			canOpenContractSign(item) {
				if (!item || !this.orderId || !item.contractId) {
					return false
				}
				if (typeof item.canSign === 'boolean') {
					return item.canSign
				}
				return Number(item.contractStatusCode) === 2
			},
			// 处理合同点击。
			handleContractClick(item) {
				if (!item || !this.orderId || !item.contractId) {
					return
				}
				if (this.canOpenContractSign(item)) {
					this.$utils.openUrl(this.$routeMap.userHome.gpuDetail.contractMgreement.path + '?id=' + this.orderId + '&contractId=' + item.contractId)
					return
				}
				this.$utils.openUrl(this.$routeMap.userHome.gpuDetail.contractsMgreement.path + '?id=' + this.orderId + '&contractId=' + item.contractId)
			},
			// 处理合同下载。
			async handleDownloadContract(item) {
				if (!item || !item.canDownload || this.isDownloadingContract) {
					return
				}
				this.isDownloadingContract = true
				try {
					let fileUrl = item.fileUrl || ''
					if (item.contractId) {
						const fileInfo = await appDownloadOrderContract({
							orderId: this.orderId,
							contractId: item.contractId
						})
						fileUrl = (fileInfo && fileInfo.fileUrl) || fileUrl
					}
					if (!fileUrl) {
						uni.showToast({
							title: '暂无合同下载',
							icon: 'none'
						})
						return
					}
					await this.downloadContractFile(fileUrl, item.fileName)
				} catch (error) {
					uni.showToast({
						title: '合同下载失败',
						icon: 'none'
					})
					return
				} finally {
					this.isDownloadingContract = false
				}
			},
			// 复制收款账户。
			handleCopyBankAccount() {
				if (!this.canCopyBankAccount) {
					return
				}
				uni.setClipboardData({
					data: String(this.orderSummary.bankAccount),
					success: () => {
						uni.showToast({
							title: '复制成功',
							icon: 'none'
						})
					}
				})
			},
			// 规范化合同文件地址。
			normalizeContractFileUrl(url) {
				if (!url || typeof url !== 'string') {
					return ''
				}
				if (process.env.UNI_PLATFORM !== 'h5') {
					return url
				}
				if (/^\/(api|storage)\//.test(url)) {
					return url
				}
				if (!/^https?:\/\//i.test(url)) {
					return url
				}
				try {
					const parsedUrl = new URL(url)
					if (/^\/(api|storage)\//.test(parsedUrl.pathname)) {
						return parsedUrl.pathname + (parsedUrl.search || '') + (parsedUrl.hash || '')
					}
				} catch (error) {
					return url
				}
				return url
			},
			// 判断是否为微信内置浏览器。
			isWechatBrowser() {
				if (process.env.UNI_PLATFORM !== 'h5') {
					return false
				}
				const userAgent = (window.navigator.userAgent || '').toLowerCase()
				return userAgent.includes('micromessenger')
			},
			// 触发 H5 文件预览。
			openH5File(fileUrl) {
				window.open(fileUrl, '_blank', 'noopener')
			},
			// 触发 H5 文件下载。
			triggerH5Download(fileUrl, fileName) {
				const link = document.createElement('a')
				link.href = fileUrl
				link.download = fileName || ''
				link.target = '_blank'
				link.rel = 'noopener'
				document.body.appendChild(link)
				link.click()
				document.body.removeChild(link)
			},
			// 下载合同文件。
			async downloadContractFile(fileUrl, fileName) {
				const normalizedFileUrl = this.normalizeContractFileUrl(fileUrl)
				if (!normalizedFileUrl) {
					throw new Error('empty file url')
				}
				if (process.env.UNI_PLATFORM === 'h5') {
					if (this.isWechatBrowser()) {
						this.openH5File(normalizedFileUrl)
						return
					}
					this.triggerH5Download(normalizedFileUrl, fileName)
					return
				}
				await new Promise((resolve, reject) => {
					uni.downloadFile({
						url: normalizedFileUrl,
						success: (result) => {
							if (result.statusCode && result.statusCode !== 200) {
								reject(result)
								return
							}
							const tempFilePath = result.tempFilePath || ''
							if (!tempFilePath) {
								reject(result)
								return
							}
							uni.openDocument({
								filePath: tempFilePath,
								showMenu: true,
								success: () => {
									resolve()
								},
								fail: (error) => {
									reject(error)
								}
							})
						},
						fail: (error) => {
							reject(error)
						}
					})
				})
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
			}
		}
	}
</script>

<style scoped>
	page {
		background: #EAF2FF;
	}

	.review-page {
		height: 100vh;
		background: #EAF2FF;
	}

	.review-scroll {
		height: 100vh;
	}

	.review-content {
		padding: 18rpx 20rpx 40rpx;
		box-sizing: border-box;
	}

	.review-content-with-bottom {
		padding-bottom: 168rpx;
	}

	.review-status-card,
	.section-card {
		border-radius: 22rpx;
		box-sizing: border-box;
	}

	.review-status-card {
		padding: 24rpx 24rpx;
		border: 2rpx solid transparent;
		border-radius: 20rpx;
	}

	.review-status-card-reviewing {
		background: #F2F7FF;
		border-color: #C6D9FF;
	}

	.review-status-card-rejected {
		background: #FFF2F1;
		border-color: #F7C6BF;
	}

	.review-status-head {
		display: flex;
		align-items: center;
		min-height: 44rpx;
	}

	.review-status-icon {
		width: 28rpx;
		height: 28rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		background: transparent;
		border-radius: 0;
	}

	.review-status-icon-reviewing {
		background: transparent;
	}

	.review-status-icon-rejected {
		background: transparent;
	}

	.review-status-icon-image {
		width: 28rpx;
		height: 28rpx;
		display: block;
		flex-shrink: 0;
	}

	.review-status-title {
		margin-left: 12rpx;
		font-size: 28rpx;
		line-height: 40rpx;
		font-weight: 600;
		color: #2F71FF;
	}

	.review-status-card-rejected .review-status-title {
		color: #FF5F57;
	}

	.review-status-reason {
		margin-top: 12rpx;
		display: flex;
		align-items: flex-start;
	}

	.review-status-reason-label,
	.review-status-desc {
		font-size: 24rpx;
		line-height: 36rpx;
		color: #FF5F57;
	}

	.review-status-reason-label {
		flex-shrink: 0;
	}

	.review-status-desc {
		flex: 1;
	}

	.section-card {
		margin-top: 18rpx;
		padding: 22rpx 20rpx 24rpx;
		background: #FFFFFF;
		box-shadow: 0 10rpx 30rpx rgba(31, 41, 55, 0.04);
	}

	.card-head {
		display: flex;
		align-items: center;
	}

	.card-icon-box {
		width: 56rpx;
		height: 56rpx;
		border-radius: 14rpx;
		background: #F4F7FF;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.card-icon-image,
	.card-icon-image-s {
		width: 34rpx;
		height: 34rpx;
	}

	.card-text-block {
		margin-left: 16rpx;
		display: flex;
		flex-direction: column;
	}

	.xiao-icon {
		width: 24rpx;
		height: 24rpx;
		/* margin-right: 8rpx; */
		vertical-align: middle;
		flex-shrink: 0;
	}

	.card-title {
		font-size: 34rpx;
		line-height: 46rpx;
		font-weight: 700;
		color: #2F3137;
	}

	.card-subtitle {
		margin-top: 2rpx;
		font-size: 24rpx;
		line-height: 34rpx;
		color: #9AA3B2;
	}

	.voucher-list-scroll {
		margin-top: 22rpx;
		white-space: nowrap;
	}

	.voucher-list {
		display: inline-flex;
		align-items: center;
		gap: 16rpx;
		padding-right: 4rpx;
	}

	.voucher-item {
		position: relative;
		width: 188rpx;
		height: 140rpx;
		border-radius: 16rpx;
		overflow: hidden;
		background: #F5F7FB;
		flex-shrink: 0;
	}

	.voucher-image {
		width: 100%;
		height: 100%;
		display: block;
	}

	.voucher-item-upload {
		border: 2rpx solid #E6EAF2;
		background: #FAFBFD;
		display: flex;
		align-items: center;
		justify-content: center;
	}


	.voucher-upload-icon {
		font-size: 54rpx;
		line-height: 54rpx;
		font-weight: 300;
		color: #AEB6C5;
	}

	.voucher-delete-btn {
		position: absolute;
		right: 8rpx;
		top: 8rpx;
		width: 36rpx;
		height: 36rpx;
		border-radius: 18rpx;
		background: rgba(0, 0, 0, 0.55);
		font-size: 28rpx;
		line-height: 36rpx;
		text-align: center;
		color: #FFFFFF;
		z-index: 2;
	}

	.agreement-list {
		margin-top: 22rpx;
	}

	.agreement-item {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 20rpx 18rpx;
		border-radius: 18rpx;
		background: #F7F9FC;
	}

	.agreement-item + .agreement-item {
		margin-top: 16rpx;
	}

	.agreement-left {
		min-width: 0;
		flex: 1;
		display: flex;
		align-items: center;
	}

	.agreement-icon {
		width: 50rpx;
		height: 50rpx;
		flex-shrink: 0;
	}

	.agreement-info {
		margin-left: 16rpx;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}

	.agreement-name {
		font-size: 28rpx;
		line-height: 38rpx;
		font-weight: 600;
		color: #2F3137;
		word-break: break-all;
	}

	.agreement-meta {
		margin-top: 6rpx;
		font-size: 24rpx;
		line-height: 34rpx;
		color: #9AA3B2;
	}

	.agreement-status {
		margin-top: 8rpx;
		font-size: 24rpx;
		line-height: 34rpx;
	}

	.agreement-status-pending {
		color: #E75D5A;
	}

	.agreement-status-signed {
		color: #2F71FF;
	}

	.agreement-download-btn {
		margin-left: 18rpx;
		min-width: 122rpx;
		height: 50rpx;
		padding: 0 18rpx;
		border-radius: 25rpx;
		border: 2rpx solid #C8D8FF;
		font-size: 24rpx;
		line-height: 46rpx;
		text-align: center;
		color: #2F71FF;
		background: #EEF4FF;
		box-sizing: border-box;
		flex-shrink: 0;
	}

	.agreement-download-btn-disabled {
		opacity: 0.6;
	}

	.agreement-tips {
		display: block;
		margin-top: 18rpx;
		font-size: 24rpx;
		line-height: 38rpx;
		color: #8F96A5;
	}

	.info-row {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		padding: 16rpx 0;
	}

	.info-row-first {
		margin-top: 18rpx;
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
		color: #939DAC;
	}

	.info-value {
		flex: 1;
		font-size: 28rpx;
		line-height: 38rpx;
		text-align: right;
		color: #2F3137;
		word-break: break-all;
	}

	.info-value-multiline {
		line-height: 38rpx;
	}

	.amount-value-row {
		display: flex;
		align-items: flex-end;
		justify-content: flex-end;
	}

	.amount-symbol {
		font-size: 24rpx;
		line-height: 32rpx;
		font-weight: 600;
		color: #FF5F57;
	}

	.amount-value {
		margin-left: 4rpx;
		font-size: 42rpx;
		line-height: 44rpx;
		font-weight: 700;
		color: #FF5F57;
	}

	.copy-value-row {
		flex: 1;
		display: flex;
		align-items: center;
		justify-content: flex-end;
	}

	.copy-value-row-disabled {
		opacity: 0.6;
	}

	.copy-value-text {
		flex: 0 1 auto;
	}

	.copy-icon {
		margin-left: 10rpx;
		width: 26rpx;
		height: 26rpx;
		flex-shrink: 0;
	}

	.bottom-text {
		display: block;
		margin-top: 34rpx;
		font-size: 24rpx;
		line-height: 32rpx;
		text-align: center;
		color: #C0C6D3;
	}

	.bottom-bar {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 20;
		padding: 16rpx 20rpx 55rpx;
		background: #FFFFFF;
		box-shadow: 0 -8rpx 24rpx rgba(31, 41, 55, 0.06);
		box-sizing: border-box;
	}

	.submit-btn {
		height: 82rpx;
		border-radius: 18rpx;
		background: linear-gradient(90deg, #2F62E9 0%, #2B6CFF 100%);
		box-shadow: 0 10rpx 20rpx rgba(50, 104, 244, 0.26);
		font-size: 30rpx;
		line-height: 82rpx;
		font-weight: 600;
		text-align: center;
		color: #FFFFFF;
	}

	.submit-btn-disabled {
		opacity: 0.6;
	}
</style>

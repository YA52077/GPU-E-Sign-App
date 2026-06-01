<template>
	<view class="success-order-page">
		<scroll-view scroll-y class="success-order-scroll">
			<view class="success-order-content">
				<view class="page-header">
					<u-icon name="arrow-left" color="#111" size="24" @click="handleBack"></u-icon>
					<text class="page-title">提交</text>
					<view class="page-back page-back-placeholder"></view>
				</view>
				<view v-if="downloadNoticeVisible" class="download-notice-bar">
					<view class="download-notice-icon">i</view>
					<text class="download-notice-text">下载完成，可前往个人中心-合同邮寄中进行邮寄</text>
				</view>

				<view class="success-panel">
					<view class="success-icon-wrap">
						<view class="success-icon-outer">
							<view class="success-icon-inner">
								<text class="success-icon-check">✓</text>
							</view>
						</view>
					</view>
					<text class="success-title">提交成功</text>
					<text class="success-desc">感谢您的支持，支付凭证审核中，</text>
					<text class="success-desc">可前往 <text class="success-link" @click="handleViewPaymentOrders">【个人中心-我的订单-支付审核】</text> 中查看结果。</text>
				</view>

				<view class="section-card order-card">
					<view class="card-head">
						<view class="card-icon-box">
							<image class="card-icon-image" src="../../../../static/img/fwq.png" mode="aspectFit" />
						</view>
						<view class="card-text-block">
							<text class="card-title">订单服务</text>
							<text class="card-subtitle">企业支付服务</text>
						</view>
					</view>

					<view class="info-row info-row-first">
						<text class="info-label">资源配置</text>
						<text class="info-value">{{ orderSummary.productName }}</text>
					</view>
					<view class="info-row">
						<text class="info-label">购买数量</text>
						<text class="info-value">{{ orderSummary.quantity }} 片</text>
					</view>
					<view class="info-row info-row-amount">
						<text class="info-label">订单总额</text>
						<view class="amount-value-row">
							<text class="amount-symbol">¥</text>
							<text class="amount-value">{{ orderSummary.amount }}</text>
						</view>
					</view>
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
						<view v-for="item in contractList" :key="item.localKey" class="agreement-item"
							:class="{ 'agreement-item-pending': canOpenContractSign(item) }" @click="handleContractClick(item)">
							<view class="agreement-top-row">
								<view class="agreement-left">
									<image class="agreement-icon" src="../../../../static/img/pdf.png" mode="aspectFit" />
									<view class="agreement-info">
										<text class="agreement-name">{{ item.fileName }}</text>
										<text class="agreement-meta">{{ getContractMetaText(item) }}</text>
									</view>
								</view>
								<view class="agreement-tag" :class="isPendingStatus(item) ? 'agreement-tag-pending' : 'agreement-tag-completed'">
									<image class="d-icon"
										:class="isPendingStatus(item) ? 'd-icon-pending' : 'd-icon-completed'"
										:src="isPendingStatus(item) ? '../../../../static/img/d.png' : '../../../../static/img/d-s.png'"
										mode="aspectFit" />
									{{ item.statusText }}
								</view>
							</view>
							<view class="agreement-action-row" v-if="showDownloadButton(item)">
								<view class="agreement-download-btn"
									:class="{ 'agreement-download-btn-disabled': !item.canDownload || isDownloadingContract }"
									@click.stop="handleDownloadContract(item)">下载</view>
							</view>
						</view>
					</view>

					<text class="agreement-tips">签署此文件即表示您同意关于 99.99%可用性和数据主权协议的条款和条件。</text>
				</view>
			</view>
		</scroll-view>
	</view>
</template>

<script>
	import {
		appFetchOrderDetail,
		appDownloadOrderContract
	} from '../../../../common/api'

	export default {
		data() {
			return {
				// 当前订单 id。
				orderId: '',
				// 页面订单摘要。
				orderSummary: {
					productName: '暂无资源配置',
					quantity: '0',
					amount: '0.00'
				},
				// 页面合同列表。
				contractList: [],
				// 是否正在加载详情。
				isLoadingDetail: false,
				// 是否正在下载合同。
				isDownloadingContract: false,
				// 是否显示下载完成提示。
				downloadNoticeVisible: false,
				// 下载提示隐藏定时器。
				downloadNoticeTimer: null
			}
		},
		onLoad(options) {
			// 初始化成功页数据。
			this.initSuccessOrderPage(options)
		},
		onShow() {
			// 从签署页返回后刷新成功页合同状态。
			if (!this.orderId) {
				return
			}
			this.loadSuccessOrderDetail()
		},
		onUnload() {
			// 清理下载提示定时器。
			this.clearDownloadNoticeTimer()
		},
		methods: {
			// 初始化成功页数据。
			initSuccessOrderPage(options) {
				this.orderId = (options && options.id) || ''
				this.loadSuccessOrderDetail()
			},
			// 加载成功页详情数据。
			async loadSuccessOrderDetail() {
				if (!this.orderId) {
					return
				}
				this.isLoadingDetail = true
				try {
					const detail = await appFetchOrderDetail({
						id: this.orderId
					})
					this.applySuccessOrderDetail(detail)
				} catch (error) {
					return
				} finally {
					this.isLoadingDetail = false
				}
			},
			// 应用成功页详情数据。
			applySuccessOrderDetail(detail) {
				if (!detail || typeof detail !== 'object') {
					return
				}
				this.orderSummary = {
					productName: this.getProductName(detail),
					quantity: this.getQuantity(detail),
					amount: this.getAmount(detail)
				}
				this.contractList = this.getContractList(detail)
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
			// 获取合同列表。
			getContractList(detail) {
				const contracts = Array.isArray(detail.contracts) ? detail.contracts : []
				return contracts.map((item, index) => {
					const currentFile = (item && item.currentFile && typeof item.currentFile === 'object') ? item.currentFile : {}
					const actions = (item && item.actions && typeof item.actions === 'object') ? item.actions : {}
					const contractId = item.contractId || item.id || ''
					const contractStatusCode = Number(item.contractStatusCode) || 0
					const canSign = typeof actions.canSignContract === 'boolean' ? actions.canSignContract : contractStatusCode === 2
					return {
						localKey: 'contract-' + (contractId || index),
						contractId,
						contractNo: item.contractNo || '',
						contractStatusCode,
						contractPost: (item && item.contractPost && typeof item.contractPost === 'object') ? item.contractPost : null,
						canSign,
						fileName: currentFile.fileName || item.contractName || item.contractNo || ('合同文件' + (index + 1) + '.pdf'),
						fileUrl: currentFile.fileUrl || '',
						fileSizeText: currentFile.fileSizeText || this.formatFileSize(currentFile.fileSize || currentFile.size),
						isLatest: currentFile.latest !== false,
						statusText: item.contractStatus || '待电子签署',
						canDownload: typeof actions.canDownload === 'boolean' ? actions.canDownload : !!currentFile.fileUrl
					}
				})
			},
			// 显示下载完成提示。
			showDownloadNotice() {
				this.clearDownloadNoticeTimer()
				this.downloadNoticeVisible = true
				this.downloadNoticeTimer = setTimeout(() => {
					this.downloadNoticeVisible = false
					this.downloadNoticeTimer = null
				}, 3000)
			},
			// 清理下载提示定时器。
			clearDownloadNoticeTimer() {
				if (!this.downloadNoticeTimer) {
					return
				}
				clearTimeout(this.downloadNoticeTimer)
				this.downloadNoticeTimer = null
			},
			// 获取合同附加信息文本。
			getContractMetaText(item) {
				const metaList = []
				if (item && item.fileSizeText) {
					metaList.push(item.fileSizeText)
				}
				if (item && item.isLatest) {
					metaList.push('最新')
				}
				return metaList.join(' · ') || '--'
			},
			// 判断是否为待处理合同状态。
			isPendingStatus(item) {
				if (!item || typeof item !== 'object') {
					return false
				}
				const contractStatusCode = Number(item.contractStatusCode) || 0
				return contractStatusCode === 1 || contractStatusCode === 2 || contractStatusCode === 6
			},
			// 判断是否可进入签署页。
			canOpenContractSign(item) {
				if (!item || typeof item !== 'object' || !this.orderId || !item.contractId) {
					return false
				}
				if (typeof item.canSign === 'boolean') {
					return item.canSign
				}
				return Number(item.contractStatusCode) === 2
			},
			// 判断是否显示下载按钮。
			showDownloadButton(item) {
				return !this.canOpenContractSign(item)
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
			},
			// 返回上一页。
			handleBack() {
				uni.switchTab({
					url: this.$routeMap.userHome.path
				})
			},
			// 查看支付审核订单。
			handleViewPaymentOrders() {
				this.$utils.openUrl(this.$routeMap.myOrder.path + '?tab=paid')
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
			// 处理下载合同。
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
					this.showDownloadNotice()
				} catch (error) {
					uni.showToast({
						title: '合同下载失败',
						icon: 'none'
					})
					return
				} finally {
					this.isDownloadingContract = false
				}
			}
		}
	}
</script>

<style scoped>
	page {
		background: #EAF2FF;
	}

	.success-order-page {
		height: 100vh;
		background: #EAF2FF;
	}

	.success-order-scroll {
		height: 100vh;
	}

	.success-order-content {
		padding: 18rpx 20rpx 40rpx;
		box-sizing: border-box;
	}

	.page-header {
		height: 88rpx;
		display: flex;
		align-items: center;
		justify-content: space-between;
		background: #EAF2FF;
	}

	.page-back {
		width: 44rpx;
		font-size: 44rpx;
		line-height: 44rpx;
		color: #2f3137;
		text-align: left;
		flex-shrink: 0;
	}

	.page-back-placeholder {
		opacity: 0;
	}

	.page-title {
		font-size: 38rpx;
		line-height: 54rpx;
		font-weight: 700;
		color: #2f3137;
	}


	.download-notice-bar {
		margin-bottom: 18rpx;
		padding: 0 24rpx;
		height: 72rpx;
		border-radius: 14rpx;
		background: linear-gradient(90deg, #2f71ff 0%, #3567f2 100%);
		box-shadow: 0 10rpx 22rpx rgba(47, 98, 242, 0.18);
		display: flex;
		align-items: center;
	}

	.download-notice-icon {
		width: 28rpx;
		height: 28rpx;
		border-radius: 50%;
		border: 2rpx solid rgba(255, 255, 255, 0.9);
		font-size: 18rpx;
		line-height: 24rpx;
		text-align: center;
		color: #ffffff;
		flex-shrink: 0;
	}

	.download-notice-text {
		margin-left: 12rpx;
		font-size: 22rpx;
		line-height: 30rpx;
		color: #ffffff;
	}

	.success-panel {
		padding: 22rpx 0 28rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.success-icon-wrap {
		display: flex;
		justify-content: center;
	}

	.success-icon-outer {
		width: 122rpx;
		height: 122rpx;
		border-radius: 50%;
		background: #ffffff;
		box-shadow: 0 8rpx 20rpx rgba(50, 104, 244, 0.12);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.success-icon-inner {
		width: 108rpx;
		height: 108rpx;
		border-radius: 50%;
		background: linear-gradient(180deg, #2f71ff 0%, #2f62e9 100%);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.success-icon-check {
		font-size: 54rpx;
		line-height: 54rpx;
		font-weight: 700;
		color: #ffffff;
	}

	.success-title {
		margin-top: 28rpx;
		font-size: 50rpx;
		line-height: 64rpx;
		font-weight: 700;
		color: #2f71ff;
	}

	.success-desc {
		margin-top: 8rpx;
		font-size: 24rpx;
		line-height: 36rpx;
		color: #8f97a7;
		text-align: center;
	}

	.success-link {
		color: #2f71ff;
	}

	.section-card {
		margin-top: 22rpx;
		padding: 22rpx 20rpx 24rpx;
		border-radius: 22rpx;
		background: #ffffff;
		box-shadow: 0 10rpx 30rpx rgba(31, 41, 55, 0.04);
	}

	.card-head {
		display: flex;
		align-items: center;
	}

	.card-icon-box {
		width: 62rpx;
		height: 62rpx;
		border-radius: 14rpx;
		background: #f4f7ff;
		box-shadow: 0 10rpx 20rpx rgba(47, 98, 242, 0.12);
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.card-icon-image {
		width: 40rpx;
		height: 40rpx;
	}

	.card-text-block {
		margin-left: 16rpx;
		display: flex;
		flex-direction: column;
	}

	.card-title {
		font-size: 36rpx;
		line-height: 48rpx;
		font-weight: 700;
		color: #2f3137;
	}

	.card-subtitle {
		margin-top: 4rpx;
		font-size: 24rpx;
		line-height: 32rpx;
		color: #a0a8b7;
	}

	.info-row {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		padding: 18rpx 0;
	}

	.info-row-first {
		margin-top: 14rpx;
		padding-top: 22rpx;
		border-top: 1rpx solid #eef2f7;
	}

	.info-row-amount {
		align-items: center;
		padding-bottom: 0;
	}

	.info-label {
		font-size: 24rpx;
		line-height: 34rpx;
		color: #939dac;
		flex-shrink: 0;
	}

	.info-value {
		flex: 1;
		margin-left: 20rpx;
		font-size: 28rpx;
		line-height: 36rpx;
		text-align: right;
		color: #2f3137;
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

	.agreement-list {
		margin-top: 18rpx;
	}

	.agreement-item {
		margin-top: 18rpx;
		padding: 18rpx 18rpx 16rpx;
		border-radius: 18rpx;
		background: #f8f9fc;
		border: 1rpx solid #edf0f6;
	}

	.agreement-item:first-child {
		margin-top: 0;
	}

	.agreement-item-pending {
		border-color: rgba(255, 106, 103, 0.35);
	}

	.agreement-top-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.agreement-left {
		flex: 1;
		display: flex;
		align-items: center;
		min-width: 0;
	}

	.agreement-icon {
		width: 92rpx;
		height: 110rpx;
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
		font-size: 30rpx;
		line-height: 40rpx;
		font-weight: 600;
		color: #2f3137;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.agreement-meta {
		margin-top: 6rpx;
		font-size: 24rpx;
		line-height: 30rpx;
		color: #9ea6b5;
	}

	.agreement-tag {
		margin-left: 12rpx;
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

	.agreement-tag-completed {
		background: #f6f9ff;
		border-color: #b9d0ff;
		color: #5a8fff;
	}

	.d-icon {
		width: 21.31rpx;
		height: 23.56rpx;
		margin-right: 6rpx;
		flex-shrink: 0;
	}

	.d-icon-pending {
		filter: none;
	}

	.d-icon-completed {
		filter: none;
	}

	.agreement-action-row {
		margin-top: 16rpx;
		display: flex;
		justify-content: flex-end;
	}

	.agreement-download-btn {
		width: 138rpx;
		height: 50rpx;
		border-radius: 25rpx;
		border: 1rpx solid #b9d0ff;
		background: #edf4ff;
		font-size: 24rpx;
		line-height: 50rpx;
		font-weight: 600;
		text-align: center;
		color: #5a8fff;
	}

	.agreement-download-btn-disabled {
		opacity: 0.45;
	}

	.agreement-tips {
		display: block;
		margin-top: 18rpx;
		font-size: 24rpx;
		line-height: 36rpx;
		color: #979ead;
	}
</style>

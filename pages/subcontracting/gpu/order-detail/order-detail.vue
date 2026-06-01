<template>
	<view class="order-detail-page">
		<scroll-view scroll-y class="order-detail-scroll">
			<view class="order-detail-content">
				<view class="page-header">
					<view class="page-header-left">
						<text class="page-title">确认订单与合同</text>
						<text class="page-subtitle">订单编号 #{{ orderDetail.orderNo }}</text>
					</view>
					<view class="step-line-group">
						<view class="step-line step-line-active"></view>
						<view class="step-line step-line-active"></view>
						<view class="step-line"></view>
					</view>
				</view>

				<view class="order-card">
					<view class="summary-head">
						<view class="summary-icon-box">
							<image class="summary-icon-image" src="../../../../static/img/fwq.png" mode="aspectFit" />
						</view>
						<view class="summary-text-block">
							<text class="summary-title">订单摘要</text>
							<text class="summary-subtitle">{{ orderDetail.serviceText }}</text>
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
						<view class="copy-value-row" :class="{ 'copy-value-row-disabled': !canCopyBankAccount }" @click="handleCopyBankAccount">
							<text class="info-value copy-value-text">{{ orderDetail.bankAccount }}</text>
							<image class="copy-icon" src="../../../../static/img/copy.png" mode="aspectFit" />
						</view>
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
			<view class="bottom-bar-inner">
				<view class="pay-tip-bar">
					<view class="pay-tip-icon-wrap">
						<image class="pay-tip-icon" src="../../../../static/img/i-s.png" mode="aspectFit" />
					</view>
					<text class="pay-tip-text">请完成对公转账后上传支付凭证</text>
				</view>
				<view class="bottom-action-row">
					<view class="cancel-btn" :class="{ 'cancel-btn-disabled': isCancellingOrder || !canCancelOrder }" @click="handleCancelOrder">取消订单</view>
					<view class="upload-btn" :class="{ 'upload-btn-disabled': !canUploadVoucher }" @click="handleUploadVoucher">上传支付凭证</view>
				</view>
			</view>
		</view>

		<view v-if="showCancelPopup" class="cancel-popup-mask">
			<view class="cancel-popup-card">
				<text class="cancel-popup-title">取消订单</text>
				<text class="cancel-popup-desc">您是否确定取消该订单？取消后不可恢复</text>
				<view class="cancel-popup-confirm" :class="{ 'cancel-popup-confirm-disabled': isCancellingOrder }" @click="confirmCancelOrder">确认</view>
				<view class="cancel-popup-cancel" @click="closeCancelPopup">取消</view>
			</view>
		</view>
	</view>
</template>

<script>
	import {
		appFetchOrderDetail,
		appCancelOrder
	} from '../../../../common/api'

	export default {
		data() {
			return {
				// 当前订单 id。
				orderId: '',
				// 页面展示用的订单详情数据。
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
				// 是否正在加载订单详情。
				isLoadingOrderDetail: false,
				// 是否正在取消订单。
				isCancellingOrder: false,
				// 是否显示取消订单弹层。
				showCancelPopup: false,
				// 是否允许取消订单。
				canCancelOrder: true,
				// 是否允许上传支付凭证。
				canUploadVoucher: true
			}
		},
		onLoad(options) {
			// 初始化订单详情数据。
			this.initOrderDetail(options)
		},
		computed: {
			// 当前是否允许复制收款账户。
			canCopyBankAccount() {
				return !!this.orderDetail.bankAccount && this.orderDetail.bankAccount !== '暂无收款账户'
			}
		},
		methods: {
			// 初始化订单详情数据。
			initOrderDetail(options) {
				this.orderId = (options && options.id) || ''
				this.loadOrderDetail()
			},
			// 加载订单详情。
			async loadOrderDetail() {
				if (!this.orderId) {
					return
				}
				this.isLoadingOrderDetail = true
				try {
					const detail = await appFetchOrderDetail({
						id: this.orderId
					})
					this.applyOrderDetail(detail)
				} catch (error) {
					return
				} finally {
					this.isLoadingOrderDetail = false
				}
			},
			// 应用接口返回的订单详情。
			applyOrderDetail(detail) {
				if (!detail || typeof detail !== 'object') {
					return
				}
				this.orderDetail = {
					orderNo: this.getOrderNo(detail),
					serviceText: this.getServiceText(detail),
					productName: this.getProductName(detail),
					quantity: this.getQuantity(detail),
					amount: this.getAmount(detail),
					payeeName: this.getPayeeName(detail),
					bankName: this.getBankName(detail),
					bankAccount: this.getBankAccount(detail),
					bankAddress: this.getBankAddress(detail)
				}
				this.canCancelOrder = this.getCanCancelOrder(detail)
				this.canUploadVoucher = this.getCanUploadVoucher(detail)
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
			// 获取是否允许取消订单。
			getCanCancelOrder(detail) {
				const actions = (detail && detail.actions && typeof detail.actions === 'object') ? detail.actions : {}
				if (typeof actions.canCancel === 'boolean') {
					return actions.canCancel
				}
				return true
			},
			// 获取是否允许上传支付凭证。
			getCanUploadVoucher(detail) {
				const actions = (detail && detail.actions && typeof detail.actions === 'object') ? detail.actions : {}
				if (typeof actions.canUploadPaymentVoucher === 'boolean') {
					return actions.canUploadPaymentVoucher
				}
				return true
			},
			// 复制收款账户。
			handleCopyBankAccount() {
				if (!this.canCopyBankAccount) {
					return
				}
				uni.setClipboardData({
					data: String(this.orderDetail.bankAccount),
					success: () => {
						uni.showToast({
							title: '复制成功',
							icon: 'none'
						})
					}
				})
			},
			// 打开取消订单弹层。
			handleCancelOrder() {
				if (this.isCancellingOrder || !this.canCancelOrder) {
					return
				}
				if (!this.orderId) {
					uni.showToast({
						title: '订单信息缺失',
						icon: 'none'
					})
					return
				}
				this.showCancelPopup = true
			},
			// 关闭取消订单弹层。
			closeCancelPopup() {
				if (this.isCancellingOrder) {
					return
				}
				this.showCancelPopup = false
			},
			// 确认取消订单。
			async confirmCancelOrder() {
				if (this.isCancellingOrder) {
					return
				}
				this.isCancellingOrder = true
				try {
					await appCancelOrder({
						orderId: this.orderId
					})
					this.showCancelPopup = false
					uni.showToast({
						title: '取消成功',
						icon: 'none'
					})
					setTimeout(() => {
						this.$utils.openUrlTo(this.$routeMap.myOrder.path)
					}, 800)
				} catch (error) {
					return
				} finally {
					this.isCancellingOrder = false
				}
			},
			// 处理上传支付凭证点击。
			handleUploadVoucher() {
				if (!this.canUploadVoucher || !this.orderId) {
					return
				}
				this.$utils.openUrl(this.$routeMap.userHome.gpuDetail.orderDetail.paymentVoucher.path + '?id=' + this.orderId)
			}
		}
	}
</script>

<style scoped>
	page {
		background: #EAF2FF;
	}

	.order-detail-page {
		height: 100vh;
		background: #EAF2FF;
	}

	.order-detail-scroll {
		height: calc(100vh - 182rpx);
	}

	.order-detail-content {
		padding: 22rpx 20rpx 250rpx;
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

	.order-card {
		margin-top: 24rpx;
		padding: 26rpx 24rpx 12rpx;
		border-radius: 22rpx;
		background: #ffffff;
		box-shadow: 0 8rpx 26rpx rgba(31, 41, 55, 0.04);
	}

	.summary-head {
		display: flex;
		align-items: center;
		padding-bottom: 20rpx;
		border-bottom: 1rpx solid #eef2f7;
	}

	.summary-icon-box {
		width: 62rpx;
		height: 62rpx;
		border-radius: 12rpx;
		background: #F4F7FF;
		box-shadow: 0 10rpx 20rpx rgba(47, 98, 242, 0.18);
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.summary-icon-image {
		width: 38rpx;
		height: 38rpx;
	}

	.summary-text-block {
		margin-left: 18rpx;
		display: flex;
		flex-direction: column;
	}

	.summary-title {
		font-size: 34rpx;
		line-height: 42rpx;
		font-weight: 600;
		color: #2f3137;
	}

	.summary-subtitle {
		margin-top: 4rpx;
		font-size: 24rpx;
		line-height: 32rpx;
		color: #b1b8c6;
	}

	.info-row {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		padding: 18rpx 0;
	}

	.info-row-first {
		padding-top: 22rpx;
	}

	.info-row-amount {
		align-items: center;
	}

	.info-row-address {
		align-items: flex-start;
		padding-bottom: 8rpx;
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

	.copy-value-row {
		flex: 1;
		display: flex;
		align-items: center;
		justify-content: flex-end;
	}

	.copy-value-row-disabled {
		opacity: 0.55;
	}

	.copy-value-text {
		flex: 0 1 auto;
	}

	.copy-icon {
		width: 24rpx;
		height: 24rpx;
		margin-left: 10rpx;
		flex-shrink: 0;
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
		background: #ffffff;
		box-shadow: 0 -8rpx 24rpx rgba(31, 41, 55, 0.06);
	}

	.bottom-bar-inner {
		padding: 12rpx 12rpx 18rpx;
		box-sizing: border-box;
	}

	.pay-tip-bar {
		height: 90rpx;
		padding: 0 12rpx;
		border-radius: 4rpx;
		background: #ffffff;
		box-sizing: border-box;
		display: flex;
		align-items: center;
	}

	.pay-tip-icon-wrap {
		width: 28rpx;
		height: 28rpx;
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.pay-tip-icon {
		width: 24rpx;
		height: 24rpx;
	}

	.pay-tip-text {
		margin-left: 8rpx;
		font-size: 22rpx;
		line-height: 30rpx;
		color: #F12C2C;
	}

	.bottom-action-row {
		margin-top: 12rpx;
		margin-bottom: 20rpx;
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.cancel-btn,
	.upload-btn {
		height: 76rpx;
		border-radius: 38rpx;
		font-size: 28rpx;
		line-height: 76rpx;
		font-weight: 500;
		text-align: center;
	}

	.cancel-btn {
		width: 236rpx;
		background: #f3f3f4;
		color: #7d838f;
	}

	.cancel-btn-disabled {
		opacity: 0.7;
	}

	.upload-btn {
		width: 446rpx;
		background: linear-gradient(90deg, #2f62e9 0%, #2b6cff 100%);
		box-shadow: 0 10rpx 20rpx rgba(50, 104, 244, 0.26);
		color: #ffffff;
	}

	.cancel-popup-mask {
		position: fixed;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		z-index: 60;
		background: rgba(0, 0, 0, 0.36);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 0 40rpx;
		box-sizing: border-box;
	}

	.cancel-popup-card {
		width: 100%;
		padding: 42rpx 32rpx 40rpx;
		border-radius: 22rpx;
		background: #ffffff;
		box-sizing: border-box;
	}

	.cancel-popup-title {
		display: block;
		font-size: 42rpx;
		line-height: 50rpx;
		font-weight: 600;
		text-align: center;
		color: #2f3137;
	}

	.cancel-popup-desc {
		display: block;
		margin-top: 22rpx;
		font-size: 26rpx;
		line-height: 38rpx;
		text-align: center;
		color: #9ca4b3;
	}

	.cancel-popup-confirm,
	.cancel-popup-cancel {
		height: 86rpx;
		margin-top: 28rpx;
		border-radius: 16rpx;
		font-size: 30rpx;
		line-height: 86rpx;
		font-weight: 500;
		text-align: center;
	}

	.cancel-popup-confirm {
		background: linear-gradient(90deg, #2f62e9 0%, #326bf3 100%);
		box-shadow: 0 10rpx 20rpx rgba(50, 104, 244, 0.22);
		color: #ffffff;
	}

	.cancel-popup-confirm-disabled {
		opacity: 0.7;
	}

	.cancel-popup-cancel {
		margin-top: 18rpx;
		border: 1rpx solid #d7dcea;
		background: #ffffff;
		color: #4573ee;
	}
</style>

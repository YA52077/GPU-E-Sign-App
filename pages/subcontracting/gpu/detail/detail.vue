<template>
	<view class="gpu-detail-page">
		<scroll-view scroll-y class="gpu-detail-scroll">
			<view class="gpu-detail-content">
				<view class="page-header">
					<view class="page-header-left">
						<text class="page-title">确认订单与合同</text>
						<text class="page-subtitle">订单编号 --</text>
					</view>
					<view class="step-line-group">
						<view class="step-line step-line-active"></view>
						<view class="step-line"></view>
						<view class="step-line"></view>
					</view>
				</view>

				<view class="gpu-card">
					<view class="gpu-card-top">
						<image class="gpu-image" :src="gpuDetail.image" mode="aspectFit" />
						<view class="gpu-main-info">
							<view class="gpu-tag-row">
								<text class="gpu-tag">GPU 算力</text>
								<view class="gpu-stock-row">
									<view class="gpu-stock-dot"></view>
									<text class="gpu-stock-text">可用数量：{{ gpuDetail.stock }}</text>
								</view>
							</view>
							<text class="gpu-title">{{ gpuDetail.title }} / {{ gpuDetail.subtitle }}</text>
							<!-- <text class="gpu-subtitle"></text> -->
						</view>
					</view>
					<view class="gpu-desc-block">
						<text class="gpu-desc-label">GPU介绍:</text>
						<text class="gpu-desc-text">{{ gpuDetail.desc }}</text>
					</view>
				</view>

				<view>
					<u-gap height="30"></u-gap>
					<text class="count-title">选择数量</text>
					<view class="count-card">

						<view class="count-row">
							<text class="count-label">购买数量（片）</text>
							<view class="count-action-row">
								<view class="count-btn" :class="{ 'count-btn-disabled': buyQuantity <= 1 }"
									@click="decreaseQuantity">－</view>
								<text class="count-value">{{ buyQuantity }}</text>
								<view class="count-btn" :class="{ 'count-btn-disabled': !canIncreaseQuantity }"
									@click="increaseQuantity">＋</view>
							</view>
						</view>
					</view>
				</view>

				<text class="bottom-text">— 到底部了哦 —</text>
			</view>
		</scroll-view>

		<view class="bottom-bar">
			<view class="bottom-bar-card">
				<view class="price-block">
					<text class="price-tip">费用说明</text>
					<view class="price-row">
						<text class="price-symbol">¥</text>
						<text class="price-value">{{ totalPriceText }}</text>
						<text v-if="originalTotalPriceText" class="price-original">¥{{ originalTotalPriceText }}</text>
					</view>
				</view>
				<view class="buy-btn" :class="{ 'buy-btn-disabled': !canBuy }" @click="handleBuyNow">立即购买</view>
			</view>
		</view>
	</view>
</template>

<script>
	import { appFetchGpuConfigDetail, appFetchOrderPriceTrial, appCreateGpuOrder } from '../../../../common/api'

	export default {
		data() {
			return {
				// 当前 GPU 配置 id。
				gpuId: '',
				// 页面展示用的 GPU 详情数据。
				gpuDetail: {
					title: 'GPU配置',
					subtitle: '-- / --',
					image: '../../../../static/img/gpu.png',
					desc: '暂无GPU介绍',
					price: '0.00',
					originalPrice: '',
					stock: 0
				},
				// 当前价格试算结果。
				priceTrial: {
					unitPrice: '0.00',
					totalAmount: '0.00',
					discountAmount: '0.00',
					payableAmount: '0.00'
				},
				// 当前购买数量。
				buyQuantity: 1,
				// 是否正在加载 GPU 详情。
				isLoadingGpuDetail: false,
				// 是否正在加载价格试算。
				isLoadingPriceTrial: false,
				// 当前价格试算请求序号。
				priceTrialRequestId: 0,
				// 是否正在创建订单。
				isCreatingOrder: false
			}
		},
		computed: {
			// 是否还能继续增加数量。
			canIncreaseQuantity() {
				const stock = Number(this.gpuDetail.stock) || 0
				if (!stock) {
					return false
				}
				return this.buyQuantity < stock
			},
			// 当前实付金额。
			totalPriceText() {
				return this.priceTrial.payableAmount || '0.00'
			},
			// 当前划线总价。
			originalTotalPriceText() {
				return this.priceTrial.totalAmount || ''
			},
			// 当前是否允许购买。
			canBuy() {
				return (Number(this.gpuDetail.stock) || 0) > 0 && !this.isCreatingOrder && !this.isLoadingPriceTrial
			}
		},
		onLoad(options) {
			// 初始化详情页数据。
			this.initGpuDetail(options)
		},
		methods: {
			// 初始化详情页数据。
			initGpuDetail(options) {
				this.gpuId = options.id || ''
				this.loadGpuDetail()
			},
			// 加载 GPU 详情。
			async loadGpuDetail() {
				if (!this.gpuId) {
					return
				}
				this.isLoadingGpuDetail = true
				try {
					const detail = await appFetchGpuConfigDetail({
						id: this.gpuId
					})
					this.applyGpuDetail(detail)
				} catch (error) {
					return
				} finally {
					this.isLoadingGpuDetail = false
				}
			},
			// 应用接口返回的详情数据。
			applyGpuDetail(detail) {
				if (!detail || typeof detail !== 'object') {
					return
				}
				this.gpuDetail = {
					title: this.getGpuTitle(detail),
					subtitle: this.getGpuSubtitle(detail),
					image: this.getGpuImage(detail),
					desc: this.getGpuDesc(detail),
					price: this.getGpuPrice(detail),
					originalPrice: this.getGpuOriginalPrice(detail),
					stock: this.getGpuStock(detail)
				}
				this.buyQuantity = 1
				this.loadPriceTrial()
			},
			// 获取 GPU 标题名称。
			getGpuTitle(detail) {
				return detail.name || detail.title || 'GPU配置'
			},
			// 获取 GPU 显存副标题。
			getGpuSubtitle(detail) {
				const memorySize = detail.memory_size || detail.memorySize || detail.spec || ''
				return memorySize ? memorySize : '-- / --'
			},
			// 获取 GPU 图片地址。
			getGpuImage(detail) {
				return detail.logo || detail.image || '../../../../static/img/gpu.png'
			},
			// 获取 GPU 简介文本。
			getGpuDesc(detail) {
				//console.log(detail)
				const desc = this.normalizeGpuDescText(detail.content || '')
				if (desc) {
					return desc
				}
				return this.normalizeGpuDescText(detail.content || '') || '暂无GPU介绍'
			},
			// 清洗 GPU 简介文本。
			normalizeGpuDescText(value) {
				return String(value || '')
					.replace(/<br\s*\/?>/gi, '\n')
					.replace(/<\/div>/gi, '\n')
					.replace(/<[^>]+>/g, ' ')
					.replace(/&nbsp;/gi, ' ')
					.replace(/&amp;/gi, '&')
					.replace(/\r/g, '')
					.replace(/\n{2,}/g, '\n')
					.replace(/[ \t]{2,}/g, ' ')
					.trim()
			},
			// 获取 GPU 价格文本。
			getGpuPrice(detail) {
				const price = detail.price || detail.salePrice || detail.amount || 0
				return Number(price).toFixed(2)
			},
			// 获取 GPU 划线价文本。
			getGpuOriginalPrice(detail) {
				const originalPrice = detail.originalPrice || detail.marketPrice || detail.linePrice || ''
				if (!originalPrice && originalPrice !== 0) {
					return ''
				}
				return '¥' + Number(originalPrice).toFixed(2)
			},
			// 获取 GPU 可用数量。
			getGpuStock(detail) {
				const stock = detail.stock ?? detail.availableStock ?? detail.quantity ?? 0
				return Number(stock) || 0
			},
			// 加载价格试算。
			async loadPriceTrial(quantity = this.buyQuantity) {
				if (!this.gpuId) {
					return
				}
				const trialQuantity = Number(quantity) || 0
				if (!trialQuantity) {
					return
				}
				const requestId = this.priceTrialRequestId + 1
				this.priceTrialRequestId = requestId
				this.isLoadingPriceTrial = true
				try {
					const result = await appFetchOrderPriceTrial({
						gpuConfigId: Number(this.gpuId),
						num: trialQuantity
					})
					if (requestId !== this.priceTrialRequestId) {
						return
					}
					const data = result && result.data && typeof result.data === 'object' ? result.data : (result && typeof result === 'object' ? result : {})
					this.priceTrial = {
						unitPrice: this.normalizeMoneyText(data.unitPrice),
						totalAmount: this.normalizeMoneyText(data.totalAmount),
						discountAmount: this.normalizeMoneyText(data.discountAmount),
						payableAmount: this.normalizeMoneyText(data.payableAmount)
					}
				} catch (error) {
					return
				} finally {
					if (requestId === this.priceTrialRequestId) {
						this.isLoadingPriceTrial = false
					}
				}
			},
			// 规范化金额文案。
			normalizeMoneyText(value) {
				return Number(value || 0).toFixed(2)
			},
			// 减少购买数量。
			decreaseQuantity() {
				if (this.buyQuantity <= 1 || this.isLoadingPriceTrial) {
					return
				}
				this.buyQuantity -= 1
				this.loadPriceTrial()
			},
			// 增加购买数量。
			increaseQuantity() {
				if (!this.canIncreaseQuantity || this.isLoadingPriceTrial) {
					return
				}
				this.buyQuantity += 1
				this.loadPriceTrial()
			},
			// 处理立即购买点击。
			async handleBuyNow() {
				if (this.isCreatingOrder) {
					return
				}
				if (!this.gpuId) {
					uni.showToast({
						title: '商品信息缺失',
						icon: 'none'
					})
					return
				}
				if (!this.canBuy) {
					uni.showToast({
						title: '当前暂无可用库存',
						icon: 'none'
					})
					return
				}
				const quantity = Number(this.buyQuantity) || 0
				if (!quantity) {
					uni.showToast({
						title: '请选择购买数量',
						icon: 'none'
					})
					return
				}
				this.isCreatingOrder = true
				try {
					const result = await appCreateGpuOrder({
						productId: Number(this.gpuId),
						quantity
					})
					const orderId = (result && result.orderId) || ''
					if (!orderId) {
						uni.showToast({
							title: '订单创建失败',
							icon: 'none'
						})
						return
					}
					this.$utils.openUrl(this.$routeMap.userHome.gpuDetail.orderDetail.path + '?id=' + orderId)
				} catch (error) {
					return
				} finally {
					this.isCreatingOrder = false
				}
			}
		}
	}
</script>

<style scoped>
	page {
		background: #EAF2FF;
	}

	.gpu-detail-page {
		/* height: 100vh; */
		background: #EAF2FF;
	}

	.gpu-detail-scroll {
		height: calc(100vh - 124rpx);
	}

	.gpu-detail-content {
		padding: 22rpx 20rpx 170rpx;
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
		margin-top: 15rpx;
		margin-bottom: 15rpx;
		font-size: 24rpx;
		line-height: 32rpx;
		color: #9aa2b2;
	}

	.step-line-group {
		display: flex;
		align-items: center;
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
		background: #3d73f6;
	}

	.gpu-card,
	.count-card {
		/* margin-top: 24rpx; */
		padding: 22rpx 22rpx 24rpx;
		border-radius: 22rpx;
		background: #ffffff;
		box-shadow: 0 8rpx 26rpx rgba(31, 41, 55, 0.04);
	}

	.gpu-card-top {
		display: flex;
		align-items: flex-start;
	}

	.gpu-image {
		width: 116rpx;
		height: 90rpx;
		flex-shrink: 0;
	}

	.gpu-main-info {
		margin-left: 20rpx;
		flex: 1;
	}

	.gpu-tag-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.gpu-tag {
		font-size: 24rpx;
		line-height: 32rpx;
		font-weight: 600;
		color: #4f84ff;
	}

	.gpu-stock-row {
		display: flex;
		align-items: center;
	}

	.gpu-stock-dot {
		width: 18rpx;
		height: 18rpx;
		border-radius: 50%;
		background: #31c76a;
	}

	.gpu-stock-text {
		margin-left: 8rpx;
		font-size: 24rpx;
		line-height: 30rpx;
		color: #768096;
	}

	.gpu-title {
		display: block;
		margin-top: 4rpx;
		font-size: 40rpx;
		line-height: 50rpx;
		font-weight: 700;
		color: #2f3137;
	}

	.gpu-subtitle {
		display: block;
		margin-top: 2rpx;
		font-size: 26rpx;
		line-height: 34rpx;
		font-weight: 600;
		color: #2f3137;
	}

	.gpu-desc-block {
		margin-top: 18rpx;
	}

	.gpu-desc-label {
		display: block;
		font-size: 24rpx;
		line-height: 34rpx;
		color: #4b5563;
	}

	.gpu-desc-text {
		display: block;
		margin-top: 12rpx;
		font-size: 24rpx;
		line-height: 36rpx;
		color: #5f6675;
	}

	.count-title {
		display: block;
		font-size: 28rpx;
		line-height: 38rpx;
		font-weight: 600;
		color: #4b5563;
		margin-bottom: 24rpx;
	}

	.count-row {
		/* margin-top: 24rpx; */
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.count-label {
		font-size: 26rpx;
		line-height: 34rpx;
		color: #666f80;
	}

	.count-action-row {
		display: flex;
		align-items: center;
	}

	.count-btn {
		width: 48rpx;
		height: 48rpx;
		font-size: 38rpx;
		line-height: 48rpx;
		text-align: center;
		color: #333333;
	}

	.count-btn-disabled {
		color: #c1c7d3;
	}

	.count-value {
		width: 64rpx;
		font-size: 28rpx;
		line-height: 36rpx;
		font-weight: 600;
		text-align: center;
		color: #2f3137;
	}

	.bottom-text {
		display: block;
		margin-top: 54rpx;
		font-size: 24rpx;
		line-height: 32rpx;
		text-align: center;
		color: #b5bbc8;
	}

	.bottom-bar {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 20;
		/* padding: 0 16rpx 20rpx; */
		box-sizing: border-box;
	}

	.bottom-bar-card {
		height: 180rpx;
		padding: 16rpx 20rpx 20rpx;
		box-sizing: border-box;
		/* border-radius: 26rpx 26rpx 0 0; */
		background: #ffffff;
		box-shadow: 0 -8rpx 24rpx rgba(31, 41, 55, 0.08);
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.price-block {
		display: flex;
		flex-direction: column;
	}

	.price-tip {
		font-size: 24rpx;
		line-height: 56rpx;
		color: #999999;
	}

	.price-row {
		margin-top: 6rpx;
		display: flex;
		align-items: flex-end;
	}

	.price-symbol,
	.price-value {
		color: #ff5a58;
		font-weight: bold;
	}

	.price-symbol {
		font-size: 30rpx;
		/* line-height: 34rpx; */
		font-weight: bold !important
	}

	.price-value {
		margin-left: 4rpx;
		font-size: 58rpx;
		line-height: 58rpx;
	}

	.price-original {
		margin-left: 12rpx;
		font-size: 22rpx;
		line-height: 30rpx;
		text-decoration: line-through;
		color: #c3c8d3;
	}

	.buy-btn {
		width: 240rpx;
		height: 78rpx;
		border-radius: 39rpx;
		background: linear-gradient(90deg, #2f62e9 0%, #3f79ff 100%);
		box-shadow: 0 10rpx 24rpx rgba(50, 104, 244, 0.22);
		font-size: 28rpx;
		line-height: 78rpx;
		font-weight: 600;
		text-align: center;
		color: #ffffff;
	}

	.buy-btn-disabled {
		opacity: 0.65;
	}
</style>

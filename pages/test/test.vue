<template>
	<view class="test-page">
		<view class="test-card">
			<text class="test-title">支付密码组件测试</text>
			<text class="test-desc">用于演示底部支付抽屉、密码输入、按钮下沉效果以及支付结果提示。</text>

			<view class="amount-card">
				<text class="amount-label">订单金额</text>
				<text class="amount-value">￥{{ amount }}</text>
				<text class="amount-subtitle">模拟订单：GPU 算力租赁服务</text>
			</view>

			<view class="mode-group">
				<view
					v-for="item in modeOptions"
					:key="item.key"
					class="mode-item"
					:class="activeMode === item.key ? 'mode-item-active' : ''"
					hover-class="mode-item-hover"
					hover-stay-time="100"
					@click="handleSelectMode(item.key)"
				>
					{{ item.label }}
				</view>
			</view>

			<view class="open-btn" hover-class="open-btn-hover" hover-stay-time="120" @click="openPaymentDrawer">
				打开支付抽屉
			</view>

			<view class="status-card">
				<text class="status-title">当前结果</text>
				<text class="status-text">{{ statusText }}</text>
			</view>
		</view>

		<payment-password-drawer
			:show.sync="showDrawer"
			:amount="amount"
			:mock-result="activeMode"
			pay-method-text="微信"
			@success="handlePaySuccess"
			@fail="handlePayFail"
			@close="handleDrawerClose"
		/>
	</view>
</template>

<script>
	import PaymentPasswordDrawer from '../../components/payment-password-drawer/payment-password-drawer.vue'

	export default {
		components: {
			PaymentPasswordDrawer
		},
		data() {
			return {
				showDrawer: false,
				amount: '100.60',
				activeMode: 'random',
				statusText: '尚未开始支付，请先打开抽屉进行测试。',
				modeOptions: [
					{ key: 'success', label: '模拟成功' },
					{ key: 'fail', label: '模拟失败' },
					{ key: 'random', label: '随机结果' }
				]
			}
		},
		methods: {
			// 选择当前测试模式。
			handleSelectMode(mode) {
				this.activeMode = mode
				this.statusText = '当前模式：' + this.modeOptions.find((item) => item.key === mode).label + '，可点击下方按钮开始测试。'
			},
			// 打开支付密码抽屉。
			openPaymentDrawer() {
				this.showDrawer = true
			},
			// 处理支付成功结果。
			handlePaySuccess(payload) {
				this.statusText = '支付成功，金额 ' + payload.amount + ' 已完成处理。'
			},
			// 处理支付失败结果。
			handlePayFail(payload) {
				this.statusText = '支付失败，请重新输入支付密码后重试。测试金额：' + payload.amount
			},
			// 处理抽屉关闭事件。
			handleDrawerClose() {
				if (!this.statusText) {
					this.statusText = '支付抽屉已关闭。'
				}
			}
		}
	}
</script>

<style scoped>
	page {
		background: #f3f6fb;
	}

	.test-page {
		min-height: 100vh;
		padding: 24rpx;
		box-sizing: border-box;
		background: #f3f6fb;
	}

	.test-card {
		padding: 28rpx;
		border-radius: 24rpx;
		background: #ffffff;
		box-shadow: 0 10rpx 30rpx rgba(31, 41, 55, 0.05);
	}

	.test-title {
		display: block;
		font-size: 38rpx;
		line-height: 46rpx;
		font-weight: 700;
		color: #20232a;
	}

	.test-desc {
		display: block;
		margin-top: 14rpx;
		font-size: 26rpx;
		line-height: 38rpx;
		color: #7b8494;
	}

	.amount-card {
		margin-top: 28rpx;
		padding: 28rpx 24rpx;
		border-radius: 22rpx;
		background: linear-gradient(180deg, #eef4ff 0%, #f6f9ff 100%);
	}

	.amount-label {
		display: block;
		font-size: 24rpx;
		line-height: 32rpx;
		color: #7b8494;
	}

	.amount-value {
		display: block;
		margin-top: 12rpx;
		font-size: 58rpx;
		line-height: 66rpx;
		font-weight: 700;
		color: #ff4d4f;
	}

	.amount-subtitle {
		display: block;
		margin-top: 10rpx;
		font-size: 24rpx;
		line-height: 32rpx;
		color: #8d95a4;
	}

	.mode-group {
		margin-top: 28rpx;
		display: flex;
		flex-wrap: wrap;
		gap: 16rpx;
	}

	.mode-item {
		padding: 0 28rpx;
		height: 68rpx;
		border-radius: 18rpx;
		background: #f3f6fb;
		font-size: 26rpx;
		line-height: 68rpx;
		color: #5f6572;
		transition: transform 0.12s ease, box-shadow 0.12s ease, background-color 0.12s ease;
	}

	.mode-item-active {
		background: #3168f4;
		box-shadow: 0 10rpx 20rpx rgba(49, 104, 244, 0.16);
		color: #ffffff;
	}

	.mode-item-hover {
		transform: translateY(4rpx);
		box-shadow: 0 4rpx 8rpx rgba(49, 104, 244, 0.1);
	}

	.open-btn {
		margin-top: 32rpx;
		height: 86rpx;
		border-radius: 20rpx;
		background: linear-gradient(180deg, #3b73f6 0%, #2f62e9 100%);
		box-shadow: 0 12rpx 24rpx rgba(51, 103, 240, 0.2);
		font-size: 30rpx;
		line-height: 86rpx;
		font-weight: 600;
		text-align: center;
		color: #ffffff;
		transition: transform 0.12s ease, box-shadow 0.12s ease;
	}

	.open-btn-hover {
		transform: translateY(4rpx);
		box-shadow: 0 5rpx 10rpx rgba(51, 103, 240, 0.12);
	}

	.status-card {
		margin-top: 28rpx;
		padding: 24rpx;
		border-radius: 20rpx;
		background: #f8fafc;
	}

	.status-title {
		display: block;
		font-size: 26rpx;
		line-height: 34rpx;
		font-weight: 600;
		color: #2f3137;
	}

	.status-text {
		display: block;
		margin-top: 10rpx;
		font-size: 24rpx;
		line-height: 34rpx;
		color: #7b8494;
	}
</style>

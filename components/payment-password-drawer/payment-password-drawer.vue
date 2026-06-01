<template>
	<u-popup
		:show="show"
		mode="bottom"
		:round="24"
		:overlay-opacity="0.38"
		:safe-area-inset-bottom="true"
		:close-on-click-overlay="!isSubmitting"
		@close="handlePopupClose"
	>
		<view class="payment-drawer">
			<view class="drawer-header">
				<text class="drawer-title">请输入密码</text>
				<view class="drawer-close" hover-class="pressable-hover" hover-stay-time="120" @click="handleClose">
					<image class="drawer-close-icon" src="../../static/img/close.png" mode="aspectFit" />
				</view>
			</view>

			<text class="amount-text">￥{{ amount }}</text>

			<view class="pay-method-row">
				<text class="pay-method-label">支付方式</text>
				<view class="pay-method-value">
					<image class="pay-method-icon" src="../../static/img/wechat.png" mode="aspectFit" />
					<text class="pay-method-text">{{ payMethodText }}</text>
					<image class="pay-method-icon" src="../../static/img/all.png" mode="aspectFit" style="width: 20rpx;height: 20rpx;"/>
				</view>
			</view>

			<view class="password-box">
				<view v-for="(item, index) in 6" :key="index" class="password-cell">
					<view v-if="passwordList[index]" class="password-dot"></view>
				</view>
			</view>

			<view class="security-row">
				<image class="security-icon" src="../../static/img/safety.png" mode="aspectFit" />
				<text class="security-text">账户安全保护中</text>
			</view>

			<view class="keyboard-wrap">
				<view v-for="row in keyboardRows" :key="row.join('-')" class="keyboard-row">
					<view
						v-for="key in row"
						:key="key"
						class="keyboard-key"
						:class="getKeyClass(key)"
						hover-class="keyboard-key-hover"
						hover-stay-time="80"
						@click="handleKeyTap(key)"
					>
						<template v-if="key === 'delete'">
							<image class="keyboard-delete-icon" src="../../static/img/delete.png" mode="aspectFit" />
						</template>
						<template v-else-if="key !== 'empty'">
							<text class="keyboard-key-text">{{ key }}</text>
						</template>
					</view>
				</view>
			</view>
		</view>

		<view v-if="showResultPopup" class="result-mask" @click="closeResultPopup">
			<view class="result-popup" @click.stop>
				<view class="result-icon-wrap" :class="resultType === 'success' ? 'result-icon-success' : 'result-icon-fail'">
					<image class="result-icon" :src="resultIcon" mode="aspectFit" />
				</view>
				<text class="result-title">{{ resultTitle }}</text>
				<text class="result-desc">{{ resultText }}</text>
				<view
					v-if="resultType === 'success'"
					class="result-confirm-btn"
					hover-class="pressable-hover"
					hover-stay-time="120"
					@click="closeResultPopup"
				>
					完成
				</view>
				<view v-else class="result-action-group">
					<view class="result-secondary-btn" hover-class="pressable-hover" hover-stay-time="120" @click="closeResultPopup">
						关闭
					</view>
					<view class="result-primary-btn" hover-class="pressable-hover" hover-stay-time="120" @click="retryPay">
						重新输入
					</view>
				</view>
			</view>
		</view>
	</u-popup>
</template>

<script>
	export default {
		name: 'PaymentPasswordDrawer',
		props: {
			show: {
				type: Boolean,
				default: false
			},
			amount: {
				type: String,
				default: 0
			},
			payMethodText: {
				type: String,
				default: '微信'
			},
			mockResult: {
				type: String,
				default: 'random'
			}
		},
		data() {
			return {
				passwordList: [],
				isSubmitting: false,
				showResultPopup: false,
				resultType: 'success',
				resultText: '',
				keyboardRows: [
					['1', '2', '3'],
					['4', '5', '6'],
					['7', '8', '9'],
					['empty', '0', 'delete']
				]
			}
		},
		computed: {
			resultTitle() {
				return this.resultType === 'success' ? '支付成功' : '支付失败'
			},
			resultIcon() {
				return this.resultType === 'success' ? '../../static/img/ok.png' : '../../static/img/i.png'
			}
		},
		watch: {
			show(value) {
				if (value) {
					this.resetDrawerState()
				}
			}
		},
		methods: {
			// 重置抽屉内部输入和结果状态。
			resetDrawerState() {
				this.passwordList = []
				this.isSubmitting = false
				this.showResultPopup = false
				this.resultType = 'success'
				this.resultText = ''
			},
			// 获取键盘按键的样式类。
			getKeyClass(key) {
				if (key === 'empty') {
					return 'keyboard-key-empty'
				}
				if (key === 'delete') {
					return 'keyboard-key-delete'
				}
				return ''
			},
			// 处理数字键盘点击。
			handleKeyTap(key) {
				if (!this.show || this.isSubmitting || this.showResultPopup || key === 'empty') {
					return
				}
				if (key === 'delete') {
					this.passwordList.pop()
					this.$emit('change', this.passwordList.join(''))
					return
				}
				if (this.passwordList.length >= 6) {
					return
				}
				this.passwordList.push(key)
				this.$emit('change', this.passwordList.join(''))
				if (this.passwordList.length === 6) {
					this.submitPay()
				}
			},
			// 模拟提交支付并展示结果提示。
			submitPay() {
				this.isSubmitting = true
				setTimeout(() => {
					const result = this.resolveMockResult()
					this.isSubmitting = false
					this.resultType = result
					this.resultText = result === 'success' ? '订单款项已处理完成，请留意后续状态更新。' : '支付未完成，请核对支付密码后重新尝试。'
					this.showResultPopup = true
					if (result === 'success') {
						this.$emit('success', {
							password: this.passwordList.join(''),
							amount: this.amount
						})
						return
					}
					this.$emit('fail', {
						password: this.passwordList.join(''),
						amount: this.amount
					})
				}, 600)
			},
			// 解析当前测试场景应返回的支付结果。
			resolveMockResult() {
				if (this.mockResult === 'success' || this.mockResult === 'fail') {
					return this.mockResult
				}
				return Math.random() > 0.5 ? 'success' : 'fail'
			},
			// 点击关闭按钮时关闭抽屉。
			handleClose() {
				if (this.isSubmitting) {
					return
				}
				this.resetDrawerState()
				this.$emit('update:show', false)
				this.$emit('close')
			},
			// 处理弹层组件的关闭回调。
			handlePopupClose() {
				if (this.isSubmitting) {
					return
				}
				this.handleClose()
			},
			// 关闭支付结果提示层。
			closeResultPopup() {
				this.showResultPopup = false
				if (this.resultType === 'success') {
					this.handleClose()
					return
				}
			},
			// 支付失败后重置输入并重新尝试。
			retryPay() {
				this.showResultPopup = false
				this.passwordList = []
				this.$emit('change', '')
			}
		}
	}
</script>

<style scoped>
	.payment-drawer {
		padding: 28rpx 24rpx 22rpx;
		background: #ffffff;
	}

	.drawer-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.drawer-title {
		font-size: 34rpx;
		line-height: 42rpx;
		font-weight: 700;
		color: #20232a;
	}

	.drawer-close {
		width: 56rpx;
		height: 56rpx;
		border-radius: 18rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.drawer-close-icon {
		width: 26rpx;
		height: 26rpx;
	}

	.amount-text {
		display: block;
		margin-top: 32rpx;
		font-size: 68rpx;
		line-height: 76rpx;
		font-weight: 700;
		text-align: center;
		color: #ff4d4f;
	}

	.pay-method-row {
		margin-top: 34rpx;
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.pay-method-label {
		font-size: 28rpx;
		line-height: 36rpx;
		color: #5f6572;
	}

	.pay-method-value {
		display: flex;
		align-items: center;
	}

	.pay-method-icon {
		width: 30rpx;
		height: 30rpx;
		border-radius: 50%;
	}

	.pay-method-text {
		margin-left: 10rpx;
		font-size: 28rpx;
		line-height: 36rpx;
		color: #4b515d;
	}

	.pay-method-arrow {
		margin-left: 8rpx;
		font-size: 28rpx;
		line-height: 28rpx;
		color: #9ba3b2;
	}

	.password-box {
		margin-top: 28rpx;
		display: flex;
		gap: 12rpx;
	}

	.password-cell {
		flex: 1;
		height: 86rpx;
		border-radius: 14rpx;
		background: #eef4ff;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.password-dot {
		width: 14rpx;
		height: 14rpx;
		border-radius: 50%;
		background: #2f3137;
	}

	.security-row {
		margin-top: 22rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.security-icon {
		width: 24rpx;
		height: 24rpx;
	}

	.security-text {
		margin-left: 10rpx;
		font-size: 24rpx;
		line-height: 32rpx;
		color: #6b7280;
	}

	.keyboard-wrap {
		margin-top: 34rpx;
	}

	.keyboard-row {
		display: flex;
		gap: 16rpx;
		margin-top: 16rpx;
	}

	.keyboard-row:first-child {
		margin-top: 0;
	}

	.keyboard-key {
		flex: 1;
		height: 88rpx;
		border-radius: 14rpx;
		background: #eef4ff;
		box-shadow: 0 8rpx 18rpx rgba(59, 115, 246, 0.08);
		display: flex;
		align-items: center;
		justify-content: center;
		transition: transform 0.12s ease, box-shadow 0.12s ease, background-color 0.12s ease;
	}

	.keyboard-key-text {
		font-size: 28rpx;
		line-height: 36rpx;
		font-weight: 600;
		color: #2f3137;
	}

	.keyboard-key-empty {
		background: transparent;
		box-shadow: none;
	}

	.keyboard-key-delete {
		background: #f3f6fb;
	}

	.keyboard-delete-icon {
		width: 38rpx;
		height: 38rpx;
		opacity: 0.72;
	}

	.keyboard-key-hover,
	.pressable-hover {
		transform: translateY(4rpx);
		box-shadow: 0 3rpx 8rpx rgba(59, 115, 246, 0.08);
	}

	.result-mask {
		position: fixed;
		left: 0;
		top: 0;
		z-index: 10090;
		width: 100%;
		height: 100%;
		background: rgba(17, 24, 39, 0.34);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 0 48rpx;
		box-sizing: border-box;
	}

	.result-popup {
		width: 100%;
		padding: 50rpx 34rpx 32rpx;
		border-radius: 28rpx;
		background: #ffffff;
		box-sizing: border-box;
	}

	.result-icon-wrap {
		width: 112rpx;
		height: 112rpx;
		margin: 0 auto;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.result-icon-success {
		background: #e6f7ed;
	}

	.result-icon-fail {
		background: #fff1f1;
	}

	.result-icon {
		width: 50rpx;
		height: 50rpx;
	}

	.result-title {
		display: block;
		margin-top: 28rpx;
		font-size: 38rpx;
		line-height: 46rpx;
		font-weight: 700;
		text-align: center;
		color: #2f3137;
	}

	.result-desc {
		display: block;
		margin-top: 16rpx;
		font-size: 26rpx;
		line-height: 36rpx;
		text-align: center;
		color: #8d95a4;
	}

	.result-confirm-btn,
	.result-secondary-btn,
	.result-primary-btn {
		height: 84rpx;
		border-radius: 18rpx;
		font-size: 30rpx;
		line-height: 84rpx;
		text-align: center;
		transition: transform 0.12s ease, box-shadow 0.12s ease;
	}

	.result-confirm-btn {
		margin-top: 32rpx;
		background: linear-gradient(180deg, #3b73f6 0%, #2f62e9 100%);
		box-shadow: 0 10rpx 22rpx rgba(51, 103, 240, 0.2);
		color: #ffffff;
	}

	.result-action-group {
		margin-top: 32rpx;
		display: flex;
		gap: 18rpx;
	}

	.result-secondary-btn,
	.result-primary-btn {
		flex: 1;
	}

	.result-secondary-btn {
		border: 2rpx solid #e2e8f0;
		background: #ffffff;
		color: #5f6572;
	}

	.result-primary-btn {
		background: linear-gradient(180deg, #ff6769 0%, #ff4d4f 100%);
		box-shadow: 0 10rpx 22rpx rgba(255, 77, 79, 0.18);
		color: #ffffff;
	}
</style>

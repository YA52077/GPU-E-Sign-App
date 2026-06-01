<template>
	<view class="up-mobile-page">
		<view class="form-card" style="margin-bottom: 30rpx;">
			<view class="current-mobile-row">
				<view>
					<text class="section-label">当前绑定手机</text>
					<text class="current-mobile">+86 126****4512</text>
				</view>
				<view class="verified-chip">
					<image class="verified-chip-icon" src="../../../static/img/renzheng-o.png" mode="aspectFit" />
					<text class="verified-chip-text">已认证</text>
				</view>
			</view>
		</view>

		<view class="form-card">
			<view class="form-item">
				<text class="section-label">新手机号</text>
				<view class="input-wrap">
					<image class="input-icon" src="../../../static/img/youxiang.png" mode="aspectFit" />
					<input
						v-model="form.mobile"
						class="input"
						type="number"
						maxlength="11"
						placeholder="请输入您的新手机号"
						placeholder-class="input-placeholder"
					/>
				</view>
			</view>

			<view class="form-item form-item-code">
				<text class="section-label">验证码</text>
				<view class="code-row">
					<view class="input-wrap input-wrap-code">
						<image class="input-icon" src="../../../static/img/dunpai.png" mode="aspectFit" />
						<input
							v-model="form.code"
							class="input"
							type="number"
							maxlength="6"
							placeholder="请输入验证码"
							placeholder-class="input-placeholder"
						/>
					</view>
					<view class="code-btn" :class="{ 'code-btn-disabled': countdown > 0 }" @click="sendCode">{{ codeText }}</view>
				</view>
			</view>

			<view class="submit-btn" @click="handleSubmit">确认修改</view>
		</view>

		<view class="tips-card">
			<view class="tips-icon-wrap">
				<image class="tips-icon" src="../../../static/img/tongbu.png" mode="aspectFit" />
			</view>
			<text class="tips-title">实时同步</text>
			<text class="tips-desc">修改成功后，系统将自动同步至您的所有关联设备，无需手动更新，确保业务流程不间断。</text>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				countdown: 0,
				timer: null,
				form: {
					mobile: '',
					code: ''
				}
			}
		},
		computed: {
			codeText() {
				return this.countdown > 0 ? this.countdown + 's' : '获取验证码'
			}
		},
		onUnload() {
			this.clearTimer()
		},
		methods: {
			sendCode() {
				if (this.countdown > 0) {
					return
				}
				if (!/^1\d{10}$/.test(this.form.mobile)) {
					uni.showToast({
						title: '请输入正确手机号',
						icon: 'none'
					})
					return
				}
				this.countdown = 60
				this.clearTimer()
				this.timer = setInterval(() => {
					if (this.countdown <= 1) {
						this.clearTimer()
						this.countdown = 0
						return
					}
					this.countdown -= 1
				}, 1000)
				uni.showToast({
					title: '验证码已发送',
					icon: 'none'
				})
			},
			clearTimer() {
				if (this.timer) {
					clearInterval(this.timer)
					this.timer = null
				}
			},
			handleSubmit() {
				if (!/^1\d{10}$/.test(this.form.mobile)) {
					uni.showToast({
						title: '请输入正确手机号',
						icon: 'none'
					})
					return
				}
				if (!this.form.code) {
					uni.showToast({
						title: '请输入验证码',
						icon: 'none'
					})
					return
				}
				uni.showToast({
					title: '修改成功',
					icon: 'none'
				})
			}
		}
	}
</script>

<style scoped>
	page {
		background: #eaf2ff;
	}

	.up-mobile-page {
		min-height: 100vh;
		padding: 22rpx 22rpx 40rpx;
		box-sizing: border-box;
		background: #eaf2ff;
	}

	.form-card,
	.tips-card {
		padding: 24rpx 24rpx 28rpx;
		border-radius: 22rpx;
		background: #ffffff;
		box-shadow: 0 8rpx 26rpx rgba(31, 41, 55, 0.04);
	}

	.current-mobile-row {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
	}

	.section-label {
		display: block;
		font-size: 24rpx;
		line-height: 32rpx;
		color: #8b93a3;
	}

	.current-mobile {
		display: block;
		margin-top: 14rpx;
		font-size: 42rpx;
		line-height: 50rpx;
		font-weight: 600;
		color: #2f3137;
	}

	.verified-chip {
		margin-left: 20rpx;
		height: 48rpx;
		padding: 0 16rpx;
		border-radius: 24rpx;
		background: #f0f5ff;
		display: flex;
		align-items: center;
		flex-shrink: 0;
	}

	.verified-chip-icon {
		width: 24rpx;
		height: 24rpx;
	}

	.verified-chip-text {
		margin-left: 8rpx;
		font-size: 22rpx;
		line-height: 22rpx;
		color: #3168f4;
	}

	.form-item {
		margin-top: 34rpx;
	}

	.form-item-code {
		margin-top: 28rpx;
	}

	.input-wrap {
		margin-top: 16rpx;
		display: flex;
		align-items: center;
		height: 84rpx;
		padding: 0 22rpx;
		border-radius: 18rpx;
		background: #f5f7fb;
		box-sizing: border-box;
	}

	.code-row {
		margin-top: 16rpx;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 14rpx;
	}

	.code-row .input-wrap {
		margin-top: 0;
	}

	.input-wrap-code {
		flex: 1;
	}

	.input-icon {
		width: 28rpx;
		height: 28rpx;
		margin-right: 14rpx;
		flex-shrink: 0;
	}

	.input {
		flex: 1;
		height: 72rpx;
		font-size: 26rpx;
		color: #2f3137;
	}

	.input-placeholder {
		font-size: 26rpx;
		color: #c8ced9;
	}

	.code-btn {
		width: 198rpx;
		height: 84rpx;
		border-radius: 18rpx;
		background: linear-gradient(180deg, #3b73f6 0%, #2f62e9 100%);
		font-size: 26rpx;
		line-height: 84rpx;
		text-align: center;
		color: #ffffff;
		flex-shrink: 0;
	}

	.code-btn-disabled {
		opacity: 0.75;
	}

	.submit-btn {
		margin-top: 40rpx;
		height: 88rpx;
		border-radius: 18rpx;
		background: linear-gradient(180deg, #3b73f6 0%, #2f62e9 100%);
		box-shadow: 0 12rpx 24rpx rgba(51, 103, 240, 0.22);
		font-size: 30rpx;
		line-height: 88rpx;
		font-weight: 500;
		text-align: center;
		color: #ffffff;
	}

	.tips-card {
		margin-top: 26rpx;
		padding-top: 30rpx;
		padding-bottom: 34rpx;
	}

	.tips-icon-wrap {
		width: 72rpx;
		height: 72rpx;
		border-radius: 50%;
		background: #f0f5ff;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.tips-icon {
		width: 34rpx;
		height: 34rpx;
	}

	.tips-title {
		display: block;
		margin-top: 26rpx;
		font-size: 38rpx;
		line-height: 52rpx;
		font-weight: 700;
		color: #2f3137;
	}

	.tips-desc {
		display: block;
		margin-top: 18rpx;
		font-size: 26rpx;
		line-height: 40rpx;
		color: #8b93a3;
	}
</style>

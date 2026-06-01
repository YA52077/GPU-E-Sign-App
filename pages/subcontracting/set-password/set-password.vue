<template>
	<view class="set-password-page">
		<view class="status-bar"></view>

		<view class="set-password-card">
			<view class="card-head">
				<view class="card-icon-wrap">
					<image class="card-icon" src="../../../static/img/suo.png" mode="aspectFit" />
				</view>
				<view class="card-head-text">
					<text class="card-title">手机验证</text>
					<text class="card-subtitle">验证码将发送至绑定的手机号</text>
				</view>
			</view>

			<view class="form-block">
				<text class="form-label">手机号</text>
				<view class="input-wrap">
					<image class="input-icon" src="../../../static/img/user.png" mode="aspectFit" />
					<input
						v-model="form.mobile"
						class="input"
						type="number"
						disabled
						maxlength="11"
						placeholder="请输入您的手机号"
						placeholder-class="input-placeholder"
					/>
				</view>
			</view>

			<view class="form-block">
				<text class="form-label">验证码</text>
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

			<view class="form-block">
				<text class="form-label">新密码</text>
				<view class="input-wrap">
					<image class="input-icon" src="../../../static/img/lock.png" mode="aspectFit" />
					<input
						v-model="form.password"
						class="input"
						:password="!showPassword"
						placeholder="请输入新密码"
						placeholder-class="input-placeholder"
					/>
					<image
						class="eye-icon"
						:class="{ 'eye-icon-open': showPassword }"
						src="../../../static/img/yanjing.png"
						mode="aspectFit"
						@click="showPassword = !showPassword"
					/>
				</view>
			</view>

			<view class="form-block">
				<text class="form-label">确认新密码</text>
				<view class="input-wrap">
					<image class="input-icon" src="../../../static/img/lock-2.png" mode="aspectFit" />
					<input
						v-model="form.confirmPassword"
						class="input"
						:password="!showConfirmPassword"
						placeholder="请再次输入新密码"
						placeholder-class="input-placeholder"
					/>
					<image
						class="eye-icon"
						:class="{ 'eye-icon-open': showConfirmPassword }"
						src="../../../static/img/yanjing.png"
						mode="aspectFit"
						@click="showConfirmPassword = !showConfirmPassword"
					/>
				</view>
			</view>

			<view class="tips-box">
				<view class="tips-head">
					<image class="tips-icon" src="../../../static/img/dun.png" mode="aspectFit" />
					<text class="tips-title">安全建议：</text>
				</view>
				<text class="tips-text">密码应包含至少8位字符，且包含大写字母、数字及特殊符号，以保障账户安全。</text>
			</view>

			<view class="submit-btn" :class="{ 'submit-btn-disabled': isSubmitting }" @click="handleSubmit">确认修改</view>
		</view>
	</view>
</template>

<script>
	import {
		appFetchUserInfo,
		appSendSetPasswordCode,
		appSetPassword
	} from '../../../common/api'

	export default {
		data() {
			return {
				// 验证码倒计时秒数。
				countdown: 0,
				// 验证码倒计时定时器。
				timer: null,
				// 是否显示新密码明文。
				showPassword: false,
				// 是否显示确认密码明文。
				showConfirmPassword: false,
				// 是否正在发送验证码。
				isSendingCode: false,
				// 是否正在提交设置密码请求。
				isSubmitting: false,
				// 设置密码表单数据。
				form: {
					mobile: '',
					code: '',
					password: '',
					confirmPassword: ''
				}
			}
		},
		computed: {
			// 获取验证码按钮文案。
			codeText() {
				return this.countdown > 0 ? this.countdown + 's' : '获取验证码'
			}
		},
		onShow() {
			// 初始化页面手机号。
			this.initMobile()
		},
		onUnload() {
			// 清理验证码倒计时。
			this.clearTimer()
		},
		methods: {
			// 初始化手机号数据。
			initMobile() {
				const storeUserInfo = this.$store.state.$userInfo || {}
				const localUserInfo = uni.getStorageSync('userInfo') || {}
				const userInfo = storeUserInfo.id || Object.keys(storeUserInfo).length ? storeUserInfo : localUserInfo
				this.form.mobile = this.getMobile(userInfo)
				this.loadUserMobile()
			},
			// 加载最新手机号。
			async loadUserMobile() {
				try {
					const userInfo = await appFetchUserInfo()
					uni.setStorageSync('userInfo', userInfo || {})
					this.$store.commit('setUserInfo', userInfo || {})
					this.form.mobile = this.getMobile(userInfo)
				} catch (error) {
					return
				}
			},
			// 获取手机号。
			getMobile(userInfo) {
				if (!userInfo || typeof userInfo !== 'object') {
					return ''
				}
				return userInfo.mobile || userInfo.loginMobile || userInfo.phone || ''
			},
			// 校验手机号格式。
			validateMobile() {
				if (!/^1\d{10}$/.test(this.form.mobile)) {
					uni.showToast({
						title: '请输入正确手机号',
						icon: 'none'
					})
					return false
				}
				return true
			},
			// 发送设置密码验证码。
			async sendCode() {
				if (this.countdown > 0 || this.isSendingCode) {
					return
				}
				if (!this.validateMobile()) {
					return
				}
				this.isSendingCode = true
				try {
					const smsResult = await appSendSetPasswordCode()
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
					if (smsResult && smsResult.code) {
						this.form.code = smsResult.code
					}
					else {
						uni.showToast({
							title: '验证码已发送',
							icon: 'none'
						})
					}
				} catch (error) {
					return
				} finally {
					this.isSendingCode = false
				}
			},
			// 清理验证码倒计时。
			clearTimer() {
				if (this.timer) {
					clearInterval(this.timer)
					this.timer = null
				}
			},
			// 清理登录态数据。
			clearLoginState() {
				uni.removeStorageSync('token')
				uni.removeStorageSync('userInfo')
				this.$store.commit('setUserInfo', {})
			},
			// 提交设置密码请求。
			async handleSubmit() {
				if (this.isSubmitting) {
					return
				}
				if (!this.validateMobile()) {
					return
				}
				if (!this.form.code) {
					uni.showToast({
						title: '请输入验证码',
						icon: 'none'
					})
					return
				}
				if (!this.form.password) {
					uni.showToast({
						title: '请输入新密码',
						icon: 'none'
					})
					return
				}
				if (this.form.password.length < 8) {
					uni.showToast({
						title: '密码不少于8位',
						icon: 'none'
					})
					return
				}
				if (!this.form.confirmPassword) {
					uni.showToast({
						title: '请再次输入新密码',
						icon: 'none'
					})
					return
				}
				if (this.form.password !== this.form.confirmPassword) {
					uni.showToast({
						title: '两次输入的密码不一致',
						icon: 'none'
					})
					return
				}
				this.isSubmitting = true
				try {
					await appSetPassword({
						code: this.form.code,
						loginPassword: this.form.password
					})
					uni.showToast({
						title: '修改成功',
						icon: 'none'
					})
					setTimeout(() => {
						this.clearLoginState();
						this.$utils.openUrlTo(this.$routeMap.userLogin.path)
					}, 1000)
				} catch (error) {
					return
				} finally {
					this.isSubmitting = false
				}
			}
		}
	}
</script>

<style scoped>
	page {
		background: #f3f6fb;
	}

	.set-password-page {
		/* min-height: 100vh; */
		padding: 0 18rpx 40rpx;
		box-sizing: border-box;
		background: #f3f6fb;
	}

	.status-bar {
		height: var(--status-bar-height);
	}

	.set-password-card {
		margin-top: 34rpx;
		padding: 34rpx 24rpx 30rpx;
		background: #ffffff;
		border-radius: 18rpx;
		box-sizing: border-box;
		box-shadow: 0 10rpx 30rpx rgba(31, 41, 55, 0.04);
	}

	.card-head {
		display: flex;
		align-items: center;
	}

	.card-icon-wrap {
		width: 92rpx;
		height: 92rpx;
		border-radius: 18rpx;
		background: #F4F7FF;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.card-icon {
		width: 90rpx;
		height: 90rpx;
	}

	.card-head-text {
		margin-left: 18rpx;
		display: flex;
		flex-direction: column;
	}

	.card-title {
		font-size: 36rpx;
		line-height: 56rpx;
		font-weight: 700;
		color: #2f3137;
	}

	.card-subtitle {
		margin-top: 10rpx;
		font-size: 26rpx;
		line-height: 34rpx;
		color: #8c93a3;
	}

	.form-block {
		margin-top: 34rpx;
	}

	.form-label {
		display: block;
		margin-bottom: 16rpx;
		font-size: 24rpx;
		line-height: 34rpx;
		font-weight: 500;
		color: #666666;
	}

	.input-wrap {
		display: flex;
		align-items: center;
		width: 100%;
		height: 90rpx;
		padding: 0 22rpx;
		box-sizing: border-box;
		background: #f3f4f8;
		border-radius: 16rpx;
	}

	.code-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 14rpx;
	}

	.input-wrap-code {
		width: 422rpx;
	}

	.input-icon {
		width: 26rpx;
		height: 26rpx;
		margin-right: 16rpx;
		flex-shrink: 0;
	}

	.input {
		flex: 1;
		height: 74rpx;
		font-size: 24rpx;
		color: #333333;
	}

	.input-placeholder {
		color: #c2c4cc;
		font-size: 24rpx;
	}

	.eye-icon {
		width: 30rpx;
		height: 20rpx;
		margin-left: 12rpx;
		flex-shrink: 0;
		opacity: 0.65;
	}

	.eye-icon-open {
		opacity: 1;
	}

	.code-btn {
		width: 188rpx;
		height: 90rpx;
		border-radius: 16rpx;
		background: #3367f0;
		color: #ffffff;
		font-size: 24rpx;
		font-weight: 500;
		line-height: 90rpx;
		text-align: center;
		flex-shrink: 0;
	}

	.code-btn-disabled {
		opacity: 0.75;
	}

	.tips-box {
		margin-top: 26rpx;
		padding: 22rpx 20rpx;
		border-radius: 16rpx;
		background: #f4f7ff;
	}

	.tips-head {
		display: flex;
		align-items: center;
	}

	.tips-icon {
		width: 20rpx;
		height: 20rpx;
		flex-shrink: 0;
	}

	.tips-title {
		margin-left: 10rpx;
		font-size: 22rpx;
		line-height: 30rpx;
		font-weight: 600;
		color: #3367f0;
	}

	.tips-text {
		display: block;
		margin-top: 10rpx;
		font-size: 22rpx;
		line-height: 34rpx;
		color: #5f79d9;
	}

	.submit-btn {
		margin-top: 34rpx;
		width: 100%;
		height: 84rpx;
		border-radius: 14rpx;
		background: #3367f0;
		box-shadow: 0 12rpx 24rpx rgba(51, 103, 240, 0.2);
		font-size: 30rpx;
		font-weight: 600;
		line-height: 84rpx;
		text-align: center;
		color: #ffffff;
	}

	.submit-btn-disabled {
		opacity: 0.75;
	}
</style>

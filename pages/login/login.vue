<template>
	<view class="login-page">
		<view class="login-top-bg"></view>
		<view class="status-bar"></view>

		<view class="brand-wrap">
			<view class="brand-logo">
				<image class="brand-logo-image" src="../../static/img/logo.png" mode="aspectFit" />
			</view>
			<text class="brand-title">电子签章</text>
			<text class="brand-subtitle">高效 · 稳定 · 无限可能</text>
		</view>

		<view class="login-card">
			<view class="login-tabs">
				<view class="login-tab" @click="switchTab('password')">
					<text class="login-tab-text" :class="{ 'login-tab-text-active': activeTab === 'password' }">密码登录</text>
					<view v-if="activeTab === 'password'" class="login-tab-line"></view>
				</view>
				<view class="login-tab" @click="switchTab('code')">
					<text class="login-tab-text" :class="{ 'login-tab-text-active': activeTab === 'code' }">验证码登录</text>
					<view v-if="activeTab === 'code'" class="login-tab-line"></view>
				</view>
			</view>

			<view class="form-block form-block-mobile">
				<text class="form-label">手机号</text>
				<view class="input-wrap">
					<image class="input-icon" src="../../static/img/user.png" mode="aspectFit" />
					<input
						v-model="form.mobile"
						class="input"
						type="number"
						maxlength="11"
						placeholder="请输入您的手机号"
						placeholder-class="input-placeholder"
					/>
				</view>
			</view>

			<view class="form-block form-block-password">
				<text class="form-label">{{ activeTab === 'password' ? '登录密码' : '验证码' }}</text>
				<view class="code-row" v-if="activeTab === 'code'">
					<view class="input-wrap input-wrap-code">
						<image class="input-icon" src="../../static/img/dunpai.png" mode="aspectFit" />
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
				<view class="input-wrap" v-else>
					<image class="input-icon" src="../../static/img/lock.png" mode="aspectFit" />
					<input
						v-model="form.password"
						class="input"
						:password="!showPassword"
						placeholder="请输入您的密码"
						placeholder-class="input-placeholder"
					/>
					<image
						class="eye-icon"
						:class="{ 'eye-icon-open': showPassword }"
						src="../../static/img/yanjing.png"
						mode="aspectFit"
						@click="showPassword = !showPassword"
					/>
				</view>
			</view>

			<view class="extra-row" v-if="activeTab === 'password'">
				<text class="forget-text" @click="handleForgetPassword">忘记密码？</text>
			</view>

			<view class="login-btn" @click="handleLogin">{{ isSubmitting ? '登录中...' : '立即登录' }}</view>
		</view>
	</view>
</template>

<script>
	import {
		appCodeLogin,
		appFetchUserInfo,
		appPasswordLogin,
		appSendSmsCode
	} from '../../common/api'

	export default {
		data() {
			return {
				// 当前登录方式。
				activeTab: 'password',
				// 是否显示密码明文。
				showPassword: false,
				// 验证码倒计时秒数。
				countdown: 0,
				// 验证码倒计时定时器。
				timer: null,
				// 是否正在提交登录请求。
				isSubmitting: false,
				// 登录表单数据。
				form: {
					mobile: '13067520372',
					password: '12345678',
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
			// 切换登录方式。
			switchTab(tab) {
				this.activeTab = tab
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
			// 发送登录验证码。
			async sendCode() {
				if (this.countdown > 0) {
					return
				}
				if (!this.validateMobile()) {
					return
				}
				try {
					const smsResult = await appSendSmsCode({
						loginMobile: this.form.mobile
					})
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

					if (smsResult.code) {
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
				}
			},
			// 清理验证码倒计时。
			clearTimer() {
				if (this.timer) {
					clearInterval(this.timer)
					this.timer = null
				}
			},
			// 跳转忘记密码页面。
			handleForgetPassword() {
				this.$utils.openUrl(this.$routeMap.forgotPassword.path)
			},
			// 保存登录 token。
			saveLoginToken(token) {
				uni.setStorageSync('token', token)
			},
			// 保存登录态数据。
			saveLoginState(userInfo) {
				uni.setStorageSync('userInfo', userInfo || {})
				this.$store.commit('setUserInfo', userInfo || {})
			},
			// 处理登录成功后的状态写入和跳转。
			async handleLoginSuccess(token) {
				this.saveLoginToken(token)
				const userInfo = await appFetchUserInfo()
				this.saveLoginState(userInfo)
				uni.switchTab({
					url: this.$routeMap.userHome.path
				})
			},
			// 提交密码登录请求。
			async handlePasswordLogin() {
				const loginResult = await appPasswordLogin({
					loginMobile: this.form.mobile,
					loginPassword: this.form.password
				})
				if (!loginResult.token) {
					uni.showToast({
						title: '登录凭证缺失',
						icon: 'none'
					})
					return
				}
				await this.handleLoginSuccess(loginResult.token)
			},
			// 提交验证码登录请求。
			async handleCodeLogin() {
				const loginResult = await appCodeLogin({
					loginMobile: this.form.mobile,
					code: this.form.code
				})
				if (!loginResult.token) {
					uni.showToast({
						title: '登录凭证缺失',
						icon: 'none'
					})
					return
				}
				await this.handleLoginSuccess(loginResult.token)
			},
			// 提交登录请求。
			async handleLogin() {
				if (this.isSubmitting) {
					return
				}
				if (!this.validateMobile()) {
					return
				}
				if (this.activeTab === 'password' && !this.form.password) {
					uni.showToast({
						title: '请输入登录密码',
						icon: 'none'
					})
					return
				}
				if (this.activeTab === 'code' && !this.form.code) {
					uni.showToast({
						title: '请输入验证码',
						icon: 'none'
					})
					return
				}
				this.isSubmitting = true
				try {
					if (this.activeTab === 'password') {
						await this.handlePasswordLogin()
						return
					}
					await this.handleCodeLogin()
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
	.login-page {
		position: relative;
		min-height: 100vh;
		background: #f3f6fb;
		overflow: hidden;
	}

	.login-top-bg {
		position: absolute;
		left: 0;
		top: 0;
		width: 750rpx;
		height: 560rpx;
		background: linear-gradient(180deg, #eef3fb 0%, #f3f6fb 78%, rgba(243, 246, 251, 0) 100%);
	}

	.status-bar {
		height: var(--status-bar-height);
	}

	.brand-wrap {
		position: relative;
		z-index: 2;
		padding-top: 94rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.brand-logo {
		width: 96rpx;
		height: 96rpx;
		border-radius: 24rpx;
		background: linear-gradient(180deg, #0f67ff 0%, #0a56de 100%);
		box-shadow: 0 12rpx 24rpx rgba(29, 95, 226, 0.25);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.brand-logo-image {
		width: 58rpx;
		height: 42rpx;
	}

	.brand-title {
		margin-top: 34rpx;
		font-size: 58rpx;
		font-weight: 700;
		line-height: 66rpx;
		color: #2d63ea;
	}

	.brand-subtitle {
		margin-top: 36rpx;
		font-size: 30rpx;
		line-height: 26rpx;
		font-weight: 500;
		letter-spacing: 2rpx;
		color: #8c93a3;
	}

	.login-card {
		position: relative;
		z-index: 2;
		width: 690rpx;
		margin: 48rpx auto 0;
		padding: 34rpx 28rpx 42rpx;
		box-sizing: border-box;
		border-radius: 18rpx;
		background: #ffffff;
		box-shadow: 0 10rpx 30rpx rgba(31, 41, 55, 0.04);
	}

	.login-tabs {
		display: flex;
		align-items: flex-end;
		padding-bottom: 20rpx;
		border-bottom: 1rpx solid #ececf2;
	}

	.login-tab {
		position: relative;
		margin-right: 50rpx;
		padding-bottom: 10rpx;
	}

	.login-tab-text {
		font-size: 17px;
		line-height: 40rpx;
		color: #9b9ca8;
		font-weight: 500;
	}

	.login-tab-text-active {
		color: #3367f0;
		font-weight: 700;
	}

	.login-tab-line {
		position: absolute;
		left: 0;
		bottom: -21rpx;
		width: 120rpx;
		height: 4rpx;
		border-radius: 999rpx;
		background: #3367f0;
	}

	.form-block {
		margin-top: 34rpx;
	}

	.form-block-password {
		margin-top: 28rpx;
	}

	.form-label {
		display: block;
		margin-bottom: 16rpx;
		font-size: 24rpx;
		line-height: 34rpx;
		color: #666666;
		font-weight: 500;
	}

	.input-wrap {
		display: flex;
		align-items: center;
		width: 634rpx;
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
	}

	.input-wrap-code {
		width: 412rpx;
	}

	.input-icon {
		width: 30rpx;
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
		height: 26rpx;
		margin-left: 12rpx;
		flex-shrink: 0;
		opacity: 0.65;
	}

	.eye-icon-open {
		opacity: 1;
	}

	.code-btn {
		width: 198rpx;
		height: 89rpx;
		border-radius: 16rpx;
		background: #3367f0;
		color: #ffffff;
		font-size: 24rpx;
		font-weight: 500;
		line-height: 89rpx;
		text-align: center;
		flex-shrink: 0;
	}

	.code-btn-disabled {
		opacity: 0.75;
	}

	.extra-row {
		display: flex;
		justify-content: flex-start;
		margin-top: 18rpx;
	}

	.forget-text {
		font-size: 24rpx;
		line-height: 30rpx;
		color: #6a8df5;
		text-decoration: underline;
	}

	.login-btn {
		margin-top: 44rpx;
		width: 634rpx;
		height: 84rpx;
		border-radius: 14rpx;
		background: #3367f0;
		box-shadow: 0 8rpx 18rpx rgba(51, 103, 240, 0.2);
		font-size: 30rpx;
		font-weight: 500;
		line-height: 84rpx;
		text-align: center;
		color: #ffffff;
	}
</style>

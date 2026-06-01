<template>
	<view class="forgot-page">
		<view class="status-bar"></view>

		<view class="stepper">
			<view class="step-item">
				<view class="step-circle" :class="{ 'step-circle-done': step > 1, 'step-circle-active': step === 1 }">
					<text v-if="step > 1" class="step-check">✓</text>
					<text v-else class="step-number">1</text>
				</view>
				<text class="step-label" :class="{ 'step-label-active': step === 1 || step > 1 }">验证身份</text>
			</view>
			<view class="step-line" :class="{ 'step-line-active': step > 1 }"></view>
			<view class="step-item">
				<view class="step-circle" :class="{ 'step-circle-done': step > 2, 'step-circle-active': step === 2 }">
					<text v-if="step > 2" class="step-check">✓</text>
					<text v-else class="step-number">2</text>
				</view>
				<text class="step-label" :class="{ 'step-label-active': step === 2 || step > 2 }">修改密码</text>
			</view>
			<view class="step-line" :class="{ 'step-line-active': step > 2 }"></view>
			<view class="step-item">
				<view class="step-circle" :class="{ 'step-circle-active': step === 3 }">
					<text v-if="step === 3" class="step-number">3</text>
					<text v-else class="step-number">3</text>
				</view>
				<text class="step-label" :class="{ 'step-label-active': step === 3 }">完成</text>
			</view>
		</view>

		<view class="card" v-if="step === 1">
			<view class="card-icon-wrap">
				<image class="card-icon" src="../../static/img/an.png" mode="aspectFit" />
			</view>
			<text class="card-title">找回密码</text>
			<text class="card-desc">输入您的手机号，以接收用于重置密码的验证码。</text>

			<view class="form-block">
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

			<view class="form-block">
				<text class="form-label">验证码</text>
				<view class="code-row">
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
			</view>

			<view class="primary-btn" @click="goStepTwo">下一步 →</view>

			<view class="card-footer">
				<text class="footer-text">记起密码了？</text>
				<text class="footer-link" @click="goLogin">立即登录</text>
			</view>
		</view>

		<view class="card" v-else-if="step === 2">
			<view class="card-icon-wrap">
				<image class="card-icon" src="../../static/img/an.png" mode="aspectFit" />
			</view>
			<text class="card-title">重置登录密码</text>
			<text class="card-desc">请为您的账户设置一个新的强密码</text>

			<view class="form-block">
				<text class="form-label">新密码</text>
				<view class="input-wrap">
					<image class="input-icon" src="../../static/img/lock.png" mode="aspectFit" />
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
						src="../../static/img/yanjing.png"
						mode="aspectFit"
						@click="showPassword = !showPassword"
					/>
				</view>
			</view>

			<view class="form-block">
				<text class="form-label">确认新密码</text>
				<view class="input-wrap">
					<image class="input-icon" src="../../static/img/lock-2.png" mode="aspectFit" />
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
						src="../../static/img/yanjing.png"
						mode="aspectFit"
						@click="showConfirmPassword = !showConfirmPassword"
					/>
				</view>
			</view>

			<view class="tips-box">
				<text class="tips-title">
					<image src="../../static/img/dun.png" mode="aspectFit" style="width: 20rpx;;height: 20rpx;top: 2px;"/>
					安全建议：
				</text>
				<text class="tips-text">密码应包含至少8位字符，且包含大写字母、数字及特殊符号，以保障账户安全。</text>
			</view>

			<view class="primary-btn" @click="goStepThree">{{ isSubmitting ? '提交中...' : '确认修改' }}</view>
		</view>

		<view class="card success-card" v-else>
			<view class="success-icon-wrap">
				<view class="success-icon-circle">
					<text class="success-check">
						<image src="../../static/img/ok.png" mode="aspectFit" style="width: 53rpx;height: 53rpx;top: 2rpx;"/>
					</text>
				</view>
			</view>
			<text class="card-title success-title">密码修改成功</text>
			<text class="card-desc success-desc">您的账号安全已升级，请务必妥善保管新密码，点击下方按钮立即重新登录。</text>
		</view>

		<view class="bottom-action" v-if="step === 3">
			<view class="primary-btn bottom-btn" @click="goLogin">立即登录</view>
			<text class="bottom-tip">系统将在{{ lock }}秒后自动跳转</text>
		</view>
	</view>
</template>

<script>
	import {
		appForgotPassword,
		appSendSmsCode
	} from '../../common/api'

	export default {
		data() {
			return {
				// 当前步骤。
				step: 1,
				// 验证码倒计时秒数。
				countdown: 0,
				// 验证码倒计时定时器。
				timer: null,
				// 成功页自动跳转倒计时。
				lock: 3,
				// 自动跳转定时器。
				redirectTimer: null,
				// 是否显示新密码明文。
				showPassword: false,
				// 是否显示确认密码明文。
				showConfirmPassword: false,
				// 是否正在提交忘记密码请求。
				isSubmitting: false,
				// 当前短信验证码回填值。
				sentSmsCode: '',
				// 忘记密码表单数据。
				form: {
					mobile: '13067520372',
					code: '',
					password: '',
					confirmPassword: ''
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
			this.clearRedirectTimer()
		},
		methods: {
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
			// 发送找回密码验证码。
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
					console.log(smsResult)
					if (smsResult.code) {
						this.sentSmsCode = String(smsResult.code)
					} else {
						this.sentSmsCode = ''
						uni.showToast({
							title: '验证码已发送',
							icon: 'none'
						})
					}
					console.log(this.sentSmsCode)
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
			// 清理登录跳转倒计时。
			clearRedirectTimer() {
				if (this.redirectTimer) {
					clearInterval(this.redirectTimer)
					this.redirectTimer = null
				}
			},
			// 进入修改密码步骤。
			goStepTwo() {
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
				if (!this.sentSmsCode) {
					uni.showToast({
						title: '请先获取验证码',
						icon: 'none'
					})
					return
				}
				if (String(this.form.code).trim() !== String(this.sentSmsCode).trim()) {
					uni.showToast({
						title: '验证码错误',
						icon: 'none'
					})
					return
				}
				this.step = 2
			},
			// 提交忘记密码请求。
			async goStepThree() {
				if (this.isSubmitting) {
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
					await appForgotPassword({
						loginMobile: this.form.mobile,
						code: this.form.code,
						loginPassword: this.form.password
					})
					this.step = 3
					this.startRedirect()
				} catch (error) {
					return
				} finally {
					this.isSubmitting = false
				}
			},
			// 开始成功页自动跳转。
			startRedirect() {
				this.lock = 3
				this.clearRedirectTimer()
				this.redirectTimer = setInterval(() => {
					if (this.lock <= 1) {
						this.clearRedirectTimer()
						this.lock = 0
						this.goLogin()
						return
					}
					this.lock -= 1
				}, 1000)
			},
			// 跳转回登录页。
			goLogin() {
				this.$utils.openUrlTo(this.$routeMap.userLogin.path)
			}
		}
	}
</script>

<style scoped>
	page{
		background: #F5F7F9;
	}
	.forgot-page {
		/* min-height: 100vh; */
		background: #f3f6fb;
		padding: 0 40rpx 40rpx;
		box-sizing: border-box;
	}

	.status-bar {
		height: var(--status-bar-height);
	}

	.stepper {
		display: flex;
		align-items: flex-start;
		justify-content: center;
		padding: 28rpx 10rpx 0;
	}

	.step-item {
		width: 104rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
		flex-shrink: 0;
	}

	.step-circle {
		width: 40rpx;
		height: 40rpx;
		border-radius: 50%;
		background: #edf0f5;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.step-circle-active,
	.step-circle-done {
		background: #3367f0;
	}

	.step-number,
	.step-check {
		font-size: 22rpx;
		line-height: 22rpx;
		font-weight: 600;
		color: #b9bec9;
	}

	.step-circle-active .step-number,
	.step-circle-done .step-check {
		color: #ffffff;
	}

	.step-label {
		margin-top: 14rpx;
		font-size: 22rpx;
		line-height: 30rpx;
		color: #8c93a3;
	}

	.step-label-active {
		color: #3367f0;
		font-weight: 600;
	}

	.step-line {
		width: 128rpx;
		height: 2rpx;
		margin-top: 19rpx;
		background: #e2e7f0;
		flex-shrink: 0;
	}

	.step-line-active {
		background: #3367f0;
	}

	.card {
		margin-top: 34rpx;
		padding: 46rpx 30rpx 30rpx;
		background: #ffffff;
		border-radius: 18rpx;
		box-sizing: border-box;
		box-shadow: 0 10rpx 30rpx rgba(31, 41, 55, 0.04);
	}

	.card-icon-wrap {
		width: 128rpx;
		height: 128rpx;
		margin: 0 auto;
		border-radius: 20rpx;
		background: #ffffff;
		box-shadow: 0 8rpx 24rpx rgba(31, 41, 55, 0.08);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.card-icon {
		width: 64rpx;
		height: 64rpx;
	}

	.card-title {
		display: block;
		margin-top: 34rpx;
		font-size: 52rpx;
		line-height: 60rpx;
		font-weight: 700;
		text-align: center;
		color: #2f3137;
	}

	.card-desc {
		display: block;
		width: 470rpx;
		margin: 24rpx auto 0;
		font-size: 28rpx;
		line-height: 42rpx;
		text-align: center;
		color: #8c93a3;
	}

	.form-block {
		margin-top: 40rpx;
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

	.primary-btn {
		margin-top: 42rpx;
		width: 100%;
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

	.tips-box {
		margin-top: 24rpx;
		padding: 22rpx 20rpx;
		border-radius: 16rpx;
		background: #f4f7ff;
	}

	.tips-title {
		display: block;
		font-size: 22rpx;
		line-height: 30rpx;
		font-weight: 600;
		color: #3367f0;
	}

	.tips-text {
		display: block;
		margin-top: 8rpx;
		font-size: 22rpx;
		line-height: 34rpx;
		color: #5f79d9;
	}

	.card-footer {
		margin-top: 50rpx;
		padding-top: 28rpx;
		margin-bottom: 60rpx;
		border-top: 1rpx solid #ececf2;
		display: flex;
		justify-content: center;
		align-items: center;
	}

	.footer-text {
		font-size: 24rpx;
		color: #8c93a3;
	}

	.footer-link {
		margin-left: 12rpx;
		font-size: 24rpx;
		font-weight: 600;
		color: #3367f0;
	}

	.success-card {
		padding-top: 74rpx;
		padding-bottom: 96rpx;
		min-height: 560rpx;
	}

	.success-icon-wrap {
		display: flex;
		justify-content: center;
	}

	.success-icon-circle {
		width: 116rpx;
		height: 116rpx;
		border-radius: 50%;
		background: #3367f0;
		box-shadow: 0 14rpx 40rpx rgba(51, 103, 240, 0.25);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.success-check {
		font-size: 44rpx;
		font-weight: 700;
		color: #ffffff;
		line-height: 44rpx;
	}

	.success-title {
		margin-top: 40rpx;
	}

	.success-desc {
		width: 500rpx;
	}

	.bottom-action {
		margin-top: 250rpx;
		padding: 0 20rpx;
	}

	.bottom-btn {
		margin-top: 0;
	}

	.bottom-tip {
		display: block;
		margin-top: 24rpx;
		font-size: 22rpx;
		line-height: 30rpx;
		text-align: center;
		color: #8c93a3;
	}
</style>

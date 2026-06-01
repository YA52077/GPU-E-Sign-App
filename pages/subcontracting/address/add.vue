<template>
	<view class="add-page">
		<view class="form-card">
			<view class="form-item">
				<text class="form-label">收件人</text>
				<input
					v-model="form.name"
					class="form-input"
					placeholder="请输入收件人姓名"
					placeholder-class="input-placeholder"
				/>
			</view>

			<view class="form-item">
				<text class="form-label">手机号</text>
				<input
					v-model="form.mobile"
					class="form-input"
					type="number"
					maxlength="11"
					placeholder="请输入手机号"
					placeholder-class="input-placeholder"
				/>
			</view>

			<view class="form-item">
				<text class="form-label">收货地址</text>
				<input
					v-model="form.address"
					class="form-input"
					placeholder="请输入收货地址"
					placeholder-class="input-placeholder"
				/>
			</view>

			<view class="switch-row">
				<text class="switch-label">是否设为默认地址</text>
				<switch :checked="form.isDefault" color="#3168F4" @change="handleSwitchChange" />
			</view>
		</view>

		<view class="submit-wrap">
			<view class="submit-btn" @click="handleSubmit">确定添加</view>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				form: {
					name: '',
					mobile: '',
					address: '',
					isDefault: true
				}
			}
		},
		methods: {
			handleSwitchChange(event) {
				this.form.isDefault = event.detail.value
			},
			handleSubmit() {
				if (!this.form.name) {
					uni.showToast({
						title: '请输入收件人姓名',
						icon: 'none'
					})
					return
				}
				if (!/^1\d{10}$/.test(this.form.mobile)) {
					uni.showToast({
						title: '请输入正确手机号',
						icon: 'none'
					})
					return
				}
				if (!this.form.address) {
					uni.showToast({
						title: '请输入收货地址',
						icon: 'none'
					})
					return
				}
				uni.showToast({
					title: '新增地址待接入',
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

	.add-page {
		min-height: 100vh;
		padding: 22rpx 22rpx 170rpx;
		box-sizing: border-box;
		background: #eaf2ff;
	}

	.form-card {
		padding: 24rpx 24rpx 10rpx;
		border-radius: 22rpx;
		background: #ffffff;
		box-shadow: 0 8rpx 26rpx rgba(31, 41, 55, 0.04);
	}

	.form-item {
		margin-bottom: 28rpx;
	}

	.form-label {
		display: block;
		margin-bottom: 16rpx;
		font-size: 28rpx;
		line-height: 36rpx;
		color: #2f3137;
	}

	.form-input {
		width: 100%;
		height: 84rpx;
		padding: 0 22rpx;
		border-radius: 18rpx;
		background: #f5f7fb;
		box-sizing: border-box;
		font-size: 26rpx;
		color: #2f3137;
	}

	.input-placeholder {
		font-size: 26rpx;
		color: #c8ced9;
	}

	.switch-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 4rpx 0 18rpx;
	}

	.switch-label {
		font-size: 28rpx;
		line-height: 36rpx;
		color: #2f3137;
	}

	.submit-wrap {
		position: fixed;
		left: 24rpx;
		right: 24rpx;
		bottom: 34rpx;
		z-index: 10;
	}

	.submit-btn {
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
</style>

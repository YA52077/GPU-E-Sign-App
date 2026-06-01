<template>
	<view class="language-page">
		<view class="status-bar"></view>

		<view class="page-header">
			<text class="page-title">选择您的语言</text>
			<text class="page-subtitle">个性化您的系统操作体验</text>
		</view>

		<view
			v-for="item in languages"
			:key="item.value"
			class="language-card"
			:class="{ 'language-card-active': currentLanguage === item.value }"
			@click="selectLanguage(item.value)"
		>
			<view class="language-left">
				<view class="language-icon" :class="item.iconClass">
					 <image
						:src="item.src" style="height: 38.46rpx;width: 38.46rpx;"
						mode="scaleToFill"
					 />
				</view>
				<view class="language-info">
					<text class="language-name">{{ item.name }}</text>
					<text class="language-desc">{{ item.desc }}</text>
				</view>
			</view>

			<view class="language-check" :class="{ 'language-check-active': currentLanguage === item.value }">
				<text v-if="currentLanguage === item.value" class="language-check-icon">✓</text>
			</view>
		</view>

		<view class="tips-card">
			<view class="tips-header">
				 <image
					src="../../../static//img/i.png"
					mode="scaleToFill"
					style="width: 38rpx;height: 38rpx;"
				 />
				<text class="tips-title">注意事项</text>
			</view>
			<text class="tips-content">更改语言后，某些系统应用可能需要重新启动以应用新的显示设置。</text>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				currentLanguage: 'zh-CN',
				languages: [
					{
						value: 'zh-CN',
						name: '简体中文',
						desc: 'Simplified Chinese',
						icon: '🌐',
						src:'../../../static/img/zh-CN.png',
						iconClass: 'language-icon-blue'
					},
					{
						value: 'en-US',
						name: 'English',
						desc: 'Global Standard',
						icon: '🌍',
						src:'../../../static/img/en-US.png',
						iconClass: 'language-icon-gray'
					}
				]
			}
		},
		methods: {
			selectLanguage(value) {
				this.currentLanguage = value
			}
		}
	}
</script>

<style scoped>
    page{
		background: #F5F7F9;
	}
	.language-page {
		/* min-height: 100vh; */
		padding: 0 30rpx 40rpx;
		box-sizing: border-box;
		background: #F5F7F9;
	}

	.status-bar {
		height: var(--status-bar-height);
	}

	.page-header {
		padding: 22rpx 4rpx 0;
	}

	.page-title {
		display: block;
		font-size: 46rpx;
		line-height: 64rpx;
		font-weight: 700;
		color: #2f3137;
	}

	.page-subtitle {
		display: block;
		margin-top: 20rpx;
		font-size: 24rpx;
		line-height: 34rpx;
		color: #99a1af;
	}

	.language-card {
		margin-top: 26rpx;
		padding: 26rpx 24rpx;
		border-radius: 20rpx;
		background: #ffffff;
		border: 2rpx solid transparent;
		box-sizing: border-box;
		display: flex;
		align-items: center;
		justify-content: space-between;
		box-shadow: 0 8rpx 24rpx rgba(31, 41, 55, 0.04);
	}

	.language-card-active {
		border-color: #c8d7ff;
	}

	.language-left {
		display: flex;
		align-items: center;
	}

	.language-icon {
		width: 90rpx;
		height: 90rpx;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.language-icon-blue {
		background: #eaf1ff;
	}

	.language-icon-gray {
		background: #f1f2f5;
	}

	.language-icon-text {
		font-size: 28rpx;
		line-height: 28rpx;
	}

	.language-info {
		margin-left: 18rpx;
		display: flex;
		flex-direction: column;
	}

	.language-name {
		font-size: 36rpx;
		line-height: 42rpx;
		font-weight: 600;
		color: #2f3137;
	}

	.language-desc {
		margin-top: 8rpx;
		font-size: 22rpx;
		line-height: 30rpx;
		color: #8c93a3;
	}

	.language-check {
		width: 42rpx;
		height: 42rpx;
		border-radius: 50%;
		border: 2rpx solid #d7dce5;
		box-sizing: border-box;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		background: #ffffff;
	}

	.language-check-active {
		border-color: #3367f0;
		background: #3367f0;
	}

	.language-check-icon {
		font-size: 22rpx;
		line-height: 22rpx;
		font-weight: 700;
		color: #ffffff;
	}

	.tips-card {
		margin-top: 44rpx;
		padding: 22rpx 24rpx 24rpx;
		border-radius: 18rpx;
		background: #f7f8fb;
		box-shadow: 0 8rpx 24rpx rgba(31, 41, 55, 0.02);
	}

	.tips-header {
		display: flex;
		align-items: center;
	}

	.tips-icon {
		width: 38rpx;
		height: 38rpx;
		border-radius: 50%;
		background: #3367f0;
		font-size: 20rpx;
		line-height: 28rpx;
		font-weight: 700;
		text-align: center;
		color: #ffffff;
		flex-shrink: 0;
	}

	.tips-title {
		margin-left: 12rpx;
		font-size: 24rpx;
		line-height: 32rpx;
		font-weight: 600;
		color: #4a4f57;
	}

	.tips-content {
		display: block;
		margin-top: 14rpx;
		padding-left: 40rpx;
		font-size: 22rpx;
		line-height: 34rpx;
		color: #8c93a3;
	}
</style>

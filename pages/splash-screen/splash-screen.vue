<template>
	<view class="splash-page">
		<view class="status-bar"></view>
		<view class="brand-wrap">
			<view class="logo-card">
				<image class="logo-image" src="../../static/img/favicon.svg" mode="aspectFit" />
			</view>
			<text class="brand-title">电子签章</text>
			<text class="brand-subtitle">高效 · 稳定 · 无限可能</text>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {}
		}
	}
</script>

<style scoped>
	page {
		background: linear-gradient(180deg, #1657c8 0%, #0f47b1 58%, #0c2f80 100%);
	}

	.splash-page {
		min-height: 100vh;
		background: linear-gradient(180deg, #1657c8 0%, #0f47b1 58%, #0c2f80 100%);
		overflow: hidden;
	}

	.status-bar {
		height: var(--status-bar-height);
	}

	.brand-wrap {
		padding-top: 148rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.logo-card {
		width: 138rpx;
		height: 138rpx;
		border-radius: 32rpx;
		background: #ffffff;
		box-shadow: 0 20rpx 40rpx rgba(8, 38, 104, 0.18);
		display: flex;
		align-items: center;
		justify-content: center;
		transform: rotate(12deg);
	}

	.logo-image {
		width: 72rpx;
		height: 52rpx;
		transform: rotate(-12deg);
	}

	.brand-title {
		display: block;
		margin-top: 56rpx;
		font-size: 68rpx;
		line-height: 76rpx;
		font-weight: 700;
		letter-spacing: 2rpx;
		color: #ffffff;
	}

	.brand-subtitle {
		display: block;
		margin-top: 24rpx;
		font-size: 34rpx;
		line-height: 42rpx;
		font-weight: 400;
		letter-spacing: 2rpx;
		color: rgba(255, 255, 255, 0.86);
	}
</style>

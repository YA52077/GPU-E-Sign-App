<template>
	<view class="detail-page">
		<scroll-view scroll-y class="detail-scroll">
			<view class="content-section">
				<view class="content-card">
					<text v-if="isLoading" class="content-empty">详情加载中...</text>
					<u-parse
						v-else-if="detailContent"
						:content="detailContent"
						:previewImg="true"
						:showImgMenu="false"
						:selectable="true"
					/>
					<text v-else class="content-empty">
						<u-empty mode="data" icon="../../../../static/img/null.png" style="margin-top: 120rpx;">
						</u-empty>
					</text>
				</view>
				<text class="bottom-text">— 到底部了哦 —</text>
			</view>
		</scroll-view>
	</view>
</template>

<script>
	import { appFetchHomeBannerDetail } from '../../../../common/api'

	export default {
		data() {
			return {
				// 轮播图详情 id。
				bannerId: '',
				// 详情富文本内容。
				detailContent: '',
				// 是否正在加载详情。
				isLoading: false
			}
		},
		onLoad(options) {
			this.bannerId = options.id || ''
			this.loadBannerDetail()
		},
		methods: {
			// 加载轮播图详情数据。
			async loadBannerDetail() {
				if (!this.bannerId) {
					return
				}
				this.isLoading = true
				try {
					const detailData = await appFetchHomeBannerDetail({
						id: this.bannerId
					})
					this.applyBannerDetail(detailData)
				} catch (error) {
					return
				} finally {
					this.isLoading = false
				}
			},
			// 应用接口返回的详情数据。
			applyBannerDetail(detailData) {
				if (!detailData || typeof detailData !== 'object') {
					return
				}
				this.detailContent = this.getDetailHtml(detailData)
			},
			// 获取详情富文本内容。
			getDetailHtml(detailData) {
				return detailData.content || detailData.detailContent || detailData.description || ''
			}
		}
	}
</script>

<style scoped>
	page {
		background: #EAF2FF;
	}

	.detail-page {
		/* height: 100vh; */
		background: #EAF2FF;
	}

	.detail-scroll {
		/* height: 100vh; */
	}

	.content-section {
		padding: 0rpx 0rpx 42rpx;
	}

	.content-card {
		padding: 30rpx 26rpx;
		/* border-radius: 24rpx; */
		background: #EAF2FF;
		/* box-shadow: 0 10rpx 30rpx rgba(32, 44, 77, 0.05); */
		box-sizing: border-box;
		overflow: hidden;
	}

	.content-empty {
		display: block;
		font-size: 28rpx;
		line-height: 42rpx;
		text-align: center;
		color: #8d95a4;
	}

	.content-card :deep(img) {
		max-width: 100% !important;
		height: auto !important;
		border-radius: 16rpx;
	}

	.content-card :deep(p) {
		margin: 0 0 20rpx;
		font-size: 28rpx;
		line-height: 46rpx;
		color: #4b5563;
		word-break: break-all;
	}

	.content-card :deep(h1),
	.content-card :deep(h2),
	.content-card :deep(h3),
	.content-card :deep(h4) {
		margin: 0 0 20rpx;
		line-height: 1.5;
		color: #1f2937;
	}

	.content-card :deep(table) {
		display: block;
		width: 100% !important;
		overflow-x: auto;
		border-collapse: collapse;
	}

	.content-card :deep(td),
	.content-card :deep(th) {
		padding: 12rpx;
		border: 1rpx solid #e5e7eb;
		font-size: 24rpx;
		line-height: 36rpx;
		color: #4b5563;
	}

	.content-card :deep(ul),
	.content-card :deep(ol) {
		padding-left: 32rpx;
		margin: 0 0 20rpx;
	}

	.content-card :deep(li) {
		font-size: 28rpx;
		line-height: 44rpx;
		color: #4b5563;
	}

	.bottom-text {
		display: block;
		margin-top: 34rpx;
		font-size: 24rpx;
		line-height: 32rpx;
		text-align: center;
		color: #b5bbc8;
	}
</style>

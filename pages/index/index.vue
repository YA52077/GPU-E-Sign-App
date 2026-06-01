<template>
	<view class="home-page">
		<view class="banner-card" @click="handleBannerClick(bannerList[currentBanner])" @touchstart="handleBannerTouchStart" @touchend="handleBannerTouchEnd">
			<view v-for="(item, index) in bannerList" :key="item.id" class="banner-slide"
				:class="currentBanner === index ? 'banner-slide-active' : ''">
				<view class="banner-bg-image" :style="getBannerStyle(item)"></view>
			</view>
			<!-- <view class="banner-overlay"></view>
			<view class="banner-content">
				<text class="banner-title">高性能GPU</text>
				<text class="banner-subtitle">弹性租赁 灵活高效</text>
				<view class="banner-tag">稳定算力支持，助力业务快速增长</view>
			</view> -->
		</view>

		<view class="banner-dots">
			<view v-for="(item, index) in bannerList" :key="item.id" class="banner-dot"
				:class="currentBanner === index ? 'banner-dot-active' : ''" @click.stop="handleSwitchBanner(index)"></view>
		</view>

		<view v-if="gpuList.length">

			<view class="section-header">
				<view class="section-line"></view>
				<text class="section-dot">•</text>
				<text class="section-title">GPU类型介绍</text>
				<text class="section-dot">•</text>
				<view class="section-line"></view>
			</view>

			<view v-if="gpuList.length" class="gpu-grid">
				<view v-for="item in gpuList" :key="item.id" class="gpu-card" @click.stop="handleBuy(item)">
					<image class="gpu-image" :src="item.image" mode="aspectFit" />
					<text class="gpu-name">{{ item.name }}</text>
					<text class="gpu-spec">{{ item.spec }}</text>
					<!-- <text class="gpu-spec">{{ item.specSub }}</text> -->
					<view class="buy-btn" hover-class="buy-btn-hover" hover-stay-time="120">
						<text class="buy-btn-text">点击购买</text>
						<u-icon class="buy-btn-arrow" name="arrow-right" color="#3268f4" size="15"></u-icon>
					</view>
				</view>
			</view>


			<view class="feature-row">
				<view v-for="item in featureList" :key="item.key" class="feature-item">
					<view class="feature-icon-wrap">
						<image class="feature-icon" :src="item.icon" mode="aspectFit" />
					</view>
					<text class="feature-title">{{ item.title }}</text>
					<text class="feature-desc">{{ item.desc }}</text>
				</view>
			</view>
			<text class="bottom-text">— 到底部了哦 —</text>
		</view>

		<!-- <view v-else>
			<u-empty mode="data" icon="../../static/img/null.png" style="margin-top: 120rpx;">
			</u-empty>
		</view> -->
	</view>
</template>

<script>
import {
	appFetchGpuConfigDetail,
	appFetchGpuConfigs,
	appFetchHomeBanners
} from '../../common/api'

export default {
	data() {
		return {
			// 当前轮播下标。
			currentBanner: 0,
			// 轮播定时器。
			bannerTimer: null,
			// 轮播触摸起点横坐标。
			bannerTouchStartX: 0,
			// 首页轮播图数据。
			bannerList: [
				{ id: 'banner-1', image: '../../static/banne/1.png', position: 'center center' }
			],
			// GPU 列表数据。
			gpuList: [],
			// 底部服务特点数据。
			featureList: [
				{ key: 'stable', title: '稳定可靠', desc: '高可用架构', icon: '../../static/img/bottom-1.png' },
				{ key: 'rent', title: '灵活租赁', desc: '按需付费', icon: '../../static/img/bottom-2.png' },
				{ key: 'secure', title: '安全保障', desc: '数据加密', icon: '../../static/img/bottom-3.png' },
				{ key: 'service', title: '专业服务', desc: '7x24小时支持', icon: '../../static/img/bottom-4.png' }
			]
		}
	},
	onLoad() {
		this.startBannerLoop()
		this.loadHomeData()
	},
	onUnload() {
		this.stopBannerLoop()
	},
	methods: {
		// 加载首页接口数据。
		async loadHomeData() {
			try {
				await Promise.all([
					this.loadBannerList(),
					this.loadGpuList()
				])
			} catch (error) {
				return
			}
		},
		// 加载首页轮播图列表。
		async loadBannerList() {
			try {
				const bannerData = await appFetchHomeBanners()
				if (!Array.isArray(bannerData) || !bannerData.length) {
					return
				}
				this.bannerList = bannerData.map((item) => {
					return {
						id: item.id,
						image: item.imageUrl,
						position: 'center center'
					}
				})
				this.currentBanner = 0
				this.startBannerLoop()
			} catch (error) {
				return
			}
		},
		// 加载 GPU 列表数据。
		async loadGpuList() {
			try {
				const gpuConfigList = await appFetchGpuConfigs()
				if (!Array.isArray(gpuConfigList) || !gpuConfigList.length) {
					this.gpuList = []
					return
				}
				const gpuDetailList = await Promise.all(gpuConfigList.map(async (item, index) => {
					try {
						const detail = await appFetchGpuConfigDetail({
							id: item.id
						})
						return {
							id: detail.id || item.id,
							name: detail.name ? detail.name + (detail.memory_size ? ' / ' + detail.memory_size : '') : 'GPU配置',
							spec: item.description || detail.description || '参数待补充',
							specSub: detail.price ? '价格：￥' + detail.price : (detail.stock || detail.stock === 0) ? '库存：' + detail.stock : '点击查看详情',
							image: detail.logo || item.logoUrl || (index % 2 === 1 ? '../../static/img/gpu-2.png' : '../../static/img/gpu-1.png')
						}
					} catch (error) {
						return {
							id: item.id,
							name: 'GPU配置',
							spec: item.description || '参数待补充',
							specSub: '点击查看详情',
							image: item.logoUrl || (index % 2 === 1 ? '../../static/img/gpu-2.png' : '../../static/img/gpu-1.png')
						}
					}
				}))
				this.gpuList = gpuDetailList
			} catch (error) {
				this.gpuList = []
				return
			}
		},
		// 获取轮播背景图样式。
		getBannerStyle(item) {
			return {
				backgroundImage: 'url(' + item.image + ')',
				backgroundPosition: item.position || 'center center',
				backgroundSize: '100% 100%'
			}
		},
		// 启动顶部 banner 自动轮播。
		startBannerLoop() {
			this.stopBannerLoop()
			if (!this.bannerList.length || this.bannerList.length === 1) {
				return
			}
			this.bannerTimer = setInterval(() => {
				this.currentBanner = (this.currentBanner + 1) % this.bannerList.length
			}, 3000)
		},
		// 停止顶部 banner 自动轮播。
		stopBannerLoop() {
			if (!this.bannerTimer) {
				return
			}
			clearInterval(this.bannerTimer)
			this.bannerTimer = null
		},
		// 处理 banner 触摸开始。
		handleBannerTouchStart(event) {
			const touch = (event.touches && event.touches[0]) || event || {}
			this.bannerTouchStartX = Number(touch.clientX ?? touch.pageX ?? touch.x ?? 0) || 0
		},
		// 处理 banner 触摸结束。
		handleBannerTouchEnd(event) {
			if (this.bannerList.length <= 1) {
				return
			}
			const touch = (event.changedTouches && event.changedTouches[0]) || event || {}
			const endX = Number(touch.clientX ?? touch.pageX ?? touch.x ?? 0) || 0
			const deltaX = endX - this.bannerTouchStartX
			if (Math.abs(deltaX) < 40) {
				return
			}
			if (deltaX < 0) {
				this.handleSwitchBanner(this.currentBanner + 1)
				return
			}
			this.handleSwitchBanner(this.currentBanner - 1)
		},
		// 手动切换 banner。
		handleSwitchBanner(index) {
			if (!this.bannerList.length) {
				return
			}
			const total = this.bannerList.length
			this.currentBanner = (Number(index) % total + total) % total
			this.startBannerLoop()
		},
		// 处理点击轮播图。
		handleBannerClick(item) {
			this.$utils.openUrl(this.$routeMap.userHome.bannerDetail.path + '?id=' + item.id)
		},
		// 处理点击购买按钮。
		handleBuy(item) {
			this.$utils.openUrl(this.$routeMap.userHome.gpuDetail.path + '?id=' + item.id)
		}
	}
}
</script>

<style scoped>
page {
	background: #F4F8FE;
}

.home-page {
	min-height: 100vh;
	padding: 18rpx 20rpx 42rpx;
	box-sizing: border-box;
	background: #F4F8FE;
}

.banner-card {
	position: relative;
	height: 300rpx;
	border-radius: 28rpx;
	box-shadow: 0 12rpx 28rpx rgba(19, 39, 93, 0.2);
	overflow: hidden;
	background: #173a9f;
}

.banner-slide {
	position: absolute;
	left: 0;
	top: 0;
	z-index: 0;
	width: 100%;
	height: 100%;
	opacity: 0;
	transition: opacity 0.45s ease;
}

.banner-slide-active {
	z-index: 1;
	opacity: 1;
}

.banner-bg-image {
	width: 100%;
	height: 100%;
	background-repeat: no-repeat;
	background-size: 100% 100%;
	background-position: center center;
}

.banner-slide-active .banner-bg-image {
	filter: none;
}

.banner-overlay {
	position: absolute;
	left: 0;
	top: 0;
	z-index: 2;
	width: 100%;
	height: 100%;
	pointer-events: none;
	background: linear-gradient(90deg, rgba(19, 48, 137, 0.72) 0%, rgba(19, 48, 137, 0.48) 34%, rgba(8, 20, 47, 0.08) 100%);
}

.banner-content {
	position: absolute;
	left: 26rpx;
	top: 50%;
	z-index: 3;
	max-width: 370rpx;
	pointer-events: none;
	transform: translateY(-50%);
}

.banner-title {
	display: block;
	font-size: 58rpx;
	line-height: 66rpx;
	font-weight: 700;
	color: #ffffff;
}

.banner-subtitle {
	display: block;
	margin-top: 14rpx;
	font-size: 36rpx;
	line-height: 46rpx;
	font-weight: 600;
	color: #dbe6ff;
}

.banner-tag {
	display: inline-flex;
	align-items: center;
	margin-top: 22rpx;
	padding: 0 18rpx;
	height: 42rpx;
	border-radius: 999rpx;
	/* background: rgba(110, 152, 255, 0.24); */
	font-size: 20rpx;
	line-height: 42rpx;
	color: #dce7ff;
}

.banner-dots {
	display: flex;
	align-items: center;
	justify-content: center;
	margin-top: 18rpx;
}

.banner-dot {
	width: 10rpx;
	height: 10rpx;
	margin: 0 8rpx;
	border-radius: 50%;
	background: #b7bfd0;
	transition: all 0.2s ease;
}

.banner-dot-active {
	width: 56rpx;
	border-radius: 999rpx;
	background: #78a7ff;
}

.section-header {
	margin-top: 30rpx;
	display: flex;
	align-items: center;
	justify-content: center;
}

.section-line {
	width: 92rpx;
	height: 2rpx;
	background: #d6deed;
}

.section-dot {
	margin: 0 12rpx 0 14rpx;
	font-size: 24rpx;
	line-height: 24rpx;
	color: #3c73f6;
}

.section-title {
	font-size: 38rpx;
	line-height: 46rpx;
	font-weight: 700;
	color: #313742;
}

.gpu-grid {
	margin-top: 10rpx;
	display: flex;
	flex-wrap: wrap;
	justify-content: space-between;
}

.gpu-card {
	width: 344rpx;
	margin-top: 18rpx;
	padding: 20rpx 18rpx 24rpx;
	border-radius: 24rpx;
	background: #ffffff;
	box-shadow: 0 12rpx 28rpx rgba(31, 41, 55, 0.05);
	box-sizing: border-box;
}

.gpu-image {
	width: 100%;
	height: 160rpx;
	/* border-radius: 30rpx; */
}

.gpu-name {
	display: block;
	margin-top: 14rpx;
	font-size: 38rpx;
	line-height: 46rpx;
	font-weight: 700;
	text-align: center;
	color: #2c3138;
}

.gpu-spec {
	display: block;
	margin-top: 8rpx;
	font-size: 22rpx;
	line-height: 30rpx;
	text-align: center;
	color: #7b8393;
}

.buy-btn {
	width: 164rpx;
	height: 54rpx;
	margin: 22rpx auto 0;
	border: 2rpx solid #4b7bff;
	border-radius: 60rpx;
	background: #ffffff;
	font-size: 26rpx;
	font-weight: 600;
	color: #3268f4;
	box-sizing: border-box;
	display: flex;
	align-items: center;
	justify-content: center;
	transition: transform 0.12s ease, box-shadow 0.12s ease;
}

.buy-btn-text {
	line-height: 1;

}

.buy-btn-arrow {
	margin-left: -5rpx;
	line-height: 1;
}

.buy-btn-hover {
	transform: translateY(4rpx);
	box-shadow: 0 4rpx 8rpx rgba(50, 104, 244, 0.1);
}

.feature-row {
	margin-top: 38rpx;
	display: flex;
	justify-content: space-between;
}

.feature-item {
	width: 24%;
	display: flex;
	flex-direction: column;
	align-items: center;
}

.feature-icon-wrap {
	width: 54rpx;
	height: 54rpx;
	display: flex;
	align-items: center;
	justify-content: center;
}

.feature-icon {
	width: 34rpx;
	height: 34rpx;
}

.feature-title {
	display: block;
	margin-top: 12rpx;
	font-size: 24rpx;
	line-height: 30rpx;
	font-weight: 600;
	text-align: center;
	color: #323844;
}

.feature-desc {
	display: block;
	margin-top: 6rpx;
	font-size: 20rpx;
	line-height: 28rpx;
	text-align: center;
	color: #8d95a4;
}

.bottom-text {
	display: block;
	margin-top: 34rpx;
	font-size: 24rpx;
	line-height: 32rpx;
	text-align: center;
	color: #c0c6d3;
}
</style>

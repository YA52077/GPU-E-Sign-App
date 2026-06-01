<template>
	<view class="me-page">
		

		<view class="profile-card">
			<view class="avatar">{{ userInfo.avatarText }}</view>
			<view class="profile-info">
				<text class="company-name">{{ userInfo.companyName }}</text>
				<text class="company-code">信用代码: {{ userInfo.companyCode }}</text>
			</view>
		</view>

		<view class="vip-banner">
			<view class="vip-left">
				<text class="vip-label">我的等级：</text>
				<image class="vip-badge-icon" src="../../static/img/dengji.png" mode="aspectFit" />
				<text class="vip-level">{{ userInfo.levelName }}</text>
			</view>
			<view class="vip-btn" @click="handleCompanyInfoClick">查看企业信息</view>
		</view>

		<view class="section-card order-card">
			<view class="section-header">
				<text class="section-title">我的订单</text>
				<view class="section-more" @click="handleViewAllOrders">
					<text class="section-more-text">查看全部</text>
					<text class="section-arrow">›</text>
				</view>
			</view>

			<view class="order-grid">
				<view v-for="item in orderItems" :key="item.key" class="order-item" @click="handleOrderClick(item)">
					<view class="order-icon-wrap">
						<image class="order-icon" :src="item.iconSrc" mode="aspectFit" />
					</view>
					<text class="order-text">{{ item.label }}</text>
				</view>
			</view>
		</view>

		<view class="section-card tools-card">
			<view class="section-header section-header-tools">
				<text class="section-title">服务与工具</text>
			</view>

			<view class="tools-grid">
				<view v-for="item in toolItems" :key="item.key" class="tool-item" @click="handleToolClick(item)">
					<image class="tool-icon" :src="item.iconSrc" mode="aspectFit" />
					<text class="tool-text">{{ item.label }}</text>
				</view>
			</view>
		</view>

		<view v-if="showLogoutPopup" class="logout-mask" @click="closeLogoutPopup">
			<view class="logout-popup" @click.stop>
				<view class="logout-icon-wrap">
					<image class="logout-icon" src="../../static/img/exit.png" mode="aspectFit" />
				</view>
				<text class="logout-title">退出登录</text>
				<text class="logout-desc">您确定要退出当前账号吗？</text>
				<view class="logout-confirm-btn" @click="confirmLogout">确认退出</view>
				<view class="logout-cancel-btn" @click="closeLogoutPopup">取消</view>
				<view class="logout-tip-row">
					<text class="logout-tip-icon">i</text>
					<text class="logout-tip-text">退出后需重新登录身份</text>
				</view>
			</view>
		</view>

		<text class="bottom-text">— 到底部了哦 —</text>
	</view>
</template>

<script>
	import { appFetchUserInfo,appForgotLogout } from '../../common/api'

	export default {
		data() {
			return {
				// 页面展示用的用户信息。
				userInfo: {
					avatarText: '用户',
					companyName: '未获取到企业名称',
					companyCode: '暂无',
					levelName: '普通用户'
				},
				// 订单入口数据。
				orderItems: [
					{ key: 'pending', label: '付款中', tab: 'PAYING', iconSrc: '../../static/img/daifukuan.png' },
					{ key: 'paid', label: '支付审核', tab: 'PAY_REVIEW', iconSrc: '../../static/img/yifukuan.png' },
					{ key: 'shipping', label: '待邮寄', tab: 'CONTRACT_POST', iconSrc: '../../static/img/youjizhong.png' },
					{ key: 'contract', label: '合同审核', tab: 'CONTRACT_REVIEW', iconSrc: '../../static/img/htsh.png' },
					{ key: 'done', label: '已完成', tab: 'COMPLETED', iconSrc: '../../static/img/yiwancheng.png' }
				],
				// 工具入口数据。
				toolItems: [
					{ key: 'seal', label: '印章管理', iconSrc: '../../static/img/yinzhang.png', type: 'route' ,path: this.$routeMap.sealManagement.path},
					{ key: 'password', label: '设置密码', iconSrc: '../../static/img/mima.png', type: 'route', path: this.$routeMap.setPassword.path },
					{ key: 'language', label: '选择语言', iconSrc: '../../static/img/yuyan.png', type: 'route', path: this.$routeMap.choiceLanguage.path },
					{ key: 'logout', label: '退出登录', iconSrc: '../../static/img/exit.png', type: 'logout' }
				],
				// 是否显示退出登录弹窗。
				showLogoutPopup: false,
				// 是否正在加载用户信息。
				isLoadingUserInfo: false
			}
		},
		onShow() {
			this.initUserInfo()
			this.loadUserInfo()
		},
		methods: {
			// 初始化页面用户信息。
			initUserInfo() {
				const storeUserInfo = this.$store.state.$userInfo || {}
				const localUserInfo = uni.getStorageSync('userInfo') || {}
				this.applyUserInfo(storeUserInfo.id || Object.keys(storeUserInfo).length ? storeUserInfo : localUserInfo)
			},
			// 加载个人中心用户信息。
			async loadUserInfo() {
				this.isLoadingUserInfo = true
				try {
					const userInfo = await appFetchUserInfo()
					this.saveUserInfo(userInfo)
					this.applyUserInfo(userInfo)
				} catch (error) {
					return
				} finally {
					this.isLoadingUserInfo = false
				}
			},
			// 应用接口返回的用户信息。
			applyUserInfo(userInfo) {
				const companyName = this.getCompanyName(userInfo)
				this.userInfo = {
					avatarText: this.getUserAvatarText(companyName),
					companyName,
					companyCode: this.getCompanyCode(userInfo),
					levelName: this.getUserLevel(userInfo)
				}
			},
			// 同步缓存与 Vuex 用户信息。
			saveUserInfo(userInfo) {
				uni.setStorageSync('userInfo', userInfo || {})
				this.$store.commit('setUserInfo', userInfo || {})
			},
			// 获取公司展示名称。
			getCompanyName(userInfo) {
				if (!userInfo || typeof userInfo !== 'object') {
					return '未获取到企业名称'
				}
				return userInfo.companyName || userInfo.enterpriseName || userInfo.name || userInfo.nickname || '未获取到企业名称'
			},
			// 获取信用代码展示文本。
			getCompanyCode(userInfo) {
				if (!userInfo || typeof userInfo !== 'object') {
					return '暂无'
				}
				return userInfo.creditCode || userInfo.socialCreditCode || userInfo.licenseNo || '暂无'
			},
			// 获取等级展示文本。
			getUserLevel(userInfo) {
				if (!userInfo || typeof userInfo !== 'object') {
					return '普通用户'
				}
				return userInfo.dealerLevelName || '普通用户'
			},
			// 从名称中生成头像文字。
			getUserAvatarText(name) {
				const safeName = (name || '').replace(/\s+/g, '')
				if (!safeName) {
					return '用户'
				}
				return safeName.slice(0, 2)
			},
			// 跳转企业信息页。
			handleCompanyInfoClick() {
				this.$utils.openUrl(this.$routeMap.corporateInformation.path)
			},
			// 查看全部订单。
			handleViewAllOrders() {
				this.$utils.openUrl(this.$routeMap.myOrder.path)
			},
			// 处理订单入口点击。
			handleOrderClick(item) {
				this.$utils.openUrl(this.$routeMap.myOrder.path + '?tab=' + item.tab)
			},
			// 处理工具入口点击。
			handleToolClick(item) {
				if (item.type === 'logout') {
					this.showLogoutPopup = true
					return
				}
				if (item.type === 'route' && item.path) {
					this.$utils.openUrl(item.path)
					return
				}
				uni.showToast({
					title: item.label + '待接入',
					icon: 'none'
				})
			},
			// 关闭退出登录弹窗。
			closeLogoutPopup() {
				this.showLogoutPopup = false
			},
			// 清理登录态数据。
			clearLoginState() {
				uni.removeStorageSync('token')
				uni.removeStorageSync('userInfo')
				this.$store.commit('setUserInfo', {})
			},
			// 确认退出登录。
			async confirmLogout() {
				try {
					const logout = await appForgotLogout()
					console.log(logout)
				} catch (error) {
					return
				} finally {
					this.showLogoutPopup = false
					this.clearLoginState()
					this.$utils.openUrlTo(this.$routeMap.userLogin.path)
				}
			}
		}
	}
</script>

<style scoped>
	page {
		background: #EAF2FF;
	}

	.me-page {
		position: relative;
		/* min-height: 100vh; */
		padding: 0 18rpx 40rpx;
		box-sizing: border-box;
		background: #EAF2FF;
		overflow: hidden;
	}

	.me-top-bg {
		position: absolute;
		left: 0;
		top: 0;
		width: 750rpx;
		height: 320rpx;
		background: linear-gradient(180deg, #eaf2ff 0%, #f3f6fb 100%);
	}

	.status-bar {
		height: var(--status-bar-height);
	}

	.page-title {
		position: relative;
		z-index: 2;
		display: block;
		padding-top: 10rpx;
		font-size: 38rpx;
		line-height: 54rpx;
		font-weight: 700;
		text-align: center;
		color: #2f3137;
	}

	.profile-card {
		position: relative;
		z-index: 2;
		margin-top: 36rpx;
		padding: 0 8rpx;
		display: flex;
		align-items: center;
	}

	.avatar {
		width: 96rpx;
		height: 96rpx;
		border-radius: 50%;
		background: linear-gradient(180deg, #3c73f6 0%, #2f62e9 100%);
		box-shadow: 0 10rpx 24rpx rgba(51, 103, 240, 0.22);
		font-size: 34rpx;
		font-weight: 700;
		line-height: 96rpx;
		text-align: center;
		color: #ffffff;
		flex-shrink: 0;
	}

	.profile-info {
		margin-left: 20rpx;
		flex: 1;
		display: flex;
		flex-direction: column;
	}

	.company-name {
		font-size: 40rpx;
		line-height: 56rpx;
		font-weight: 700;
		color: #2f3137;
	}

	.company-code {
		margin-top: 8rpx;
		font-size: 24rpx;
		line-height: 34rpx;
		color: #8c93a3;
	}

	.vip-banner {
		position: relative;
		z-index: 2;
		margin-top: 28rpx;
		padding: 0 24rpx;
		height: 112rpx;
		border-radius: 22rpx;
		background: linear-gradient(90deg, #fce8b8 0%, #f7d88e 100%);
		box-shadow: 0 8rpx 24rpx rgba(215, 166, 65, 0.12);
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.vip-left {
		display: flex;
		align-items: center;
		flex: 1;
	}

	.vip-label,
	.vip-level {
		font-size: 28rpx;
		line-height: 36rpx;
		font-weight: 600;
		color: #7a560a;
	}

	.vip-badge-icon {
		width: 38rpx;
		height: 38rpx;
		margin: 0 10rpx;
		flex-shrink: 0;
	}

	.vip-btn {
		padding: 0 22rpx;
		height: 54rpx;
		border-radius: 27rpx;
		background: #2f3137;
		font-size: 22rpx;
		line-height: 54rpx;
		color: #ffffff;
		flex-shrink: 0;
	}

	.section-card {
		position: relative;
		z-index: 2;
		margin-top: 30rpx;
		padding: 28rpx 24rpx 26rpx;
		border-radius: 22rpx;
		background: #ffffff;
		box-shadow: 0 10rpx 30rpx rgba(31, 41, 55, 0.04);
	}

	.section-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.section-header-tools {
		margin-bottom: 8rpx;
	}

	.section-title {
		font-size: 40rpx;
		line-height: 48rpx;
		font-weight: 700;
		color: #2f3137;
	}

	.section-more {
		display: flex;
		align-items: center;
	}

	.section-more-text {
		font-size: 24rpx;
		line-height: 32rpx;
		color: #a4adbd;
	}

	.section-arrow {
		margin-left: 6rpx;
		font-size: 28rpx;
		line-height: 28rpx;
		color: #c2c8d3;
	}

	.order-grid {
		margin-top: 26rpx;
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.order-item {
		width: 20%;
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.order-icon-wrap {
		position: relative;
		width: 84rpx;
		height: 84rpx;
		border-radius: 22rpx;
		background: #f7f9ff;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.order-icon {
		width: 44rpx;
		height: 44rpx;
	}

	.order-text,
	.tool-text {
		margin-top: 16rpx;
		font-size: 24rpx;
		line-height: 34rpx;
		text-align: center;
		color: #4a4f57;
	}

	.tools-grid {
		margin-top: 22rpx;
		display: flex;
		flex-wrap: wrap;
	}

	.tool-item {
		width: 25%;
		margin-top: 24rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.tool-icon {
		width: 44rpx;
		height: 44rpx;
	}

	.logout-mask {
		position: fixed;
		left: 0;
		top: 0;
		z-index: 99;
		width: 100%;
		height: 100%;
		background: rgba(0, 0, 0, 0.45);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 0 40rpx;
		box-sizing: border-box;
	}

	.logout-popup {
		width: 100%;
		padding: 56rpx 32rpx 30rpx;
		border-radius: 30rpx;
		background: #ffffff;
		box-sizing: border-box;
	}

	.logout-icon-wrap {
		width: 112rpx;
		height: 112rpx;
		margin: 0 auto;
		border-radius: 50%;
		background: #dfe9ff;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.logout-icon {
		width: 46rpx;
		height: 46rpx;
	}

	.logout-title {
		display: block;
		margin-top: 34rpx;
		font-size: 42rpx;
		line-height: 50rpx;
		font-weight: 700;
		text-align: center;
		color: #2f3137;
	}

	.logout-desc {
		display: block;
		margin-top: 18rpx;
		font-size: 26rpx;
		line-height: 36rpx;
		text-align: center;
		color: #b0b4bf;
	}

	.logout-confirm-btn,
	.logout-cancel-btn {
		height: 86rpx;
		border-radius: 18rpx;
		font-size: 30rpx;
		line-height: 86rpx;
		text-align: center;
	}

	.logout-confirm-btn {
		margin-top: 34rpx;
		background: #3367f0;
		box-shadow: 0 8rpx 18rpx rgba(51, 103, 240, 0.2);
		color: #ffffff;
	}

	.logout-cancel-btn {
		margin-top: 18rpx;
		border: 2rpx solid #e3e7f0;
		background: #ffffff;
		color: #5d6ea3;
	}

	.logout-tip-row {
		margin-top: 22rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.logout-tip-icon {
		width: 24rpx;
		height: 24rpx;
		border-radius: 50%;
		background: #edf0f5;
		font-size: 18rpx;
		line-height: 24rpx;
		text-align: center;
		color: #98a0af;
	}

	.logout-tip-text {
		margin-left: 8rpx;
		font-size: 22rpx;
		line-height: 30rpx;
		color: #98a0af;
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

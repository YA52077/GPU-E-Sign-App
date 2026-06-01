<template>
	<view class="corporate-page">
		<view class="hero-card">
			<view class="hero-top">
				<view class="hero-user">
					<view class="hero-avatar-wrap">
						<view class="hero-avatar">{{ corporateInfo.avatarText }}</view>
					</view>
					<view class="hero-user-info">
						<text class="hero-name">{{ corporateInfo.legalPerson }}</text>
						<text class="hero-role">{{ corporateInfo.roleName }}</text>
					</view>
				</view>
				<image class="hero-verify-icon" src="../../../static/img/renzhen.png" mode="aspectFit" />
			</view>

			<view class="hero-level">
				<image class="hero-level-icon" src="../../../static/img/renzhen-s.png" mode="aspectFit" />
				<text class="hero-level-text">{{ corporateInfo.levelName }}</text>
			</view>
		</view>

		<view class="info-card">
			<view class="card-header">
				<text class="card-title">企业认证信息</text>
				<image class="card-header-icon" src="../../../static/img/qiye-s.png" mode="aspectFit" />
			</view>
			<view class="card-divider"></view>

			<view class="info-item">
				<text class="info-label">公司名称</text>
				<text class="info-value">{{ corporateInfo.companyName }}</text>
			</view>

			<view class="info-item">
				<text class="info-label">统一社会信用代码</text>
				<text class="info-value info-value-code">{{ corporateInfo.companyCode }}</text>
			</view>

			<view class="info-item">
				<text class="info-label">法定代表人</text>
				<view class="legal-row">
					<text class="info-value">{{ corporateInfo.legalPerson }}</text>
					<text v-if="corporateInfo.isVerified" class="verified-tag">已认证</text>
				</view>
			</view>
		</view>

		<view class="info-card">
			<view class="card-header">
				<text class="card-title">联系方式</text>
				<image class="card-header-icon" src="../../../static/img/zhengjian.png" mode="aspectFit" />
			</view>
			<view class="card-divider"></view>

			<view class="info-item">
				<text class="info-label">联系电话</text>
				<text class="info-value">+86 {{ corporateInfo.phone }}</text>
			</view>

			<view class="info-item info-item-last">
				<text class="info-label">电子邮箱</text>
				<text class="info-value">{{ corporateInfo.email }}</text>
			</view>
		</view>
	</view>
</template>

<script>
	import { appFetchUserInfo } from '../../../common/api'

	export default {
		data() {
			return {
				// 企业信息展示数据。
				corporateInfo: {
					avatarText: '企业',
					legalPerson: '未获取到法人信息',
					roleName: '企业认证用户',
					levelName: '普通用户',
					companyName: '未获取到企业名称',
					companyCode: '暂无',
					phone: '暂无',
					email: '暂无',
					isVerified: true
				},
				// 是否正在加载企业信息。
				isLoadingCorporateInfo: false
			}
		},
		onShow() {
			this.initCorporateInfo()
			this.loadCorporateInfo()
		},
		methods: {
			// 初始化企业信息数据。
			initCorporateInfo() {
				const storeUserInfo = this.$store.state.$userInfo || {}
				const localUserInfo = uni.getStorageSync('userInfo') || {}
				this.applyCorporateInfo(storeUserInfo.id || Object.keys(storeUserInfo).length ? storeUserInfo : localUserInfo)
			},
			// 加载企业信息接口数据。
			async loadCorporateInfo() {
				this.isLoadingCorporateInfo = true
				try {
					const userInfo = await appFetchUserInfo()
					this.saveCorporateInfo(userInfo)
					this.applyCorporateInfo(userInfo)
				} catch (error) {
					return
				} finally {
					this.isLoadingCorporateInfo = false
				}
			},
			// 应用企业信息展示数据。
			applyCorporateInfo(userInfo) {
				const companyName = this.getCompanyName(userInfo)
				const legalPerson = this.getLegalPerson(userInfo)
				this.corporateInfo = {
					avatarText: this.getAvatarText(companyName),
					legalPerson,
					roleName: this.getRoleName(userInfo),
					levelName: this.getLevelName(userInfo),
					companyName,
					companyCode: this.getCompanyCode(userInfo),
					phone: this.getPhone(userInfo),
					email: this.getEmail(userInfo),
					isVerified: true
				}
			},
			// 同步企业信息到本地缓存与 Vuex。
			saveCorporateInfo(userInfo) {
				uni.setStorageSync('userInfo', userInfo || {})
				this.$store.commit('setUserInfo', userInfo || {})
			},
			// 获取公司名称。
			getCompanyName(userInfo) {
				if (!userInfo || typeof userInfo !== 'object') {
					return '未获取到企业名称'
				}
				return userInfo.companyName || userInfo.enterpriseName || userInfo.name || userInfo.nickname || '未获取到企业名称'
			},
			// 获取统一社会信用代码。
			getCompanyCode(userInfo) {
				if (!userInfo || typeof userInfo !== 'object') {
					return '暂无'
				}
				return userInfo.creditCode || userInfo.socialCreditCode || userInfo.licenseNo || '暂无'
			},
			// 获取法定代表人名称。
			getLegalPerson(userInfo) {
				if (!userInfo || typeof userInfo !== 'object') {
					return '未获取到法人信息'
				}
				return userInfo.legalPerson || userInfo.legalName || userInfo.realName || userInfo.contactName || userInfo.username || '未获取到法人信息'
			},
			// 获取角色名称。
			getRoleName(userInfo) {
				if (!userInfo || typeof userInfo !== 'object') {
					return '企业认证用户'
				}
				return userInfo.roleName || userInfo.role || '企业认证用户'
			},
			// 获取等级名称。
			getLevelName(userInfo) {
				if (!userInfo || typeof userInfo !== 'object') {
					return '普通用户'
				}
				return userInfo.dealerLevelName || '普通用户'
			},
			// 获取联系电话。
			getPhone(userInfo) {
				if (!userInfo || typeof userInfo !== 'object') {
					return '暂无'
				}
				const phone = userInfo.mobile || userInfo.loginMobile || userInfo.phone || ''
				return phone ? this.$utils.hidePhone(phone) : '暂无'
			},
			// 获取电子邮箱。
			getEmail(userInfo) {
				if (!userInfo || typeof userInfo !== 'object') {
					return '暂无'
				}
				return userInfo.email || userInfo.mailbox || '暂无'
			},
			// 获取头像简称。
			getAvatarText(name) {
				const safeName = (name || '').replace(/\s+/g, '')
				if (!safeName) {
					return '企业'
				}
				return safeName.slice(0, 2)
			}
		}
	}
</script>

<style scoped>
	page {
		background: #eaf2ff;
	}

	.corporate-page {
		min-height: 100vh;
		padding: 22rpx 22rpx 40rpx;
		box-sizing: border-box;
		background: #eaf2ff;
	}

	.hero-card {
		padding: 28rpx;
		border-radius: 22rpx;
		background: linear-gradient(180deg, #1558cb 0%, #0e4ab4 100%);
		box-shadow: 0 12rpx 28rpx rgba(16, 74, 180, 0.22);
	}

	.hero-top {
		display: flex;
		justify-content: space-between;
	}

	.hero-user {
		display: flex;
		align-items: center;
	}

	.hero-avatar-wrap {
		width: 96rpx;
		height: 96rpx;
		border-radius: 50%;
		padding: 4rpx;
		box-sizing: border-box;
		background: rgba(255, 255, 255, 0.18);
	}

	.hero-avatar {
		width: 100%;
		height: 100%;
		border-radius: 50%;
		background: #ffffff;
		font-size: 34rpx;
		font-weight: 700;
		line-height: 88rpx;
		text-align: center;
		color: #2f62e9;
	}

	.hero-user-info {
		margin-left: 20rpx;
		display: flex;
		flex-direction: column;
	}

	.hero-name {
		font-size: 44rpx;
		line-height: 52rpx;
		font-weight: 700;
		color: #ffffff;
	}

	.hero-role {
		margin-top: 8rpx;
		font-size: 24rpx;
		line-height: 32rpx;
		color: rgba(255, 255, 255, 0.82);
	}

	.hero-verify-icon {
		width: 173rpx;
		height: 166rpx;
		flex-shrink: 0;
	}

	.hero-level {
		border-radius: 12rpx;
		background: rgba(255, 255, 255, 0.1);
		box-sizing: border-box;
		border: 1.92rpx solid rgba(255, 255, 255, 0.2);
		backdrop-filter: blur(30.77rpx) saturate(100%);
		padding: 0 20rpx;
		display: flex;
		align-items: center;
		height: 68rpx;
		margin-top: 28rpx;
	}

	.hero-level-icon {
		width: 28rpx;
		height: 28rpx;
	}

	.hero-level-text {
		margin-left: 14rpx;
		font-size: 28rpx;
		line-height: 36rpx;
		font-weight: 500;
		color: #ffe38e;
	}

	.info-card {
		margin-top: 24rpx;
		padding: 24rpx 28rpx 10rpx;
		border-radius: 22rpx;
		background: #ffffff;
		box-shadow: 0 8rpx 26rpx rgba(31, 41, 55, 0.04);
	}

	.card-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.card-title {
		font-size: 36rpx;
		line-height: 48rpx;
		font-weight: 700;
		color: #2f3137;
	}

	.card-header-icon {
		width: 34rpx;
		height: 34rpx;
	}

	.card-divider {
		height: 1rpx;
		margin-top: 22rpx;
		background: #eceff5;
	}

	.info-item {
		margin-top: 28rpx;
	}

	.info-item-last {
		padding-bottom: 18rpx;
	}

	.info-label {
		display: block;
		font-size: 24rpx;
		line-height: 32rpx;
		color: #8b93a3;
	}

	.info-value {
		display: block;
		margin-top: 14rpx;
		font-size: 30rpx;
		line-height: 44rpx;
		font-weight: 600;
		color: #2f3137;
		word-break: break-all;
	}

	.info-value-code {
		font-size: 40rpx;
		line-height: 50rpx;
	}

	.legal-row {
		margin-top: 14rpx;
		display: flex;
		align-items: center;
		flex-wrap: wrap;
	}

	.legal-row .info-value {
		margin-top: 0;
	}

	.verified-tag {
		margin-left: 16rpx;
		padding: 0 12rpx;
		height: 38rpx;
		border-radius: 10rpx;
		background: #eef4ff;
		font-size: 22rpx;
		line-height: 38rpx;
		color: #3168f4;
	}
</style>

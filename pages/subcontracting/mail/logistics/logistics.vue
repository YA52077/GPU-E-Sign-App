<template>
	<view class="logistics-page">
		<u-sticky>
			<view class="contract-tab-wrap">
				<view class="contract-tab-card">
					<view v-for="tab in contractTabs" :key="tab.key" class="contract-tab-item"
						:class="tab.key === currentContractTab ? 'contract-tab-item-active' : ''"
						@click="handleSwitchContractTab(tab.key)">
						<text class="contract-tab-text"
							:class="tab.key === currentContractTab ? 'contract-tab-text-active' : ''">{{ tab.label
							}}</text>
					</view>
				</view>
			</view>
		</u-sticky>
		

		<scroll-view scroll-y class="logistics-scroll">
			<view class="logistics-content">
				<view v-if="currentLogisticsItem" class="logistics-header-card">
					<view class="logistics-header-left">
						<view class="company-icon-box">
							<image class="company-icon" src="../../../../static/img/wl2.png" mode="aspectFit" />
						</view>
						<view class="company-info">
							<text class="company-name">{{ currentLogisticsItem.expressCompany }}</text>
							<view class="bill-row">
								<text class="bill-label">运单号:</text>
								<text class="bill-value">{{ currentLogisticsItem.expressNo }}</text>
								<image class="bill-copy-icon" src="../../../../static/img/copy.png" mode="aspectFit" @click="handleCopyExpressNo" />
							</view>
							<text class="estimate-text">{{ currentLogisticsItem.progressLabel }}: {{ currentLogisticsItem.progressText }}</text>
						</view>
					</view>
				</view>

				<view v-else class="empty-card">
					<text class="empty-title">暂无物流信息</text>
					<text class="empty-desc">当前合同分类下还没有可展示的物流内容</text>
				</view>

				<view v-if="currentLogisticsItem" class="map-card">
					<view class="map-placeholder">
						<image class="map-bg-image" src="../../../../static/img/map.png" mode="scaleToFill" />
						<view class="map-location-bar">
							<image class="map-location-icon" src="../../../../static/img/site.png" mode="aspectFit" />
							<text class="map-location-text">实时位置：{{ currentLogisticsItem.locationText }}</text>
						</view>
					</view>
				</view>

				<view v-if="currentLogisticsItem" class="timeline-card">
					<view class="timeline-head">
						<image class="timeline-head-icon" src="../../../../static/img/wl.png" mode="aspectFit" />
						<text class="timeline-head-title">物流详情</text>
					</view>

					<view class="timeline-list">
						<view v-for="(item, index) in currentTimelineList" :key="item.localKey" class="timeline-item">
							<view class="timeline-axis">
								<view class="timeline-dot" :class="item.isPrimary ? 'timeline-dot-primary' : ''"></view>
								<view v-if="index !== currentTimelineList.length - 1" class="timeline-line"></view>
							</view>
							<view class="timeline-main">
								<view v-if="item.useBadge" class="timeline-badge" :class="item.isPrimary ? 'timeline-badge-primary' : ''">
									<text class="timeline-badge-text" :class="item.isPrimary ? 'timeline-badge-text-primary' : ''">{{ item.title }}</text>
								</view>
								<text v-else class="timeline-title">{{ item.title }}</text>
								<text class="timeline-time">{{ item.timeText }}</text>
								<text v-if="item.desc" class="timeline-desc">{{ item.desc }}</text>
							</view>
						</view>
					</view>
				</view>

				<text class="bottom-text">— 到底部了哦 —</text>
			</view>
		</scroll-view>
	</view>
</template>

<script>
	import {
		appFetchOrderDetail
	} from '../../../../common/api'

	export default {
		data() {
			return {
				// 当前订单 id。
				orderId: '',
				// 当前选中的合同分类。
				currentContractTab: 'SALES',
				// 当前物流展示列表。
				logisticsItems: [],
				// 是否正在加载物流详情。
				isLoadingLogistics: false
			}
		},
		computed: {
			// 顶部合同分类标签。
			contractTabs() {
				const salesCount = this.logisticsItems.filter((item) => item.contractGroup === 'SALES').length
				const trustCount = this.logisticsItems.filter((item) => item.contractGroup === 'TRUST').length
				return [{
					key: 'SALES',
					label: '销售合同',
					count: salesCount
				}, {
					key: 'TRUST',
					label: '托管合同',
					count: trustCount
				}]
			},
			// 当前分类下的物流列表。
			currentLogisticsList() {
				return this.logisticsItems.filter((item) => item.contractGroup === this.currentContractTab)
			},
			// 当前展示的物流项。
			currentLogisticsItem() {
				return this.currentLogisticsList[0] || null
			},
			// 当前展示的物流时间线。
			currentTimelineList() {
				return this.currentLogisticsItem ? this.buildTimelineList(this.currentLogisticsItem) : []
			}
		},
		onLoad(options) {
			// 初始化物流页数据。
			this.initLogisticsPage(options)
		},
		methods: {
			// 初始化物流页。
			initLogisticsPage(options) {
				this.orderId = (options && options.id) || ''
				this.loadLogisticsDetail()
			},
			// 加载物流详情。
			async loadLogisticsDetail() {
				if (!this.orderId) {
					return
				}
				this.isLoadingLogistics = true
				try {
					const detail = await appFetchOrderDetail({
						id: this.orderId
					})
					this.applyLogisticsDetail(detail)
				} catch (error) {
					return
				} finally {
					this.isLoadingLogistics = false
				}
			},
			// 应用物流详情数据。
			applyLogisticsDetail(detail) {
				const orderDetail = this.getOrderDetailData(detail)
				const contracts = Array.isArray(orderDetail && orderDetail.contracts) ? orderDetail.contracts : []
				this.logisticsItems = contracts.filter((item) => item && item.contractPost).map((item, index) => {
					const contractPost = (item && item.contractPost && typeof item.contractPost === 'object') ? item.contractPost : {}
					const currentFile = (item && item.currentFile && typeof item.currentFile === 'object') ? item.currentFile : {}
					const contractName = item.contractName || currentFile.fileName || item.contractNo || ('合同文件' + (index + 1))
					const expressCompany = contractPost.expressCompany || '顺丰速运'
					const expressNo = contractPost.expressNo || '--'
					const postedAt = contractPost.postedAt || '--'
					const postStatus = contractPost.postStatus || '运输中'
					const postStatusCode = Number(contractPost.postStatusCode) || 0
					const postRemark = contractPost.postRemark || ''
					const receivedAt = contractPost.receivedAt || ''
					const receiveStatus = contractPost.receiveStatus || '待收件'
					const receiveStatusCode = Number(contractPost.receiveStatusCode) || 0
					const receiveRemark = contractPost.receiveRemark || ''
					const receiptAddress = item.receiptAddress || ''
					return {
						localKey: 'logistics-' + (item.contractId || item.id || index),
						contractId: item.contractId || item.id || '',
						contractGroup: this.getContractGroup(contractName),
						contractTitle: contractName,
						contractMeta: currentFile.fileSizeText || '--',
						contractStatus: item.contractStatus || '',
						contractStatusCode: Number(item.contractStatusCode) || 0,
						expressCompany,
						expressNo,
						postedAt,
						postStatus,
						postStatusCode,
						postRemark,
						receivedAt,
						receiveStatus,
						receiveStatusCode,
						receiveRemark,
						receiptAddress,
						receiptContact: item.receiptContact || '',
						receiptPhone: item.receiptPhone || '',
						locationText: this.getLocationText(receiptAddress),
						progressLabel: this.getProgressLabel({
							receivedAt,
							receiveStatus,
							receiveStatusCode
						}),
						progressText: this.getProgressText({
							postedAt,
							receivedAt,
							receiveStatus,
							receiveStatusCode
						})
					}
				})
				this.syncCurrentContractTab()
			},
			// 获取合同分类。
			getContractGroup(contractName) {
				return String(contractName || '').includes('托管') ? 'TRUST' : 'SALES'
			},
			// 同步当前选中的合同分类。
			syncCurrentContractTab() {
				const salesHasData = this.logisticsItems.some((item) => item.contractGroup === 'SALES')
				const trustHasData = this.logisticsItems.some((item) => item.contractGroup === 'TRUST')
				if (this.currentContractTab === 'SALES' && salesHasData) {
					return
				}
				if (this.currentContractTab === 'TRUST' && trustHasData) {
					return
				}
				if (salesHasData) {
					this.currentContractTab = 'SALES'
					return
				}
				if (trustHasData) {
					this.currentContractTab = 'TRUST'
					return
				}
				this.currentContractTab = 'SALES'
			},
			// 切换合同分类。
			handleSwitchContractTab(tabKey) {
				this.currentContractTab = tabKey
			},
			// 复制运单号。
			handleCopyExpressNo() {
				if (!this.currentLogisticsItem || !this.currentLogisticsItem.expressNo || this.currentLogisticsItem.expressNo === '--') {
					return
				}
				uni.setClipboardData({
					data: String(this.currentLogisticsItem.expressNo),
					success: () => {
						uni.showToast({
							title: '复制成功',
							icon: 'none'
						})
					}
				})
			},
			// 获取订单详情主体。
			getOrderDetailData(detail) {
				if (detail && detail.data && typeof detail.data === 'object' && !Array.isArray(detail.data)) {
					return detail.data
				}
				return detail && typeof detail === 'object' ? detail : {}
			},
			// 获取地图位置文案。
			getLocationText(receiptAddress) {
				const addressText = String(receiptAddress || '').trim()
				if (!addressText) {
					return '目的地分拨中心'
				}
				return addressText.length > 12 ? addressText.slice(0, 12) : addressText
			},
			// 获取进度标签。
			getProgressLabel(payload) {
				if (payload && payload.receivedAt) {
					return '收件时间'
				}
				if (Number(payload && payload.receiveStatusCode) === 2 || String(payload && payload.receiveStatus || '').includes('已收件')) {
					return '收件状态'
				}
				return '预计送达'
			},
			// 获取进度文案。
			getProgressText(payload) {
				if (payload && payload.receivedAt) {
					return payload.receivedAt
				}
				const receiveStatus = String(payload && payload.receiveStatus || '').trim()
				if (Number(payload && payload.receiveStatusCode) === 2 || (receiveStatus && receiveStatus !== '待收件')) {
					return receiveStatus || '已收件'
				}
				const estimatedAt = this.shiftDateTime(payload && payload.postedAt ? payload.postedAt : '', 3, 0)
				return estimatedAt === '--' ? '--' : estimatedAt + ' 前'
			},
			// 构建物流时间线。
			buildTimelineList(item) {
				const hasReceived = !!item.receivedAt || item.receiveStatusCode === 2 || String(item.receiveStatus || '').includes('已收件')
				const latestTime = item.receivedAt || this.shiftDateTime(item.postedAt, 2, 4)
				const transferTime = hasReceived ? (item.receivedAt || this.shiftDateTime(item.postedAt, 1, 0)) : this.shiftDateTime(item.postedAt, 1, 20)
				const movingTime = this.shiftDateTime(item.postedAt, 0, 12)
				const collectTime = item.postedAt || '--'
				return [{
					localKey: item.localKey + '-latest',
					title: this.getLatestTimelineTitle(item),
					timeText: latestTime,
					desc: item.contractStatus || '',
					useBadge: true,
					isPrimary: true
				}, {
					localKey: item.localKey + '-transfer',
					title: this.getTransferTimelineTitle(item),
					timeText: transferTime,
					desc: item.receiveRemark || item.receiveStatus || '',
					useBadge: true,
					isPrimary: false
				}, {
					localKey: item.localKey + '-moving',
					title: item.postStatus || '运输中',
					timeText: movingTime,
					desc: item.expressCompany + ' 正在运输途中，请耐心等待',
					useBadge: false,
					isPrimary: false
				}, {
					localKey: item.localKey + '-collect',
					title: item.expressCompany + ' 已揽收',
					timeText: collectTime,
					desc: item.postRemark || (item.expressCompany + ' 已收件，揽收后将持续更新运输状态'),
					useBadge: false,
					isPrimary: false
				}, {
					localKey: item.localKey + '-send',
					title: '商家已发货',
					timeText: item.postedAt || '--',
					desc: '商家已提交纸质合同回执，快递单号：' + item.expressNo,
					useBadge: false,
					isPrimary: false
				}]
			},
			// 获取最新节点标题。
			getLatestTimelineTitle(item) {
				const latestText = String(item.receiveRemark || item.receiveStatus || item.contractStatus || '').trim()
				if (latestText) {
					return '[最新] ' + latestText
				}
				return '[最新] 您的包裹已到达目的地分拨中心'
			},
			// 获取中转节点标题。
			getTransferTimelineTitle(item) {
				if (item.receiveStatusCode === 2 || String(item.receiveStatus || '').includes('已收件')) {
					return '[已签收] ' + (item.receiptContact || '收件人') + ' 已确认收件'
				}
				const locationText = item.locationText === '目的地分拨中心' ? item.locationText : item.locationText + '分拨中心'
				return '[运输中] 快件已到达 ' + locationText
			},
			// 偏移时间。
			shiftDateTime(timeText, dayOffset = 0, hourOffset = 0) {
				const parsedTime = this.parseDateTime(timeText)
				if (!parsedTime) {
					return '--'
				}
				parsedTime.setDate(parsedTime.getDate() + Number(dayOffset || 0))
				parsedTime.setHours(parsedTime.getHours() + Number(hourOffset || 0))
				return this.formatDateTime(parsedTime)
			},
			// 解析时间字符串。
			parseDateTime(timeText) {
				if (!timeText || timeText === '--') {
					return null
				}
				const parsedTime = new Date(String(timeText).replace(/-/g, '/'))
				return Number.isNaN(parsedTime.getTime()) ? null : parsedTime
			},
			// 格式化时间。
			formatDateTime(date) {
				const year = date.getFullYear()
				const month = String(date.getMonth() + 1).padStart(2, '0')
				const day = String(date.getDate()).padStart(2, '0')
				const hour = String(date.getHours()).padStart(2, '0')
				const minute = String(date.getMinutes()).padStart(2, '0')
				return year + '-' + month + '-' + day + ' ' + hour + ':' + minute
			},
			// 返回上一页。
			handleBack() {
				uni.navigateBack({
					delta: 1,
					fail: () => {
						this.$utils.openUrlTo(this.$routeMap.mail.path + '?id=' + this.orderId)
					}
				})
			}
		}
	}
</script>

<style scoped>
	page {
		background: #EAF2FF;
	}

	.logistics-page {
		/* height: 100vh; */
		display: flex;
		flex-direction: column;
		background: #EAF2FF;
	}

	.contract-tab-wrap {
		padding: 18rpx 20rpx 0;
		box-sizing: border-box;
		background: #EAF2FF;
		flex-shrink: 0;
	}

	.logistics-scroll {
		flex: 1;
		min-height: 0;
	}

	.logistics-content {
		padding: 18rpx 20rpx 40rpx;
		box-sizing: border-box;
	}

	.contract-tab-card {
		display: flex;
		align-items: center;
		padding: 8rpx;
		border-radius: 24rpx;
		background: #EEF1F3;
		box-shadow: 0 10rpx 30rpx rgba(31, 41, 55, 0.04);
	}

	.contract-tab-item {
		flex: 1;
		height: 58rpx;
		border-radius: 18rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.contract-tab-item-active {
		border-radius: 16rpx;
		background: #FFFFFF;
		box-shadow: 0px 1.92rpx 3.85px 0rpx rgba(0, 0, 0, 0.05);
	}

	.contract-tab-text {
		font-size: 24rpx;
		line-height: 34rpx;
		color: #666666;
	}

	.contract-tab-text-active {
		font-weight: 600;
		color: #3168F4;
	}

	.logistics-header-card,
	.map-card,
	.timeline-card,
	.empty-card {
		margin-top: 20rpx;
		padding: 22rpx 20rpx;
		border-radius: 22rpx;
		background: #FFFFFF;
		box-shadow: 0 10rpx 30rpx rgba(31, 41, 55, 0.04);
	}

	.logistics-header-card {
		padding: 22rpx;
	}

	.logistics-header-left {
		display: flex;
		align-items: center;
		padding: 22rpx 20rpx;
		border-radius: 20rpx;
	}

	.company-icon-box {
		width: 82rpx;
		height: 82rpx;
		border-radius: 18rpx;
		background: #2563EB;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.company-icon {
		width: 52rpx;
		height: 52rpx;
	}

	.company-info {
		margin-left: 18rpx;
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}

	.company-name {
		font-size: 34rpx;
		line-height: 42rpx;
		font-weight: 600;
		color: #2563EB;
	}

	.bill-row {
		margin-top: 8rpx;
		display: flex;
		align-items: center;
		min-width: 0;
	}

	.bill-label,
	.bill-value,
	.estimate-text {
		font-size: 24rpx;
		font-weight: normal;
		line-height: 46rpx;
		display: flex;
		align-items: center;
		letter-spacing: normal;
		color: #333333;
	}

	.bill-value {
		margin-left: 6rpx;
		max-width: 320rpx;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.bill-copy-icon {
		width: 22rpx;
		height: 22rpx;
		margin-left: 10rpx;
		flex-shrink: 0;
		opacity: 0.95;
	}

	.estimate-text {
		margin-top: 8rpx;
	}

	.map-card {
		padding: 18rpx;
	}

	.map-placeholder {
		position: relative;
		height: 228rpx;
		border-radius: 16rpx;
		overflow: hidden;
	}

	.map-bg-image {
		position: absolute;
		left: 0;
		top: 0;
		width: 100%;
		height: 100%;
	}

	.map-location-bar {
		position: absolute;
		left: 18rpx;
		right: 18rpx;
		bottom: 16rpx;
		display: flex;
		align-items: center;
		padding: 0 16rpx;
		height: 52rpx;
		border-radius: 26rpx;
		/* background: rgba(255, 255, 255, 0.92); */
	}

	.map-location-icon {
		width: 26rpx;
		height: 26rpx;
		flex-shrink: 0;
	}

	.map-location-text {
		margin-left: 10rpx;
		font-size: 24rpx;
		line-height: 34rpx;
		color: #3A75F6;
	}

	.timeline-card {
		padding: 24rpx 20rpx 12rpx;
	}

	.timeline-head {
		display: flex;
		align-items: center;
	}

	.timeline-head-icon {
		width: 28rpx;
		height: 28rpx;
		flex-shrink: 0;
	}

	.timeline-head-title {
		margin-left: 12rpx;
		font-size: 34rpx;
		line-height: 42rpx;
		font-weight: 600;
		color: #2F3137;
	}

	.timeline-list {
		margin-top: 22rpx;
	}

	.timeline-item {
		display: flex;
		align-items: flex-start;
	}

	.timeline-axis {
		width: 34rpx;
		flex-shrink: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.timeline-dot {
		width: 18rpx;
		height: 18rpx;
		border-radius: 50%;
		background: #D6DCE8;
		border: 4rpx solid #F4F6FA;
		box-sizing: border-box;
	}

	.timeline-dot-primary {
		background: #3168F4;
		border-color: rgba(49, 104, 244, 0.14);
	}

	.timeline-line {
		width: 4rpx;
		height: 104rpx;
		margin-top: 6rpx;
		border-radius: 999rpx;
		background: #E9EDF4;
	}

	.timeline-main {
		flex: 1;
		padding-bottom: 18rpx;
		min-width: 0;
	}

	.timeline-badge {
		display: inline-flex;
		max-width: 100%;
		padding: 12rpx 16rpx;
		border-radius: 14rpx;
		background: #F6F7FA;
	}

	.timeline-badge-primary {
		background: rgba(49, 104, 244, 0.08);
	}

	.timeline-badge-text {
		font-size: 26rpx;
		line-height: 36rpx;
		color: #4A5568;
		word-break: break-all;
	}

	.timeline-badge-text-primary {
		color: #3168F4;
	}

	.timeline-title {
		font-size: 28rpx;
		line-height: 40rpx;
		color: #2F3137;
		word-break: break-all;
	}

	.timeline-time {
		display: block;
		margin-top: 10rpx;
		font-size: 24rpx;
		line-height: 34rpx;
		color: #9EA6B5;
	}

	.timeline-desc {
		display: block;
		margin-top: 10rpx;
		font-size: 26rpx;
		line-height: 38rpx;
		color: #4A5568;
		word-break: break-all;
	}

	.empty-card {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 100rpx 24rpx;
	}

	.empty-title {
		font-size: 32rpx;
		line-height: 44rpx;
		font-weight: 700;
		color: #2F3137;
	}

	.empty-desc {
		margin-top: 12rpx;
		font-size: 24rpx;
		line-height: 36rpx;
		color: #9AA3B2;
	}

	.bottom-text {
		display: block;
		margin-top: 34rpx;
		font-size: 24rpx;
		line-height: 32rpx;
		text-align: center;
		color: #C0C6D3;
	}
</style>

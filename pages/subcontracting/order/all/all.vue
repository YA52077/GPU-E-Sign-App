<template>
	<view class="order-page">
		<view v-if="isTabFixed" class="tab-bar-placeholder"></view>
		<view class="tab-bar" :class="isTabFixed ? 'tab-bar-fixed' : ''">
			<view v-for="tab in tabs" :key="tab.key" class="tab-item" @click="switchTab(tab.key)">
				<text class="tab-text" :class="tab.active ? 'tab-text-active' : ''">{{ tab.label }}</text>
				<view v-if="tab.active" class="tab-line"></view>
			</view>
		</view>

		<view class="order-list">
			<view v-if="!displayOrders.length && !isLoading" class="empty-card">
				<text class="empty-title">暂无订单</text>
				<text class="empty-desc">当前分类下还没有可展示的订单内容</text>
			</view>

			<view v-for="item in displayOrders" :key="item.localKey" class="order-card" :class="item.cardClassName">
				<view class="order-top-row">
					<text class="order-id">{{ item.orderNoText }}</text>
					<view class="order-status-tag" :class="item.statusClass">
						<text class="order-status-text">{{ item.statusText }}</text>
					</view>
				</view>

				<view class="product-body" :class="item.displayTab === 'PAY_REVIEW' ? 'product-body-compact' : ''">
					<image class="product-thumb" :src="item.productImage" mode="aspectFill" />
					<view class="product-info">
						<text class="product-name">{{ item.productName }}</text>
						<view class="product-info-row">
							<text class="product-meta">{{ item.productMeta }}</text>
							<view class="product-price-row">
								<text class="product-price-symbol">¥</text>
								<text class="product-price">{{ item.amountText }}</text>
							</view>
						</view>
					</view>
				</view>

				<view v-if="item.showContractList && item.contracts.length" class="contract-list">
					<view v-for="contract in item.contracts" :key="contract.localKey" class="contract-item"
						:class="contract.itemClassName" @click="handleContractClick(item, contract)">
						<view class="contract-left">
							<image class="contract-icon" src="../../../../static/img/pdf.png" mode="aspectFit" />
							<view class="contract-info">
								<text class="contract-name">{{ contract.contractName }}</text>
								<text class="contract-meta">{{ contract.metaText }}</text>
							</view>
						</view>
						<view v-if="showContractChipRow(item, contract)" class="contract-chip-row">
							<view v-if="showContractStaticChip(item, contract)" class="contract-mini-btn"
								:class="getContractStaticChipClass(item, contract)">
								<image v-if="showContractMailIcon(item, contract)" class="xiao-icon" src="../../../../static/img/wl.png"
									mode="aspectFit" />
								{{ getContractStaticChipText(item, contract) }}
							</view>
							<view v-if="showContractPostAction(item, contract)" class="contract-mini-btn contract-mini-btn-outline"
								@click.stop="handleContractAction('post', item, contract)">
								<image class="xiao-icon" src="../../../../static/img/wl.png" mode="aspectFit" />
								邮寄
							</view>
							<view v-if="showContractDownloadAction(item, contract)" class="contract-mini-btn contract-mini-btn-outline"
								:class="isDownloadingContract ? 'contract-mini-btn-disabled' : ''"
								@click.stop="handleContractAction('download', item, contract)">
								<image class="xiao-icon" src="../../../../static/img/download.png" mode="aspectFit" />
								下载
							</view>
						</view>
					</view>
				</view>

				<view v-if="item.actions.length" class="card-actions">
					<view v-for="action in item.actions" :key="action.key" class="action-btn" :class="action.className"
						@click="handleOrderAction(action, item)">
						{{ action.label }}
					</view>
				</view>
			</view>
		</view>

		<text v-if="displayOrders.length" class="bottom-text">{{ getBottomText() }}</text>

		<view v-if="showCancelPopup" class="cancel-popup-mask">
			<view class="cancel-popup-card">
				<text class="cancel-popup-title">取消订单</text>
				<text class="cancel-popup-desc">您是否确定取消该订单？取消后不可恢复</text>
				<view class="cancel-popup-confirm" :class="{ 'cancel-popup-confirm-disabled': isCancellingOrder }"
					@click="confirmCancelOrder">确认</view>
				<view class="cancel-popup-cancel" @click="closeCancelPopup">取消</view>
			</view>
		</view>
	</view>
</template>

<script>
	import {
		appFetchOrderList,
		appDownloadOrderContract,
		appCancelOrder
	} from '../../../../common/api'

	export default {
		data() {
			return {
				// 当前选中的订单 Tab。
				currentTab: 'ALL',
				// 顶部订单 Tab 列表。
				tabs: [{
					key: 'ALL',
					label: '全部',
					active: true
				}, {
					key: 'PAYING',
					label: '付款中',
					active: false
				}, {
					key: 'PAY_REVIEW',
					label: '支付审核',
					active: false
				}, {
					key: 'CONTRACT_POST',
					label: '合同邮寄',
					active: false
				}, {
					key: 'CONTRACT_REVIEW',
					label: '合同审核',
					active: false
				}, {
					key: 'COMPLETED',
					label: '已完成',
					active: false
				}],
				// 列表原始订单数据。
				orderList: [],
				// 页面展示订单数据。
				displayOrders: [],
				// 当前页码。
				page: 1,
				// 每页数量。
				limit: 10,
				// 列表总数。
				total: 0,
				// 是否正在加载列表。
				isLoading: false,
				// 是否正在下拉刷新。
				isRefreshing: false,
				// 是否正在下载合同。
				isDownloadingContract: false,
				// 是否正在取消订单。
				isCancellingOrder: false,
				// 是否显示取消订单弹层。
				showCancelPopup: false,
				// 当前待取消的订单。
				pendingCancelOrder: null,
				// Tab 是否吸顶。
				isTabFixed: false,
				// 是否已完成首次加载。
				hasLoadedOnce: false
			}
		},
		onLoad(options) {
			// 初始化订单列表页。
			this.initOrderListPage(options)
		},
		onShow() {
			// 从详情、支付凭证或签署页返回后刷新状态。
			if (!this.hasLoadedOnce || this.isLoading) {
				return
			}
			this.loadOrderList({
				reset: true,
				refresh: true
			})
		},
		onPageScroll(event) {
			// 根据滚动距离控制 Tab 吸顶。
			this.isTabFixed = event.scrollTop > 20
		},
		onPullDownRefresh() {
			// 处理下拉刷新。
			this.loadOrderList({
				reset: true,
				refresh: true
			})
		},
		onReachBottom() {
			// 触发下一页加载。
			this.loadMoreOrderList()
		},
		methods: {
			// 初始化订单列表页。
			initOrderListPage(options) {
				this.currentTab = this.normalizeTab((options && options.tab) || '')
				this.updateTabs()
				this.loadOrderList({
					reset: true
				})
			},
			// 规范化外部传入的 Tab 值。
			normalizeTab(tab) {
				const tabValue = String(tab || '').trim()
				const tabMap = {
					all: 'ALL',
					ALL: 'ALL',
					pending: 'PAYING',
					PAYING: 'PAYING',
					paid: 'PAY_REVIEW',
					PAY_REVIEW: 'PAY_REVIEW',
					shipping: 'CONTRACT_POST',
					CONTRACT_POST: 'CONTRACT_POST',
					contract: 'CONTRACT_REVIEW',
					CONTRACT_REVIEW: 'CONTRACT_REVIEW',
					done: 'COMPLETED',
					COMPLETED: 'COMPLETED'
				}
				return tabMap[tabValue] || 'ALL'
			},
			// 切换顶部 Tab。
			switchTab(tabKey) {
				const nextTab = this.normalizeTab(tabKey)
				if (nextTab === this.currentTab) {
					return
				}
				this.currentTab = nextTab
				this.updateTabs()
				uni.pageScrollTo({
					scrollTop: 0,
					duration: 0
				})
				this.loadOrderList({
					reset: true
				})
			},
			// 更新顶部 Tab 激活态。
			updateTabs() {
				this.tabs = this.tabs.map((tab) => {
					return {
						key: tab.key,
						label: tab.label,
						active: tab.key === this.currentTab
					}
				})
			},
			// 加载订单列表。
			async loadOrderList(options = {}) {
				const {
					reset = false,
					refresh = false,
					page
				} = options
				if (this.isLoading) {
					return
				}
				const requestPage = typeof page === 'number' ? page : (reset ? 1 : this.page)
				if (refresh) {
					this.isRefreshing = true
				}
				this.isLoading = true
				try {
					const result = await appFetchOrderList({
						tab: this.currentTab,
						page: requestPage,
						limit: this.limit
					})
					this.applyOrderList(result, {
						reset: requestPage === 1,
						requestPage
					})
					this.hasLoadedOnce = true
				} catch (error) {
					if (requestPage === 1) {
						this.orderList = []
						this.displayOrders = []
						this.total = 0
					}
					return
				} finally {
					this.isLoading = false
					this.isRefreshing = false
					uni.stopPullDownRefresh()
				}
			},
			// 加载下一页订单列表。
			loadMoreOrderList() {
				if (this.isLoading || this.isNoMore()) {
					return
				}
				this.loadOrderList({
					page: (Number(this.page) || 1) + 1
				})
			},
			// 获取列表接口主体数据。
			getOrderListData(result) {
				if (result && result.data && typeof result.data === 'object' && !Array.isArray(result.data)) {
					return result.data
				}
				return result && typeof result === 'object' ? result : {}
			},
			// 应用订单列表接口数据。
			applyOrderList(result, options = {}) {
				const {
					reset = false,
					requestPage = 1
				} = options
				const resultData = this.getOrderListData(result)
				const list = Array.isArray(resultData && resultData.list) ? resultData.list : []
				const mappedList = list.map((item, index) => this.mapOrderItem(item, index))
				this.page = Number((resultData && resultData.current) || requestPage) || 1
				this.total = Number((resultData && resultData.total) || 0) || 0
				this.orderList = reset ? mappedList : this.mergeOrderList(this.orderList, mappedList)
				this.displayOrders = this.orderList
			},
			// 合并分页订单数据。
			mergeOrderList(previousList, nextList) {
				const orderMap = new Map()
				previousList.forEach((item) => {
					orderMap.set(item.localKey, item)
				})
				nextList.forEach((item) => {
					orderMap.set(item.localKey, item)
				})
				return Array.from(orderMap.values())
			},
			// 映射单条订单数据。
			mapOrderItem(item, index) {
				const orderActions = (item && item.actions && typeof item.actions === 'object') ? item.actions : {}
				const orderId = item.orderId || item.id || ''
				const displayTab = this.getRenderDisplayTab(item)
				const contracts = Array.isArray(item && item.contracts) ? item.contracts.map((contract, contractIndex) => this.mapContractItem(contract,
					orderId, contractIndex, displayTab)) : []
				const hasRejectedContract = contracts.some((contract) => this.isRejectedContract(contract))
				const hasPostableContract = contracts.some((contract) => !!contract.canPost)
				const hasLogisticsContract = contracts.some((contract) => !!contract.canViewLogistics)
				const statusText = this.getOrderStatusText(item, displayTab, hasRejectedContract)
				return {
					localKey: 'order-' + (orderId || index),
					orderId,
					displayTab,
					orderNoText: '订单编号: ' + (item.orderNo || '--'),
					statusText,
					statusClass: this.getOrderStatusClass(displayTab, statusText),
					cardClassName: this.getOrderCardClassName(displayTab),
					productImage: this.getProductImage(item.productImage),
					productName: item.productName || '暂无资源配置',
					productMeta: this.getQuantityText(item && item.quantity),
					amountText: this.getAmountText(item.payableAmount),
					showContractList: this.shouldShowContractList(displayTab),
					hasRejectedContract,
					hasPostableContract,
					hasLogisticsContract,
					contracts,
					actions: this.getOrderActionList({
						orderId,
						displayTab,
						orderActions,
						hasRejectedContract,
						hasPostableContract,
						hasLogisticsContract,
						isPaymentRejected: this.isPaymentRejected(item)
					})
				}
			},
			// 映射单份合同数据。
			mapContractItem(item, orderId, index, displayTab) {
				const contractActions = (item && item.actions && typeof item.actions === 'object') ? item.actions : {}
				const contractId = item.contractId || item.id || ''
				const contractStatusCode = Number(item.contractStatusCode) || 0
				return {
					localKey: 'contract-' + (orderId || 'order') + '-' + (contractId || index),
					contractId,
					contractName: item.contractName || item.fileName || item.contractNo || ('合同文件' + (index + 1) + '.pdf'),
					fileName: item.fileName || item.contractName || '',
					fileUrl: item.fileUrl || '',
					metaText: this.getContractMetaText(item),
					contractStatus: item.contractStatus || '处理中',
					contractStatusCode,
					canSign: !!contractActions.canSign,
					canPost: !!contractActions.canPost,
					canDownload: !!contractActions.canDownload,
					canViewLogistics: !!contractActions.canViewLogistics,
					canPreview: !contractActions.canSign,
					itemClassName: this.getContractItemClassName(displayTab, contractStatusCode, !!contractActions.canPost)
				}
			},
			// 生成商品数量文案。
			getQuantityText(quantity) {
				return (Number(quantity) || 0) + '片'
			},
			// 生成订单金额文案。
			getAmountText(amount) {
				return Number(amount || 0).toFixed(2)
			},
			// 获取商品默认图片。
			getProductImage(imageUrl) {
				return imageUrl || '../../../../static/img/gpu.png'
			},
			// 生成合同副文案。
			getContractMetaText(item) {
				const metaList = []
				const fileSizeText = item && item.fileSizeText ? item.fileSizeText : this.formatFileSize(item && item.fileSize)
				if (fileSizeText) {
					metaList.push(fileSizeText)
				}
				if (!item || item.latest !== false) {
					metaList.push('最新')
				}
				return metaList.join(' · ') || '--'
			},
			// 获取订单所属展示 Tab。
			getOrderDisplayTab(item) {
				if (this.isPaymentRejected(item)) {
					return 'PAY_REVIEW'
				}
				const displayStatusCode = Number(item && item.displayStatusCode) || 0
				if (displayStatusCode === 10) {
					return 'PAYING'
				}
				if (displayStatusCode === 11 || displayStatusCode === 12) {
					return 'PAY_REVIEW'
				}
				if (displayStatusCode === 24) {
					return 'COMPLETED'
				}
				if (displayStatusCode === 23) {
					return 'CONTRACT_REVIEW'
				}
				if (displayStatusCode === 20 || displayStatusCode === 21 || displayStatusCode === 22) {
					return 'CONTRACT_POST'
				}
				return this.currentTab === 'ALL' ? 'PAYING' : this.currentTab
			},
			// 获取当前 Tab 下实际渲染卡片类型。
			getRenderDisplayTab(item) {
				return this.getOrderDisplayTab(item)
			},
			// 判断是否为支付驳回订单。
			isPaymentRejected(item) {
				const paymentStatusCode = Number(item && item.paymentStatusCode) || 0
				const displayStatusCode = Number(item && item.displayStatusCode) || 0
				const displayStatus = String(item && item.displayStatus || '').trim()
				return paymentStatusCode === 4 || displayStatusCode === 12 || displayStatus.includes('驳回')
			},
			// 判断是否为合同驳回状态。
			isRejectedContract(contract) {
				if (!contract) {
					return false
				}
				const statusText = String(contract.contractStatus || '').trim()
				return contract.contractStatusCode === 6 || statusText.includes('驳回')
			},
			// 获取合同是否处于已邮寄阶段。
			isPostedContract(contract) {
				if (!contract) {
					return false
				}
				if (contract.canPost) {
					return false
				}
				return contract.contractStatusCode >= 4 || !!contract.canViewLogistics
			},
			// 是否显示合同列表。
			shouldShowContractList(displayTab = this.currentTab) {
				return displayTab === 'CONTRACT_POST' || displayTab === 'CONTRACT_REVIEW' || displayTab === 'COMPLETED'
			},
			// 获取订单顶部状态文案。
			getOrderStatusText(item, displayTab, hasRejectedContract) {
				const rawStatusText = String(item && item.displayStatus || '').trim()
				if (displayTab === 'PAYING') {
					return this.isPaymentRejected(item) ? '已驳回' : '付款中'
				}
				if (displayTab === 'PAY_REVIEW') {
					return this.isPaymentRejected(item) ? '已驳回' : '审核中'
				}
				if (displayTab === 'CONTRACT_POST') {
					console.log(rawStatusText)
					if (rawStatusText.includes('驳回')) {
						return '已驳回'
					}
					if (rawStatusText.includes('部分')) {
						return '部分邮寄'
					}
					if (hasRejectedContract) {
						return '部分邮寄'
					}
					return '待邮寄'
				}
				if (displayTab === 'CONTRACT_REVIEW') {
					if (rawStatusText.includes('部分')) {
						return '部分审核'
					}
					return '待审核'
				}
				if (displayTab === 'COMPLETED') {
					return '已完成'
				}
				return rawStatusText || '--'
			},
			// 获取订单顶部状态标签样式。
			getOrderStatusClass(displayTab, statusText) {
				if (statusText === '已驳回') {
					return 'order-status-rejected'
				}
				if (displayTab === 'PAYING') {
					return 'order-status-paying'
				}
				if (displayTab === 'PAY_REVIEW' || displayTab === 'CONTRACT_REVIEW') {
					return 'order-status-review'
				}
				if (displayTab === 'CONTRACT_POST') {
					return statusText === '部分邮寄' ? 'order-status-partial' : 'order-status-post'
				}
				if (displayTab === 'COMPLETED') {
					return 'order-status-completed'
				}
				return 'order-status-paying'
			},
			// 获取订单卡片样式类。
			getOrderCardClassName(displayTab) {
				return 'order-card-' + String(displayTab || '').toLowerCase()
			},
			// 获取合同卡片样式类。
			getContractItemClassName(displayTab, contractStatusCode, canPost) {
				if (displayTab === 'COMPLETED') {
					return 'contract-item-completed'
				}
				if (contractStatusCode === 6) {
					return 'contract-item-warning'
				}
				if (canPost) {
					return 'contract-item-warning'
				}
				return 'contract-item-normal'
			},
			// 生成订单底部动作按钮。
			getOrderActionList(payload) {
				const {
					orderId,
					displayTab,
					orderActions,
					hasRejectedContract,
					hasPostableContract,
					hasLogisticsContract,
					isPaymentRejected
				} = payload || {}
				if (!orderId) {
					return []
				}
				if (displayTab === 'PAYING') {
					if (isPaymentRejected) {
						return [{
							key: 'resubmit-voucher',
							label: '重新申请',
							className: 'action-btn-primary',
							type: 'uploadVoucher'
						}]
					}
					return [{
						key: 'cancel-order',
						label: '取消订单',
						className: 'action-btn-ghost',
						type: 'cancelOrder'
					}, {
						key: 'upload-voucher',
						label: '上传凭证',
						className: 'action-btn-primary',
						type: 'uploadVoucher'
					}]
				}
				if (displayTab === 'PAY_REVIEW') {
					return [{
						key: 'detail-review',
						label: '查看详情',
						className: 'action-btn-ghost',
						type: 'detail'
					}]
				}
				if (displayTab === 'CONTRACT_POST') {
					return [{
						key: hasRejectedContract ? 'repost-contract' : 'post-contract',
						label: hasRejectedContract ? '重新邮寄' : '前往邮寄',
						className: 'action-btn-primary',
						type: 'postContract'
					}]
				}
				if (displayTab === 'CONTRACT_REVIEW') {
					const actionList = [{
						key: 'detail-mail',
						label: '查看详情',
						className: 'action-btn-ghost',
						type: 'detail'
					}]
					if (hasPostableContract || (orderActions && orderActions.canPostContract)) {
						actionList.push({
							key: 'post-contract-review',
							label: '前往邮寄',
							className: 'action-btn-ghost',
							type: 'postContract'
						})
					}
					if (hasLogisticsContract || (orderActions && orderActions.canViewLogistics)) {
						actionList.push({
							key: 'view-logistics',
							label: '查看物流',
							className: 'action-btn-primary',
							type: 'viewLogistics'
						})
					}
					return actionList
				}
				if (displayTab === 'COMPLETED') {
					return [{
						key: 'detail-completed',
						label: '查看详情',
						className: 'action-btn-ghost',
						type: 'detail'
					}]
				}
				return []
			},
			// 处理订单底部动作。
			handleOrderAction(action, item) {
				if (!action || !item || !item.orderId) {
					return
				}
				if (action.type === 'cancelOrder') {
					this.handleCancelOrder(item)
					return
				}
				if (action.type === 'uploadVoucher') {
					this.$utils.openUrl(this.$routeMap.userHome.gpuDetail.orderDetail.paymentVoucher.path + '?id=' + item.orderId)
					return
				}
				if (action.type === 'postContract') {
					const firstPostableContract = Array.isArray(item.contracts) ? item.contracts.find((contract) => contract && contract.canPost) : null
					const contractQuery = firstPostableContract && firstPostableContract.contractId ? '&contractId=' + firstPostableContract.contractId : ''
					this.$utils.openUrl(this.$routeMap.mail.path + '?id=' + item.orderId + contractQuery)
					return
				}
				if (action.type === 'viewLogistics') {
					this.$utils.openUrl(this.$routeMap.mail.logistics.path + '?id=' + item.orderId)
					return
				}
				if (action.type === 'detail') {
					if (item.displayTab === 'PAY_REVIEW') {
						this.$utils.openUrl(this.$routeMap.myOrder.payReview.path + '?id=' + item.orderId)
						return
					}
					this.$utils.openUrl(this.$routeMap.mail.path + '?id=' + item.orderId)
				}
			},
			// 打开取消订单弹层。
			handleCancelOrder(item) {
				if (!item || !item.orderId || this.isCancellingOrder) {
					return
				}
				this.pendingCancelOrder = item
				this.showCancelPopup = true
			},
			// 关闭取消订单弹层。
			closeCancelPopup() {
				if (this.isCancellingOrder) {
					return
				}
				this.showCancelPopup = false
				this.pendingCancelOrder = null
			},
			// 确认取消订单。
			async confirmCancelOrder() {
				if (this.isCancellingOrder || !this.pendingCancelOrder || !this.pendingCancelOrder.orderId) {
					return
				}
				this.isCancellingOrder = true
				try {
					await appCancelOrder({
						orderId: this.pendingCancelOrder.orderId
					})
					this.showCancelPopup = false
					this.pendingCancelOrder = null
					uni.showToast({
						title: '取消成功',
						icon: 'none'
					})
					this.loadOrderList({
						reset: true,
						refresh: true
					})
				} catch (error) {
					return
				} finally {
					this.isCancellingOrder = false
				}
			},
			// 处理合同卡片点击。
			handleContractClick(orderItem, contractItem) {
				if (!orderItem || !contractItem || !orderItem.orderId || !contractItem.contractId) {
					return
				}
				if (contractItem.canSign) {
					this.$utils.openUrl(this.$routeMap.userHome.gpuDetail.contractMgreement.path + '?id=' + orderItem.orderId + '&contractId=' +
						contractItem.contractId)
					return
				}
				if (contractItem.canPreview) {
					this.$utils.openUrl(this.$routeMap.userHome.gpuDetail.contractsMgreement.path + '?id=' + orderItem.orderId + '&contractId=' +
						contractItem.contractId)
				}
			},
			// 处理合同动作按钮。
			handleContractAction(actionType, orderItem, contractItem) {
				if (!orderItem || !contractItem || !orderItem.orderId) {
					return
				}
				if (actionType === 'download') {
					this.handleDownloadContract(orderItem, contractItem)
					return
				}
				if (actionType === 'post') {
					const query = '?id=' + orderItem.orderId + '&contractId=' + contractItem.contractId
					this.$utils.openUrl(this.$routeMap.mail.path + query)
					return
				}
				if (actionType === 'logistics') {
					this.$utils.openUrl(this.$routeMap.mail.logistics.path + '?id=' + orderItem.orderId)
				}
			},
			// 判断是否显示合同按钮行。
			showContractChipRow(orderItem, contractItem) {
				return this.showContractStaticChip(orderItem, contractItem) || this.showContractPostAction(orderItem, contractItem) || this.showContractDownloadAction(orderItem, contractItem)
			},
			// 判断是否显示合同静态胶囊。
			showContractStaticChip(orderItem, contractItem) {
				if (!orderItem || !contractItem) {
					return false
				}
				if (orderItem.displayTab === 'COMPLETED') {
					return true
				}
				if (orderItem.displayTab === 'CONTRACT_POST' && contractItem.contractStatusCode === 7) {
					return true
				}
				return this.isPostedContract(contractItem)
			},
			// 判断是否显示合同邮寄按钮。
			showContractPostAction(orderItem, contractItem) {
				if (!orderItem || !contractItem) {
					return false
				}
				if (orderItem.displayTab !== 'CONTRACT_POST' && orderItem.displayTab !== 'CONTRACT_REVIEW') {
					return false
				}
				if (contractItem.contractStatusCode === 7 || this.isPostedContract(contractItem)) {
					return false
				}
				if (orderItem.displayTab === 'CONTRACT_POST') {
					return true
				}
				return contractItem.canPost || contractItem.contractStatusCode === 3 || contractItem.contractStatusCode === 6
			},
			// 判断是否显示合同下载按钮。
			showContractDownloadAction(orderItem, contractItem) {
				if (!orderItem || !contractItem) {
					return false
				}
				if (orderItem.displayTab === 'COMPLETED') {
					return false
				}
				if (orderItem.displayTab === 'CONTRACT_POST' && contractItem.contractStatusCode === 7) {
					return false
				}
				return contractItem.canDownload
			},
			// 判断合同胶囊是否显示邮寄图标。
			showContractMailIcon(orderItem, contractItem) {
				return this.getContractStaticChipText(orderItem, contractItem) === '已邮寄'
			},
			// 获取合同静态胶囊文案。
			getContractStaticChipText(orderItem, contractItem) {
				if (!orderItem || !contractItem) {
					return ''
				}
				if (orderItem.displayTab === 'COMPLETED') {
					return '已完成'
				}
				if (orderItem.displayTab === 'CONTRACT_POST' && contractItem.contractStatusCode === 7) {
					return '已完成'
				}
				if (this.isRejectedContract(contractItem)) {
					return '已驳回'
				}
				if (this.isPostedContract(contractItem)) {
					return '已邮寄'
				}
				return ''
			},
			// 获取合同静态胶囊样式。
			getContractStaticChipClass(orderItem, contractItem) {
				const chipText = this.getContractStaticChipText(orderItem, contractItem)
				if (chipText === '已完成') {
					return 'contract-mini-btn-completed'
				}
				if (chipText === '已驳回') {
					return 'contract-mini-btn-rejected'
				}
				return 'contract-mini-btn-outline'
			},
			// 处理合同下载。
			async handleDownloadContract(orderItem, contractItem) {
				if (!orderItem || !contractItem || !contractItem.canDownload || this.isDownloadingContract) {
					return
				}
				this.isDownloadingContract = true
				try {
					let fileUrl = contractItem.fileUrl || ''
					if (contractItem.contractId) {
						const fileInfo = await appDownloadOrderContract({
							orderId: orderItem.orderId,
							contractId: contractItem.contractId
						})
						fileUrl = (fileInfo && fileInfo.fileUrl) || fileUrl
					}
					if (!fileUrl) {
						uni.showToast({
							title: '暂无合同下载',
							icon: 'none'
						})
						return
					}
					await this.downloadContractFile(fileUrl, contractItem.fileName)
				} catch (error) {
					uni.showToast({
						title: '合同下载失败',
						icon: 'none'
					})
					return
				} finally {
					this.isDownloadingContract = false
				}
			},
			// 规范化合同文件地址。
			normalizeContractFileUrl(url) {
				if (!url || typeof url !== 'string') {
					return ''
				}
				if (process.env.UNI_PLATFORM !== 'h5') {
					return url
				}
				if (/^\/(api|storage)\//.test(url)) {
					return url
				}
				if (!/^https?:\/\//i.test(url)) {
					return url
				}
				try {
					const parsedUrl = new URL(url)
					if (/^\/(api|storage)\//.test(parsedUrl.pathname)) {
						return parsedUrl.pathname + (parsedUrl.search || '') + (parsedUrl.hash || '')
					}
				} catch (error) {
					return url
				}
				return url
			},
			// 判断是否为微信内置浏览器。
			isWechatBrowser() {
				if (process.env.UNI_PLATFORM !== 'h5') {
					return false
				}
				const userAgent = (window.navigator.userAgent || '').toLowerCase()
				return userAgent.includes('micromessenger')
			},
			// 触发 H5 文件预览。
			openH5File(fileUrl) {
				window.open(fileUrl, '_blank', 'noopener')
			},
			// 触发 H5 文件下载。
			triggerH5Download(fileUrl, fileName) {
				const link = document.createElement('a')
				link.href = fileUrl
				link.download = fileName || ''
				link.target = '_blank'
				link.rel = 'noopener'
				document.body.appendChild(link)
				link.click()
				document.body.removeChild(link)
			},
			// 下载合同文件。
			async downloadContractFile(fileUrl, fileName) {
				const normalizedFileUrl = this.normalizeContractFileUrl(fileUrl)
				if (!normalizedFileUrl) {
					throw new Error('empty file url')
				}
				if (process.env.UNI_PLATFORM === 'h5') {
					if (this.isWechatBrowser()) {
						this.openH5File(normalizedFileUrl)
						return
					}
					this.triggerH5Download(normalizedFileUrl, fileName)
					return
				}
				await new Promise((resolve, reject) => {
					uni.downloadFile({
						url: normalizedFileUrl,
						success: (result) => {
							if (result.statusCode && result.statusCode !== 200) {
								reject(result)
								return
							}
							const tempFilePath = result.tempFilePath || ''
							if (!tempFilePath) {
								reject(result)
								return
							}
							uni.openDocument({
								filePath: tempFilePath,
								showMenu: true,
								success: () => {
									resolve()
								},
								fail: (error) => {
									reject(error)
								}
							})
						},
						fail: (error) => {
							reject(error)
						}
					})
				})
			},
			// 格式化文件大小文案。
			formatFileSize(size) {
				const fileSize = Number(size) || 0
				if (!fileSize) {
					return '--'
				}
				if (fileSize >= 1024 * 1024) {
					return (fileSize / 1024 / 1024).toFixed(1) + ' MB'
				}
				if (fileSize >= 1024) {
					return (fileSize / 1024).toFixed(1) + ' KB'
				}
				return fileSize + ' B'
			},
			// 判断是否已加载完全部数据。
			isNoMore() {
				return this.total > 0 && this.orderList.length >= this.total
			},
			// 获取底部文案。
			getBottomText() {
				if (this.isLoading && !this.isRefreshing) {
					return '加载中...'
				}
				if (this.isNoMore()) {
					return '— 到底部了哦 —'
				}
				return '— 到底部了哦 —'
			}
		}
	}
</script>

<style scoped>
	page {
		background: #EAF2FF;
	}

	.order-page {
		min-height: 100vh;
		padding: 0 0 36rpx;
		box-sizing: border-box;
		background: #EAF2FF;
	}

	.tab-bar-placeholder {
		height: 100rpx;
	}

	.tab-bar {
		display: flex;
		align-items: center;
		padding: 18rpx 0 10rpx;
		background: #EAF2FF;
		overflow: hidden;
	}

	.tab-bar-fixed {
		position: fixed;
		left: 0;
		top: 76rpx;
		z-index: 20;
		width: 100%;
		box-sizing: border-box;
		box-shadow: 0 6rpx 18rpx rgba(31, 41, 55, 0.05);
	}

	.tab-item {
		position: relative;
		flex: 1 1 0;
		min-width: 0;
		padding: 0 0 14rpx;
		text-align: center;
	}

	.tab-text {
		font-size: 28rpx;
		line-height: 40rpx;
		color: #8d95a4;
		white-space: nowrap;
	}

	.tab-text-active {
		font-weight: 700;
		color: #3168f4;
	}

	.tab-line {
		position: absolute;
		left: 50%;
		bottom: 0;
		width: 58rpx;
		height: 4rpx;
		border-radius: 999rpx;
		background: #3168f4;
		transform: translateX(-50%);
	}

	.order-list {
		margin-top: 8rpx;
		padding: 0 20rpx;
	}

	.empty-card,
	.order-card {
		margin-top: 18rpx;
		padding: 22rpx;
		border-radius: 22rpx;
		background: #ffffff;
		box-shadow: 0 8rpx 24rpx rgba(31, 41, 55, 0.04);
	}

	.empty-card {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 90rpx 24rpx;
	}

	.empty-title {
		font-size: 32rpx;
		line-height: 44rpx;
		font-weight: 700;
		color: #2f3137;
	}

	.empty-desc {
		margin-top: 12rpx;
		font-size: 24rpx;
		line-height: 36rpx;
		color: #9aa3b2;
	}

	.order-top-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.order-id {
		flex: 1;
		min-width: 0;
		font-size: 24rpx;
		line-height: 32rpx;
		color: #a2aabc;
	}

	.order-status-tag {
		margin-left: 16rpx;
		padding: 0 16rpx;
		height: 40rpx;
		border-radius: 20rpx;
		font-size: 20rpx;
		line-height: 40rpx;
		text-align: center;
		box-sizing: border-box;
		flex-shrink: 0;
	}

	.order-status-text {
		font-size: 20rpx;
		line-height: 40rpx;
		color: inherit;
	}

	.order-status-paying {
		background: #fff6ea;
		color: #f1a45f;
	}

	.order-status-review {
		background: #eef4ff;
		color: #7b97da;
	}

	.order-status-post {
		background: #edf8ef;
		color: #63b56d;
	}

	.order-status-partial {
		background: #eef4ff;
		color: #6f93e8;
	}

	.order-status-rejected {
		background: #fff1f0;
		color: #ff8f8a;
	}

	.order-status-completed {
		background: #f3f4f6;
		color: #aeb4bf;
	}

	.product-body {
		margin-top: 20rpx;
		display: flex;
		align-items: center;
	}

	.product-body-compact {
		align-items: flex-start;
	}

	.product-thumb {
		width: 108rpx;
		height: 108rpx;
		border-radius: 16rpx;
		background: #f4f7ff;
		flex-shrink: 0;
	}

	.product-info {
		margin-left: 18rpx;
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		justify-content: center;
		min-height: 108rpx;
	}

	.product-name {
		display: block;
		min-width: 0;
		font-size: 34rpx;
		line-height: 42rpx;
		font-weight: 700;
		color: #2f3137;
	}

	.product-info-row {
		margin-top: 10rpx;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 20rpx;
	}

	.product-meta {
		display: block;
		flex: 1;
		min-width: 0;
		font-size: 26rpx;
		line-height: 36rpx;
		color: #8f96a5;
	}

	.product-price-row {
		display: flex;
		align-items: flex-end;
		justify-content: flex-end;
		flex-shrink: 0;
	}

	.product-price-symbol,
	.product-price {
		color: #ff5a58;
		font-weight: 700;
	}

	.product-price-symbol {
		font-size: 22rpx;
		line-height: 30rpx;
	}

	.product-price {
		margin-left: 6rpx;
		font-size: 44rpx;
		line-height: 50rpx;
	}

	.contract-list {
		margin-top: 22rpx;
		display: flex;
		flex-direction: column;
		gap: 16rpx;
	}

	.contract-item {
		padding: 20rpx 18rpx;
		border-radius: 18rpx;
		background: #f7f9fd;
		border: 1rpx solid #edf1f7;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 14rpx;
	}

	.contract-item-warning {
		background: #f8fbff;
		border-color: #e5ecff;
	}

	.contract-item-completed {
		background: #f6f7fa;
		border-color: #eceff4;
	}

	.contract-left {
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: center;
	}

	.contract-icon {
		width: 64rpx;
		height: 76rpx;
		flex-shrink: 0;
	}

	.contract-info {
		margin-left: 16rpx;
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}

	.contract-name {
		font-size: 31rpx;
		line-height: 40rpx;
		font-weight: 600;
		color: #2f3137;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.contract-meta {
		margin-top: 6rpx;
		font-size: 24rpx;
		line-height: 32rpx;
		color: #9ea6b5;
	}

	.contract-chip-row {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		justify-content: flex-end;
		gap: 12rpx;
		flex-shrink: 0;
	}

	.contract-mini-btn {
		min-width: 116rpx;
		height: 48rpx;
		padding: 0 16rpx;
		border-radius: 24rpx;
		box-sizing: border-box;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 22rpx;
		line-height: 46rpx;
	}

	.contract-mini-btn-outline {
		border: 1rpx solid #b9d0ff;
		background: #f6f9ff;
		color: #5d8df7;
	}

	.contract-mini-btn-completed {
		background: #f1f3f6;
		color: #9aa3b2;
	}

	.contract-mini-btn-rejected {
			background: #fff1f0;
			color: #ff8f8a;
		}

		.contract-mini-btn-disabled {
		opacity: 0.45;
	}

	.xiao-icon {
		width: 24rpx;
		height: 24rpx;
		margin-right: 8rpx;
		vertical-align: middle;
		flex-shrink: 0;
	}

	.card-actions {
		margin-top: 24rpx;
		display: flex;
		justify-content: flex-end;
		flex-wrap: wrap;
		gap: 14rpx;
	}

	.card-actions-left {
		justify-content: flex-start;
	}

	.action-btn {
		min-width: 160rpx;
		height: 62rpx;
		padding: 0 28rpx;
		border-radius: 14rpx;
		font-size: 26rpx;
		line-height: 60rpx;
		text-align: center;
		box-sizing: border-box;
		display: inline-flex;
		align-items: center;
		justify-content: center;
	}

	.action-btn-primary {
		background: linear-gradient(180deg, #3b73f6 0%, #2f62e9 100%);
		box-shadow: 0 10rpx 22rpx rgba(51, 103, 240, 0.18);
		color: #ffffff;
	}

	.action-btn-ghost {
		border: 1rpx solid #cfd5e2;
		background: #ffffff;
		color: #4d5564;
	}

	.bottom-text {
		display: block;
		margin-top: 34rpx;
		font-size: 24rpx;
		line-height: 32rpx;
		text-align: center;
		color: #c0c6d3;
	}

	.cancel-popup-mask {
		position: fixed;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		z-index: 60;
		background: rgba(0, 0, 0, 0.36);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 0 40rpx;
		box-sizing: border-box;
	}

	.cancel-popup-card {
		width: 100%;
		padding: 42rpx 32rpx 40rpx;
		border-radius: 22rpx;
		background: #ffffff;
		box-sizing: border-box;
	}

	.cancel-popup-title {
		display: block;
		font-size: 42rpx;
		line-height: 50rpx;
		font-weight: 600;
		text-align: center;
		color: #2f3137;
	}

	.cancel-popup-desc {
		display: block;
		margin-top: 22rpx;
		font-size: 26rpx;
		line-height: 38rpx;
		text-align: center;
		color: #9ca4b3;
	}

	.cancel-popup-confirm,
	.cancel-popup-cancel {
		height: 86rpx;
		margin-top: 28rpx;
		border-radius: 16rpx;
		font-size: 30rpx;
		line-height: 86rpx;
		font-weight: 500;
		text-align: center;
	}

	.cancel-popup-confirm {
		background: linear-gradient(90deg, #2f62e9 0%, #326bf3 100%);
		box-shadow: 0 10rpx 20rpx rgba(50, 104, 244, 0.22);
		color: #ffffff;
	}

	.cancel-popup-confirm-disabled {
		opacity: 0.7;
	}

	.cancel-popup-cancel {
		margin-top: 18rpx;
		border: 1rpx solid #d7dcea;
		background: #ffffff;
		color: #4573ee;
	}
</style>

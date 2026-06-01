<template>
	<view class="mail-page">
		<view class="mail-scroll">
			<view class="mail-content" :class="mailContentClass">
				<view v-if="topBannerConfig.show" class="status-banner" :class="topBannerConfig.className">
					<view class="status-banner-left">
						<view class="status-banner-icon-box" :class="topBannerConfig.iconBoxClass">
							<image class="status-banner-icon" :src="topBannerConfig.imgUrl" mode="aspectFit" />
						</view>
						<text class="status-banner-text" :class="topBannerConfig.textClass">{{ topBannerConfig.text }}</text>
					</view>
					<view v-if="topBannerConfig.showLink" class="status-banner-link"
						:class="[{ 'status-banner-link-disabled': !canViewLogistics }, topBannerConfig.linkClass]"
						@click="handleViewLogistics">
						查看物流
						<text class="status-banner-arrow">›</text>
					</view>
				</view>

				<view class="section-card agreement-card">
					<view class="card-head">
						<view class="card-icon-box">
							<image class="card-icon-image" src="../../../static/img/dp.png" mode="aspectFit" />
						</view>
						<view class="card-text-block">
							<text class="card-title">合同协议</text>
							<text class="card-subtitle">企业服务条款</text>
						</view>
					</view>

					<view class="agreement-list">
						<view v-for="item in displayContractList" :key="item.localKey" class="agreement-item"
							:class="[getAgreementItemClass(item), canOpenContractLink(item) ? 'agreement-item-clickable' : '']"
							@click="handleContractClick(item)">
							<view class="agreement-main-row">
								<view class="agreement-left">
									<image class="agreement-icon" src="../../../static/img/pdf.png" mode="aspectFit" />
									<view class="agreement-info">
										<text class="agreement-name">{{ item.fileName }}</text>
										<text class="agreement-meta">{{ item.metaText }}</text>
										<text class="agreement-status-text">{{ item.statusText }}</text>
									</view>
								</view>

								<view v-if="item.actionStack.length" class="agreement-action-stack">
									<view v-for="action in item.actionStack" :key="action.key" class="agreement-mini-btn"
										:class="[action.className, action.clickable ? '' : 'agreement-mini-btn-static']"
										@click.stop="handleContractAction(item, action)">
										<text class="agreement-mini-btn-text" :class="action.textClass">{{ action.label }}</text>
									</view>
								</view>
							</view>
						</view>
					</view>

					<text class="agreement-tips">签署此文件即表示您同意关于 99.99%可用性和数据主权协议的条款和条件。</text>
				</view>

				<view class="section-card order-card">
					<view class="card-head">
						<view class="card-icon-box">
							<image class="card-icon-image" src="../../../static/img/fwq.png" mode="aspectFit" />
						</view>
						<view class="card-text-block">
							<text class="card-title">订单摘要</text>
							<text class="card-subtitle">企业订阅服务</text>
						</view>
					</view>

					<view class="info-row info-row-first">
						<text class="info-label">资源配置</text>
						<text class="info-value">{{ orderSummary.productName }}</text>
					</view>
					<view class="info-row">
						<text class="info-label">购买数量</text>
						<text class="info-value">{{ orderSummary.quantity }} 片</text>
					</view>
					<view class="info-row info-row-amount">
						<text class="info-label">订单总额</text>
						<view class="amount-value-row">
							<text class="amount-symbol">¥</text>
							<text class="amount-value">{{ orderSummary.amount }}</text>
						</view>
					</view>
					<view class="info-row">
						<text class="info-label">收款方</text>
						<text class="info-value">{{ orderSummary.payeeName }}</text>
					</view>
					<view class="info-row">
						<text class="info-label">收款方开户行</text>
						<text class="info-value">{{ orderSummary.bankName }}</text>
					</view>
					<view class="info-row">
						<text class="info-label">收款方账户</text>
						<view class="copy-value-row" :class="{ 'copy-value-row-disabled': !canCopyBankAccount }" @click="handleCopyBankAccount">
							<text class="info-value copy-value-text">{{ orderSummary.bankAccount }}</text>
							<image class="copy-icon" src="../../../static/img/copy.png" mode="aspectFit" />
						</view>
					</view>
					<view class="info-row info-row-address">
						<text class="info-label">收款方地址</text>
						<text class="info-value info-value-multiline">{{ orderSummary.bankAddress }}</text>
					</view>
				</view>

				<text class="bottom-text">— 到底部了哦 —</text>
			</view>
		</view>

		<view v-if="bottomActionConfig.show" class="bottom-bar">
			<view class="submit-btn" :class="{ 'submit-btn-disabled': isSubmittingPost }" @click="handleBottomPrimaryAction">{{ bottomActionConfig.text }}</view>
		</view>

		<u-popup
			:show="showPostPopup"
			mode="top"
			:round="24"
			:overlay-opacity="0.32"
			:safe-area-inset-top="true"
			:safe-area-inset-bottom="false"
			:close-on-click-overlay="!isSubmittingPost"
			@close="handlePostDrawerClose"
		>
			<view class="post-drawer" @click.stop>
				<view class="post-drawer-header">
					<view class="post-drawer-title-row">
						<image class="post-drawer-title-icon" src="../../../static/img/td.png" mode="aspectFit" />
						<text class="post-drawer-title">申请邮寄</text>
					</view>
					<view class="post-drawer-close" @click="closePostPopup">
						<text class="post-drawer-close-text">×</text>
					</view>
				</view>

				<!-- <text class="post-drawer-subtitle">{{ postPopupSubtitle }}</text> -->

				<view class="drawer-info-group">
					<text class="drawer-group-label">收件信息</text>
					<view class="drawer-address-card">
						<image class="drawer-address-icon" src="../../../static/img/site.png" mode="aspectFit" />
						<view class="drawer-address-main">
							<text class="drawer-address-contact">{{ postReceiverInfo.contactText }}</text>
							<text class="drawer-address-text">{{ postReceiverInfo.addressText }}</text>
						</view>
					</view>
				</view>

				<view class="drawer-form-row">
					<view class="drawer-form-col">
						<text class="form-label">邮寄方式</text>
						<view class="drawer-picker-wrap">
							<view class="drawer-picker" @click="toggleExpressCompanyDropdown">
								<view class="drawer-picker-value" :class="selectedExpressCompanyName ? '' : 'drawer-picker-value-placeholder'">
									<text>{{ selectedExpressCompanyName || expressCompanyPlaceholder }}</text>
									<text class="drawer-picker-arrow" :class="showExpressCompanyDropdown ? 'drawer-picker-arrow-open' : ''">⌄</text>
								</view>
							</view>
							<view v-if="showExpressCompanyDropdown && expressCompanyOptions.length" class="drawer-option-panel">
								<view v-for="item in expressCompanyOptions" :key="item.id || item.companyCode || item.companyName"
									class="drawer-option-item"
									:class="item.companyName === selectedExpressCompanyName ? 'drawer-option-item-active' : ''"
									@click="handleSelectExpressCompany(item)">
									<text class="drawer-option-text" :class="item.companyName === selectedExpressCompanyName ? 'drawer-option-text-active' : ''">{{ item.companyName }}</text>
								</view>
							</view>
						</view>
					</view>
					<view class="drawer-form-col drawer-form-col-remark">
						<text class="form-label">备注信息</text>
						<view class="drawer-picker-wrap drawer-input-wrap">
							<input v-model="postForm.remark" class="drawer-inline-input" placeholder="输入备注等信息" />
						</view>
					</view>
				</view>

				<view class="form-item">
					<text class="form-label">快递单号</text>
					<input v-model="postForm.expressNo" class="form-input" placeholder="请输入快递单号" />
				</view>

				<view class="drawer-submit-btn" :class="{ 'drawer-submit-btn-disabled': !canSubmitSelectedContract || isSubmittingPost }" @click="handleSubmitPost">确认邮寄申请</view>
			</view>
		</u-popup>
	</view>
</template>

<script>
	import {
		appFetchExpressCompanies,
		appFetchOrderDetail,
		appDownloadOrderContract,
		appSubmitOrderContractPost
	} from '../../../common/api'

	export default {
		data() {
			return {
				// 当前订单 id。
				orderId: '',
				// 顶部展示状态。
				displayStatus: '待邮寄',
				// 顶部展示状态码。
				displayStatusCode: 21,
				// 当前驳回原因。
				rejectReason: '',
				// 页面订单摘要。
				orderSummary: {
					productName: '暂无资源配置',
					quantity: '0',
					amount: '0.00',
					payeeName: '暂无收款方',
					bankName: '暂无开户行',
					bankAccount: '暂无收款账户',
					bankAddress: '暂无收款地址'
				},
				// 页面合同列表。
				contractList: [],
				// 快递公司列表。
				expressCompanyOptions: [],
				// 是否正在加载快递公司列表。
				isLoadingExpressCompanies: false,
				// 是否正在加载详情。
				isLoadingDetail: false,
				// 是否正在下载合同。
				isDownloadingContract: false,
				// 是否显示邮寄抽屉。
				showPostPopup: false,
				// 是否显示快递公司下拉列表。
				showExpressCompanyDropdown: false,
				// 当前邮寄提交模式。
				postSubmitMode: 'single',
				// 当前选中的合同。
				selectedContractItem: {},
				// 邮寄提交表单。
				postForm: {
					expressCompany: '',
					expressNo: '',
					postedAt: '',
					remark: ''
				},
				// 是否正在提交邮寄信息。
				isSubmittingPost: false
			}
		},
		computed: {
			// 当前页面状态。
			mailPageState() {
				return this.getMailPageState()
			},
			// 页面标题。
			pageTitle() {
				const titleMap = {
					POST_PENDING: '待邮寄',
					POST_PARTIAL: '部分邮寄',
					REVIEW_PENDING: '待审核',
					REVIEW_PARTIAL: '部分待审核',
					REVIEW_REJECTED: '审核驳回',
					COMPLETED: '合同邮寄'
				}
				return titleMap[this.mailPageState] || '待邮寄'
			},
			// 顶部状态条配置。
			topBannerConfig() {
				return this.getTopBannerConfig()
			},
			// 底部主按钮配置。
			bottomActionConfig() {
				return this.getBottomActionConfig()
			},
			// 页面展示合同列表。
			displayContractList() {
				return this.contractList.map((item) => this.mapContractDisplayItem(item))
			},
			// 当前是否可查看物流。
			canViewLogistics() {
				return this.contractList.some((item) => item.hasLogistics)
			},
			// 当前是否可复制收款账户。
			canCopyBankAccount() {
				const bankAccount = String(this.orderSummary.bankAccount || '').trim()
				return !!bankAccount && bankAccount !== '暂无收款账户'
			},
			// 当前选中的快递公司名称。
			selectedExpressCompanyName() {
				return String(this.postForm.expressCompany || '').trim()
			},
			// 快递公司名称列表。
			expressCompanyNameList() {
				return this.expressCompanyOptions.map((item) => item.companyName || '')
			},
			// 快递公司占位文案。
			expressCompanyPlaceholder() {
				if (this.isLoadingExpressCompanies) {
					return '加载中...'
				}
				if (!this.expressCompanyOptions.length) {
					return '暂无可选方式'
				}
				return '请选择(推荐)'
			},
			// 当前邮寄收件人信息。
			postReceiverInfo() {
				const contractItem = this.selectedContractItem && this.selectedContractItem.contractId ? this.selectedContractItem : this.getFirstPostableContract()
				const contactName = String(contractItem && contractItem.receiptContact || '').trim() || '暂无收件人'
				const phoneText = String(contractItem && contractItem.receiptPhone || '').trim()
				const addressText = String(contractItem && contractItem.receiptAddress || '').trim() || '暂无收货地址'
				return {
					contactText: phoneText ? contactName + ' ' + phoneText : contactName,
					addressText
				}
			},
			// 邮寄弹层副标题。
			postPopupSubtitle() {
				if (this.postSubmitMode === 'all') {
					const count = this.getPostableContractList().length
					return count ? '本次将提交 ' + count + ' 份合同的邮寄信息' : '请选择合同'
				}
				return this.selectedContractItem.fileName || '请选择合同'
			},
			// 当前是否允许提交邮寄信息。
			canSubmitSelectedContract() {
				if (!this.orderId) {
					return false
				}
				if (this.postSubmitMode === 'single' && !this.selectedContractItem.contractId) {
					return false
				}
				if (this.postSubmitMode === 'all' && !this.getPostableContractList().length) {
					return false
				}
				return !!String(this.postForm.expressCompany || '').trim() && !!String(this.postForm.expressNo || '').trim()
			},
			// 页面滚动容器样式。
			mailContentClass() {
				return this.bottomActionConfig.show ? 'mail-content-with-bottom' : 'mail-content-no-bottom'
			}
		},
		onLoad(options) {
			// 初始化邮寄页数据。
			this.initMailPage(options)
		},
		onShow() {
			// 从物流页或提交后返回时刷新状态。
			if (!this.orderId) {
				return
			}
			this.loadMailDetail()
		},
		methods: {
			// 初始化邮寄页。
			initMailPage(options) {
				this.orderId = (options && options.id) || ''
				this.loadExpressCompanyOptions()
				this.loadMailDetail()
			},
			// 加载快递公司列表。
			async loadExpressCompanyOptions() {
				this.isLoadingExpressCompanies = true
				try {
					const result = await appFetchExpressCompanies()
					this.expressCompanyOptions = this.getExpressCompanyOptions(result)
					this.applyDefaultExpressCompany()
				} catch (error) {
					this.expressCompanyOptions = []
					uni.showToast({
						title: '快递公司加载失败',
						icon: 'none'
					})
				} finally {
					this.isLoadingExpressCompanies = false
				}
			},
			// 提取快递公司列表。
			getExpressCompanyOptions(result) {
				const dataList = Array.isArray(result && result.data) ? result.data : (Array.isArray(result) ? result : [])
				return dataList.filter((item) => item && item.companyName).map((item) => ({
					id: item.id || '',
					companyName: item.companyName || '',
					companyCode: item.companyCode || ''
				}))
			},
			// 应用默认快递公司。
			applyDefaultExpressCompany(preferredCompany = '') {
				if (!this.expressCompanyOptions.length) {
					return
				}
				const preferredName = String(preferredCompany || '').trim()
				if (preferredName && this.expressCompanyOptions.some((item) => item.companyName === preferredName)) {
					this.postForm.expressCompany = preferredName
					return
				}
				const currentName = String(this.postForm.expressCompany || '').trim()
				if (currentName && this.expressCompanyOptions.some((item) => item.companyName === currentName)) {
					return
				}
				this.postForm.expressCompany = this.expressCompanyOptions[0].companyName || ''
			},
			// 切换快递公司下拉列表。
			toggleExpressCompanyDropdown() {
				if (this.isSubmittingPost || this.isLoadingExpressCompanies) {
					return
				}
				if (!this.expressCompanyOptions.length) {
					uni.showToast({
						title: '暂无可选快递公司',
						icon: 'none'
					})
					return
				}
				this.showExpressCompanyDropdown = !this.showExpressCompanyDropdown
			},
			// 关闭快递公司下拉列表。
			closeExpressCompanyDropdown() {
				this.showExpressCompanyDropdown = false
			},
			// 选择快递公司。
			handleSelectExpressCompany(item) {
				if (!item || !item.companyName) {
					return
				}
				this.postForm.expressCompany = item.companyName
				this.showExpressCompanyDropdown = false
			},
			// 处理抽屉关闭。
			handlePostDrawerClose() {
				this.closePostPopup()
			},
			// 加载邮寄页详情。
			async loadMailDetail() {
				if (!this.orderId) {
					return
				}
				this.isLoadingDetail = true
				try {
					const detail = await appFetchOrderDetail({
						id: this.orderId
					})
					this.applyMailDetail(detail)
					uni.setNavigationBarTitle({
						title: this.pageTitle
					})
				} catch (error) {
					return
				} finally {
					this.isLoadingDetail = false
				}
			},
			// 应用邮寄页详情数据。
			applyMailDetail(detail) {
				const orderDetail = this.getOrderDetailData(detail)
				this.displayStatus = orderDetail.displayStatus || '待邮寄'
				this.displayStatusCode = Number(orderDetail.displayStatusCode) || 21
				this.rejectReason = this.getRejectReason(orderDetail)
				this.orderSummary = {
					productName: this.getProductName(orderDetail),
					quantity: this.getQuantity(orderDetail),
					amount: this.getAmount(orderDetail),
					payeeName: this.getPayeeName(orderDetail),
					bankName: this.getBankName(orderDetail),
					bankAccount: this.getBankAccount(orderDetail),
					bankAddress: this.getBankAddress(orderDetail)
				}
				this.contractList = this.getContractList(orderDetail)
				this.syncSelectedContractState()
			},
			// 获取订单详情主体。
			getOrderDetailData(detail) {
				if (detail && detail.data && typeof detail.data === 'object' && !Array.isArray(detail.data)) {
					return detail.data
				}
				return detail && typeof detail === 'object' ? detail : {}
			},
			// 获取页面状态。
			getMailPageState() {
				const statusText = String(this.displayStatus || '').trim()
				const statusCode = Number(this.displayStatusCode) || 0
				const hasPostable = this.contractList.some((item) => item.canSubmitPost)
				const hasPosted = this.contractList.some((item) => item.isPosted)
				const hasCompleted = this.contractList.some((item) => item.isCompleted)
				const hasRejected = this.contractList.some((item) => item.isRejected)

				if (statusCode === 24 || (this.contractList.length > 0 && this.contractList.every((item) => item.isCompleted))) {
					return 'COMPLETED'
				}
				if (hasRejected || statusText.includes('驳回')) {
					return 'REVIEW_REJECTED'
				}
				if (statusText.includes('部分待审核')) {
					return 'REVIEW_PARTIAL'
				}
				if (statusText.includes('待审核')) {
					return hasPostable ? 'REVIEW_PARTIAL' : 'REVIEW_PENDING'
				}
				if (statusText.includes('部分邮寄')) {
					return 'POST_PARTIAL'
				}
				if (statusText.includes('待邮寄')) {
					return hasCompleted ? 'POST_PARTIAL' : 'POST_PENDING'
				}
				if (statusCode === 23) {
					return hasPostable ? 'REVIEW_PARTIAL' : 'REVIEW_PENDING'
				}
				if (statusCode === 22) {
					return 'POST_PARTIAL'
				}
				if (hasPostable && hasPosted) {
					return 'REVIEW_PARTIAL'
				}
				if (hasPostable && hasCompleted) {
					return 'POST_PARTIAL'
				}
				if (!hasPostable && hasPosted) {
					return 'REVIEW_PENDING'
				}
				return 'POST_PENDING'
			},
			// 获取顶部状态条配置。
			getTopBannerConfig() {
				if (this.mailPageState === 'POST_PENDING') {
					return {
						show: false,
						showLink: false,
						className: '',
						iconBoxClass: '',
						textClass: '',
						linkClass: '',
						text: '',
						imgUrl:''
					}
				}
				if (this.mailPageState === 'POST_PARTIAL') {
					return {
						show: true,
						showLink: true,
						className: 'status-banner-info',
						iconBoxClass: 'status-banner-icon-box-info',
						textClass: 'status-banner-text-info',
						linkClass: 'status-banner-link-info',
						text: this.displayStatus || '部分合同已完成邮寄，其余合同待继续邮寄',
						imgUrl:'../../../static/img/wl.png'
					}
				}
				if (this.mailPageState === 'REVIEW_PENDING') {
					return {
						show: true,
						showLink: true,
						className: 'status-banner-info',
						iconBoxClass: 'status-banner-icon-box-info',
						textClass: 'status-banner-text-info',
						linkClass: 'status-banner-link-info',
						text: this.displayStatus || '纸质合同已邮寄，等待平台合同审核',
						imgUrl:'../../../static/img/yifukuan.png'
					}
				}
				if (this.mailPageState === 'REVIEW_PARTIAL') {
					return {
						show: true,
						showLink: true,
						className: 'status-banner-info',
						iconBoxClass: 'status-banner-icon-box-info',
						textClass: 'status-banner-text-info',
						linkClass: 'status-banner-link-info',
						text: this.displayStatus || '部分合同待审核，其余合同仍可继续邮寄',
						imgUrl:'../../../static/img/wl.png'
					}
				}
				if (this.mailPageState === 'REVIEW_REJECTED') {
					return {
						show: true,
						showLink: false,
						className: 'status-banner-error',
						iconBoxClass: 'status-banner-icon-box-error',
						textClass: 'status-banner-text-error',
						linkClass: '',
						text: '驳回原因：' + (this.rejectReason || this.displayStatus || '请根据驳回意见重新邮寄'),
						imgUrl:'../../../static/img/error.png'
					}
				}
				return {
					show: true,
					showLink: true,
					className: 'status-banner-success',
					iconBoxClass: 'status-banner-icon-box-success',
					textClass: 'status-banner-text-success',
					linkClass: 'status-banner-link-success',
					text: this.displayStatus || '纸质合同已完成收件',
					imgUrl:'../../../static/img/ls.png'
				}
			},
			// 获取底部主按钮配置。
			getBottomActionConfig() {
				if (this.mailPageState === 'POST_PENDING' || this.mailPageState === 'POST_PARTIAL') {
					return {
						show: true,
						text: '确定提交'
					}
				}
				if (this.mailPageState === 'REVIEW_REJECTED') {
					return {
						show: true,
						text: '重新邮寄'
					}
				}
				return {
					show: false,
					text: ''
				}
			},
			// 获取驳回原因。
			getRejectReason(detail) {
				const contracts = Array.isArray(detail && detail.contracts) ? detail.contracts : []
				const detailReasonList = [
					detail && detail.reviewComment,
					detail && detail.rejectReason,
					detail && detail.rejectRemark,
					detail && detail.contractRemark,
					detail && detail.displayStatus
				]
				const contractReasonList = contracts.reduce((result, item) => {
					const contractPost = item && item.contractPost && typeof item.contractPost === 'object' ? item.contractPost : {}
					return result.concat([
						item && item.contractStatus,
						item && item.rejectReason,
						item && item.rejectRemark,
						contractPost.receiveRemark,
						contractPost.receiveStatus,
						contractPost.postRemark
					])
				}, [])
				return this.pickRejectReason(detailReasonList.concat(contractReasonList))
			},
			// 提取可用驳回文案。
			pickRejectReason(reasonList) {
				const normalizedList = Array.isArray(reasonList) ? reasonList.map((item) => String(item || '').trim()).filter(Boolean) : []
				const rejectedText = normalizedList.find((item) => item.includes('驳回'))
				if (rejectedText) {
					return rejectedText
				}
				const fallbackText = normalizedList.find((item) => !['待收件', '已邮寄待收件', '已签署待邮寄', '待邮寄', '待审核'].includes(item))
				return fallbackText || ''
			},
			// 获取资源配置名称。
			getProductName(detail) {
				const summary = detail && detail.summary && typeof detail.summary === 'object' ? detail.summary : {}
				return summary.productName || detail.productName || detail.gpuName || detail.resourceName || detail.productConfigName || '暂无资源配置'
			},
			// 获取购买数量。
			getQuantity(detail) {
				const summary = detail && detail.summary && typeof detail.summary === 'object' ? detail.summary : {}
				const quantity = summary.quantity ?? detail.quantity ?? detail.count ?? detail.buyQuantity ?? 0
				return String(Number(quantity) || 0)
			},
			// 获取订单总额。
			getAmount(detail) {
				const summary = detail && detail.summary && typeof detail.summary === 'object' ? detail.summary : {}
				const amount = summary.payableAmount ?? detail.amount ?? detail.totalAmount ?? detail.payAmount ?? detail.payableAmountSnapshot ?? detail.amountSnapshot ?? 0
				return Number(amount).toFixed(2)
			},
			// 获取收款方。
			getPayeeName(detail) {
				const summary = detail && detail.summary && typeof detail.summary === 'object' ? detail.summary : {}
				return summary.payeeName || detail.payeeName || detail.receiptName || detail.payee || '暂无收款方'
			},
			// 获取开户行。
			getBankName(detail) {
				const summary = detail && detail.summary && typeof detail.summary === 'object' ? detail.summary : {}
				return summary.payeeBankName || detail.bankName || detail.receiptBankName || '暂无开户行'
			},
			// 获取收款账户。
			getBankAccount(detail) {
				const summary = detail && detail.summary && typeof detail.summary === 'object' ? detail.summary : {}
				return summary.payeeBankAccount || detail.bankAccount || detail.receiptBankAccount || '暂无收款账户'
			},
			// 获取收款地址。
			getBankAddress(detail) {
				const summary = detail && detail.summary && typeof detail.summary === 'object' ? detail.summary : {}
				return summary.payeeAddress || detail.bankAddress || detail.receiptAddress || detail.address || '暂无收款地址'
			},
			// 获取合同列表。
			getContractList(detail) {
				const contracts = Array.isArray(detail && detail.contracts) ? detail.contracts : []
				return contracts.map((item, index) => {
					const currentFile = item && item.currentFile && typeof item.currentFile === 'object' ? item.currentFile : {}
					const actions = item && item.actions && typeof item.actions === 'object' ? item.actions : {}
					const contractPost = item && item.contractPost && typeof item.contractPost === 'object' ? item.contractPost : null
					const contractId = item.contractId || item.id || ''
					const contractStatusCode = Number(item.contractStatusCode) || 0
					const isRejected = this.isRejectedContract(item)
					const canSubmitPost = !!contractId && (contractStatusCode === 3 || contractStatusCode === 6 || !!actions.canPost || isRejected)
					const isCompleted = contractStatusCode === 7
					const isPosted = this.isPostedContract({
						contractStatusCode,
						contractStatus: item.contractStatus,
						canSubmitPost,
						contractPost,
						actions
					})
					const canDownload = typeof actions.canDownload === 'boolean' ? actions.canDownload : !!currentFile.fileUrl
					return {
						localKey: 'contract-' + (contractId || index),
						contractId,
						contractStatus: item.contractStatus || '',
						contractStatusCode,
						fileName: currentFile.fileName || item.contractName || item.contractNo || ('合同文件' + (index + 1) + '.pdf'),
						fileUrl: currentFile.fileUrl || '',
						metaText: this.getContractMetaText(currentFile),
						statusText: this.getContractStatusText(item, contractPost, isRejected, isCompleted, isPosted),
						canSubmitPost,
						isRejected,
						isPosted,
						isCompleted,
						canDownload,
						hasLogistics: !!(contractPost && (contractPost.expressNo || contractPost.expressCompany || contractPost.postedAt)),
						contractPost,
						receiptAddress: item.receiptAddress || '',
						receiptContact: item.receiptContact || '',
						receiptPhone: item.receiptPhone || ''
					}
				})
			},
			// 获取合同状态文案。
			getContractStatusText(item, contractPost, isRejected, isCompleted, isPosted) {
				if (isCompleted) {
					return '已完成'
				}
				if (isRejected) {
					return String((contractPost && (contractPost.receiveRemark || contractPost.receiveStatus || contractPost.postRemark)) || item.contractStatus || '审核驳回').trim()
				}
				if (isPosted) {
					return String((contractPost && (contractPost.receiveStatus || contractPost.postStatus)) || item.contractStatus || '已邮寄').trim()
				}
				return String(item.contractStatus || '待邮寄').trim()
			},
			// 获取合同附加信息文案。
			getContractMetaText(currentFile) {
				const metaList = []
				if (currentFile && currentFile.fileSizeText) {
					metaList.push(currentFile.fileSizeText)
				} else if (currentFile && (currentFile.fileSize || currentFile.size)) {
					metaList.push(this.formatFileSize(currentFile.fileSize || currentFile.size))
				}
				if (!currentFile || currentFile.latest !== false) {
					metaList.push('最新')
				}
				return metaList.join(' · ') || '--'
			},
			// 判断是否为合同驳回状态。
			isRejectedContract(contract) {
				if (!contract) {
					return false
				}
				const contractPost = contract.contractPost && typeof contract.contractPost === 'object' ? contract.contractPost : {}
				const statusText = String(contract.contractStatus || '').trim()
				const postStatusText = String(contractPost.postStatus || '').trim()
				const receiveStatusText = String(contractPost.receiveStatus || '').trim()
				const receiveRemarkText = String(contractPost.receiveRemark || '').trim()
				return Number(contract.contractStatusCode) === 6 || statusText.includes('驳回') || postStatusText.includes('驳回') || receiveStatusText.includes('驳回') || receiveRemarkText.includes('驳回')
			},
			// 判断是否为已邮寄阶段。
			isPostedContract(contract) {
				if (!contract || contract.isCompleted) {
					return false
				}
				if (contract.canSubmitPost) {
					return false
				}
				if (contract.contractPost) {
					return true
				}
				return Number(contract.contractStatusCode) >= 4
			},
			// 映射页面展示合同项。
			mapContractDisplayItem(item) {
				return {
					...item,
					actionStack: this.getContractActionStack(item)
				}
			},
			// 获取合同动作栈。
			getContractActionStack(item) {
				const actionList = []
				if (!item) {
					return actionList
				}
				if (item.isCompleted || this.mailPageState === 'COMPLETED') {
					actionList.push(this.createStaticAction('completed', '已完成', 'agreement-mini-btn-completed', 'agreement-mini-btn-text-completed'))
					return actionList
				}
				if (this.mailPageState === 'REVIEW_REJECTED') {
					if (item.canSubmitPost) {
						actionList.push(this.createClickAction('post', '邮寄', 'agreement-mini-btn-primary', 'agreement-mini-btn-text-light'))
					}
					actionList.push(this.createStaticAction('signed', '已签署', 'agreement-mini-btn-outline', 'agreement-mini-btn-text-outline'))
					if (item.canDownload) {
						actionList.push(this.createClickAction('download', '下载', 'agreement-mini-btn-outline', 'agreement-mini-btn-text-outline'))
					}
					return actionList
				}
				if (this.mailPageState === 'REVIEW_PENDING') {
					actionList.push(this.createStaticAction('posted', '已邮寄', 'agreement-mini-btn-posted', 'agreement-mini-btn-text-posted'))
					return actionList
				}
				if (this.mailPageState === 'REVIEW_PARTIAL' && item.isPosted) {
					actionList.push(this.createStaticAction('posted', '已邮寄', 'agreement-mini-btn-posted', 'agreement-mini-btn-text-posted'))
					return actionList
				}
				if (item.canSubmitPost) {
					actionList.push(this.createClickAction('post', '邮寄', 'agreement-mini-btn-primary', 'agreement-mini-btn-text-light'))
				}
				if (item.canDownload) {
					actionList.push(this.createClickAction('download', '下载', 'agreement-mini-btn-outline', 'agreement-mini-btn-text-outline'))
				}
				if (!actionList.length && item.isPosted) {
					actionList.push(this.createStaticAction('posted', '已邮寄', 'agreement-mini-btn-posted', 'agreement-mini-btn-text-posted'))
				}
				return actionList
			},
			// 创建可点击动作。
			createClickAction(actionType, label, className, textClass) {
				return {
					key: actionType + '-' + label,
					actionType,
					label,
					className,
					textClass,
					clickable: true
				}
			},
			// 创建静态动作。
			createStaticAction(actionType, label, className, textClass) {
				return {
					key: actionType + '-' + label,
					actionType,
					label,
					className,
					textClass,
					clickable: false
				}
			},
			// 获取合同卡片样式。
			getAgreementItemClass(item) {
				if (!item) {
					return ''
				}
				if (item.isRejected) {
					return 'agreement-item-rejected'
				}
				if (item.isCompleted) {
					return 'agreement-item-completed'
				}
				if (item.canSubmitPost) {
					return 'agreement-item-pending'
				}
				return ''
			},
			// 同步当前选中合同的最新状态。
			syncSelectedContractState() {
				if (this.postSubmitMode === 'all') {
					const targetList = this.getPostableContractList()
					if (!targetList.length && this.showPostPopup) {
						this.closePostPopup()
						return
					}
					if (targetList.length) {
						this.selectedContractItem = targetList[0]
					}
					this.applyDefaultExpressCompany(this.postForm.expressCompany)
					return
				}
				if (!this.selectedContractItem || !this.selectedContractItem.contractId) {
					return
				}
				const nextContract = this.contractList.find((item) => item.contractId === this.selectedContractItem.contractId)
				if (!nextContract) {
					this.closePostPopup()
					return
				}
				this.selectedContractItem = nextContract
				this.applyDefaultExpressCompany(this.postForm.expressCompany)
			},
			// 获取首个可邮寄合同。
			getFirstPostableContract() {
				return this.contractList.find((item) => item.canSubmitPost) || null
			},
			// 获取全部可邮寄合同。
			getPostableContractList() {
				return this.contractList.filter((item) => item.canSubmitPost)
			},
			// 返回上一页。
			handleBack() {
				uni.navigateBack({
					delta: 1,
					fail: () => {
						this.$utils.openUrlTo(this.$routeMap.myOrder.path + '?tab=CONTRACT_POST')
					}
				})
			},
			// 处理查看物流。
			handleViewLogistics() {
				if (!this.canViewLogistics || !this.orderId) {
					return
				}
				this.$utils.openUrl(this.$routeMap.mail.logistics.path + '?id=' + this.orderId)
			},
			// 判断合同是否可点击跳转。
			canOpenContractLink(item) {
				return !!(item && this.orderId && item.contractId)
			},
			// 判断合同是否进入签署页。
			canOpenContractSign(item) {
				if (!item || !this.orderId || !item.contractId) {
					return false
				}
				if (typeof item.canSign === 'boolean') {
					return item.canSign
				}
				return Number(item.contractStatusCode) === 2
			},
			// 处理合同点击。
			handleContractClick(item) {
				if (!this.canOpenContractLink(item)) {
					return
				}
				if (this.canOpenContractSign(item)) {
					this.$utils.openUrl(this.$routeMap.userHome.gpuDetail.contractMgreement.path + '?id=' + this.orderId + '&contractId=' + item.contractId)
					return
				}
				this.$utils.openUrl(this.$routeMap.userHome.gpuDetail.contractsMgreement.path + '?id=' + this.orderId + '&contractId=' + item.contractId)
			},
			// 处理合同动作。
			handleContractAction(item, action) {
				if (!item || !action || !action.clickable) {
					return
				}
				if (action.actionType === 'post') {
					this.handleOpenPostPopup(item)
					return
				}
				if (action.actionType === 'download') {
					this.handleDownloadContract(item)
				}
			},
			// 处理底部主按钮。
			handleBottomPrimaryAction() {
				if (this.isSubmittingPost) {
					return
				}
				const targetList = this.getPostableContractList()
				if (!targetList.length) {
					uni.showToast({
						title: '暂无可邮寄合同',
						icon: 'none'
					})
					return
				}
				this.openAllPostPopup(targetList)
			},
			// 打开全部邮寄抽屉。
			openAllPostPopup(targetList = []) {
				const firstContract = targetList[0] || null
				this.postSubmitMode = 'all'
				this.selectedContractItem = firstContract || {}
				this.postForm = {
					expressCompany: firstContract && firstContract.contractPost && firstContract.contractPost.expressCompany ? firstContract.contractPost.expressCompany : '',
					expressNo: firstContract && firstContract.contractPost && firstContract.contractPost.expressNo ? firstContract.contractPost.expressNo : '',
					postedAt: firstContract && firstContract.contractPost && firstContract.contractPost.postedAt ? firstContract.contractPost.postedAt : this.getDefaultPostedAt(),
					remark: firstContract && firstContract.contractPost && firstContract.contractPost.postRemark ? firstContract.contractPost.postRemark : ''
				}
				this.applyDefaultExpressCompany(this.postForm.expressCompany)
				this.showPostPopup = true
			},
			// 打开单个合同邮寄抽屉。
			handleOpenPostPopup(item) {
				if (!item || !item.contractId || !item.canSubmitPost) {
					return
				}
				this.postSubmitMode = 'single'
				this.selectedContractItem = item
				this.postForm = {
					expressCompany: item.contractPost && item.contractPost.expressCompany ? item.contractPost.expressCompany : '',
					expressNo: item.contractPost && item.contractPost.expressNo ? item.contractPost.expressNo : '',
					postedAt: item.contractPost && item.contractPost.postedAt ? item.contractPost.postedAt : this.getDefaultPostedAt(),
					remark: item.contractPost && item.contractPost.postRemark ? item.contractPost.postRemark : ''
				}
				this.applyDefaultExpressCompany(this.postForm.expressCompany)
				this.showPostPopup = true
			},
			// 关闭邮寄抽屉。
			closePostPopup() {
				if (this.isSubmittingPost) {
					return
				}
				this.showPostPopup = false
				this.showExpressCompanyDropdown = false
				this.postSubmitMode = 'single'
				this.selectedContractItem = {}
				this.resetPostForm()
			},
			// 重置邮寄表单。
			resetPostForm() {
				this.postForm = {
					expressCompany: '',
					expressNo: '',
					postedAt: '',
					remark: ''
				}
			},
			// 获取默认寄件时间。
			getDefaultPostedAt() {
				const currentDate = new Date()
				const year = currentDate.getFullYear()
				const month = String(currentDate.getMonth() + 1).padStart(2, '0')
				const day = String(currentDate.getDate()).padStart(2, '0')
				const hour = String(currentDate.getHours()).padStart(2, '0')
				const minute = String(currentDate.getMinutes()).padStart(2, '0')
				const second = String(currentDate.getSeconds()).padStart(2, '0')
				return year + '-' + month + '-' + day + ' ' + hour + ':' + minute + ':' + second
			},
			// 提交邮寄信息。
			async handleSubmitPost() {
				if (this.isSubmittingPost || !this.canSubmitSelectedContract) {
					return
				}
				this.isSubmittingPost = true
				try {
					const submitContractList = this.postSubmitMode === 'all' ? this.getPostableContractList() : [this.selectedContractItem]
					const expressCompany = String(this.postForm.expressCompany || '').trim()
					const expressNo = String(this.postForm.expressNo || '').trim()
					const postedAt = this.postForm.postedAt || this.getDefaultPostedAt()
					const remark = String(this.postForm.remark || '').trim()
					for (const contractItem of submitContractList) {
						if (!contractItem || !contractItem.contractId) {
							continue
						}
						await appSubmitOrderContractPost({
							orderId: Number(this.orderId),
							contractId: Number(contractItem.contractId),
							expressCompany,
							expressNo,
							postedAt,
							remark
						})
					}
					uni.showToast({
						title: this.postSubmitMode === 'all' ? '全部提交成功' : '提交成功',
						icon: 'none'
					})
					this.showPostPopup = false
					this.showExpressCompanyDropdown = false
					this.postSubmitMode = 'single'
					this.selectedContractItem = {}
					this.resetPostForm()
					this.loadMailDetail()
				} catch (error) {
					return
				} finally {
					this.isSubmittingPost = false
				}
			},
			// 处理合同下载。
			async handleDownloadContract(item) {
				if (!item || !item.canDownload || this.isDownloadingContract) {
					return
				}
				this.isDownloadingContract = true
				try {
					let fileUrl = item.fileUrl || ''
					if (item.contractId) {
						const fileInfo = await appDownloadOrderContract({
							orderId: this.orderId,
							contractId: item.contractId
						})
						fileUrl = fileInfo && fileInfo.fileUrl ? fileInfo.fileUrl : fileUrl
					}
					if (!fileUrl) {
						uni.showToast({
							title: '暂无合同下载',
							icon: 'none'
						})
						return
					}
					await this.downloadContractFile(fileUrl, item.fileName)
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
			// 触发 H5 下载。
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
			// 格式化文件大小。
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
			// 复制收款账户。
			handleCopyBankAccount() {
				if (!this.canCopyBankAccount) {
					return
				}
				uni.setClipboardData({
					data: String(this.orderSummary.bankAccount),
					success: () => {
						uni.showToast({
							title: '复制成功',
							icon: 'none'
						})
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

	.mail-page {
		/* min-height: 100vh; */
		display: flex;
		flex-direction: column;
		background: #EAF2FF;
	}

	.mail-scroll {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
	}

	.mail-content {
		min-height: 100%;
		padding: 18rpx 20rpx 40rpx;
		box-sizing: border-box;
	}

	.mail-content-with-bottom {
		padding-bottom: 188rpx;
	}

	.mail-content-no-bottom {
		padding-bottom: 72rpx;
	}

	.status-banner {
		margin-top: 16rpx;
		padding: 20rpx;
		border-radius: 22rpx;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 20rpx;
	}

	.status-banner-info {
		background: #edf4ff;
		border: 1rpx solid #c9dbff;
	}

	.status-banner-success {
		background: #edf9f2;
		border: 1rpx solid #cfead8;
	}

	.status-banner-error {
		background: #fff1f1;
		border: 1rpx solid #ffd4d3;
	}

	.status-banner-left {
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: center;
	}

	.status-banner-icon-box {
		width: 44rpx;
		height: 44rpx;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.status-banner-icon-box-info {
		background: rgba(61, 117, 247, 0.12);
	}

	.status-banner-icon-box-success {
		background: rgba(43, 176, 106, 0.12);
	}

	.status-banner-icon-box-error {
		background: rgba(255, 106, 103, 0.12);
	}

	.status-banner-icon {
		width: 24rpx;
		height: 24rpx;
	}

	.status-banner-text {
		margin-left: 12rpx;
		font-size: 24rpx;
		line-height: 34rpx;
		font-weight: 500;
		word-break: break-all;
	}

	.status-banner-text-info {
		color: #3d75f7;
	}

	.status-banner-text-success {
		color: #2a8e5a;
	}

	.status-banner-text-error {
		color: #e75d5a;
	}

	.status-banner-link {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		font-size: 24rpx;
		line-height: 32rpx;
		font-weight: 600;
	}

	.status-banner-link-info {
		color: #3d75f7;
	}

	.status-banner-link-success {
		color: #2a8e5a;
	}

	.status-banner-link-disabled {
		opacity: 0.45;
	}

	.status-banner-arrow {
		margin-left: 6rpx;
		font-size: 24rpx;
	}

	.section-card {
		margin-top: 20rpx;
		padding: 22rpx 20rpx 24rpx;
		border-radius: 22rpx;
		background: #ffffff;
		box-shadow: 0 10rpx 30rpx rgba(31, 41, 55, 0.04);
	}

	.card-head {
		display: flex;
		align-items: center;
	}

	.card-icon-box {
		width: 56rpx;
		height: 56rpx;
		border-radius: 12rpx;
		background: #f4f7ff;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.card-icon-image {
		width: 32rpx;
		height: 32rpx;
	}

	.card-text-block {
		margin-left: 16rpx;
		display: flex;
		flex-direction: column;
	}

	.card-title {
		font-size: 34rpx;
		line-height: 42rpx;
		font-weight: 600;
		color: #2f3137;
	}

	.card-subtitle {
		margin-top: 4rpx;
		font-size: 24rpx;
		line-height: 30rpx;
		color: #b1b8c6;
	}

	.agreement-card {
		margin-top: 0;
	}

	.status-banner + .agreement-card {
		margin-top: 20rpx;
	}

	.agreement-list {
		margin-top: 18rpx;
	}

	.agreement-item {
		margin-top: 18rpx;
		padding: 20rpx 18rpx;
		border-radius: 18rpx;
		background: #f8f9fc;
		border: 1rpx solid #edf0f6;
	}

	.agreement-item:first-child {
		margin-top: 0;
	}

	.agreement-item-clickable {
		cursor: pointer;
	}

	.agreement-item-pending {
		border-color: rgba(49, 104, 244, 0.18);
		background: #f7faff;
	}

	.agreement-item-completed {
		background: #f8f8fa;
		border-color: #eaedf3;
	}

	.agreement-item-rejected {
		background: #fff7f7;
		border-color: rgba(255, 106, 103, 0.2);
	}

	.agreement-main-row {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 16rpx;
	}

	.agreement-left {
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: center;
	}

	.agreement-icon {
		width: 92rpx;
		height: 110rpx;
		flex-shrink: 0;
	}

	.agreement-info {
		margin-left: 14rpx;
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}

	.agreement-name {
		font-size: 30rpx;
		line-height: 40rpx;
		font-weight: 600;
		color: #2f3137;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.agreement-meta {
		margin-top: 8rpx;
		font-size: 24rpx;
		line-height: 30rpx;
		color: #9ea6b5;
	}

	.agreement-status-text {
		margin-top: 10rpx;
		font-size: 24rpx;
		line-height: 34rpx;
		color: #667085;
		word-break: break-all;
	}

	.agreement-action-stack {
		width: 146rpx;
		flex-shrink: 0;
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: 12rpx;
	}

	.agreement-mini-btn {
		min-height: 52rpx;
		padding: 0 14rpx;
		border-radius: 12rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		box-sizing: border-box;
	}

	.agreement-mini-btn-static {
		pointer-events: none;
	}

	.agreement-mini-btn-text {
		font-size: 24rpx;
		line-height: 32rpx;
		font-weight: 600;
		text-align: center;
	}

	.agreement-mini-btn-primary {
		background: linear-gradient(180deg, #3b73f6 0%, #2f62e9 100%);
		box-shadow: 0 10rpx 22rpx rgba(51, 103, 240, 0.16);
	}

	.agreement-mini-btn-outline {
		border: 1rpx solid #b9d0ff;
		background: #edf4ff;
	}

	.agreement-mini-btn-posted {
		border: 1rpx solid #b9d0ff;
		background: #edf4ff;
	}

	.agreement-mini-btn-completed {
		border: 1rpx solid #dadde6;
		background: #f3f4f7;
	}

	.agreement-mini-btn-text-light {
		color: #ffffff;
	}

	.agreement-mini-btn-text-outline {
		color: #5a8fff;
	}

	.agreement-mini-btn-text-posted {
		color: #5a8fff;
	}

	.agreement-mini-btn-text-completed {
		color: #9aa2b2;
	}

	.agreement-tips {
		display: block;
		margin-top: 18rpx;
		font-size: 24rpx;
		line-height: 36rpx;
		color: #979ead;
	}

	.info-row {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		padding: 16rpx 0;
	}

	.info-row-first {
		padding-top: 18rpx;
	}

	.info-row-amount {
		align-items: center;
	}

	.info-row-address {
		padding-bottom: 4rpx;
	}

	.info-label {
		flex-shrink: 0;
		margin-right: 24rpx;
		font-size: 24rpx;
		line-height: 34rpx;
		color: #939dac;
	}

	.info-value {
		flex: 1;
		font-size: 28rpx;
		line-height: 36rpx;
		text-align: right;
		color: #2f3137;
		word-break: break-all;
	}

	.copy-value-row {
		flex: 1;
		display: flex;
		align-items: center;
		justify-content: flex-end;
	}

	.copy-value-row-disabled {
		opacity: 0.55;
	}

	.copy-value-text {
		flex: 0 1 auto;
	}

	.copy-icon {
		width: 24rpx;
		height: 24rpx;
		margin-left: 10rpx;
		flex-shrink: 0;
	}

	.amount-value-row {
		display: flex;
		align-items: center;
	}

	.amount-symbol,
	.amount-value {
		color: #ff5a58;
		font-weight: 700;
	}

	.amount-symbol {
		font-size: 22rpx;
		line-height: 30rpx;
	}

	.amount-value {
		margin-left: 4rpx;
		font-size: 42rpx;
		line-height: 48rpx;
	}

	.info-value-multiline {
		line-height: 38rpx;
	}

	.bottom-text {
		display: block;
		margin-top: 34rpx;
		padding-bottom: env(safe-area-inset-bottom);
		font-size: 24rpx;
		line-height: 32rpx;
		text-align: center;
		color: #c0c6d3;
	}

	.bottom-bar {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 20;
		padding: 16rpx 20rpx calc(30rpx + env(safe-area-inset-bottom));
		background: #ffffff;
		box-shadow: 0 -8rpx 24rpx rgba(31, 41, 55, 0.06);
		box-sizing: border-box;
	}

	.submit-btn {
		height: 82rpx;
		border-radius: 18rpx;
		background: linear-gradient(90deg, #2f62e9 0%, #2b6cff 100%);
		box-shadow: 0 10rpx 20rpx rgba(50, 104, 244, 0.26);
		font-size: 30rpx;
		line-height: 82rpx;
		font-weight: 600;
		text-align: center;
		color: #ffffff;
	}

	.submit-btn-disabled {
		opacity: 0.7;
	}

	.post-drawer {
		padding: 24rpx 24rpx calc(34rpx + env(safe-area-inset-bottom));
		background: #ffffff;
		box-sizing: border-box;
	}

	.post-drawer-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.post-drawer-title-row {
		display: flex;
		align-items: center;
	}

	.post-drawer-title-icon {
		width: 32rpx;
		height: 32rpx;
		flex-shrink: 0;
	}

	.post-drawer-title {
		margin-left: 12rpx;
		font-size: 34rpx;
		line-height: 42rpx;
		font-weight: 600;
		color: #2f3137;
	}

	.post-drawer-close {
		width: 48rpx;
		height: 48rpx;
		border-radius: 50%;
		background: #f4f6fa;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.post-drawer-close-text {
		font-size: 34rpx;
		line-height: 34rpx;
		color: #98a2b3;
	}

	.post-drawer-subtitle {
		display: block;
		margin-top: 14rpx;
		font-size: 24rpx;
		line-height: 34rpx;
		color: #98a2b3;
	}

	.drawer-info-group {
		margin-top: 24rpx;
	}

	.drawer-group-label,
	.form-label {
		display: block;
		font-size: 24rpx;
		line-height: 32rpx;
		color: #5c6472;
	}

	.drawer-address-card {
		margin-top: 12rpx;
		padding: 20rpx;
		border-radius: 18rpx;
		background: #f6f8fc;
		display: flex;
		align-items: flex-start;
	}

	.drawer-address-icon {
		width: 30rpx;
		height: 30rpx;
		margin-top: 4rpx;
		flex-shrink: 0;
	}

	.drawer-address-main {
		margin-left: 14rpx;
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}

	.drawer-address-contact {
		font-size: 28rpx;
		line-height: 38rpx;
		font-weight: 600;
		color: #2f3137;
		word-break: break-all;
	}

	.drawer-address-text {
		margin-top: 8rpx;
		font-size: 24rpx;
		line-height: 36rpx;
		color: #667085;
		word-break: break-all;
	}

	.drawer-form-row {
		margin-top: 24rpx;
		display: flex;
		align-items: stretch;
		gap: 16rpx;
	}

	.drawer-form-col {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}

	.drawer-form-col-remark {
		flex: 1.04;
	}

	.drawer-picker-wrap {
		position: relative;
		margin-top: 12rpx;
	}

	.drawer-input-wrap {
		position: relative;
	}

	.drawer-picker {
		display: block;
	}

	.drawer-picker-value,
	.drawer-inline-input,
	.form-input {
		width: 100%;
		height: 84rpx;
		padding: 0 20rpx;
		border-radius: 16rpx;
		background: #f6f7fb;
		box-sizing: border-box;
		font-size: 26rpx;
		line-height: 84rpx;
		color: #2f3137;
	}

	.drawer-picker-value {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.drawer-picker-value-placeholder,
	.drawer-picker-value-placeholder text {
		color: #a5adba;
	}

	.drawer-picker-arrow {
		margin-left: 12rpx;
		font-size: 24rpx;
		line-height: 24rpx;
		color: #98a2b3;
		flex-shrink: 0;
		transition: transform 0.2s ease;
	}

	.drawer-picker-arrow-open {
		transform: rotate(180deg);
	}

	.drawer-option-panel {
		position: absolute;
		left: 0;
		right: 0;
		top: calc(100% + 10rpx);
		z-index: 30;
		max-height: 320rpx;
		padding: 8rpx 0;
		border-radius: 16rpx;
		background: #ffffff;
		box-shadow: 0 12rpx 30rpx rgba(31, 41, 55, 0.12);
		overflow-y: auto;
	}

	.drawer-option-item {
		padding: 20rpx;
	}

	.drawer-option-item-active {
		background: rgba(49, 104, 244, 0.08);
	}

	.drawer-option-text {
		font-size: 26rpx;
		line-height: 36rpx;
		color: #2f3137;
	}

	.drawer-option-text-active {
		color: #3168f4;
		font-weight: 600;
	}

	.form-item {
		margin-top: 22rpx;
	}

	.drawer-submit-btn {
		margin-top: 34rpx;
		height: 86rpx;
		border-radius: 18rpx;
		background: linear-gradient(90deg, #2f62e9 0%, #2b6cff 100%);
		box-shadow: 0 10rpx 20rpx rgba(50, 104, 244, 0.22);
		font-size: 30rpx;
		line-height: 86rpx;
		font-weight: 600;
		text-align: center;
		color: #ffffff;
	}

	.drawer-submit-btn-disabled {
		opacity: 0.7;
	}
</style>

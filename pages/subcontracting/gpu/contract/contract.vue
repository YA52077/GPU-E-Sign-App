<template>
	<view class="contract-page" :style="{ height: pageHeight ? pageHeight + 'px' : '100vh' }">
		<view class="contract-workspace">
			<view class="contract-paper">
				<view class="page-tag">
					<text class="page-tag-arrow" :class="{ 'page-tag-arrow-disabled': currentPreviewPage <= 1 }"
						@click.stop="handlePreviewPageChange(currentPreviewPage - 1)">‹</text>
					<text class="page-tag-text">{{ currentPageText }}</text>
					<text class="page-tag-arrow"
						:class="{ 'page-tag-arrow-disabled': currentPreviewPage >= totalPageCount }"
						@click.stop="handlePreviewPageChange(currentPreviewPage + 1)">›</text>
				</view>
				<view class="paper-stage" @click="handleSelectAsset('')">
					<!-- #ifdef H5 -->
					<image v-if="pdfPreviewImageUrl" class="pdf-canvas" :src="pdfPreviewImageUrl" mode="aspectFit"
						:style="{ width: canvasDisplayWidth + 'px', height: canvasDisplayHeight + 'px' }" />
					<view v-else-if="!isRenderingPdf && !pdfLoadErrorText" class="pdf-render-mask">合同预览生成中...</view>
					<view v-if="isRenderingPdf" class="pdf-render-mask">合同加载中...</view>
					<view v-else-if="pdfLoadErrorText" class="pdf-render-mask">{{ pdfLoadErrorText }}</view>
					<!-- #endif -->
					<!-- #ifndef H5 -->
					<view class="pdf-placeholder">
						<image class="pdf-placeholder-icon" src="../../../../static/img/pdf.png" mode="aspectFit" />
						<text class="pdf-placeholder-name">{{ pdfFileName }}</text>
						<text class="pdf-placeholder-tip">当前环境暂仅展示签署工作区，PDF 内嵌预览待后续接入</text>
					</view>
					<!-- #endif -->

					<view class="asset-layer" :style="buildAssetLayerStyle()">
						<view v-for="asset in getCurrentPageAssetList()" :key="asset.id" class="placed-asset"
							:class="{ 'placed-asset-active': activeAssetId === asset.id }"
							:style="buildAssetStyle(asset)" @click.stop="handleSelectAsset(asset.id)"
							@touchstart.stop.prevent="handleAssetDragStart(asset, $event)"
							@touchmove.stop.prevent="handleAssetDragMove(asset, $event)"
							@touchend.stop.prevent="handleAssetDragEnd" @touchcancel.stop.prevent="handleAssetDragEnd"
							@mousedown.stop.prevent="handleAssetDragStart(asset, $event)"
							@mousemove.stop.prevent="handleAssetDragMove(asset, $event)"
							@mouseup.stop.prevent="handleAssetDragEnd" @mouseleave.stop.prevent="handleAssetDragEnd">
							<image class="asset-image" :src="asset.imageUrl" mode="aspectFit" />
							<view v-if="activeAssetId === asset.id" class="asset-transform-handle"
								@touchstart.stop.prevent="handleTransformStart(asset, $event)"
								@touchmove.stop.prevent="handleTransformMove(asset, $event)"
								@touchend.stop.prevent="handleTransformEnd"
								@touchcancel.stop.prevent="handleTransformEnd"
								@mousedown.stop.prevent="handleTransformStart(asset, $event)"
								@mousemove.stop.prevent="handleTransformMove(asset, $event)"
								@mouseup.stop.prevent="handleTransformEnd"
								@mouseleave.stop.prevent="handleTransformEnd">
								<view class="asset-transform-dot"></view>
							</view>
						</view>
					</view>
				</view>
			</view>
		</view>
		<view class="contract-footer">
			<view class="footer-action" @click="handleAddSignAsset">
				<view class="footer-icon-circle footer-icon-circle-light">
					<image class="gpu-image" src="../../../../static/img/qianming.png" mode="aspectFit" />
				</view>
				<text class="footer-action-label">签字</text>
			</view>
			<view class="footer-submit-btn"
				:class="{ 'footer-submit-btn-disabled': !canSubmitContract() || isSubmittingContract }"
				@click="handleSubmitContract">确定签署</view>
		</view>
	</view>
</template>

<script>
import {
	appFetchOrderContractSignMeta,
	appFetchOrderContractView,
	appSubmitOrderContractSign
} from '../../../../common/api'
import config from '../../../../common/config'
import localTestPdfBase64 from './local-test-pdf-base64'
// #ifdef H5
// @ts-ignore
const pdfjsLib = require('pdfjs-dist/build/pdf')
// @ts-ignore
const pdfjsWorker = require('pdfjs-dist/build/pdf.worker')
if (typeof window !== 'undefined') {
	window.pdfjsWorker = pdfjsWorker
}
// #endif

export default {
	data() {
		return {
			// 页面可用高度。
			pageHeight: 0,
			// 当前订单 id。
			orderId: '',
			// 当前合同 id。
			contractId: '',
			// 当前页码文案。
			currentPageText: '1/1',
			// PDF 文件名。
			pdfFileName: '1.pdf',
			// 当前总页数。
			totalPageCount: 1,
			// 当前预览页码。
			currentPreviewPage: 1,
			// 当前 PDF 文档对象。
			pdfDocumentProxy: null,
			// 当前页预览缓存。
			pageRenderCache: {},
			// PDF 预览地址。
			pdfPreviewUrl: '',
			// PDF 预览图片地址。
			pdfPreviewImageUrl: '',
			// 当前 PDF 原始尺寸。
			pdfPageSizeMap: {},
			// PDF 舞台区域尺寸。
			stageRect: {
				left: 0,
				top: 0,
				width: 0,
				height: 0
			},
			// PDF 画布展示宽度。
			canvasDisplayWidth: 0,
			// PDF 画布展示高度。
			canvasDisplayHeight: 0,
			// PDF 画布像素宽度。
			canvasPixelWidth: 0,
			// PDF 画布像素高度。
			canvasPixelHeight: 0,
			// 当前是否正在渲染 PDF。
			isRenderingPdf: false,
			// PDF 加载失败文案。
			pdfLoadErrorText: '',
			// 当前是否已成功渲染 PDF。
			hasRenderedPdf: false,
			// 当前 PDF 二进制数据。
			pdfBinaryData: null,

			// 当前签字素材地址。
			signSourceUrl: '',
			// 当前签字缓存数据。
			signStorageData: null,
			// 上次已应用的签字时间戳。
			lastAppliedSignAt: 0,
			// 当前签署元数据。
			signMeta: null,
			// 当前已放置素材列表。
			placedAssetList: [],
			// 当前选中的素材 id。
			activeAssetId: '',
			// 当前素材序号种子。
			assetSeed: 0,
			// 当前拖动状态。
			dragState: {
				assetId: '',
				startX: 0,
				startY: 0,
				originX: 0,
				originY: 0,
				active: false
			},
			// 当前变换状态。
			transformState: {
				assetId: '',
				centerX: 0,
				centerY: 0,
				startDistance: 0,
				startAngle: 0,
				originScale: 1,
				originRotation: 0,
				active: false
			},
			// 是否正在提交签署。
			isSubmittingContract: false
		}
	},
	onLoad(options) {
		// 初始化合同页参数。
		this.initContractPage(options)
		// 初始化页面可用高度。
		this.initPageHeight()
		// 初始化 PDF 预览地址。
		this.initPdfPreviewUrl()
	},
	onShow() {
		// 同步合同签署素材。
		this.syncContractAssets()
		// 查询 PDF 舞台尺寸。
		this.queryStageRect()
	},
	methods: {
		// 初始化合同页参数。
		initContractPage(options) {
			this.orderId = (options && options.id) || ''
			this.contractId = (options && options.contractId) || ''
		},
		// 初始化页面可用高度。
		initPageHeight() {
			const systemInfo = uni.getSystemInfoSync ? uni.getSystemInfoSync() : {}
			this.pageHeight = Number(systemInfo.windowHeight) || 0
		},
		// 初始化 PDF 预览地址。
		initPdfPreviewUrl() {
			const pdfPath = this.orderId ? '' : 'local-test-pdf'
			this.pdfPreviewUrl = pdfPath
		},
		// 规范化 PDF 预览地址。
		normalizePdfPreviewUrl(url) {
			if (!url) {
				return ''
			}
			if (/^data:/i.test(url) || /^blob:/i.test(url)) {
				return url
			}
			if (/^https?:\/\//i.test(url)) {
				if (process.env.UNI_PLATFORM === 'h5') {
					try {
						const parsedUrl = new URL(url)
						if (/^\/(api|storage)\//.test(parsedUrl.pathname)) {
							return parsedUrl.pathname + (parsedUrl.search || '') + (parsedUrl.hash || '')
						}
					} catch (error) {
						return url
					}
				}
				return url
			}
			if (url.startsWith('/')) {
				const isLocalStaticAsset = /^\/static\//.test(url)
				if (isLocalStaticAsset) {
					return url
				}
				const baseUrl = config.baseUrl || ''
				return baseUrl ? (baseUrl + url) : url
			}
			return url
		},
		// 构建 PDF 加载参数。
		buildPdfDocumentParams() {
			if (this.pdfBinaryData && this.pdfBinaryData.length) {
				return {
					data: this.pdfBinaryData,
					disableWorker: true
				}
			}
			if (!this.orderId && this.pdfPreviewUrl === 'local-test-pdf') {
				return {
					data: this.base64ToUint8Array(localTestPdfBase64),
					disableWorker: true
				}
			}
			const token = uni.getStorageSync('token') || ''
			const documentParams = {
				url: this.normalizePdfPreviewUrl(this.pdfPreviewUrl),
				withCredentials: true,
				disableWorker: true
			}
			if (token) {
				documentParams.httpHeaders = {
					Authorization: `Bearer ${token}`
				}
			}
			return documentParams
		},
		// 加载本地测试合同二进制。
		async loadLocalPdfBinary() {
			if (!this.orderId) {
				this.pdfBinaryData = this.base64ToUint8Array(localTestPdfBase64)
				if (this.stageRect.width && this.stageRect.height) {
					this.renderPdfPage()
				}
				return
			}
			try {
				const token = uni.getStorageSync('token') || ''
				const requestHeader = token ? {
					Authorization: `Bearer ${token}`
				} : {}
				const result = await new Promise((resolve, reject) => {
					uni.request({
						url: this.normalizePdfPreviewUrl(this.pdfPreviewUrl),
						method: 'GET',
						header: requestHeader,
						responseType: 'arraybuffer',
						success: resolve,
						fail: reject
					})
				})
				const arrayBuffer = result && result.data
				if (!arrayBuffer || !(arrayBuffer.byteLength > 0)) {
					throw new Error('empty arraybuffer')
				}
				this.pdfBinaryData = new Uint8Array(arrayBuffer)
				if (this.stageRect.width && this.stageRect.height) {
					this.renderPdfPage()
				}
			} catch (error) {
				this.pdfBinaryData = null
				this.pdfLoadErrorText = '合同文件读取失败：' + ((error && error.errMsg) || (error && error.message) || '未知错误')
			}
		},
		// base64 转二进制数组。
		base64ToUint8Array(base64String) {
			if (!base64String) {
				return null
			}
			const binaryString = typeof atob === 'function' ? atob(base64String) : ''
			const length = binaryString.length
			const bytes = new Uint8Array(length)
			for (let index = 0; index < length; index += 1) {
				bytes[index] = binaryString.charCodeAt(index)
			}
			return bytes
		},
		// 查询 PDF 舞台尺寸。
		queryStageRect() {
			this.$nextTick(() => {
				uni.createSelectorQuery().in(this).select('.paper-stage').boundingClientRect((rect) => {
					if (!rect || !rect.width || !rect.height) {
						return
					}
					this.stageRect = {
						left: rect.left,
						top: rect.top,
						width: rect.width,
						height: rect.height
					}
					this.syncPdfCanvasSize()
					this.normalizePlacedAssetList()
					this.renderPdfPage()
				}).exec()
			})
		},
		// 同步合同签署素材。
		async syncContractAssets() {
			await this.loadContractMeta()
			await this.loadLocalPdfBinary()
			this.loadLocalSignature()
			this.syncLocalSignatureAsset()
		},
		// 加载合同预览与签署元数据。
		async loadContractMeta() {
			if (!this.orderId) {
				return
			}
			try {
				const requestParams = {
					orderId: this.orderId
				}
				if (this.contractId) {
					requestParams.contractId = this.contractId
				}
				const [signMeta, contractFile] = await Promise.all([
					appFetchOrderContractSignMeta(requestParams, {
						custom: {
							loading: false
						}
					}),
					appFetchOrderContractView(requestParams, {
						custom: {
							loading: false
						}
					})
				])
				this.signMeta = signMeta || null
				this.contractId = (signMeta && signMeta.contractId) || this.contractId || ''
				this.pdfDocumentProxy = null
				this.pageRenderCache = {}
				this.pdfPageSizeMap = {}
				this.totalPageCount = 1
				this.currentPreviewPage = 1
				this.pdfPreviewUrl = this.normalizePdfPreviewUrl((signMeta && signMeta.previewUrl) || (contractFile && contractFile.fileUrl) || this.pdfPreviewUrl)
				this.pdfFileName = (contractFile && contractFile.fileName) || this.pdfFileName
				if (!this.orderId) {
					this.renderPdfPage()
				}
			} catch (error) {
				return
			}
		},
		// 加载本地签字数据。
		loadLocalSignature() {
			const signResult = uni.getStorageSync('gpuOrderSignResult') || null
			if (!signResult || typeof signResult !== 'object') {
				this.signSourceUrl = ''
				this.signStorageData = null
				return
			}
			if (signResult.orderId && this.orderId && String(signResult.orderId) !== String(this.orderId)) {
				this.signSourceUrl = ''
				this.signStorageData = null
				return
			}
			this.signSourceUrl = signResult.tempFilePath || ''
			this.signStorageData = signResult
		},
		// 同步本地签字素材到页面。
		syncLocalSignatureAsset() {
			if (!this.signSourceUrl) {
				const nextAssetList = this.placedAssetList.filter((item) => item.type !== 'sign')
				if (nextAssetList.length !== this.placedAssetList.length) {
					this.placedAssetList = nextAssetList
				}
				if (this.activeAssetId && !nextAssetList.some((item) => item.id === this.activeAssetId)) {
					this.activeAssetId = ''
				}
				this.lastAppliedSignAt = 0
				return
			}
			const signedAt = Number(this.signStorageData && this.signStorageData.signedAt) || 0
			const currentSignAsset = this.placedAssetList.find((item) => item.type === 'sign') || null
			if (!currentSignAsset) {
				const asset = this.createPlacedAsset('sign', this.signSourceUrl)
				this.placedAssetList = [...this.placedAssetList, asset]
				this.activeAssetId = asset.id
				this.currentPreviewPage = Number(asset.pageNo) || 1
				this.updateCurrentPageText()
				this.renderPdfPage(this.currentPreviewPage)
				this.lastAppliedSignAt = signedAt
				return
			}
			if (signedAt && signedAt === this.lastAppliedSignAt) {
				return
			}
			const nextSignAsset = {
				...currentSignAsset,
				imageUrl: this.signSourceUrl
			}
			this.placedAssetList = this.placedAssetList.map((item) => item.type === 'sign' ? nextSignAsset : item)
			this.activeAssetId = nextSignAsset.id
			this.currentPreviewPage = Number(nextSignAsset.pageNo) || this.currentPreviewPage
			this.updateCurrentPageText()
			this.renderPdfPage(this.currentPreviewPage)
			this.lastAppliedSignAt = signedAt
		},
		// 获取指定页 PDF 原始尺寸。
		getPdfPageSize(pageNo) {
			const targetPageNo = Number(pageNo) || Number(this.currentPreviewPage) || 1
			return this.pdfPageSizeMap[String(targetPageNo)] || {
				width: 0,
				height: 0
			}
		},
		// 获取当前页 PDF 原始尺寸。
		getCurrentPdfPageSize() {
			return this.getPdfPageSize(this.currentPreviewPage)
		},
		// 获取签字默认目标页码。
		getSignerTargetPageNo() {
			const signerPositionJson = this.signMeta && this.signMeta.signerPositionJson
			if (!signerPositionJson) {
				return Number(this.currentPreviewPage) || 1
			}
			try {
				const parsedValue = typeof signerPositionJson === 'string' ? JSON.parse(signerPositionJson) : signerPositionJson
				const position = Array.isArray(parsedValue) ? parsedValue[0] : parsedValue
				if (!position || typeof position !== 'object') {
					return Number(this.currentPreviewPage) || 1
				}
				return Number(position.pageNo) || Number(this.currentPreviewPage) || 1
			} catch (error) {
				return Number(this.currentPreviewPage) || 1
			}
		},
		// 同步 PDF 画布尺寸。
		syncPdfCanvasSize() {
			const stageWidth = this.stageRect.width || 0
			const stageHeight = this.stageRect.height || 0
			const currentPdfPageSize = this.getCurrentPdfPageSize()
			const pdfWidth = currentPdfPageSize.width || 0
			const pdfHeight = currentPdfPageSize.height || 0
			if (!stageWidth || !stageHeight || !pdfWidth || !pdfHeight) {
				return
			}
			const widthRatio = stageWidth / pdfWidth
			const heightRatio = stageHeight / pdfHeight
			const scale = Math.min(widthRatio, heightRatio)
			this.canvasDisplayWidth = Math.floor(pdfWidth * scale)
			this.canvasDisplayHeight = Math.floor(pdfHeight * scale)
			const dpr = typeof window !== 'undefined' ? (window.devicePixelRatio || 1) : 1
			this.canvasPixelWidth = Math.floor(this.canvasDisplayWidth * dpr)
			this.canvasPixelHeight = Math.floor(this.canvasDisplayHeight * dpr)
		},
		// 构建签章编辑层样式。
		buildAssetLayerStyle() {
			const stageOffset = this.getStageOffset()
			return {
				left: stageOffset.x + 'px',
				top: stageOffset.y + 'px',
				width: (this.canvasDisplayWidth || 0) + 'px',
				height: (this.canvasDisplayHeight || 0) + 'px'
			}
		},
		// 获取 PDF 在舞台中的偏移量。
		getStageOffset() {
			return {
				x: Math.max((this.stageRect.width - this.canvasDisplayWidth) / 2, 0),
				y: Math.max((this.stageRect.height - this.canvasDisplayHeight) / 2, 0)
			}
		},
		// 加载 PDF 文档对象。
		async loadPdfDocument() {
			if (this.pdfDocumentProxy) {
				return this.pdfDocumentProxy
			}
			const loadingTask = pdfjsLib.getDocument(this.buildPdfDocumentParams())
			this.pdfDocumentProxy = await loadingTask.promise
			this.totalPageCount = Number(this.pdfDocumentProxy.numPages) || 1
			this.updateCurrentPageText()
			return this.pdfDocumentProxy
		},
		// 更新顶部页码文案。
		updateCurrentPageText() {
			this.currentPageText = `${this.currentPreviewPage}/${this.totalPageCount || 1}`
		},
		// 处理预览页切换。
		handlePreviewPageChange(nextPageNo) {
			const pageNo = Number(nextPageNo) || 1
			const totalPageCount = Number(this.totalPageCount) || 1
			if (pageNo < 1 || pageNo > totalPageCount || pageNo === this.currentPreviewPage) {
				return
			}
			this.currentPreviewPage = pageNo
			this.activeAssetId = ''
			this.updateCurrentPageText()
			this.renderPdfPage(pageNo)
		},
		// 获取当前页素材列表。
		getCurrentPageAssetList() {
			return this.placedAssetList.filter((item) => Number(item.pageNo || 1) === Number(this.currentPreviewPage || 1))
		},
		// 渲染 PDF 当前页。
		async renderPdfPage(pageNo = this.currentPreviewPage) {
			if (typeof window === 'undefined' || typeof document === 'undefined') {
				return
			}
			if ((!this.pdfPreviewUrl && !(this.pdfBinaryData && this.pdfBinaryData.length)) || !this.stageRect.width || !this.stageRect.height) {
				return
			}
			this.pdfLoadErrorText = ''
			this.hasRenderedPdf = false
			this.pdfPreviewImageUrl = ''
			this.isRenderingPdf = true
			try {
				const pdf = await this.loadPdfDocument()
				const targetPageNo = Math.min(Math.max(Number(pageNo) || 1, 1), Number(this.totalPageCount) || 1)
				this.currentPreviewPage = targetPageNo
				this.updateCurrentPageText()
				const cacheKey = String(targetPageNo)
				const cachedImageUrl = this.pageRenderCache[cacheKey]
				const page = await pdf.getPage(targetPageNo)
				const sourceViewport = page.getViewport({
					scale: 1
				})
				this.pdfPageSizeMap = {
					...this.pdfPageSizeMap,
					[cacheKey]: {
						width: sourceViewport.width,
						height: sourceViewport.height
					}
				}
				this.syncPdfCanvasSize()
				this.normalizePlacedAssetList()
				if (cachedImageUrl) {
					this.pdfPreviewImageUrl = cachedImageUrl
					this.hasRenderedPdf = true
					return
				}
				await this.$nextTick()
				if (!this.canvasDisplayWidth || !this.canvasDisplayHeight) {
					this.pdfLoadErrorText = '合同画布初始化失败'
					return
				}
				const dpr = window.devicePixelRatio || 1
				const viewport = page.getViewport({
					scale: (this.canvasDisplayWidth / sourceViewport.width) * dpr
				})
				const renderCanvas = document.createElement('canvas')
				renderCanvas.width = Math.floor(viewport.width)
				renderCanvas.height = Math.floor(viewport.height)
				const context = renderCanvas.getContext('2d')
				if (!context) {
					this.pdfLoadErrorText = '合同画布上下文获取失败'
					return
				}
				context.clearRect(0, 0, renderCanvas.width, renderCanvas.height)
				await page.render({
					canvasContext: context,
					viewport
				}).promise
				const previewImageUrl = renderCanvas.toDataURL('image/png')
				this.pageRenderCache = {
					...this.pageRenderCache,
					[cacheKey]: previewImageUrl
				}
				this.pdfPreviewImageUrl = previewImageUrl
				this.hasRenderedPdf = true
			} catch (error) {
				this.pdfLoadErrorText = '测试合同加载失败：' + ((error && error.message) || '未知错误')
			} finally {
				this.isRenderingPdf = false
			}
		},
		// 获取签字默认定位信息。
		getSignerPositionMeta() {
			const signerPositionJson = this.signMeta && this.signMeta.signerPositionJson
			const signerPageNo = this.getSignerTargetPageNo()
			const currentPdfPageSize = this.getPdfPageSize(signerPageNo)
			const pdfWidth = currentPdfPageSize.width || 0
			const pdfHeight = currentPdfPageSize.height || 0
			const stageWidth = this.canvasDisplayWidth || 0
			const stageHeight = this.canvasDisplayHeight || 0
			if (!signerPositionJson || !pdfWidth || !pdfHeight || !stageWidth || !stageHeight) {
				return null
			}
			try {
				const parsedValue = typeof signerPositionJson === 'string' ? JSON.parse(signerPositionJson) : signerPositionJson
				const position = Array.isArray(parsedValue) ? parsedValue[0] : parsedValue
				if (!position || typeof position !== 'object') {
					return null
				}
				const width = Number(position.width) || 132
				const height = Number(position.height) || 64
				const x = Number(position.x) || 0
				const y = Number(position.y) || 0
				const stageAssetWidth = width / pdfWidth * stageWidth
				const stageAssetHeight = height / pdfHeight * stageHeight
				return {
					x: x / pdfWidth * stageWidth,
					y: stageHeight - (y / pdfHeight * stageHeight) - stageAssetHeight,
					width: stageAssetWidth,
					height: stageAssetHeight,
					rotation: Number(position.rotation ?? -90) || -90,
					scale: 1,
					pageNo: Number(position.pageNo) || 1
				}
			} catch (error) {
				return null
			}
		},
		// 构建素材默认布局。
		buildDefaultAssetLayout(type) {
			const isSeal = type === 'seal'
			const signerPosition = !isSeal ? this.getSignerPositionMeta() : null
			if (signerPosition) {
				return signerPosition
			}
			const width = isSeal ? 120 : 132
			const height = isSeal ? 120 : 64
			const stageWidth = this.canvasDisplayWidth || this.stageRect.width || 0
			const stageHeight = this.canvasDisplayHeight || this.stageRect.height || 0
			const fallbackX = isSeal ? 60 : 220
			const fallbackY = isSeal ? 420 : 400
			return {
				x: stageWidth ? Math.max((stageWidth - width) / 2 + (isSeal ? -70 : 50), 0) : fallbackX,
				y: stageHeight ? Math.max(stageHeight * 0.62 - height / 2 + (isSeal ? -40 : 20), 0) : fallbackY,
				width,
				height,
				rotation: isSeal ? 0 : -90,
				scale: 1,
				pageNo: isSeal ? (Number(this.currentPreviewPage) || 1) : this.getSignerTargetPageNo()
			}
		},
		// 处理签字按钮点击。
		async handleAddSignAsset() {
			const signTargetPageNo = this.getSignerTargetPageNo()
			if (Number(signTargetPageNo) !== Number(this.currentPreviewPage || 1)) {
				this.currentPreviewPage = Number(signTargetPageNo) || 1
				this.activeAssetId = ''
				this.updateCurrentPageText()
			}
			if (this.stageRect.width && this.stageRect.height && this.pdfPreviewUrl) {
				await this.renderPdfPage(this.currentPreviewPage)
			}
			this.$utils.openUrl(this.$routeMap.userHome.gpuDetail.orderSign.path + '?id=' + this.orderId)
		},
		// 创建已放置素材。
		createPlacedAsset(type, imageUrl) {
			this.assetSeed += 1
			const layout = this.buildDefaultAssetLayout(type)
			const asset = {
				id: type + '-' + this.assetSeed,
				type,
				imageUrl,
				x: layout.x,
				y: layout.y,
				width: layout.width,
				height: layout.height,
				rotation: layout.rotation,
				scale: layout.scale,
				zIndex: this.assetSeed + 1,
				pageNo: layout.pageNo
			}
			this.limitAssetPosition(asset)
			return asset
		},
		// 处理选中素材。
		handleSelectAsset(assetId) {
			this.activeAssetId = assetId || ''
		},
		// 构建素材样式。
		buildAssetStyle(asset) {
			const width = asset.width * asset.scale
			const height = asset.height * asset.scale
			return {
				left: asset.x + 'px',
				top: asset.y + 'px',
				width: width + 'px',
				height: height + 'px',
				zIndex: asset.zIndex,
				transform: 'rotate(' + asset.rotation + 'deg)'
			}
		},
		// 处理素材拖动开始。
		handleAssetDragStart(asset, event) {
			if (this.transformState.active) {
				return
			}
			const point = this.getTouchPoint(event)
			this.activeAssetId = asset.id
			this.dragState = {
				assetId: asset.id,
				startX: point.x,
				startY: point.y,
				originX: asset.x,
				originY: asset.y,
				active: true
			}
		},
		// 处理素材拖动中。
		handleAssetDragMove(asset, event) {
			if (!this.dragState.active || this.dragState.assetId !== asset.id || this.transformState.active) {
				return
			}
			const point = this.getTouchPoint(event)
			const deltaX = point.x - this.dragState.startX
			const deltaY = point.y - this.dragState.startY
			asset.x = this.dragState.originX + deltaX
			asset.y = this.dragState.originY + deltaY
			this.limitAssetPosition(asset)
			this.refreshPlacedAssetList()
		},
		// 处理素材拖动结束。
		handleAssetDragEnd() {
			this.dragState.active = false
			this.dragState.assetId = ''
		},
		// 处理素材变换开始。
		handleTransformStart(asset, event) {
			const point = this.getTouchPoint(event)
			const center = this.getAssetCenter(asset)
			this.activeAssetId = asset.id
			this.transformState = {
				assetId: asset.id,
				centerX: center.x,
				centerY: center.y,
				startDistance: this.getPointDistance(point, center),
				startAngle: this.getPointAngle(point, center),
				originScale: asset.scale,
				originRotation: asset.rotation,
				active: true
			}
		},
		// 处理素材变换中。
		handleTransformMove(asset, event) {
			if (!this.transformState.active || this.transformState.assetId !== asset.id) {
				return
			}
			const point = this.getTouchPoint(event)
			const center = {
				x: this.transformState.centerX,
				y: this.transformState.centerY
			}
			const currentDistance = this.getPointDistance(point, center)
			const currentAngle = this.getPointAngle(point, center)
			const distanceRatio = this.transformState.startDistance ? (currentDistance / this.transformState.startDistance) : 1
			asset.scale = Math.min(Math.max(this.transformState.originScale * distanceRatio, 0.5), 2.4)
			asset.rotation = this.transformState.originRotation + (currentAngle - this.transformState.startAngle)
			this.limitAssetPosition(asset)
			this.refreshPlacedAssetList()
		},
		// 处理素材变换结束。
		handleTransformEnd() {
			this.transformState.active = false
			this.transformState.assetId = ''
		},
		// 获取触点坐标。
		getTouchPoint(event) {
			const touch = (event.touches && event.touches[0]) || (event.changedTouches && event.changedTouches[0]) || event || {}
			const rawX = touch.clientX ?? touch.x ?? touch.pageX ?? 0
			const rawY = touch.clientY ?? touch.y ?? touch.pageY ?? 0
			const stageOffset = this.getStageOffset()
			return {
				x: rawX - this.stageRect.left - stageOffset.x,
				y: rawY - this.stageRect.top - stageOffset.y
			}
		},
		// 获取素材中心点。
		getAssetCenter(asset) {
			return {
				x: asset.x + (asset.width * asset.scale) / 2,
				y: asset.y + (asset.height * asset.scale) / 2
			}
		},
		// 获取两点距离。
		getPointDistance(point, center) {
			const deltaX = point.x - center.x
			const deltaY = point.y - center.y
			return Math.sqrt(deltaX * deltaX + deltaY * deltaY)
		},
		// 获取两点角度。
		getPointAngle(point, center) {
			return Math.atan2(point.y - center.y, point.x - center.x) * 180 / Math.PI
		},
		// 限制素材位置。
		limitAssetPosition(asset) {
			const stageWidth = this.canvasDisplayWidth || this.stageRect.width || 0
			const stageHeight = this.canvasDisplayHeight || this.stageRect.height || 0
			const maxX = stageWidth - asset.width * asset.scale
			const maxY = stageHeight - asset.height * asset.scale
			asset.x = Math.min(Math.max(asset.x, 0), Math.max(maxX, 0))
			asset.y = Math.min(Math.max(asset.y, 0), Math.max(maxY, 0))
		},
		// 统一修正素材位置。
		normalizePlacedAssetList() {
			if (!this.placedAssetList.length) {
				return
			}
			const currentPageNo = Number(this.currentPreviewPage) || 1
			this.placedAssetList = this.placedAssetList.map((item) => {
				const nextItem = {
					...item
				}
				if (Number(nextItem.pageNo || 1) === currentPageNo) {
					this.limitAssetPosition(nextItem)
				}
				return nextItem
			})
		},
		// 刷新素材列表。
		refreshPlacedAssetList() {
			this.placedAssetList = [...this.placedAssetList]
		},
		// 判断当前是否允许签署。
		canSubmitContract() {
			const hasSign = this.placedAssetList.some((item) => item.type === 'sign')
			return hasSign && (!!this.contractId || !this.orderId)
		},
		// 构建签署提交坐标。
		buildSubmitPositions() {
			const stageWidth = this.canvasDisplayWidth || 0
			const stageHeight = this.canvasDisplayHeight || 0
			if (!stageWidth || !stageHeight) {
				return {
					signPosition: null,
					sealPositions: []
				}
			}
			const transformAsset = (asset) => {
				const pdfPageSize = this.getPdfPageSize(asset.pageNo)
				const pdfWidth = pdfPageSize.width || 0
				const pdfHeight = pdfPageSize.height || 0
				if (!pdfWidth || !pdfHeight) {
					return null
				}
				const scaledWidth = asset.width * asset.scale
				const scaledHeight = asset.height * asset.scale
				const pdfX = asset.x / stageWidth * pdfWidth
				const pdfWidthValue = scaledWidth / stageWidth * pdfWidth
				const pdfHeightValue = scaledHeight / stageHeight * pdfHeight
				const pdfY = pdfHeight - ((asset.y + scaledHeight) / stageHeight * pdfHeight)
				return {
					page: Number(asset.pageNo) || 1,
					x: Number(pdfX.toFixed(2)),
					y: Number(pdfY.toFixed(2)),
					width: Number(pdfWidthValue.toFixed(2)),
					height: Number(pdfHeightValue.toFixed(2)),
					rotation: Number((asset.rotation || 0).toFixed(2))
				}
			}
			const signAsset = this.placedAssetList.find((item) => item.type === 'sign') || null
			const sealAssetList = this.placedAssetList.filter((item) => item.type === 'seal')
			const signPosition = signAsset ? transformAsset(signAsset) : null
			return {
				signPosition,
				sealPositions: sealAssetList.map(transformAsset).filter(Boolean)
			}
		},
		// 提交合同签署。
		async handleSubmitContract() {
			if (this.isSubmittingContract) {
				return
			}
			if (!this.placedAssetList.some((item) => item.type === 'sign')) {
				uni.showToast({
					title: '请先完成签字',
					icon: 'none'
				})
				return
			}
			if (!this.signStorageData || !this.signStorageData.signFile) {
				uni.showToast({
					title: '签名文件缺失，请重新签字',
					icon: 'none'
				})
				return
			}
			const submitPositions = this.buildSubmitPositions()
			if (!submitPositions.signPosition) {
				uni.showToast({
					title: '签名坐标缺失',
					icon: 'none'
				})
				return
			}
			this.isSubmittingContract = true
			try {
				const obj = {
					orderId: Number(this.orderId),
					contractId: Number(this.contractId),
					signFile: this.signStorageData.signFile,
					signTraceJson: this.signStorageData.signTraceJson || '[]',
					signPositionJson: JSON.stringify([submitPositions.signPosition]),
					sealPositionJson: JSON.stringify(submitPositions.sealPositions || [])
				}
				console.log(obj)
				await appSubmitOrderContractSign(obj)
				uni.showToast({
					title: '签署成功',
					icon: 'none'
				})
				// await this.loadContractMeta()
				setTimeout(() => {
					uni.navigateBack({
						delta: 1
					})
				}, 1000)
			} catch (error) {
				uni.showToast({
					title: '签署失败',
					icon: 'none'
				})
			} finally {
				this.isSubmittingContract = false
			}
		}
	}
}
</script>

<style scoped>
page {
	background: #ffffff;
	overflow: hidden;
}

.contract-page {
	position: relative;
	overflow: hidden;
	background: #ffffff;
}

.contract-workspace {
	height: calc(100% - 108rpx);
	box-sizing: border-box;
}

.contract-paper {
	position: relative;
	height: 100%;
	border-radius: 8rpx;
	background: #ffffff;
	box-sizing: border-box;
	overflow: hidden;
}

.page-tag {
	position: absolute;
	right: 18rpx;
	top: 18rpx;
	z-index: 8;
	min-width: 140rpx;
	height: 48rpx;
	padding: 0 10rpx;
	border-radius: 10rpx;
	background: rgba(96, 104, 117, 0.88);
	font-size: 26rpx;
	line-height: 48rpx;
	text-align: center;
	color: #ffffff;
	box-sizing: border-box;
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 8rpx;
}

.page-tag-text {
	flex: 1;
	font-size: 24rpx;
	line-height: 48rpx;
	text-align: center;
	color: #ffffff;
}

.page-tag-arrow {
	width: 28rpx;
	height: 48rpx;
	font-size: 30rpx;
	line-height: 48rpx;
	text-align: center;
	color: #ffffff;
	flex-shrink: 0;
}

.page-tag-arrow-disabled {
	opacity: 0.38;
}


.paper-stage {
	position: relative;
	height: 100%;
	width: 100%;
	border-radius: 6rpx;
	background: #ffffff;
	overflow: hidden;
	display: flex;
	align-items: center;
	justify-content: center;
}

.pdf-canvas {
	display: block;
	max-width: 100%;
	max-height: 100%;
	background: #ffffff;
}

.pdf-render-mask {
	position: absolute;
	left: 0;
	top: 0;
	right: 0;
	bottom: 0;
	z-index: 4;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 26rpx;
	color: #8b93a6;
	background: rgba(255, 255, 255, 0.78);
}

.pdf-placeholder {
	position: absolute;
	left: 0;
	top: 0;
	right: 0;
	bottom: 0;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	background: #ffffff;
}

.pdf-placeholder-icon {
	width: 108rpx;
	height: 108rpx;
}

.pdf-placeholder-name {
	margin-top: 18rpx;
	font-size: 30rpx;
	line-height: 42rpx;
	font-weight: 600;
	color: #2f3137;
}

.pdf-placeholder-tip {
	width: 500rpx;
	margin-top: 14rpx;
	font-size: 24rpx;
	line-height: 36rpx;
	text-align: center;
	color: #9ca4b3;
}

.asset-layer {
	position: absolute;
	z-index: 6;
	pointer-events: none;
}

.placed-asset {
	position: absolute;
	box-sizing: border-box;
	pointer-events: auto;
	transform-origin: center center;
}

.placed-asset-active {
	border: 2rpx dashed rgba(47, 98, 233, 0.7);
	border-radius: 12rpx;
	background: rgba(255, 255, 255, 0.08);
}

.asset-image {
	width: 100%;
	height: 100%;
	pointer-events: none;
}

.asset-transform-handle {
	position: absolute;
	right: -18rpx;
	bottom: -18rpx;
	width: 52rpx;
	height: 52rpx;
	border-radius: 50%;
	background: rgba(47, 98, 233, 0.14);
	display: flex;
	align-items: center;
	justify-content: center;
	pointer-events: auto;
}

.asset-transform-dot {
	width: 28rpx;
	height: 28rpx;
	border-radius: 50%;
	background: #2f62e9;
	box-shadow: 0 4rpx 10rpx rgba(47, 98, 233, 0.24);
}

.contract-footer {
	position: absolute;
	left: 0;
	right: 0;
	bottom: 0;
	height: 108rpx;
	padding: 0 0 0 10rpx;
	background: #ffffff;
	box-sizing: border-box;
	display: flex;
	align-items: stretch;
	border-width: 1.92rpx 0px 0px 0px;
	border-style: solid;
	border-color: #E5E7EB;
	box-shadow: 0px -3.85px 19.23px 0px rgba(0, 0, 0, 0.05);
}

.footer-action {
	width: 132rpx;
	height: 108rpx;
	padding-top: 12rpx;
	box-sizing: border-box;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
}

.footer-divider {
	width: 1rpx;
	height: 54rpx;
	margin: auto 0;
	background: #eef1f6;
	flex-shrink: 0;
}

.footer-icon-circle {
	width: 42rpx;
	height: 42rpx;
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
}

.gpu-image {
	width: 46.15rpx;
	height: 46.15rpx;
	display: block;
	flex-shrink: 0;
}

.footer-icon-text {
	font-size: 24rpx;
	line-height: 24rpx;
	font-weight: 600;
}

.footer-icon-text-dark {
	color: #4e5665;
}

.footer-action-label {
	margin-top: 10rpx;
	font-size: 24rpx;
	line-height: 32rpx;
	color: #4e5665;
}

.footer-submit-btn {
	margin-left: auto;
	width: 292rpx;
	height: 108rpx;
	background: #2563EB;
	font-size: 34rpx;
	line-height: 108rpx;
	font-weight: 600;
	text-align: center;
	color: #ffffff;
	flex-shrink: 0;
}

.footer-submit-btn-disabled {
	opacity: 0.72;
}
</style>

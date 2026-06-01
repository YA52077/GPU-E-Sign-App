<template>
	<view class="contract-page" :style="{ height: pageHeight ? pageHeight + 'px' : '100vh' }">
		<view class="contract-workspace contract-workspace-full">
			<view class="contract-paper">
				<view class="page-tag">
					<text class="page-tag-arrow" :class="{ 'page-tag-arrow-disabled': currentPreviewPage <= 1 }"
						@click.stop="handlePreviewPageChange(currentPreviewPage - 1)">‹</text>
					<text class="page-tag-text">{{ currentPageText }}</text>
					<text class="page-tag-arrow"
						:class="{ 'page-tag-arrow-disabled': currentPreviewPage >= totalPageCount }"
						@click.stop="handlePreviewPageChange(currentPreviewPage + 1)">›</text>
				</view>
				<view class="paper-stage">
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
						<text class="pdf-placeholder-tip">当前环境暂仅展示合同预览，PDF 内嵌预览待后续接入</text>
					</view>
					<!-- #endif -->
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import {
		appFetchOrderContractView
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
				pdfBinaryData: null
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
			// 加载合同预览数据。
			this.syncContractPreview()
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
			// 同步合同预览数据。
			async syncContractPreview() {
				await this.loadContractPreview()
				await this.loadLocalPdfBinary()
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
			// 加载合同预览文件信息。
			async loadContractPreview() {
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
					const contractFile = await appFetchOrderContractView(requestParams, {
						custom: {
							loading: false
						}
					})
					this.pdfDocumentProxy = null
					this.pageRenderCache = {}
					this.pdfPageSizeMap = {}
					this.totalPageCount = 1
					this.currentPreviewPage = 1
					this.updateCurrentPageText()
					this.pdfPreviewUrl = this.normalizePdfPreviewUrl((contractFile && contractFile.fileUrl) || this.pdfPreviewUrl)
					this.pdfFileName = (contractFile && contractFile.fileName) || this.pdfFileName
					if (!this.orderId) {
						this.renderPdfPage()
					}
				} catch (error) {
					return
				}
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
						this.renderPdfPage()
					}).exec()
				})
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
				this.updateCurrentPageText()
				this.renderPdfPage(pageNo)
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
					this.pdfLoadErrorText = '合同加载失败：' + ((error && error.message) || '未知错误')
				} finally {
					this.isRenderingPdf = false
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
	height: 100%;
	box-sizing: border-box;
}

.contract-workspace-full {
	height: 100%;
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
	padding: 48rpx;
	box-sizing: border-box;
	background: #f7f9fc;
}

.pdf-placeholder-icon {
	width: 120rpx;
	height: 120rpx;
}

.pdf-placeholder-name {
	margin-top: 20rpx;
	font-size: 32rpx;
	line-height: 44rpx;
	font-weight: 600;
	color: #2f3137;
}

.pdf-placeholder-tip {
	margin-top: 12rpx;
	font-size: 24rpx;
	line-height: 36rpx;
	color: #8b93a6;
	text-align: center;
}
</style>

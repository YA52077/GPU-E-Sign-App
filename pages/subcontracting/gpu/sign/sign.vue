<template>
	<view class="sign-page" :style="{ height: pageHeight ? pageHeight + 'px' : '100vh' }">
		<view class="sign-workspace">
			<view class="action-column">
				<view class="reset-btn" @click="handleResetSignature">
					<text class="action-char">重</text>
					<text class="action-char">签</text>
				</view>
				<view class="finish-btn" :class="{ 'finish-btn-disabled': isSavingSignature }" @click="handleCompleteSignature">
					<text class="finish-char">完</text>
					<text class="finish-char">成</text>
					<text class="finish-char">签</text>
					<text class="finish-char">名</text>
				</view>
			</view>

			<view class="board-panel">
				<!-- <view class="board-header">
					<text class="board-title">手</text>
					<text class="board-title">写</text>
					<text class="board-title">签</text>
					<text class="board-title">名</text>
					<text class="board-subtitle">请在右侧白色区域内完成签署</text>
				</view> -->
				<view class="sign-canvas-box">
					<canvas
						canvas-id="orderSignCanvas"
						id="orderSignCanvas"
						class="signature-canvas"
						style="width: 100%; height: 100%;"
						:width="canvasWidth"
						:height="canvasHeight"
						:disable-scroll="true"
						@touchstart.stop.prevent="handleTouchStart"
						@touchmove.stop.prevent="handleTouchMove"
						@touchend.stop.prevent="handleTouchEnd"
						@touchcancel.stop.prevent="handleTouchEnd"
						@mousedown.stop.prevent="handleMouseStart"
						@mousemove.stop.prevent="handleMouseMove"
						@mouseup.stop.prevent="handleMouseEnd"
						@mouseleave.stop.prevent="handleMouseEnd"
					/>
					<view v-if="!hasSigned" class="board-empty-text">请在此处签名</view>
					<text class="board-tip">请横屏签署，未按正确方式签署合同,将无法通过审核</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import {
		appUploadContractSignFile
	} from '../../../../common/api'

	export default {
		data() {
			return {
				// 页面可用高度。
				pageHeight: 0,
				// 当前订单 id。
				orderId: '',
				// 画布上下文。
				canvasContext: null,
				// 画布区域尺寸。
				canvasRect: {
					left: 0,
					top: 0,
					width: 0,
					height: 0
				},
				// 画布像素宽度。
				canvasWidth: 0,
				// 画布像素高度。
				canvasHeight: 0,
				// 当前是否正在绘制。
				isDrawing: false,
				// 当前是否已有签名。
				hasSigned: false,
				// 当前是否正在导出签名。
				isSavingSignature: false,
				// 上一个绘制点。
				lastPoint: {
					x: 0,
					y: 0
				},
				// 当前签字轨迹列表。
				signTraceList: []
			}
		},
		onLoad(options) {
			// 初始化签字页参数。
			this.initSignPage(options)
		},
		onReady() {
			// 初始化页面可用高度。
			this.initPageHeight()
			// 初始化签名画布。
			this.initSignatureBoard()
		},
		methods: {
			// 初始化签字页参数。
			initSignPage(options) {
				this.orderId = (options && options.id) || ''
			},
			// 初始化页面可用高度。
			initPageHeight() {
				const systemInfo = uni.getSystemInfoSync ? uni.getSystemInfoSync() : {}
				this.pageHeight = Number(systemInfo.windowHeight) || 0
			},
			// 初始化签名画布。
			initSignatureBoard() {
				this.$nextTick(() => {
					setTimeout(() => {
						this.queryCanvasRect()
					}, 60)
				})
			},

			// 查询画布区域尺寸。
			queryCanvasRect() {
				uni.createSelectorQuery().in(this).select('.signature-canvas').boundingClientRect((rect) => {
					if (!rect || !rect.width || !rect.height) {
						return
					}
					this.canvasRect = {
						left: rect.left,
						top: rect.top,
						width: rect.width,
						height: rect.height
					}
					this.canvasWidth = Math.round(rect.width)
					this.canvasHeight = Math.round(rect.height)
					this.canvasContext = uni.createCanvasContext('orderSignCanvas', this)
					this.$nextTick(() => {
						setTimeout(() => {
							this.resetCanvasBoard()
						}, 30)
					})
				}).exec()
			},
			// 重置签名画布。
			resetCanvasBoard() {
				if (!this.canvasContext || !this.canvasRect.width || !this.canvasRect.height) {
					return
				}
				this.canvasContext.clearRect(0, 0, this.canvasRect.width, this.canvasRect.height)
				this.canvasContext.draw(false)
				this.isDrawing = false
				this.hasSigned = false
				this.lastPoint = {
					x: 0,
					y: 0
				}
				this.signTraceList = []
			},
			// 处理触摸开始。
			handleTouchStart(event) {
				this.startDraw(event)
			},
			// 处理触摸移动。
			handleTouchMove(event) {
				this.moveDraw(event)
			},
			// 处理触摸结束。
			handleTouchEnd() {
				this.endDraw()
			},
			// 处理鼠标开始。
			handleMouseStart(event) {
				this.startDraw(event)
			},
			// 处理鼠标移动。
			handleMouseMove(event) {
				this.moveDraw(event)
			},
			// 处理鼠标结束。
			handleMouseEnd() {
				this.endDraw()
			},
			// 开始绘制签名。
			startDraw(event) {
				if (!this.canvasContext || !this.canvasRect.width || !this.canvasRect.height) {
					return
				}
				const point = this.getCanvasPoint(event)
				this.isDrawing = true
				this.hasSigned = true
				this.lastPoint = point
				this.signTraceList.push({
					type: 'start',
					x: point.x,
					y: point.y,
					time: Date.now()
				})
				this.drawPoint(point)
			},
			// 持续绘制签名。
			moveDraw(event) {
				if (!this.isDrawing || !this.canvasContext) {
					return
				}
				const point = this.getCanvasPoint(event)
				this.canvasContext.beginPath()
				this.canvasContext.setLineCap('round')
				this.canvasContext.setLineJoin('round')
				this.canvasContext.setLineWidth(6)
				this.canvasContext.setStrokeStyle('#1F2A44')
				this.canvasContext.moveTo(this.lastPoint.x, this.lastPoint.y)
				this.canvasContext.lineTo(point.x, point.y)
				this.canvasContext.stroke()
				this.canvasContext.draw(true)
				this.lastPoint = point
				this.signTraceList.push({
					type: 'move',
					x: point.x,
					y: point.y,
					time: Date.now()
				})
			},
			// 结束绘制签名。
			endDraw() {
				if (this.isDrawing) {
					this.signTraceList.push({
						type: 'end',
						time: Date.now()
					})
				}
				this.isDrawing = false
			},
			// 绘制起始圆点。
			drawPoint(point) {
				this.canvasContext.beginPath()
				this.canvasContext.setFillStyle('#1F2A44')
				this.canvasContext.arc(point.x, point.y, 3, 0, Math.PI * 2)
				this.canvasContext.fill()
				this.canvasContext.draw(true)
			},
			// 获取画布内坐标。
			getCanvasPoint(event) {
				if (event.changedTouches && event.changedTouches[0]) {
					return this.normalizeCanvasPoint({
						x: event.changedTouches[0].x,
						y: event.changedTouches[0].y
					})
				}
				if (event.touches && event.touches[0]) {
					return this.normalizeCanvasPoint({
						x: event.touches[0].x,
						y: event.touches[0].y
					})
				}
				if (typeof event.offsetX === 'number' && typeof event.offsetY === 'number') {
					return this.normalizeCanvasPoint({
						x: event.offsetX,
						y: event.offsetY
					})
				}
				if (event.detail && typeof event.detail.x === 'number' && typeof event.detail.y === 'number') {
					return this.normalizeCanvasPoint({
						x: event.detail.x,
						y: event.detail.y
					})
				}
				const clientX = event.clientX ?? event.x ?? event.pageX ?? 0
				const clientY = event.clientY ?? event.y ?? event.pageY ?? 0
				return this.normalizeCanvasPoint({
					x: clientX - this.canvasRect.left,
					y: clientY - this.canvasRect.top
				})
			},
			// 规范化画布坐标。
			normalizeCanvasPoint(point) {
				return {
					x: Math.min(Math.max(point.x || 0, 0), this.canvasRect.width),
					y: Math.min(Math.max(point.y || 0, 0), this.canvasRect.height)
				}
			},
			// 处理重签点击。
			handleResetSignature() {
				this.resetCanvasBoard()
			},
			// 处理完成签名点击。
			async handleCompleteSignature() {
				if (this.isSavingSignature) {
					return
				}
				if (!this.hasSigned) {
					uni.showToast({
						title: '请先完成签名',
						icon: 'none'
					})
					return
				}
				this.isSavingSignature = true
				uni.canvasToTempFilePath({
					canvasId: 'orderSignCanvas',
					x: 0,
					y: 0,
					width: this.canvasWidth,
					height: this.canvasHeight,
					destWidth: this.canvasWidth,
					destHeight: this.canvasHeight,
					success: async (result) => {
						try {
							const signFile = await this.uploadSignatureFile(result.tempFilePath)
							uni.setStorageSync('gpuOrderSignResult', {
								orderId: this.orderId,
								tempFilePath: result.tempFilePath,
								signFile,
								signTraceJson: JSON.stringify(this.signTraceList || []),
								signedAt: Date.now()
							})
							uni.showToast({
								title: '签名完成',
								icon: 'none'
							})
							setTimeout(() => {
								uni.navigateBack({
									delta: 1
								})
							}, 800)
						} catch (error) {
							uni.showToast({
								title: '签名上传失败',
								icon: 'none'
							})
						}
					},
					fail: () => {
						uni.showToast({
							title: '签名保存失败',
							icon: 'none'
						})
					},
					complete: () => {
						this.isSavingSignature = false
					}
				}, this)
			},
			// 上传签字图片。
			uploadSignatureFile(filePath) {
				return appUploadContractSignFile(filePath)
			}
		}
	}
</script>

<style scoped>
	page {
		overflow: hidden;
		background: #EAF2FF;
	}

	.sign-page {
		height: 100vh;
		overflow: hidden;
		padding: 20rpx;
		box-sizing: border-box;
		background: #EAF2FF;
	}

	.sign-workspace {
		height: 100%;
		overflow: hidden;
		display: flex;
		align-items: stretch;
	}

	.action-column {
		width: 90rpx;
		margin-right: 16rpx;
		display: flex;
		flex-direction: column;
	}

	.reset-btn,
	.finish-btn {
		border-radius: 22rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		box-sizing: border-box;
	}

	.reset-btn {
		height: 180rpx;
		background: #FFFFFF;
		box-shadow: 0 8rpx 24rpx rgba(31, 41, 55, 0.06);
	}

	.finish-btn {
		flex: 1;
		margin-top: 16rpx;
		background: linear-gradient(180deg, #2f62e9 0%, #2b6cff 100%);
		box-shadow: 0 14rpx 28rpx rgba(50, 104, 244, 0.22);
	}

	.finish-btn-disabled {
		opacity: 0.72;
	}

	.action-char,
	.finish-char {
		display: block;
		font-size: 30rpx;
		line-height: 38rpx;
		font-weight: 600;
	}

	.action-char {
		color: #5C6475;
		transform: rotate(90deg);
	}

	.finish-char {
		color: #FFFFFF;
		transform: rotate(90deg);
	}

	.board-panel {
		flex: 1;
		min-width: 0;
		padding: 18rpx;
		border-radius: 26rpx;
		background: #FFFFFF;
		box-shadow: 0 12rpx 30rpx rgba(31, 41, 55, 0.08);
		box-sizing: border-box;
		overflow: hidden;
		display: flex;
		flex-direction: column;
	}

	.board-header {
		padding: 4rpx 4rpx 18rpx;
		border-bottom: 1rpx solid #EEF2F7;
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
	}

	.board-title {
		font-size: 34rpx;
		line-height: 42rpx;
		font-weight: 600;
		color: #2F3137;
		transform: rotate(90deg);
	}

	.board-subtitle {
		font-size: 22rpx;
		line-height: 30rpx;
		color: #9AA3B2;
	}

	.sign-canvas-box {
		position: relative;
		flex: 1;
		margin-top: 18rpx;
		border-radius: 22rpx;
		border: 2rpx solid #E7ECF5;
		background: #FFFFFF;
		overflow: hidden;
	}

	.signature-canvas {
		width: 100%;
		height: 100%;
		background: #FFFFFF;
	}

	.board-empty-text {
		position: absolute;
		left: 50%;
		top: 50%;
		font-size: 30rpx;
		line-height: 42rpx;
		color: #C4CAD5;
		pointer-events: none;
		transform: rotate(90deg);
	}

	.board-tip {
		position: absolute;
		right: 24rpx;
		bottom: 20rpx;
		font-size: 22rpx;
		line-height: 30rpx;
		/* color: #B1B8C6; */
		color: red;
		pointer-events: none;
		
	}
</style>

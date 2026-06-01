<template>
	<view class="seal-page">
		<view class="seal-card">
			<text class="seal-title">上传印章</text>
			<view class="seal-grid">
				<view v-if="displaySeal" class="seal-item" :class="{ 'seal-item-pending': pendingSeal }">
					<image class="seal-image" :src="displaySeal.imageUrl" mode="aspectFit" />
					<view class="seal-remove" @click.stop="handleRemoveSeal">×</view>
				</view>
				<view v-else class="seal-item seal-item-upload" :class="{ 'seal-item-upload-disabled': isUploadingSeal }" @click="handleAddSeal">
					<text class="seal-upload-icon">+</text>
				</view>
			</view>
		</view>

		<view class="seal-footer">
			<view class="seal-save-btn" :class="{ 'seal-save-btn-disabled': isSavingSeal }" @click="handleSaveSeal">确定保存</view>
		</view>
	</view>
</template>

<script>
	import {
		appFetchDealerSealList,
		appSaveDealerSeal,
		appUploadDealerSeal
	} from '../../../common/api'

	export default {
		data() {
			return {
				// 后端已保存印章数据。
				savedSeal: null,
				// 本次新增待保存印章数据。
				pendingSeal: null,
				// 当前编辑的印章 ID。
				editingSealId: '',
				// 当前编辑的印章名称。
				editingSealName: '印章1',
				// 是否正在加载印章列表。
				isLoadingSealList: false,
				// 是否正在上传印章。
				isUploadingSeal: false,
				// 是否正在保存印章。
				isSavingSeal: false,
				// 当前显示的印章数据。
				displaySeal: null
			}
		},
		onShow() {
			// 初始化印章列表。
			this.initSealList()
		},
		methods: {
			// 初始化印章列表。
			initSealList() {
				this.loadSealList()
			},
			// 请求印章列表。
			async loadSealList() {
				this.isLoadingSealList = true
				try {
					const sealList = await appFetchDealerSealList()
					this.applySealList(sealList)
				} catch (error) {
					return
				} finally {
					this.isLoadingSealList = false
				}
			},
			// 应用印章列表数据。
			applySealList(sealList) {
				const firstSeal = Array.isArray(sealList) && sealList.length ? this.mapSealItem(sealList[0]) : null
				this.savedSeal = firstSeal
				this.pendingSeal = null
				this.editingSealId = firstSeal && firstSeal.id ? firstSeal.id : ''
				this.editingSealName = firstSeal && firstSeal.name ? firstSeal.name : '印章1'
				this.updateDisplaySeal()
			},
			// 映射印章展示数据。
			mapSealItem(item) {
				return {
					id: item.id || '',
					name: item.name || '',
					imageUrl: item.sealImageUrl || (item.sealFile && item.sealFile.url) || '',
					sealFile: item.sealFile || null
				}
			},
			// 更新当前显示的印章。
			updateDisplaySeal() {
				this.displaySeal = this.pendingSeal || this.savedSeal || null
			},
			// 选择并上传印章图片。
			async handleAddSeal() {
				if (this.isUploadingSeal || this.displaySeal) {
					return
				}
				try {
					const chooseResult = await this.chooseSealImage()
					const filePath = this.getChooseImagePath(chooseResult)
					if (!filePath) {
						return
					}
					const uploadResult = await this.uploadSealImage(filePath)
					this.pendingSeal = {
						imageUrl: uploadResult.url || filePath,
						sealFile: uploadResult
					}
					this.updateDisplaySeal()
				} catch (error) {
					return
				}
			},
			// 选择本地印章图片。
			chooseSealImage() {
				return new Promise((resolve, reject) => {
					uni.chooseImage({
						count: 1,
						sizeType: ['compressed'],
						sourceType: ['album', 'camera'],
						success: (result) => {
							resolve(result)
						},
						fail: (error) => {
							reject(error)
						}
					})
				})
			},
			// 获取所选图片路径。
			getChooseImagePath(result) {
				if (!result || !Array.isArray(result.tempFilePaths) || !result.tempFilePaths.length) {
					return ''
				}
				return result.tempFilePaths[0]
			},
			// 上传单张印章图片。
			async uploadSealImage(filePath) {
				this.isUploadingSeal = true
				try {
					return await appUploadDealerSeal(filePath)
				} catch (error) {
					return Promise.reject(error)
				} finally {
					this.isUploadingSeal = false
				}
			},
			// 删除当前显示的印章。
			handleRemoveSeal() {
				if (this.pendingSeal) {
					this.pendingSeal = null
				} else {
					this.savedSeal = null
				}
				this.updateDisplaySeal()
			},
			// 提交保存印章。
			async handleSaveSeal() {
				if (this.isSavingSeal) {
					return
				}
				if (!this.pendingSeal) {
					uni.showToast({
						title: this.savedSeal ? '当前印章已保存' : '请先上传印章',
						icon: 'none'
					})
					return
				}
				this.isSavingSeal = true
				try {
					const params = {
						name: this.buildSealName(),
						sealFile: this.pendingSeal.sealFile
					}
					if (this.editingSealId) {
						params.id = this.editingSealId
					}
					await appSaveDealerSeal(params)
					this.savedSeal = {
						id: this.editingSealId,
						name: this.buildSealName(),
						imageUrl: this.pendingSeal.imageUrl,
						sealFile: this.pendingSeal.sealFile
					}
					this.pendingSeal = null
					this.updateDisplaySeal()
					uni.showToast({
						title: '保存成功',
						icon: 'none'
					})
					this.refreshSealListSilently()
				} catch (error) {
					return
				} finally {
					this.isSavingSeal = false
				}
			},
			// 静默刷新印章列表。
			async refreshSealListSilently() {
				try {
					const sealList = await appFetchDealerSealList({}, {
						custom: {
							loading: false
						}
					})
					this.applySealList(sealList)
				} catch (error) {
					return
				}
			},
			// 生成印章名称。
			buildSealName() {
				return this.editingSealName || '印章1'
			}
		}
	}
</script>

<style scoped>
	page {
		background: #eaf1fb;
	}

	.seal-page {
		/* min-height: 100vh; */
		padding: 20rpx 18rpx 180rpx;
		box-sizing: border-box;
		background: #eaf1fb;
	}

	.seal-card {
		padding: 22rpx 18rpx 20rpx;
		border-radius: 20rpx;
		background: #ffffff;
		box-shadow: 0 8rpx 24rpx rgba(31, 41, 55, 0.04);
	}

	.seal-title {
		display: block;
		font-size: 24rpx;
		line-height: 34rpx;
		color: #333333;
	}

	.seal-grid {
		margin-top: 18rpx;
		display: flex;
	}

	.seal-item {
		position: relative;
		width: 174rpx;
		height: 174rpx;
		border-radius: 4rpx;
		background: #f3f4f7;
		overflow: hidden;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.seal-item-pending {
		background: #f6f7fb;
	}

	.seal-image {
		width: 100%;
		height: 100%;
	}

	.seal-remove {
		position: absolute;
		right: 8rpx;
		top: 8rpx;
		z-index: 2;
		width: 30rpx;
		height: 30rpx;
		border-radius: 4rpx;
		background: rgba(102, 102, 102, 0.8);
		font-size: 24rpx;
		line-height: 30rpx;
		text-align: center;
		color: #ffffff;
	}

	.seal-item-upload {
		background: #f1f2f6;
	}

	.seal-item-upload-disabled {
		opacity: 0.7;
	}

	.seal-upload-icon {
		font-size: 58rpx;
		line-height: 58rpx;
		color: #9ea3ad;
	}

	.seal-footer {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		padding: 20rpx 24rpx 28rpx;
		background: transparent;
		box-sizing: border-box;
	}

	.seal-save-btn {
		height: 84rpx;
		border-radius: 16rpx;
		background: #3367f0;
		box-shadow: 0 12rpx 24rpx rgba(51, 103, 240, 0.22);
		font-size: 30rpx;
		line-height: 84rpx;
		font-weight: 600;
		text-align: center;
		color: #ffffff;
	}

	.seal-save-btn-disabled {
		opacity: 0.75;
	}
</style>

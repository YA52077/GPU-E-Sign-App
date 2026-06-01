<template>
	<view class="address-page">
		<view class="address-list">
			<view v-for="item in addressList" :key="item.id" class="address-card">
				<view class="address-card-main">
					<view class="address-icon-wrap" :class="{ 'address-icon-wrap-active': item.isDefault }">
						<image class="address-icon" :src="item.isDefault ? activeIcon : normalIcon" mode="aspectFit" />
					</view>
					<view class="address-content">
						<view class="address-user-row">
							<text class="address-name">{{ item.name }}</text>
							<text class="address-mobile">{{ item.mobile }}</text>
						</view>
						<text class="address-detail">{{ item.address }}</text>
					</view>
				</view>

				<view class="address-divider"></view>

				<view class="address-card-footer">
					<view class="default-row" @click="handleSetDefault(item)">
						<view class="default-radio" :class="{ 'default-radio-active': item.isDefault }">
							<text v-if="item.isDefault" class="default-radio-check">✓</text>
						</view>
						<text class="default-text" :class="{ 'default-text-active': item.isDefault }">默认地址</text>
					</view>

					<view class="footer-actions">
						<view class="footer-action" @click="handleEdit(item)">
							<image class="footer-action-icon" src="../../../static/img/bianji.png" mode="aspectFit" />
							<text class="footer-action-text">编辑</text>
						</view>
						<view class="footer-action" @click="handleDelete(item)">
							<image class="footer-action-icon" src="../../../static/img/del.png" mode="aspectFit" />
							<text class="footer-action-text footer-action-text-delete">删除</text>
						</view>
					</view>
				</view>

				<view v-if="item.isDefault" class="default-tag">默认地址</view>
			</view>
		</view>

		<view class="add-btn-wrap">
			<view class="add-btn" @click="handleAddAddress">
				<image class="add-btn-icon" src="../../../static/img/jia.png" mode="aspectFit" />
				<text class="add-btn-text">添加新地址</text>
			</view>
		</view>

		<view v-if="showDeletePopup" class="delete-mask" @click="closeDeletePopup">
			<view class="delete-popup" @click.stop>
				<text class="delete-title">删除</text>
				<text class="delete-desc">您确定要删除当前地址吗？</text>
				<view class="delete-confirm-btn" @click="confirmDelete">确认</view>
				<view class="delete-cancel-btn" @click="closeDeletePopup">取消</view>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				normalIcon: '../../../static/img/qiye.png',
				activeIcon: '../../../static/img/qiye-s.png',
				showDeletePopup: false,
				pendingDeleteId: null,
				addressList: [
					{
						id: 1,
						name: '李娜',
						mobile: '135 **** 9922',
						address: '北京市朝阳区望京 SOHO T3 A座 25 层运营中心',
						isDefault: false
					},
					{
						id: 2,
						name: '张薇',
						mobile: '135 **** 9922',
						address: '北京市朝阳区望京 SOHO T3 A座 25 层运营中心',
						isDefault: true
					}
				]
			}
		},
		methods: {
			handleSetDefault(item) {
				this.addressList = this.addressList.map((address) => ({
					...address,
					isDefault: address.id === item.id
				}))
			},
			handleEdit() {
				uni.showToast({
					title: '编辑地址待接入',
					icon: 'none'
				})
			},
			handleDelete(item) {
				this.pendingDeleteId = item.id
				this.showDeletePopup = true
			},
			closeDeletePopup() {
				this.showDeletePopup = false
				this.pendingDeleteId = null
			},
			confirmDelete() {
				this.addressList = this.addressList.filter((item) => item.id !== this.pendingDeleteId)
				this.closeDeletePopup()
			},
			handleAddAddress() {
				this.$utils.openUrl(this.$routeMap.addressManagement.addSite.path)
			}
		}
	}
</script>

<style scoped>
	page {
		background: #f3f6fb;
	}

	.address-page {
		min-height: 100vh;
		padding: 22rpx 22rpx 170rpx;
		box-sizing: border-box;
		background: #EAF2FF;
	}

	.address-list {
		display: flex;
		flex-direction: column;
		gap: 20rpx;
	}

	.address-card {
		position: relative;
		padding: 28rpx 26rpx 24rpx;
		border-radius: 22rpx;
		background: #ffffff;
		box-shadow: 0 8rpx 26rpx rgba(31, 41, 55, 0.04);
	}

	.address-card-main {
		display: flex;
		align-items: flex-start;
	}

	.address-icon-wrap {
		width: 74rpx;
		height: 74rpx;
		border-radius: 50%;
		background: #f2f3f7;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.address-icon-wrap-active {
		background: #dce7ff;
	}

	.address-icon {
		width: 34rpx;
		height: 34rpx;
	}

	.address-content {
		margin-left: 18rpx;
		flex: 1;
		min-width: 0;
		padding-right: 160rpx;
	}

	.address-user-row {
		display: flex;
		align-items: baseline;
		flex-wrap: wrap;
	}

	.address-name {
		font-size: 40rpx;
		line-height: 48rpx;
		font-weight: 700;
		color: #2f3137;
	}

	.address-mobile {
		margin-left: 14rpx;
		font-size: 26rpx;
		line-height: 34rpx;
		color: #8f96a5;
	}

	.address-detail {
		display: block;
		margin-top: 18rpx;
		padding-right: 14rpx;
		font-size: 28rpx;
		line-height: 42rpx;
		color: #4e525a;
	}

	.address-divider {
		height: 1rpx;
		margin-top: 26rpx;
		background: #eceff5;
	}

	.address-card-footer {
		margin-top: 22rpx;
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.default-row {
		display: flex;
		align-items: center;
	}

	.default-radio {
		width: 24rpx;
		height: 24rpx;
		border-radius: 50%;
		border: 2rpx solid #d3d8e3;
		box-sizing: border-box;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.default-radio-active {
		border-color: #3168f4;
		background: #3168f4;
	}

	.default-radio-check {
		font-size: 16rpx;
		line-height: 16rpx;
		color: #ffffff;
	}

	.default-text {
		margin-left: 10rpx;
		font-size: 24rpx;
		line-height: 32rpx;
		color: #a0a7b5;
	}

	.default-text-active {
		color: #3168f4;
	}

	.footer-actions {
		display: flex;
		align-items: center;
	}

	.footer-action {
		display: flex;
		align-items: center;
		margin-left: 28rpx;
	}

	.footer-action-icon {
		width: 24rpx;
		height: 24rpx;
	}

	.footer-action-text {
		margin-left: 8rpx;
		font-size: 24rpx;
		line-height: 32rpx;
		color: #8e95a3;
	}

	.footer-action-text-delete {
		color: #a6acb9;
	}

	.default-tag {
		position: absolute;
		right: 0;
		top: 0;
		min-width: 132rpx;
		height: 54rpx;
		padding: 0 20rpx;
		border-radius: 0 22rpx 0 22rpx;
		background: #3168f4;
		font-size: 24rpx;
		line-height: 54rpx;
		text-align: center;
		color: #ffffff;
		box-sizing: border-box;
		flex-shrink: 0;
	}

	.add-btn-wrap {
		position: fixed;
		left: 24rpx;
		right: 24rpx;
		bottom: 34rpx;
		z-index: 10;
	}

	.add-btn {
		height: 88rpx;
		border-radius: 18rpx;
		background: linear-gradient(180deg, #3b73f6 0%, #2f62e9 100%);
		box-shadow: 0 12rpx 24rpx rgba(51, 103, 240, 0.22);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.add-btn-icon {
		width: 28rpx;
		height: 28rpx;
	}

	.add-btn-text {
		margin-left: 12rpx;
		font-size: 30rpx;
		line-height: 30rpx;
		font-weight: 500;
		color: #ffffff;
	}

	.delete-mask {
		position: fixed;
		left: 0;
		top: 0;
		z-index: 99;
		width: 100%;
		height: 100%;
		padding: 0 48rpx;
		box-sizing: border-box;
		background: rgba(0, 0, 0, 0.42);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.delete-popup {
		width: 100%;
		padding: 52rpx 34rpx 34rpx;
		border-radius: 26rpx;
		background: #ffffff;
		box-sizing: border-box;
	}

	.delete-title {
		display: block;
		font-size: 44rpx;
		line-height: 52rpx;
		font-weight: 700;
		text-align: center;
		color: #2f3137;
	}

	.delete-desc {
		display: block;
		margin-top: 18rpx;
		font-size: 26rpx;
		line-height: 36rpx;
		text-align: center;
		color: #a8afbc;
	}

	.delete-confirm-btn,
	.delete-cancel-btn {
		height: 84rpx;
		border-radius: 18rpx;
		font-size: 30rpx;
		line-height: 84rpx;
		text-align: center;
	}

	.delete-confirm-btn {
		margin-top: 36rpx;
		background: #3168f4;
		box-shadow: 0 8rpx 18rpx rgba(51, 103, 240, 0.2);
		color: #ffffff;
	}

	.delete-cancel-btn {
		margin-top: 18rpx;
		border: 2rpx solid #e3e8f2;
		background: #ffffff;
		color: #5e72aa;
	}
</style>

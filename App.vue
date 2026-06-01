<script>
	export default {
		onLaunch:() => {},
		onShow: () =>  {},
		onHide: () =>  {}
	}
</script>

<style lang="scss">
	/*每个页面公共css */
	@import "@/uni_modules/uview-ui/index.scss";
	@import "common/demo.scss";
	@import "common/style.scss";

	/* #ifdef H5 */
	@media screen and (min-width: 768px) {
		html,
		body {
			min-height: 100%;
			margin: 0;
			padding: 18rpx 0;
			box-sizing: border-box;
			overflow-x: hidden;
			background:
				radial-gradient(circle at top, rgba(86, 173, 255, 0.22), rgba(9, 18, 37, 0) 32%),
				linear-gradient(180deg, #07162B 0%, #0A2240 48%, #07162B 100%) !important;
			background-attachment: fixed;
		}

		#app,
		uni-app {
			position: relative;
			width: 100%;
			max-width: 428px;
			min-height: calc(100vh - 36px);
			margin: 0 auto;
			border-radius: 30rpx;
			overflow: hidden;
			background: #F5F7F9;
			transform: translateZ(0);
			box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.08), 0 24px 60px rgba(0, 0, 0, 0.35);
		}

		uni-page,
		uni-page-wrapper,
		uni-page-body {
			min-height: calc(100vh - 36px);
			background: transparent;
			overflow-x: hidden;
		}

		uni-page-head {
			top: 18px !important;
			left: calc(50% - 187.5px) !important;
			right: calc(50% - 187.5px) !important;
			width: auto !important;
			max-width: none !important;
			padding: 0 !important;
			transform: none !important;
			box-sizing: border-box;
			overflow: hidden;
			border-radius: 28px 28px 0 0;
			z-index: 1001;
		}

		uni-page-head .uni-page-head {
			width: 100% !important;
			max-width: none !important;
			margin: 0 auto;
			overflow: hidden;
			border-radius: 28px 28px 0 0;
			box-sizing: border-box;
			background: #FFFFFF;
		}

		uni-page-head .uni-page-head-hd,
		uni-page-head .uni-page-head-bd,
		uni-page-head .uni-page-head-ft {
			box-sizing: border-box;
		}
	}
	/* #endif */
</style>

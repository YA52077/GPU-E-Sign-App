//保留当前页面，跳转到新页面（可通过左上角 / 代码返回上一页）
export const openUrl = (url) => {
	uni.navigateTo({
		url: url
	});
};
//关闭当前页面，跳转到新页面（无法返回上一页）
export const openUrlTo = (url) => {
	uni.redirectTo({
		url: url
	})
};
//手机号中间4位隐藏
export const hidePhone = (phone) => {
	if (!phone || phone.length !== 11) {
		return phone; // 非11位直接原样返回
	}
	// 前3位 + **** + 后4位
	return phone.slice(0, 3) + ' **** ' + phone.slice(7);
};

export default {
	openUrl,
	openUrlTo,
	hidePhone
};
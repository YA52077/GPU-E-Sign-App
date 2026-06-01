/**
 * 响应拦截
 * @param {Object} vm
 */
module.exports = (vm) => {
    uni.$u.http.interceptors.response.use((response) => {
        /* 对响应成功做点什么 可使用async await 做异步操作*/
        // 隐藏加载状态（如果显示了的话）
        if (response.config?.custom?.loading !== false) {
            uni.hideLoading()
        }
        const data = response.data
        // console.log(data)
        // 自定义参数
        const custom = response.config?.custom
        if (data.code === 400 || data.code === -1) {
            // 未授权，清除token并跳转到登录页
            uni.removeStorageSync('token')
            uni.$u.toast('登录已过期，请重新登录')
            setTimeout(() => {
                uni.redirectTo({
                    url: '/pages/login/login'
                })
            }, 1000)
        } else if (data.code !== 1) {
            // 如果没有显式定义custom的toast参数为false的话，默认对报错进行toast弹出提示
            if (custom?.toast !== false) {
                uni.$u.toast(data.msg || '请求失败')
            }
            // 默认将业务错误抛给调用方，只有显式关闭时才保持pending
            if (custom?.catch === false) {
                return new Promise(() => { })
            }
            
            return Promise.reject(data)
        }
        return data.data || {}
    }, (response) => {
        /*  对响应错误做点什么 （statusCode !== 200）*/
        // 隐藏加载状态（如果显示了的话）
        if (response.config?.custom?.loading !== false) {
            uni.hideLoading()
        }

        // 处理网络错误
        const statusCode = response.statusCode
        switch (statusCode) {
            case 401:
                uni.removeStorageSync('token')
                uni.$u.toast('登录已过期，请重新登录')
                uni.navigateTo({
                    url: '/pages/login/login'
                })
                break
            case 403:
                uni.$u.toast('无权限访问')
                break
            case 404:
                uni.$u.toast('请求的资源不存在')
                break
            case 500:
                uni.$u.toast('服务器内部错误')
                break
            default:
                uni.$u.toast('网络错误，请稍后重试')
                break
        }

        return Promise.reject(response)
    })
}

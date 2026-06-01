/**
 * 请求拦截
 * @param {Object} vm
 */
module.exports = (vm) => {
    uni.$u.http.interceptors.request.use((config) => { // 可使用async await 做异步操作
        // 初始化请求拦截器时，会执行此方法，此时data为undefined，赋予默认{}
        config.data = config.data || {}
        
        // 添加请求头
        config.header = {
            'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
            ...config.header
        }
        // 从本地存储获取token
        const token = uni.getStorageSync('token')
        if (token) {
            config.header['Authorization'] = `Bearer ${token}`
        }

        //console.log(`Bearer ${token}`)
        
        // 添加时间戳，防止缓存
        config.data.request_no  = Date.now()
        
        // 确保使用正确的协议
        //console.log('Request URL:', config.baseURL + config.url)
        
        // 可以在此通过vm引用vuex中的变量，具体值在vm.$store.state中
        //console.log(vm.$store.state);
        
        // 显示加载状态（默认显示，可通过配置关闭）
        if (config.custom?.loading !== false) {
            uni.showLoading({
                title: '加载中...',
                mask: true
            })
        }
        
        return config
    }, (config) => // 可使用async await 做异步操作
        Promise.reject(config))
}

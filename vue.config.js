module.exports = {
    // H5 本地开发代理。
    devServer: {
        // 调试时允许内网穿透，让外网的人访问到本地调试的 H5 页面。
        disableHostCheck: true,
        // 本地开发时代理后端接口，避免 H5 跨域。
        proxy: {
            '/api': {
                target: 'http://192.168.1.11:8080',
                changeOrigin: true
            },
            '/storage': {
                target: 'http://192.168.1.11:8080',
                changeOrigin: true
            }
        }
    }
    // productionSourceMap: false,
}

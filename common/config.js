// 测试环境接口地址。
const serverBaseUrl = 'http://192.168.1.11:8080'

// 生产环境
if (process.env.NODE_ENV === 'production') {
    module.exports = {
        baseUrl: serverBaseUrl
    }
}
else {
    module.exports = {
        baseUrl: process.env.UNI_PLATFORM === 'h5' ? '' : serverBaseUrl
    }
}



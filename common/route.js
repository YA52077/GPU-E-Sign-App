export default {
    splashScreen: {
        path: '/pages/splash-screen/splash-screen',
        title: '启动画面',
    },
    userLogin: {
        path: '/pages/login/login',
        title: '登录',
    },
    userHome: {
        path: '/pages/index/index',
        title: '首页',
        bannerDetail: {
            path: '/pages/subcontracting/banner/detail/detail',
            title: '详情',
        },
        gpuDetail: {
            path: '/pages/subcontracting/gpu/detail/detail',
            title: 'GPU详情介绍',
            orderDetail: {
                path: '/pages/subcontracting/gpu/order-detail/order-detail',
                title: '订单详情介绍',
                paymentVoucher: {
                    path: '/pages/subcontracting/gpu/voucher/voucher',
                    title: '上传支付凭证',
                    successOrder: {
                        path: '/pages/subcontracting/gpu/success-order/success-order',
                        title: '提交',
                    }
                },
            },
            orderSign: {
                path: '/pages/subcontracting/gpu/sign/sign',
                title: '签字',
            },
            contractMgreement: {
                path: '/pages/subcontracting/gpu/contract/contract',
                title: '合同协议',
            },
            contractsMgreement: {
                path: '/pages/subcontracting/gpu/contract/contract-s',
                title: '合同协议',
            }
        },
    },
    userMe: {
        path: '/pages/me/me',
        title: '个人中心',
    },
    forgotPassword: {
        path: '/pages/forgot-password/forgot-password',
        title: '忘记密码',
    },
    choiceLanguage: {
        path: '/pages/subcontracting/language/language',
        title: '选择语言',
    },
    setPassword: {
        path: '/pages/subcontracting/set-password/set-password',
        title: '设置密码',
    },
    sealManagement: {
        path: '/pages/subcontracting/seal/seal',
        title: '印章管理',
    },
    addressManagement: {
        path: '/pages/subcontracting/address/address',
        title: '地址管理',
        addSite: {
            path: '/pages/subcontracting/address/add',
            title: '新增地址',
        }
    },
    corporateInformation: {
        path: '/pages/subcontracting/corporate-information/corporate-information',
        title: '企业信息',
    },
    upMobile: {
        path: '/pages/subcontracting/up-mobile/up-mobile',
        title: '修改手机号',
    },
    myOrder: {
        path: '/pages/subcontracting/order/all/all',
        title: '我的订单',
        payReview: {
            path: '/pages/subcontracting/order/review/review',
            title: '支付审核',
        },
    },
    mail: {
        path: '/pages/subcontracting/mail/mail',
        title: '邮寄',
        logistics: {
            path: '/pages/subcontracting/mail/logistics/logistics',
            title: '物流',
        }
    }
}
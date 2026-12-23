import service from '@/services/request';

export function getUserInfo(){
    return service.get('/user/info');
}
export function getUserSettingsData(){
    return service.get('/userdata');
}
export function getMaxthonUserInfo(mxtoken){
    return service.get('https://api.maxthon.com/web/profile', {
        headers: {
            "mxtoken": mxtoken,
        }
    });
}

//注册:1.有邮箱密码的情况下注册,2.没有邮箱密码的情况下注册(也就是游客模式,不需要邮箱密码)
export function signupWithEmail(email=undefined, password=undefined){
    const params = {};
    if(email && password) {
        params.email = email;
        params.password = password;
    }
    return service.get('/user/signup', {
        params: params,
    });
}

export function loginWithEmail(email, password) {
    return service.get('/user/login', {
        params: {
            email: email,
            password: password
        }
    });
}

/**
 * 跳转傲游统一登录。须带 Query：`l_url` 登录成功回跳，`g_url` 登录失败回跳（均需 URL 编码）。
 * @param {{ l_url?: string, g_url?: string }} [options] 不传则：`l_url`=当前完整 URL，`g_url`=当前 origin+path+search（不含 hash）
 */
export function loginWithMaxthon(options = {}) {
    const l_url = encodeURIComponent(options.l_url ?? window.location.href);
    const g_url = encodeURIComponent(
        options.g_url ??
            `${window.location.origin}${window.location.pathname}${window.location.search || ''}`,
    );
    window.location.href = `https://api.maxthon.com/util/goto/uugpt?l_url=${l_url}&g_url=${g_url}`;
}

//重设密码:1.没有忘记密码的情况下重设密码,2.未登录用户在先使用后注册的情况下(也就是游客模式)，设置邮箱密码
export function changePassword(email, password){
    return service.post('/user/update', {
        info:{
            email: email,
            password: password
        }
    });
}

//更新用户数据，主要是设置的键位，语言等
export function updateUserSettingsData(data) {
    return service.post('/userdata/set', data);
}

export function userLoginWithOTT(){
    //给当前页面添加hash参数
    const currentUrl = window.location.href+"#ottcallback";
    const loginUrl = `${import.meta.env.VITE_APP_BASE_API}static/login.html?redir=${encodeURIComponent(currentUrl)}`;
    window.location.href = loginUrl;
}






//忘记密码——重置密码
export function resetPasswordWithEmail(email, password, verifyCode) {
    return service.get('/user/resetPass', {
        params: {
            email: email,
            new_pass: password,
            code: verifyCode
        }
    });
}

//忘记密码——发送验证码
export function sendForgetEmailCode(email){
    return service.get('/user/sendCode', {
        params: {
            email: email
        }
    });
}
//验证邮箱是否存在
export function checkEmail(email){
    return service.get('/user/exist', {
        params: {
            email: email
        }
    });
}

//发送邮箱验证码
export function sendEmailVerifyCode(email, code_id){
    return service.post('https://api.maxthon.com/web/sendcode', {
        email: email,
        code_id: code_id
    });
}

//验证邮箱验证码
export function verifyEmailVerifyCode(code, code_id){
    return service.post('https://api.maxthon.com/web/verifycode', {
        code: code,
        code_id: code_id
    });
}
export function verifyGoogleToken(token){
    return service.post('/user/verify-google-token', {
        token: token
    });
}
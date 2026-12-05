
/* =====================================
   ZEYCHAT - APPLICATION CORE
   Version: 1.1.0
   Authentication: Supabase
===================================== */

"use strict";

// =====================================
// SUPABASE CONFIGURATION
// =====================================

const ZEYCHAT_CONFIG = {
    name: "ZEYCHAT",
    version: "1.1.0",

    supabaseUrl: "https://llccqytenikdgolhqfij.supabase.co",

    // Supabase Dashboard > API Keys
    // Buraya Publishable Key değerini yapıştır.
    // Secret Key kullanma!
    supabasePublishableKey: "sb_publishable_HsHp_U0jVD-1lWJnYOm1Ag_xtAKmM3b"
};

// =====================================
// APPLICATION INITIALIZATION
// =====================================

document.addEventListener("DOMContentLoaded", () => {

    // =================================
    // ELEMENTS
    // =================================

    const loginSection = document.getElementById("loginSection");
    const registerSection = document.getElementById("registerSection");

    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");

    const showRegister = document.getElementById("showRegister");
    const showLogin = document.getElementById("showLogin");

    const loginEmail = document.getElementById("loginEmail");
    const loginPassword = document.getElementById("loginPassword");

    const registerName = document.getElementById("registerName");
    const registerEmail = document.getElementById("registerEmail");
    const registerPassword = document.getElementById("registerPassword");
    const confirmPassword = document.getElementById("confirmPassword");

    // =================================
    // CHECK HTML ELEMENTS
    // =================================

    const requiredElements = [
        loginSection,
        registerSection,
        loginForm,
        registerForm,
        showRegister,
        showLogin,
        loginEmail,
        loginPassword,
        registerName,
        registerEmail,
        registerPassword,
        confirmPassword
    ];

    if (requiredElements.some(element => !element)) {
        console.error("ZEYCHAT: Gerekli HTML elementleri bulunamadı.");
        return;
    }

    // =================================
    // CHECK SUPABASE
    // =================================

    if (!window.supabase) {
        alert("Supabase kütüphanesi yüklenemedi. İnternet bağlantını kontrol et.");
        console.error("Supabase JavaScript kütüphanesi bulunamadı.");
        return;
    }

    if (
        !ZEYCHAT_CONFIG.supabasePublishableKey ||
        ZEYCHAT_CONFIG.supabasePublishableKey === "BURAYA_PUBLISHABLE_KEY_YAPISTIR"
    ) {
        alert("Supabase Publishable Key henüz eklenmedi.");
        console.error("Supabase Publishable Key eksik.");
        return;
    }

    // =================================
    // SUPABASE CLIENT
    // =================================

    const supabaseClient = window.supabase.createClient(
        ZEYCHAT_CONFIG.supabaseUrl,
        ZEYCHAT_CONFIG.supabasePublishableKey
    );

    // =================================
    // APPLICATION CONFIGURATION
    // =================================

    const ZEYCHAT = {
        name: ZEYCHAT_CONFIG.name,
        version: ZEYCHAT_CONFIG.version,
        status: "online"
    };

    // =================================
    // SCREEN MANAGEMENT
    // =================================

    function showLoginScreen() {

        loginSection.hidden = false;
        registerSection.hidden = true;

        loginForm.reset();
        registerForm.reset();

        confirmPassword.setCustomValidity("");

        console.log("Giriş ekranı açıldı.");
    }

    function showRegisterScreen() {

        loginSection.hidden = true;
        registerSection.hidden = false;

        loginForm.reset();
        registerForm.reset();

        confirmPassword.setCustomValidity("");

        console.log("Kayıt ekranı açıldı.");
    }

    // =================================
    // SCREEN BUTTONS
    // =================================

    showRegister.addEventListener("click", showRegisterScreen);
    showLogin.addEventListener("click", showLoginScreen);

    // =================================
    // PASSWORD VALIDATION
    // =================================

    function validatePasswords() {

        const password = registerPassword.value;
        const confirmation = confirmPassword.value;

        if (password !== confirmation) {

            confirmPassword.setCustomValidity(
                "Şifreler birbiriyle eşleşmiyor."
            );

            return false;
        }

        confirmPassword.setCustomValidity("");

        return true;
    }

    registerPassword.addEventListener("input", validatePasswords);
    confirmPassword.addEventListener("input", validatePasswords);

    // =================================
    // BUTTON MANAGEMENT
    // =================================

    function setButtonLoading(form, loading, loadingText, normalText) {

        const button = form.querySelector("button[type='submit']");

        if (!button) return;

        button.disabled = loading;
        button.textContent = loading ? loadingText : normalText;
    }

    // =================================
    // REGISTER SYSTEM
    // =================================

    registerForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const username = registerName.value.trim();
        const email = registerEmail.value.trim();
        const password = registerPassword.value;

        if (username.length < 3) {
            alert("Kullanıcı adı en az 3 karakter olmalıdır.");
            return;
        }

        if (username.length > 30) {
            alert("Kullanıcı adı en fazla 30 karakter olabilir.");
            return;
        }

        if (password.length < 8) {
            alert("Şifreniz en az 8 karakter olmalıdır.");
            return;
        }

        if (!validatePasswords()) {
            alert("Şifreler birbiriyle eşleşmiyor.");
            return;
        }

        setButtonLoading(
            registerForm,
            true,
            "Hesap oluşturuluyor...",
            "Hesap Oluştur"
        );

        try {

            const { data, error } = await supabaseClient.auth.signUp({

                email: email,

                password: password,

                options: {
                    data: {
                        username: username
                    }
                }

            });

            if (error) {
                throw error;
            }

            registerForm.reset();

            if (data.session) {

                alert(
                    "ZEYCHAT hesabın başarıyla oluşturuldu! " +
                    "Artık giriş yapabilirsin."
                );

                showLoginScreen();

            } else {

                alert(
                    "Kayıt işlemin başarılı! " +
                    "E-posta adresine gönderilen doğrulama bağlantısını kontrol et."
                );

                showLoginScreen();
            }

            console.log("ZEYCHAT: Kayıt işlemi başarılı.");

        } catch (error) {

            console.error("Kayıt hatası:", error);

            alert("Kayıt başarısız: " + error.message);

        } finally {

            setButtonLoading(
                registerForm,
                false,
                "Hesap oluşturuluyor...",
                "Hesap Oluştur"
            );
        }

    });

    // =================================
    // LOGIN SYSTEM
    // =================================

    loginForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const email = loginEmail.value.trim();
        const password = loginPassword.value;

        if (!email || !password) {
            alert("Lütfen e-posta ve şifre bilgilerini gir.");
            return;
        }

        setButtonLoading(
            loginForm,
            true,
            "Giriş yapılıyor...",
            "Giriş Yap"
        );

        try {

            const { data, error } = await supabaseClient.auth.signInWithPassword({

                email: email,

                password: password

            });

            if (error) {
                throw error;
            }

            alert(
                "ZEYCHAT'e hoş geldin! Giriş başarılı."
            );

            console.log(
                "Kullanıcı giriş yaptı:",
                data.user.id
            );

        } catch (error) {

            console.error("Giriş hatası:", error);

            alert("Giriş başarısız: " + error.message);

        } finally {

            setButtonLoading(
                loginForm,
                false,
                "Giriş yapılıyor...",
                "Giriş Yap"
            );
        }

    });

    // =================================
    // SESSION MANAGEMENT
    // =================================

    async function initializeZEYCHAT() {

        try {

            const { data, error } = await supabaseClient.auth.getSession();

            if (error) {
                throw error;
            }

            if (data.session) {

                console.log(
                    "ZEYCHAT oturumu açık:",
                    data.session.user.email
                );

            } else {

                showLoginScreen();

                console.log("Aktif oturum bulunamadı.");

            }

        } catch (error) {

            console.error("Oturum kontrol hatası:", error);

            alert("Oturum kontrolü sırasında bir hata oluştu.");

        }

        console.log(
            ZEYCHAT.name +
            " v" +
            ZEYCHAT.version +
            " başlatıldı."
        );

        console.log("Supabase bağlantı istemcisi hazır.");

    }

    // =================================
    // AUTH STATE LISTENER
    // =================================

    supabaseClient.auth.onAuthStateChange((event, session) => {

        console.log("ZEYCHAT oturum durumu:", event);

        if (session) {
            console.log("Aktif kullanıcı:", session.user.email);
        }

    });

    // =================================
    // START APPLICATION
    // =================================

    initializeZEYCHAT();

});


/* =====================================
   ZEYCHAT - APPLICATION CORE
   Version: 1.2.0
   Authentication: Supabase
===================================== */

"use strict";

const ZEYCHAT_CONFIG = {
    name: "ZEYCHAT",
    version: "1.2.0",
    supabaseUrl: "https://llccqytenikdgolhqfij.supabase.co",
    supabasePublishableKey:
        "sb_publishable_HsHp_U0jVD-1lWJnYOm1Ag_xtAKmM3b"
};

document.addEventListener("DOMContentLoaded", async () => {

    // ELEMENTS
    const $ = id => document.getElementById(id);

    const loginSection = $("loginSection");
    const registerSection = $("registerSection");
    const authContainer = $("authContainer");
    const chatSection = $("chatSection");
    const footer = $("footer");

    const loginForm = $("loginForm");
    const registerForm = $("registerForm");

    const showRegister = $("showRegister");
    const showLogin = $("showLogin");

    const loginEmail = $("loginEmail");
    const loginPassword = $("loginPassword");

    const registerName = $("registerName");
    const registerEmail = $("registerEmail");
    const registerPassword = $("registerPassword");
    const confirmPassword = $("confirmPassword");

    const chatUsername = $("chatUsername");
    const userAvatar = $("userAvatar");
    const logoutButton = $("logoutButton");

    const messages = $("messages");
    const messageForm = $("messageForm");
    const messageInput = $("messageInput");

    const requiredElements = [
        loginSection, registerSection, authContainer,
        chatSection, footer, loginForm, registerForm,
        showRegister, showLogin, loginEmail, loginPassword,
        registerName, registerEmail, registerPassword,
        confirmPassword, chatUsername, userAvatar,
        logoutButton, messages, messageForm, messageInput
    ];

    if (requiredElements.some(element => !element)) {
        console.error("ZEYCHAT: HTML elementleri eksik.");
        return;
    }

    // SUPABASE
    if (!window.supabase) {
        alert("Supabase yüklenemedi. İnternet bağlantını kontrol et.");
        return;
    }

    const supabaseClient = window.supabase.createClient(
        ZEYCHAT_CONFIG.supabaseUrl,
        ZEYCHAT_CONFIG.supabasePublishableKey
    );

    let currentUser = null;
    let renderedUserId = null;

    // SCREEN MANAGEMENT
    function showLoginScreen() {
        authContainer.hidden = false;
        chatSection.hidden = true;
        footer.hidden = false;

        loginSection.hidden = false;
        registerSection.hidden = true;

        loginForm.reset();
    }

    function showRegisterScreen() {
        authContainer.hidden = false;
        chatSection.hidden = true;
        footer.hidden = false;

        loginSection.hidden = true;
        registerSection.hidden = false;

        registerForm.reset();
        confirmPassword.setCustomValidity("");
    }

    function showChatScreen(user) {
        currentUser = user;

        const username =
            user.user_metadata?.username ||
            user.email?.split("@")[0] ||
            "Kullanıcı";

        chatUsername.textContent = username;
        userAvatar.textContent = username.charAt(0).toUpperCase();

        authContainer.hidden = true;
        chatSection.hidden = false;
        footer.hidden = true;

        // Yeni kullanıcı için mesaj alanını temizle.
        if (renderedUserId !== user.id) {
            messages.replaceChildren();
            renderedUserId = user.id;

            const welcome = document.createElement("div");
            welcome.className = "welcome-message";

            const heading = document.createElement("h3");
            heading.textContent = "Merhaba, " + username + "! 👋";

            const paragraph = document.createElement("p");
            paragraph.textContent =
                "ZEYCHAT'e hoş geldin. İlk mesajını gönderebilirsin.";

            welcome.append(heading, paragraph);
            messages.appendChild(welcome);
        }

        console.log("ZEYCHAT sohbet ekranı açıldı.");
    }

    showRegister.addEventListener("click", showRegisterScreen);
    showLogin.addEventListener("click", showLoginScreen);

    // PASSWORD VALIDATION
    function validatePasswords() {
        const matches =
            registerPassword.value === confirmPassword.value;

        confirmPassword.setCustomValidity(
            matches ? "" : "Şifreler eşleşmiyor."
        );

        return matches;
    }

    registerPassword.addEventListener("input", validatePasswords);
    confirmPassword.addEventListener("input", validatePasswords);

    // BUTTON MANAGEMENT
    function setLoading(form, loading, normalText, loadingText) {
        const button = form.querySelector("button[type='submit']");

        if (!button) return;

        button.disabled = loading;
        button.textContent = loading ? loadingText : normalText;
    }

    // REGISTER
    registerForm.addEventListener("submit", async event => {
        event.preventDefault();

        const username = registerName.value.trim();
        const email = registerEmail.value.trim();
        const password = registerPassword.value;

        if (username.length < 3 || username.length > 30) {
            alert("Kullanıcı adı 3-30 karakter arasında olmalıdır.");
            return;
        }

        if (password.length < 8) {
            alert("Şifre en az 8 karakter olmalıdır.");
            return;
        }

        if (!validatePasswords()) {
            alert("Şifreler birbiriyle eşleşmiyor.");
            return;
        }

        setLoading(
            registerForm, true,
            "Hesap Oluştur", "Hesap oluşturuluyor..."
        );

        try {
            const { data, error } =
                await supabaseClient.auth.signUp({
                    email,
                    password,
                    options: {
                        data: { username }
                    }
                });

            if (error) throw error;

            registerForm.reset();

            if (data.session) {
                showChatScreen(data.user);
                alert("ZEYCHAT hesabın oluşturuldu!");
            } else {
                showLoginScreen();
                alert(
                    "Kayıt başarılı! E-posta doğrulamanı tamamladıktan sonra giriş yapabilirsin."
                );
            }

        } catch (error) {
            console.error("Kayıt hatası:", error);
            alert("Kayıt başarısız: " + error.message);

        } finally {
            setLoading(
                registerForm, false,
                "Hesap Oluştur", "Hesap oluşturuluyor..."
            );
        }
    });

    // LOGIN
    loginForm.addEventListener("submit", async event => {
        event.preventDefault();

        const email = loginEmail.value.trim();
        const password = loginPassword.value;

        setLoading(
            loginForm, true,
            "Giriş Yap", "Giriş yapılıyor..."
        );

        try {
            const { data, error } =
                await supabaseClient.auth.signInWithPassword({
                    email,
                    password
                });

            if (error) throw error;

            showChatScreen(data.user);
            loginForm.reset();

        } catch (error) {
            console.error("Giriş hatası:", error);
            alert("Giriş başarısız: " + error.message);

        } finally {
            setLoading(
                loginForm, false,
                "Giriş Yap", "Giriş yapılıyor..."
            );
        }
    });

    // CHAT MESSAGE SYSTEM
    function addMessage(text, username) {
        const welcome = messages.querySelector(".welcome-message");

        if (welcome) welcome.remove();

        const message = document.createElement("div");
        message.className = "message own";

        const content = document.createElement("div");
        content.textContent = text;

        const meta = document.createElement("span");
        meta.className = "message-meta";

        const time = new Date().toLocaleTimeString("tr-TR", {
            hour: "2-digit",
            minute: "2-digit"
        });

        meta.textContent = username + " · " + time;

        message.append(content, meta);
        messages.appendChild(message);

        messages.scrollTop = messages.scrollHeight;
    }

    messageForm.addEventListener("submit", event => {
        event.preventDefault();

        if (!currentUser) {
            alert("Mesaj göndermek için giriş yapmalısın.");
            return;
        }

        const text = messageInput.value.trim();

        if (!text) return;

        addMessage(text, chatUsername.textContent);

        messageInput.value = "";
        messageInput.focus();
    });

    // LOGOUT
    logoutButton.addEventListener("click", async () => {
        if (!confirm("ZEYCHAT hesabından çıkış yapmak istiyor musun?")) {
            return;
        }

        logoutButton.disabled = true;

        try {
            const { error } = await supabaseClient.auth.signOut();

            if (error) throw error;

            currentUser = null;
            renderedUserId = null;
            showLoginScreen();

        } catch (error) {
            console.error("Çıkış hatası:", error);
            alert("Çıkış başarısız: " + error.message);

        } finally {
            logoutButton.disabled = false;
        }
    });

    // SESSION INITIALIZATION
    try {
        const { data, error } =
            await supabaseClient.auth.getSession();

        if (error) throw error;

        if (data.session?.user) {
            showChatScreen(data.session.user);
        } else {
            showLoginScreen();
        }

    } catch (error) {
        console.error("Oturum kontrol hatası:", error);
        showLoginScreen();
    }

    // AUTH STATE LISTENER
    supabaseClient.auth.onAuthStateChange((event, session) => {
        console.log("ZEYCHAT oturum durumu:", event);

        if (event === "SIGNED_OUT") {
            currentUser = null;
            renderedUserId = null;
            showLoginScreen();
        }

        if (
            event === "SIGNED_IN" &&
            session?.user &&
            currentUser?.id !== session.user.id
        ) {
            showChatScreen(session.user);
        }
    });

    console.log(
        ZEYCHAT_CONFIG.name + " v" +
        ZEYCHAT_CONFIG.version + " başlatıldı."
    );
});

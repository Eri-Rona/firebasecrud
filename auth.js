// Importar las funciones necesarias de Firebase
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import { getAuth, signInWithPopup, GoogleAuthProvider, GithubAuthProvider, OAuthProvider, createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

// Configuración de Firebase
const firebaseConfig = {
  apiKey: "AIzaSyBhYHQcCqwbnVIqOz3-a13Rolg3BLS7-Wc",
  authDomain: "cecytoos.firebaseapp.com",
  projectId: "cecytoos",
  storageBucket: "cecytoos.firebasestorage.app",
  messagingSenderId: "793299779902",
  appId: "1:793299779902:web:a09ef8b4d7ca145538ec6f"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
const githubProvider = new GithubAuthProvider();
const yahooProvider = new OAuthProvider('yahoo.com');

// Obtener elementos del DOM
const googleSignInBtn = document.getElementById('googleSignInBtn');
const githubSignInBtn = document.getElementById('githubSignInBtn');
const yahooSignInBtn = document.getElementById('yahooSignInBtn');
const toggleEmailFormBtn = document.getElementById('toggleEmailFormBtn');
const emailFormContainer = document.getElementById('emailFormContainer');
const emailAuthForm = document.getElementById('emailAuthForm');
const emailInput = document.getElementById('emailInput');
const passwordInput = document.getElementById('passwordInput');
const emailSignInBtn = document.getElementById('emailSignInBtn');
const emailSignUpBtn = document.getElementById('emailSignUpBtn');
const resetPasswordBtn = document.getElementById('resetPasswordBtn');
const errorMessage = document.getElementById('errorMessage');

// Función para mostrar errores
function showError(message) {
  if (errorMessage) {
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
    setTimeout(() => {
      errorMessage.style.display = 'none';
    }, 5000);
  }
}

// ========== YAHOO SIGN-IN ==========
async function signInWithYahoo() {
  try {
    if (yahooSignInBtn) {
      yahooSignInBtn.disabled = true;
      yahooSignInBtn.textContent = 'Iniciando sesión...';
    }

    const result = await signInWithPopup(auth, yahooProvider);
    const user = result.user;
    console.log('Usuario autenticado con Yahoo:', user);

    window.location.href = 'dashboard.html';
  } catch (error) {
    console.error('Error al iniciar sesión con Yahoo:', error);

    let errorMsg = 'Error al iniciar sesión con Yahoo. Intenta de nuevo.';

    switch (error.code) {
      case 'auth/popup-closed-by-user':
        errorMsg = 'Inicio de sesión cancelado.';
        break;
      case 'auth/popup-blocked':
        errorMsg = 'Popup bloqueado. Permite los popups para este sitio.';
        break;
      case 'auth/network-request-failed':
        errorMsg = 'Error de red. Verifica tu conexión a internet.';
        break;
      case 'auth/unauthorized-domain':
        errorMsg = 'Dominio no autorizado. Configura el dominio en Firebase Console.';
        break;
      case 'auth/account-exists-with-different-credential':
        errorMsg = 'Ya existe una cuenta con este correo usando otro método de inicio de sesión. Usa ese método para entrar.';
        break;
    }

    showError(errorMsg);
  } finally {
    if (yahooSignInBtn) {
      yahooSignInBtn.disabled = false;
      yahooSignInBtn.textContent = 'Iniciar sesión con Yahoo';
    }
  }
}

// ========== GITHUB SIGN-IN ==========
async function signInWithGithub() {
  try {
    if (githubSignInBtn) {
      githubSignInBtn.disabled = true;
      githubSignInBtn.textContent = 'Iniciando sesión...';
    }

    const result = await signInWithPopup(auth, githubProvider);
    const user = result.user;
    console.log('Usuario autenticado con GitHub:', user);

    window.location.href = 'dashboard.html';
  } catch (error) {
    console.error('Error al iniciar sesión con GitHub:', error);

    let errorMsg = 'Error al iniciar sesión con GitHub. Intenta de nuevo.';

    switch (error.code) {
      case 'auth/popup-closed-by-user':
        errorMsg = 'Inicio de sesión cancelado.';
        break;
      case 'auth/popup-blocked':
        errorMsg = 'Popup bloqueado. Permite los popups para este sitio.';
        break;
      case 'auth/network-request-failed':
        errorMsg = 'Error de red. Verifica tu conexión a internet.';
        break;
      case 'auth/unauthorized-domain':
        errorMsg = 'Dominio no autorizado. Configura el dominio en Firebase Console.';
        break;
      case 'auth/account-exists-with-different-credential':
        errorMsg = 'Ya existe una cuenta con este correo usando otro método de inicio de sesión (por ejemplo Google o correo/contraseña). Usa ese método para entrar.';
        break;
    }

    showError(errorMsg);
  } finally {
    if (githubSignInBtn) {
      githubSignInBtn.disabled = false;
      githubSignInBtn.textContent = 'Iniciar sesión con GitHub';
    }
  }
}

// ========== GOOGLE SIGN-IN ==========
async function signInWithGoogle() {
  try {
    googleSignInBtn.disabled = true;
    googleSignInBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Iniciando sesión...';

    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    console.log('Usuario autenticado con Google:', user);

    // Redirigir al dashboard
    window.location.href = 'dashboard.html';

  } catch (error) {
    console.error('Error al iniciar sesión con Google:', error);

    let errorMsg = 'Error al iniciar sesión. Por favor, intenta de nuevo.';

    switch (error.code) {
      case 'auth/popup-closed-by-user':
        errorMsg = 'Inicio de sesión cancelado.';
        break;
      case 'auth/popup-blocked':
        errorMsg = 'Popup bloqueado. Por favor, permite los popups para este sitio.';
        break;
      case 'auth/network-request-failed':
        errorMsg = 'Error de red. Verifica tu conexión a internet.';
        break;
      case 'auth/unauthorized-domain':
        errorMsg = 'Dominio no autorizado. Configura el dominio en Firebase Console.';
        break;
    }

    showError(errorMsg);

    // Restaurar el botón
    googleSignInBtn.disabled = false;
    googleSignInBtn.innerHTML = `
      <svg class="google-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="24px" height="24px">
        <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/>
        <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"/>
        <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"/>
        <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"/>
      </svg>
      <span>Iniciar sesión con Google</span>
    `;
  }
}

// ========== EMAIL & PASSWORD AUTH ==========
async function handleEmailSignIn(event) {
  event.preventDefault();

  if (!emailInput || !passwordInput) return;

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!email || !password) {
    showError('Por favor ingresa correo y contraseña.');
    return;
  }

  try {
    emailSignInBtn.disabled = true;
    emailSignInBtn.textContent = 'Ingresando...';

    const result = await signInWithEmailAndPassword(auth, email, password);
    console.log('Usuario autenticado con email:', result.user);
    window.location.href = 'dashboard.html';
  } catch (error) {
    console.error('Error al iniciar sesión con email:', error);
    let errorMsg = 'No se pudo iniciar sesión. Verifica tus datos.';

    switch (error.code) {
      case 'auth/invalid-email':
        errorMsg = 'El correo electrónico no es válido.';
        break;
      case 'auth/user-disabled':
        errorMsg = 'Esta cuenta ha sido deshabilitada.';
        break;
      case 'auth/user-not-found':
      case 'auth/wrong-password':
        errorMsg = 'Correo o contraseña incorrectos.';
        break;
      case 'auth/network-request-failed':
        errorMsg = 'Error de red. Verifica tu conexión.';
        break;
    }

    showError(errorMsg);
  } finally {
    if (emailSignInBtn) {
      emailSignInBtn.disabled = false;
      emailSignInBtn.textContent = 'Iniciar sesión';
    }
  }
}

async function handleEmailSignUp() {
  if (!emailInput || !passwordInput) return;

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!email || !password) {
    showError('Por favor ingresa correo y contraseña.');
    return;
  }

  try {
    emailSignUpBtn.disabled = true;
    emailSignUpBtn.textContent = 'Registrando...';

    const result = await createUserWithEmailAndPassword(auth, email, password);
    console.log('Usuario registrado con email:', result.user);
    window.location.href = 'dashboard.html';
  } catch (error) {
    console.error('Error al registrarse con email:', error);
    let errorMsg = 'No se pudo crear la cuenta.';

    switch (error.code) {
      case 'auth/email-already-in-use':
        errorMsg = 'Este correo ya está en uso.';
        break;
      case 'auth/invalid-email':
        errorMsg = 'El correo electrónico no es válido.';
        break;
      case 'auth/weak-password':
        errorMsg = 'La contraseña es muy débil. Usa al menos 6 caracteres.';
        break;
      case 'auth/network-request-failed':
        errorMsg = 'Error de red. Verifica tu conexión.';
        break;
    }

    showError(errorMsg);
  } finally {
    if (emailSignUpBtn) {
      emailSignUpBtn.disabled = false;
      emailSignUpBtn.textContent = 'Registrarse';
    }
  }
}

async function handlePasswordReset() {
  if (!emailInput) return;

  const email = emailInput.value.trim();
  if (!email) {
    showError('Ingresa tu correo para restablecer la contraseña.');
    return;
  }

  try {
    await sendPasswordResetEmail(auth, email);
    showError('Se envió un enlace de restablecimiento a tu correo.');
  } catch (error) {
    console.error('Error al enviar correo de restablecimiento:', error);
    let errorMsg = 'No se pudo enviar el correo de restablecimiento.';

    switch (error.code) {
      case 'auth/invalid-email':
        errorMsg = 'El correo electrónico no es válido.';
        break;
      case 'auth/user-not-found':
        errorMsg = 'No existe un usuario con este correo.';
        break;
    }

    showError(errorMsg);
  }
}

// Event listeners
if (googleSignInBtn) {
  googleSignInBtn.addEventListener('click', signInWithGoogle);
}

if (githubSignInBtn) {
  githubSignInBtn.addEventListener('click', signInWithGithub);
}

if (yahooSignInBtn) {
  yahooSignInBtn.addEventListener('click', signInWithYahoo);
}

if (toggleEmailFormBtn && emailFormContainer) {
  toggleEmailFormBtn.addEventListener('click', () => {
    const isHidden = emailFormContainer.style.display === 'none' || emailFormContainer.style.display === '';
    emailFormContainer.style.display = isHidden ? 'block' : 'none';
  });
}

if (emailAuthForm && emailSignInBtn) {
  emailAuthForm.addEventListener('submit', (event) => {
    event.preventDefault();
    handleEmailSignUp();
  });
}

if (emailSignUpBtn) {
  emailSignUpBtn.addEventListener('click', (event) => {
    event.preventDefault();
    handleEmailSignUp();
  });
}

if (resetPasswordBtn) {
  resetPasswordBtn.addEventListener('click', (event) => {
    event.preventDefault();
    handlePasswordReset();
  });
}

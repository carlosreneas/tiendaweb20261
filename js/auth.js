document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('login-email').value;
            const telefono = document.getElementById('login-password').value;

            try {
                // Fetch user by email
                const users = await window.api.supabaseFetch(`cliente?email=eq.${email}`);

                if (users && users.length > 0) {
                    const user = users[0];

                    // Verify if telefono matches (using it as password as per user request)
                    if (user.telefono === telefono) {
                        Swal.fire({
                            title: '¡Bienvenido!',
                            text: `Hola de nuevo, ${user.nombres}`,
                            icon: 'success',
                            confirmButtonColor: '#135bec',
                            timer: 2000,
                            showConfirmButton: false
                        }).then(() => {
                            localStorage.setItem('user', JSON.stringify({ email: user.email, name: user.nombres }));
                            window.location.href = 'index.html';
                        });
                    } else {
                        throw new Error('El teléfono (contraseña) es incorrecto.');
                    }
                } else {
                    throw new Error('Usuario no encontrado. Por favor regístrate.');
                }
            } catch (error) {
                const errorEl = document.getElementById('login-error');
                if (errorEl) {
                    errorEl.textContent = error.message || 'Error al iniciar sesión.';
                    errorEl.classList.remove('hidden');
                }
            }
        });
    }

    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('reg-email').value;
            const nombres = document.getElementById('reg-nombres').value;
            const apellidos = document.getElementById('reg-apellidos').value;
            const telefono = document.getElementById('reg-telefono').value;

            const errorEl = document.getElementById('reg-error');
            if (errorEl) errorEl.classList.add('hidden');

            try {
                // Insert into 'cliente' table
                const result = await window.api.supabaseFetch('cliente', {
                    method: 'POST',
                    body: {
                        nombres,
                        apellidos,
                        email,
                        telefono,
                        estado: true,
                        fecha_registro: new Date().toISOString()
                    }
                });

                console.log('Registration success:', result);
                Swal.fire({
                    title: '¡Cuenta creada!',
                    text: `Bienvenido ${nombres}, tu cuenta ha sido creada exitosamente.`,
                    icon: 'success',
                    confirmButtonColor: '#135bec'
                }).then(() => {
                    // Save to local storage for session simulation
                    localStorage.setItem('user', JSON.stringify({ email, name: nombres }));

                    // Redirect to home
                    window.location.href = 'index.html';
                });
            } catch (error) {
                console.error('Registration error:', error);
                if (errorEl) {
                    errorEl.textContent = error.message || 'Error al crear la cuenta. Intente con otro email.';
                    errorEl.classList.remove('hidden');
                }
            }
        });
    }

    // Call checkAuth on pages with the header
    checkAuth();
});

function checkAuth() {
    const user = JSON.parse(localStorage.getItem('user'));
    const userNameEl = document.getElementById('user-name');
    const userStatusEl = document.getElementById('user-status');
    const loginLink = document.querySelector('a[href="login.html"]');
    const registerLink = document.querySelector('a[href="registro.html"]');

    if (user) {
        if (userNameEl) userNameEl.textContent = user.name;
        if (userStatusEl) userStatusEl.textContent = 'Sesión Activa';
        if (loginLink) loginLink.style.display = 'none';
        if (registerLink) registerLink.style.display = 'none';

        const nav = document.querySelector('nav');
        if (nav) {
            // Add Profile link if it doesn't exist
            if (!document.getElementById('profile-link')) {
                const profileLink = document.createElement('a');
                profileLink.id = 'profile-link';
                profileLink.href = 'perfil.html';
                profileLink.className = 'flex items-center gap-3 px-3 py-2 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors';
                profileLink.innerHTML = '<span class="material-symbols-outlined">person</span><span>Mi Perfil</span>';

                // Insert before logout button if it exists, or at the end
                const logoutBtn = document.getElementById('logout-btn');
                if (logoutBtn) {
                    nav.insertBefore(profileLink, logoutBtn);
                } else {
                    nav.appendChild(profileLink);
                }
            }

            // Add Logout button if it doesn't exist
            if (!document.getElementById('logout-btn')) {
                const logoutBtn = document.createElement('a');
                logoutBtn.id = 'logout-btn';
                logoutBtn.href = '#';
                logoutBtn.className = 'flex items-center gap-3 px-3 py-2 rounded-lg text-red-600 hover:bg-red-50 transition-colors';
                logoutBtn.innerHTML = '<span class="material-symbols-outlined">logout</span><span>Cerrar Sesión</span>';
                logoutBtn.onclick = (e) => {
                    e.preventDefault();
                    localStorage.removeItem('user');
                    window.location.reload();
                };
                nav.appendChild(logoutBtn);
            }
        }
    }
}

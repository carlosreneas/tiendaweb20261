document.addEventListener('DOMContentLoaded', () => {
    // Check if user is logged in, if not redirect
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
        window.location.href = 'login.html';
        return;
    }
    loadUserProfile();
});

async function loadUserProfile() {
    const user = JSON.parse(localStorage.getItem('user'));
    try {
        const userData = await window.api.supabaseFetch(`cliente?email=eq.${user.email}`);
        if (userData && userData.length > 0) {
            const profile = userData[0];
            document.getElementById('prof-nombres').value = profile.nombres || '';
            document.getElementById('prof-apellidos').value = profile.apellidos || '';
            document.getElementById('prof-email').value = profile.email || '';
            document.getElementById('prof-telefono').value = profile.telefono || '';
            document.getElementById('prof-documento').value = profile.documento || '';
            document.getElementById('prof-direccion').value = profile.direccion || '';
        }
    } catch (error) {
        console.error('Error loading profile:', error);
        if (typeof Swal !== 'undefined') {
            Swal.fire('Error', 'No se pudo cargar la información del perfil', 'error');
        }
    }
}

document.getElementById('profile-form').addEventListener('submit', async (e) => {
    e.preventDefault();

    const nombres = document.getElementById('prof-nombres').value;
    const apellidos = document.getElementById('prof-apellidos').value;
    const telefono = document.getElementById('prof-telefono').value;
    const documento = document.getElementById('prof-documento').value;
    const direccion = document.getElementById('prof-direccion').value;

    try {
        // Show loading
        if (typeof Swal !== 'undefined') {
            Swal.fire({
                title: 'Sincronizando...',
                allowOutsideClick: false,
                didOpen: () => { Swal.showLoading(); }
            });
        }

        const email = document.getElementById('prof-email').value;

        // Perform update in Supabase
        await window.api.supabaseFetch(`cliente?email=eq.${email}`, {
            method: 'PATCH',
            body: {
                nombres,
                apellidos,
                telefono,
                documento,
                direccion
            }
        });

        // Update local storage name in case it changed
        const user = JSON.parse(localStorage.getItem('user'));
        user.name = nombres;
        localStorage.setItem('user', JSON.stringify(user));

        if (typeof Swal !== 'undefined') {
            Swal.fire({
                title: '¡Información Guardada!',
                text: 'Los datos de tu perfil y dirección se han actualizado.',
                icon: 'success',
                confirmButtonColor: '#135bec'
            }).then(() => {
                window.location.reload();
            });
        }

    } catch (error) {
        console.error('Update error:', error);
        if (typeof Swal !== 'undefined') {
            Swal.fire('Error', 'No se pudo guardar la información: ' + error.message, 'error');
        }
    }
});

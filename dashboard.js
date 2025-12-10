// Importar las funciones necesarias de Firebase
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";
import { getFirestore, collection, addDoc, getDocs, doc, setDoc, updateDoc, deleteDoc, query, where, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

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
const db = getFirestore(app);

// Variable global para almacenar todos los gustos
let allGustos = [];

// Obtener elementos del DOM
const userAvatar = document.getElementById('userAvatar');
const userName = document.getElementById('userName');
const welcomeName = document.getElementById('welcomeName');
const userAvatarDropdown = document.getElementById('userAvatarDropdown');
const userNameDropdown = document.getElementById('userNameDropdown');
const userEmailDropdown = document.getElementById('userEmailDropdown');
const logoutBtn = document.getElementById('logoutBtn');
const userProfileTrigger = document.getElementById('userProfileTrigger');
const userDropdownMenu = document.getElementById('userDropdownMenu');
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const sidebar = document.getElementById('sidebar');
const sidebarToggle = document.getElementById('sidebarToggle');

// Verificar el estado de autenticación
onAuthStateChanged(auth, (user) => {
    if (user) {
        // Usuario autenticado
        console.log('Usuario autenticado:', user);

        // Mostrar información del usuario
        displayUserInfo(user);

        // Guardar/actualizar información del usuario en Firestore
        initializeUserInDatabase(user);

        // Cargar gustos después de un pequeño delay
        setTimeout(() => {
            loadGustos();
        }, 500);
    } else {
        // Usuario no autenticado, redirigir al login
        console.log('Usuario no autenticado, redirigiendo...');
        window.location.href = 'index.html';
    }
});

// Función para mostrar la información del usuario
function displayUserInfo(user) {
    // Obtener el nombre del usuario
    const displayName = user.displayName || 'Usuario';
    const photoURL = user.photoURL || 'https://via.placeholder.com/40';
    const email = user.email || '';

    // Actualizar el DOM - Topbar
    userName.textContent = displayName;
    userAvatar.src = photoURL;
    userAvatar.alt = `Foto de ${displayName}`;

    // Actualizar el DOM - Welcome
    welcomeName.textContent = displayName;

    // Actualizar el DOM - Dropdown
    userAvatarDropdown.src = photoURL;
    userAvatarDropdown.alt = `Foto de ${displayName}`;
    userNameDropdown.textContent = displayName;
    userEmailDropdown.textContent = email;
}

// Función para cerrar sesión
async function logout() {
    try {
        await signOut(auth);
        console.log('Sesión cerrada exitosamente');
        window.location.href = 'index.html';
    } catch (error) {
        console.error('Error al cerrar sesión:', error);
        alert('Error al cerrar sesión. Por favor, intenta de nuevo.');
    }
}

// Event listener para el botón de logout
logoutBtn.addEventListener('click', (e) => {
    e.preventDefault();

    // Confirmar antes de cerrar sesión
    if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
        logout();
    }
});

// Toggle del dropdown de usuario
userProfileTrigger.addEventListener('click', (e) => {
    e.stopPropagation();
    userDropdownMenu.classList.toggle('show');
    userProfileTrigger.classList.toggle('active');
});

// Cerrar dropdown al hacer clic fuera
document.addEventListener('click', (e) => {
    if (!userProfileTrigger.contains(e.target) && !userDropdownMenu.contains(e.target)) {
        userDropdownMenu.classList.remove('show');
        userProfileTrigger.classList.remove('active');
    }
});

// Toggle del sidebar en móvil
if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => {
        sidebar.classList.toggle('show');
    });
}

if (sidebarToggle) {
    sidebarToggle.addEventListener('click', () => {
        sidebar.classList.toggle('show');
    });
}

// Cerrar sidebar al hacer clic en un enlace (móvil)
const navItems = document.querySelectorAll('.nav-item');
navItems.forEach(item => {
    item.addEventListener('click', (e) => {
        // Remover active de todos
        navItems.forEach(nav => nav.classList.remove('active'));
        // Agregar active al clickeado
        item.classList.add('active');

        // Cerrar sidebar en móvil
        if (window.innerWidth <= 1024) {
            sidebar.classList.remove('show');
        }

        // Actualizar título de la página
        const pageName = item.querySelector('span').textContent;
        document.getElementById('pageTitle').textContent = pageName;
    });
});

// ========== FIRESTORE DATABASE FUNCTIONS ==========

// Función para guardar datos del usuario en Firestore
async function saveUserData(userId, userData) {
    try {
        await setDoc(doc(db, "users", userId), {
            ...userData,
            updatedAt: serverTimestamp()
        }, { merge: true });
        console.log("Datos del usuario guardados exitosamente");
        return true;
    } catch (error) {
        console.error("Error al guardar datos del usuario:", error);
        return false;
    }
}

// Función para crear un nuevo documento en una colección
async function createDocument(collectionName, data) {
    try {
        const docRef = await addDoc(collection(db, collectionName), {
            ...data,
            createdAt: serverTimestamp()
        });
        console.log("Documento creado con ID:", docRef.id);
        return docRef.id;
    } catch (error) {
        console.error("Error al crear documento:", error);
        return null;
    }
}

// Función para leer todos los documentos de una colección
async function getDocuments(collectionName) {
    try {
        const querySnapshot = await getDocs(collection(db, collectionName));
        const documents = [];
        querySnapshot.forEach((doc) => {
            documents.push({
                id: doc.id,
                ...doc.data()
            });
        });
        console.log(`Se obtuvieron ${documents.length} documentos de ${collectionName}`);
        return documents;
    } catch (error) {
        console.error("Error al obtener documentos:", error);
        return [];
    }
}

// Función para actualizar un documento
async function updateDocument(collectionName, docId, newData) {
    try {
        await updateDoc(doc(db, collectionName, docId), {
            ...newData,
            updatedAt: serverTimestamp()
        });
        console.log("Documento actualizado exitosamente");
        return true;
    } catch (error) {
        console.error("Error al actualizar documento:", error);
        return false;
    }
}

// Función para eliminar un documento
async function deleteDocument(collectionName, docId) {
    try {
        await deleteDoc(doc(db, collectionName, docId));
        console.log("Documento eliminado exitosamente");
        return true;
    } catch (error) {
        console.error("Error al eliminar documento:", error);
        return false;
    }
}

// Ejemplo: Guardar información del usuario cuando inicia sesión
async function initializeUserInDatabase(user) {
    const userData = {
        displayName: user.displayName || 'Usuario',
        email: user.email,
        photoURL: user.photoURL || '',
        lastLogin: serverTimestamp()
    };

    await saveUserData(user.uid, userData);
}

// Exportar funciones para uso global (opcional)
window.firestoreDB = {
    saveUserData,
    createDocument,
    getDocuments,
    updateDocument,
    deleteDocument,
    db // Exportar la instancia de Firestore para uso avanzado
};

// ========== GUSTOS SYSTEM ==========

// Función para convertir imagen a Base64 y comprimir
async function convertImageToBase64(file) {
    return new Promise((resolve, reject) => {
        // Validar tamaño (máximo 1MB para Base64)
        if (file.size > 1 * 1024 * 1024) {
            reject(new Error('La imagen es muy grande. Máximo 1MB'));
            return;
        }

        const reader = new FileReader();

        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                // Crear canvas para comprimir
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;

                // Redimensionar si es muy grande (máximo 800px)
                const maxSize = 800;
                if (width > maxSize || height > maxSize) {
                    if (width > height) {
                        height = (height / width) * maxSize;
                        width = maxSize;
                    } else {
                        width = (width / height) * maxSize;
                        height = maxSize;
                    }
                }

                canvas.width = width;
                canvas.height = height;

                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);

                // Convertir a Base64 con compresión
                const base64 = canvas.toDataURL('image/jpeg', 0.7); // 70% calidad
                resolve(base64);
            };

            img.onerror = () => reject(new Error('Error al procesar la imagen'));
            img.src = e.target.result;
        };

        reader.onerror = () => reject(new Error('Error al leer el archivo'));
        reader.readAsDataURL(file);
    });
}

// Función para guardar gustos del usuario
async function saveGustos(event) {
    event.preventDefault();

    const form = document.getElementById('gustosForm');
    const saveBtn = document.getElementById('saveGustosBtn');

    if (!form || !saveBtn) return;

    // Obtener valores del formulario
    const pelicula = document.getElementById('pelicula').value.trim();
    const cancion = document.getElementById('cancion').value.trim();
    const carro = document.getElementById('carro').value.trim();
    const comida = document.getElementById('comida').value.trim();
    const salidas = document.getElementById('salidas').value.trim();

    if (!pelicula || !cancion || !carro || !comida || !salidas) {
        showNotification('Por favor completa todos los campos', 'warning');
        return;
    }

    // Deshabilitar botón mientras se guarda
    saveBtn.disabled = true;
    saveBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Guardando...';

    // Obtener archivo de imagen
    const imagenInput = document.getElementById('imagenFavorita');
    const imagenFile = imagenInput.files[0];

    let imagenBase64 = '';

    // Convertir imagen a Base64 si existe
    if (imagenFile) {
        try {
            saveBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Procesando imagen...';
            imagenBase64 = await convertImageToBase64(imagenFile);
        } catch (error) {
            showNotification(error.message || 'Error al procesar la imagen', 'danger');
            saveBtn.disabled = false;
            saveBtn.innerHTML = `
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="me-2" viewBox="0 0 16 16">
                    <path d="M2 1a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1H9.5a1 1 0 0 0-1 1v7.293l2.646-2.647a.5.5 0 0 1 .708.708l-3.5 3.5a.5.5 0 0 1-.708 0l-3.5-3.5a.5.5 0 1 1 .708-.708L7.5 9.293V2a2 2 0 0 1 2-2H14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2h2.5a.5.5 0 0 1 0 1z"/>
                </svg>
                Guardar Mis Gustos
            `;
            return;
        }
    }

    const gustosData = {
        Pelicula: pelicula,
        cancion: cancion,
        carro: carro,
        comida: comida,
        salidas: salidas,
        imagenFavorita: imagenBase64, // Base64 string o vacío
        userId: auth.currentUser.uid,
        userName: auth.currentUser.displayName || 'Usuario',
        userPhoto: auth.currentUser.photoURL || '',
        userEmail: auth.currentUser.email || ''
    };

    try {
        // Guardar en la colección "gustos"
        saveBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Guardando datos...';
        const docId = await createDocument('gustos', gustosData);

        if (docId) {
            // Limpiar formulario
            form.reset();
            document.getElementById('imagePreview').innerHTML = '';

            // Mostrar mensaje de éxito
            showNotification('¡Gustos guardados exitosamente!', 'success');

            // Recargar la lista de gustos
            loadGustos();
        } else {
            showNotification('Error al guardar los gustos', 'danger');
        }
    } catch (error) {
        console.error('Error al guardar gustos:', error);
        showNotification('Error al guardar los gustos', 'danger');
    }

    // Restaurar botón
    saveBtn.disabled = false;
    saveBtn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="me-2" viewBox="0 0 16 16">
            <path d="M2 1a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1H9.5a1 1 0 0 0-1 1v7.293l2.646-2.647a.5.5 0 0 1 .708.708l-3.5 3.5a.5.5 0 0 1-.708 0l-3.5-3.5a.5.5 0 1 1 .708-.708L7.5 9.293V2a2 2 0 0 1 2-2H14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2h2.5a.5.5 0 0 1 0 1z"/>
        </svg>
        Guardar Mis Gustos
    `;
}

// Función para cargar todos los gustos
// Función para cargar todos los gustos con DataTables
let gustosDataTable = null;

async function loadGustos() {
    const gustos = await getDocuments('gustos');

    // Guardar en variable global para búsqueda y edición
    allGustos = gustos;

    // Preparar datos para DataTables
    const tableData = gustos.map(gusto => {
        const createdDate = gusto.createdAt?.toDate?.();
        const dateStr = createdDate ? createdDate.toLocaleDateString('es-ES', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        }) : 'N/A';

        // Botones de acción
        const isOwner = auth.currentUser && gusto.userId === auth.currentUser.uid;
        const actionButtons = isOwner ? `
            <button class="btn btn-sm btn-primary me-1" onclick="editGusto('${gusto.id}')" title="Editar">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
                    <path d="M12.146.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1 0 .708l-10 10a.5.5 0 0 1-.168.11l-5 2a.5.5 0 0 1-.65-.65l2-5a.5.5 0 0 1 .11-.168zM11.207 2.5 13.5 4.793 14.793 3.5 12.5 1.207zm1.586 3L10.5 3.207 4 9.707V10h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.293zm-9.761 5.175-.106.106-1.528 3.821 3.821-1.528.106-.106A.5.5 0 0 1 5 12.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.468-.325"/>
                </svg>
            </button>
            <button class="btn btn-sm btn-danger" onclick="deleteGusto('${gusto.id}')" title="Eliminar">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
                    <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0z"/>
                    <path d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4zM2.5 3h11V2h-11z"/>
                </svg>
            </button>
        ` : '-';

        // Imagen
        const imageHtml = gusto.imagenFavorita ?
            `<img src="${gusto.imagenFavorita}" style="width: 50px; height: 50px; object-fit: cover; cursor: pointer;" 
                 class="rounded" onclick="window.open('${gusto.imagenFavorita}', '_blank')" title="Click para ampliar">` :
            '-';

        return [
            gusto.userName || 'Usuario',
            gusto.Pelicula || '-',
            gusto.cancion || '-',
            gusto.carro || '-',
            gusto.comida || '-',
            gusto.salidas || '-',
            imageHtml,
            dateStr,
            actionButtons
        ];
    });

    // Destruir DataTable existente si existe
    if (gustosDataTable) {
        gustosDataTable.destroy();
    }

    // Inicializar DataTable
    gustosDataTable = new DataTable('#gustosTable', {
        data: tableData,
        columns: [
            { title: 'Usuario' },
            { title: 'Película' },
            { title: 'Canción' },
            { title: 'Carro' },
            { title: 'Comida' },
            { title: 'Salidas' },
            { title: 'Imagen', orderable: false },
            { title: 'Fecha' },
            { title: 'Acciones', orderable: false }
        ],
        language: {
            "processing": "Procesando...",
            "lengthMenu": "Mostrar _MENU_ registros",
            "zeroRecords": "No se encontraron resultados",
            "emptyTable": "Ningún dato disponible en esta tabla",
            "info": "Mostrando registros del _START_ al _END_ de un total de _TOTAL_ registros",
            "infoEmpty": "Mostrando registros del 0 al 0 de un total de 0 registros",
            "infoFiltered": "(filtrado de un total de _MAX_ registros)",
            "search": "Buscar:",
            "loadingRecords": "Cargando...",
            "paginate": {
                "first": "Primero",
                "last": "Último",
                "next": "Siguiente",
                "previous": "Anterior"
            },
            "aria": {
                "sortAscending": ": Activar para ordenar la columna de manera ascendente",
                "sortDescending": ": Activar para ordenar la columna de manera descendente"
            }
        },
        pageLength: 10,
        order: [[7, 'desc']], // Ordenar por fecha descendente
        responsive: true
    });
}

// ========== EXPORTAR PDF ==========

// Función para exportar gustos a PDF
async function exportToPDF() {
    if (allGustos.length === 0) {
        showNotification('No hay gustos para exportar', 'warning');
        return;
    }

    const exportBtn = document.getElementById('exportPdfBtn');
    const originalHTML = exportBtn.innerHTML;
    exportBtn.disabled = true;
    exportBtn.innerHTML = '<span class="spinner-border spinner-border-sm"></span>';

    try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();

        // Título del documento
        doc.setFontSize(20);
        doc.setFont(undefined, 'bold');
        doc.text('Gustos de Usuarios', 105, 20, { align: 'center' });

        doc.setFontSize(10);
        doc.setFont(undefined, 'normal');
        doc.text(`Generado: ${new Date().toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })}`, 105, 28, { align: 'center' });

        let yPos = 40;
        const pageHeight = doc.internal.pageSize.height;
        const pageWidth = doc.internal.pageSize.width;
        const margin = 20;

        // Ordenar gustos por fecha (más recientes primero)
        const sortedGustos = [...allGustos].sort((a, b) => {
            const dateA = a.createdAt?.toDate?.() || new Date(0);
            const dateB = b.createdAt?.toDate?.() || new Date(0);
            return dateB - dateA;
        });

        for (let i = 0; i < sortedGustos.length; i++) {
            const gusto = sortedGustos[i];

            // Verificar si necesitamos nueva página
            if (yPos > pageHeight - 80) {
                doc.addPage();
                yPos = 20;
            }

            // Número y nombre del usuario
            doc.setFontSize(14);
            doc.setFont(undefined, 'bold');
            doc.setTextColor(0, 102, 204); // Azul
            doc.text(`${i + 1}. ${gusto.userName || 'Usuario'}`, margin, yPos);
            yPos += 8;

            // Fecha
            const createdDate = gusto.createdAt?.toDate?.();
            const dateStr = createdDate ? createdDate.toLocaleDateString('es-ES', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            }) : 'Fecha desconocida';
            doc.setFontSize(9);
            doc.setFont(undefined, 'italic');
            doc.setTextColor(100);
            doc.text(`Fecha: ${dateStr}`, margin, yPos);
            yPos += 7;
            doc.setTextColor(0);

            // Datos del gusto
            doc.setFontSize(10);
            doc.setFont(undefined, 'normal');

            doc.setFont(undefined, 'bold');
            doc.text('Pelicula:', margin + 5, yPos);
            doc.setFont(undefined, 'normal');
            doc.text(gusto.Pelicula || 'N/A', margin + 30, yPos);
            yPos += 5;

            doc.setFont(undefined, 'bold');
            doc.text('Cancion:', margin + 5, yPos);
            doc.setFont(undefined, 'normal');
            doc.text(gusto.cancion || 'N/A', margin + 30, yPos);
            yPos += 5;

            doc.setFont(undefined, 'bold');
            doc.text('Carro:', margin + 5, yPos);
            doc.setFont(undefined, 'normal');
            doc.text(gusto.carro || 'N/A', margin + 30, yPos);
            yPos += 5;

            doc.setFont(undefined, 'bold');
            doc.text('Comida:', margin + 5, yPos);
            doc.setFont(undefined, 'normal');
            doc.text(gusto.comida || 'N/A', margin + 30, yPos);
            yPos += 5;

            doc.setFont(undefined, 'bold');
            doc.text('Salidas:', margin + 5, yPos);
            doc.setFont(undefined, 'normal');
            doc.text(gusto.salidas || 'N/A', margin + 30, yPos);
            yPos += 8;

            // Agregar imagen si existe
            if (gusto.imagenFavorita) {
                try {
                    // Verificar si hay espacio para la imagen
                    if (yPos > pageHeight - 60) {
                        doc.addPage();
                        yPos = 20;
                    }

                    doc.setFont(undefined, 'bold');
                    doc.setFontSize(9);
                    doc.text('Imagen Favorita:', margin + 5, yPos);
                    yPos += 5;

                    // Agregar imagen (40x40 puntos)
                    doc.addImage(gusto.imagenFavorita, 'JPEG', margin + 5, yPos, 40, 40);
                    yPos += 45;
                } catch (error) {
                    console.error('Error al agregar imagen:', error);
                }
            }

            // Línea separadora
            doc.setDrawColor(200, 200, 200);
            doc.setLineWidth(0.5);
            doc.line(margin, yPos, pageWidth - margin, yPos);
            yPos += 10;
        }

        // Pie de página en la última página
        const totalPages = doc.internal.pages.length - 1;
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(`Total de gustos: ${sortedGustos.length}`, margin, pageHeight - 10);
        doc.text(`Paginas: ${totalPages}`, pageWidth - margin - 20, pageHeight - 10);

        // Guardar PDF
        const fileName = `gustos_${new Date().getTime()}.pdf`;
        doc.save(fileName);
        showNotification('PDF generado exitosamente', 'success');

    } catch (error) {
        console.error('Error al generar PDF:', error);
        showNotification('Error al generar PDF: ' + error.message, 'danger');
    }

    // Restaurar botón
    exportBtn.disabled = false;
    exportBtn.innerHTML = originalHTML;
}

// Función para exportar gustos a Excel
async function exportToExcel() {
    if (allGustos.length === 0) {
        showNotification('No hay gustos para exportar', 'warning');
        return;
    }

    const exportBtn = document.getElementById('exportExcelBtn');
    const originalHTML = exportBtn.innerHTML;
    exportBtn.disabled = true;
    exportBtn.innerHTML = '<span class="spinner-border spinner-border-sm"></span>';

    try {
        // Ordenar gustos por fecha (más recientes primero)
        const sortedGustos = [...allGustos].sort((a, b) => {
            const dateA = a.createdAt?.toDate?.() || new Date(0);
            const dateB = b.createdAt?.toDate?.() || new Date(0);
            return dateB - dateA;
        });

        // Preparar datos para Excel
        const excelData = sortedGustos.map((gusto, index) => {
            const createdDate = gusto.createdAt?.toDate?.();
            const dateStr = createdDate ? createdDate.toLocaleDateString('es-ES', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit'
            }) : 'N/A';

            return {
                '#': index + 1,
                'Usuario': gusto.userName || 'Usuario',
                'Email': gusto.userEmail || 'N/A',
                'Fecha': dateStr,
                'Película': gusto.Pelicula || 'N/A',
                'Canción': gusto.cancion || 'N/A',
                'Carro': gusto.carro || 'N/A',
                'Comida': gusto.comida || 'N/A',
                'Salidas': gusto.salidas || 'N/A',
                'Tiene Imagen': gusto.imagenFavorita ? 'Sí' : 'No'
            };
        });

        // Crear libro de trabajo
        const wb = XLSX.utils.book_new();

        // Crear hoja de cálculo
        const ws = XLSX.utils.json_to_sheet(excelData);

        // Ajustar ancho de columnas
        const colWidths = [
            { wch: 5 },  // #
            { wch: 20 }, // Usuario
            { wch: 25 }, // Email
            { wch: 12 }, // Fecha
            { wch: 25 }, // Película
            { wch: 25 }, // Canción
            { wch: 20 }, // Carro
            { wch: 20 }, // Comida
            { wch: 20 }, // Salidas
            { wch: 12 }  // Tiene Imagen
        ];
        ws['!cols'] = colWidths;

        // Agregar hoja al libro
        XLSX.utils.book_append_sheet(wb, ws, 'Gustos');

        // Generar archivo Excel
        const fileName = `gustos_${new Date().getTime()}.xlsx`;
        XLSX.writeFile(wb, fileName);

        showNotification('Excel generado exitosamente', 'success');

    } catch (error) {
        console.error('Error al generar Excel:', error);
        showNotification('Error al generar Excel: ' + error.message, 'danger');
    }

    // Restaurar botón
    exportBtn.disabled = false;
    exportBtn.innerHTML = originalHTML;
}

// Función para eliminar un gusto
window.deleteGusto = async function (gustoId) {
    if (!confirm('¿Estás seguro de que deseas eliminar estos gustos?')) {
        return;
    }

    const success = await deleteDocument('gustos', gustoId);

    if (success) {
        showNotification('Gustos eliminados exitosamente', 'success');
        loadGustos();
    } else {
        showNotification('Error al eliminar los gustos', 'danger');
    }
};

// ========== FUNCIONES DE EDICIÓN ==========

// Función para editar un gusto
window.editGusto = async function (gustoId) {
    // Buscar el gusto en la lista
    const gusto = allGustos.find(g => g.id === gustoId);

    if (!gusto) {
        showNotification('No se encontró el gusto', 'danger');
        return;
    }

    // Verificar que sea el dueño
    if (gusto.userId !== auth.currentUser.uid) {
        showNotification('No tienes permiso para editar este gusto', 'warning');
        return;
    }

    // Llenar el formulario del modal
    document.getElementById('editGustoId').value = gustoId;
    document.getElementById('editPelicula').value = gusto.Pelicula || '';
    document.getElementById('editCancion').value = gusto.cancion || '';
    document.getElementById('editCarro').value = gusto.carro || '';
    document.getElementById('editComida').value = gusto.comida || '';
    document.getElementById('editSalidas').value = gusto.salidas || '';
    document.getElementById('currentImageURL').value = gusto.imagenFavorita || '';

    // Mostrar imagen actual si existe
    const editImagePreview = document.getElementById('editImagePreview');
    if (gusto.imagenFavorita) {
        editImagePreview.innerHTML = `
            <div class="mt-2">
                <small class="text-muted d-block">Imagen actual:</small>
                <img src="${gusto.imagenFavorita}" class="img-thumbnail mt-1" style="max-height: 150px;">
            </div>
        `;
    } else {
        editImagePreview.innerHTML = '';
    }

    // Mostrar el modal
    const modal = new bootstrap.Modal(document.getElementById('editGustosModal'));
    modal.show();
};

// Función para actualizar un gusto
async function updateGusto() {
    const gustoId = document.getElementById('editGustoId').value;
    const pelicula = document.getElementById('editPelicula').value.trim();
    const cancion = document.getElementById('editCancion').value.trim();
    const carro = document.getElementById('editCarro').value.trim();
    const comida = document.getElementById('editComida').value.trim();
    const salidas = document.getElementById('editSalidas').value.trim();

    if (!pelicula || !cancion || !carro || !comida || !salidas) {
        showNotification('Por favor completa todos los campos', 'warning');
        return;
    }

    const updateBtn = document.getElementById('updateGustosBtn');
    updateBtn.disabled = true;
    updateBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Actualizando...';

    // Obtener archivo de imagen nueva (si existe)
    const imagenInput = document.getElementById('editImagenFavorita');
    const imagenFile = imagenInput.files[0];
    const currentImageURL = document.getElementById('currentImageURL').value;

    let imagenBase64 = currentImageURL; // Mantener la imagen actual por defecto

    // Si hay una nueva imagen, convertirla a Base64
    if (imagenFile) {
        try {
            updateBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Procesando imagen...';
            imagenBase64 = await convertImageToBase64(imagenFile);
        } catch (error) {
            showNotification(error.message || 'Error al procesar la imagen', 'danger');
            updateBtn.disabled = false;
            updateBtn.innerHTML = `
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="me-2" viewBox="0 0 16 16">
                    <path d="M12.146.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1 0 .708l-10 10a.5.5 0 0 1-.168.11l-5 2a.5.5 0 0 1-.65-.65l2-5a.5.5 0 0 1 .11-.168zM11.207 2.5 13.5 4.793 14.793 3.5 12.5 1.207zm1.586 3L10.5 3.207 4 9.707V10h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.293zm-9.761 5.175-.106.106-1.528 3.821 3.821-1.528.106-.106A.5.5 0 0 1 5 12.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.468-.325"/>
                </svg>
                Actualizar Gustos
            `;
            return;
        }
    }

    const updatedData = {
        Pelicula: pelicula,
        cancion: cancion,
        carro: carro,
        comida: comida,
        salidas: salidas,
        imagenFavorita: imagenBase64 // Incluir imagen Base64 (nueva o existente)
    };

    const success = await updateDocument('gustos', gustoId, updatedData);

    if (success) {
        showNotification('¡Gustos actualizados exitosamente!', 'success');

        // Cerrar el modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('editGustosModal'));
        modal.hide();

        // Recargar la lista
        loadGustos();
    } else {
        showNotification('Error al actualizar los gustos', 'danger');
    }

    // Restaurar botón
    updateBtn.disabled = false;
    updateBtn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="me-2" viewBox="0 0 16 16">
            <path d="M12.146.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1 0 .708l-10 10a.5.5 0 0 1-.168.11l-5 2a.5.5 0 0 1-.65-.65l2-5a.5.5 0 0 1 .11-.168zM11.207 2.5 13.5 4.793 14.793 3.5 12.5 1.207zm1.586 3L10.5 3.207 4 9.707V10h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.293zm-9.761 5.175-.106.106-1.528 3.821 3.821-1.528.106-.106A.5.5 0 0 1 5 12.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.468-.325"/>
        </svg>
        Actualizar Gustos
    `;
}



// ========== FUNCIONES AUXILIARES ==========

// Función para escapar HTML (prevenir XSS)
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Función para mostrar notificaciones
function showNotification(message, type = 'info') {
    // Crear elemento de notificación
    const notification = document.createElement('div');
    notification.className = `alert alert-${type} alert-dismissible fade show position-fixed top-0 start-50 translate-middle-x mt-3`;
    notification.style.zIndex = '9999';
    notification.style.minWidth = '300px';
    notification.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;

    document.body.appendChild(notification);

    // Auto-eliminar después de 3 segundos
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// ========== EVENT LISTENERS ==========

// Event listeners para el sistema de gustos
document.addEventListener('DOMContentLoaded', () => {
    const gustosForm = document.getElementById('gustosForm');
    const refreshGustosBtn = document.getElementById('refreshGustosBtn');
    const updateGustosBtn = document.getElementById('updateGustosBtn');

    if (gustosForm) {
        gustosForm.addEventListener('submit', saveGustos);
    }

    if (refreshGustosBtn) {
        refreshGustosBtn.addEventListener('click', loadGustos);
    }

    // Actualizar gustos
    if (updateGustosBtn) {
        updateGustosBtn.addEventListener('click', updateGusto);
    }

    // Exportar PDF
    const exportPdfBtn = document.getElementById('exportPdfBtn');
    if (exportPdfBtn) {
        exportPdfBtn.addEventListener('click', exportToPDF);
    }

    // Exportar Excel
    const exportExcelBtn = document.getElementById('exportExcelBtn');
    if (exportExcelBtn) {
        exportExcelBtn.addEventListener('click', exportToExcel);
    }

    // Preview de imagen en formulario de creación
    const imagenInput = document.getElementById('imagenFavorita');
    const imagePreview = document.getElementById('imagePreview');

    if (imagenInput && imagePreview) {
        imagenInput.addEventListener('change', (e) => {
            const file = e.target.files[0];

            if (file) {
                // Validar tamaño
                if (file.size > 5 * 1024 * 1024) {
                    showNotification('La imagen es muy grande. Máximo 5MB', 'warning');
                    imagenInput.value = '';
                    imagePreview.innerHTML = '';
                    return;
                }

                const reader = new FileReader();
                reader.onload = (e) => {
                    imagePreview.innerHTML = `
                        <img src="${e.target.result}" class="img-thumbnail" style="max-height: 150px;">
                        <p class="small text-muted mt-1">${file.name} (${(file.size / 1024).toFixed(2)} KB)</p>
                    `;
                };
                reader.readAsDataURL(file);
            } else {
                imagePreview.innerHTML = '';
            }
        });
    }

    // Preview de imagen en formulario de edición
    const editImagenInput = document.getElementById('editImagenFavorita');
    const editImagePreview = document.getElementById('editImagePreview');

    if (editImagenInput && editImagePreview) {
        editImagenInput.addEventListener('change', (e) => {
            const file = e.target.files[0];

            if (file) {
                // Validar tamaño
                if (file.size > 5 * 1024 * 1024) {
                    showNotification('La imagen es muy grande. Máximo 5MB', 'warning');
                    editImagenInput.value = '';
                    // Restaurar preview de imagen actual
                    const currentImageURL = document.getElementById('currentImageURL').value;
                    if (currentImageURL) {
                        editImagePreview.innerHTML = `
                            <div class="mt-2">
                                <small class="text-muted d-block">Imagen actual:</small>
                                <img src="${currentImageURL}" class="img-thumbnail mt-1" style="max-height: 150px;">
                            </div>
                        `;
                    } else {
                        editImagePreview.innerHTML = '';
                    }
                    return;
                }

                const reader = new FileReader();
                reader.onload = (e) => {
                    editImagePreview.innerHTML = `
                        <div class="mt-2">
                            <small class="text-success d-block">Nueva imagen:</small>
                            <img src="${e.target.result}" class="img-thumbnail mt-1" style="max-height: 150px;">
                            <p class="small text-muted mt-1">${file.name} (${(file.size / 1024).toFixed(2)} KB)</p>
                        </div>
                    `;
                };
                reader.readAsDataURL(file);
            } else {
                // Restaurar preview de imagen actual
                const currentImageURL = document.getElementById('currentImageURL').value;
                if (currentImageURL) {
                    editImagePreview.innerHTML = `
                        <div class="mt-2">
                            <small class="text-muted d-block">Imagen actual:</small>
                            <img src="${currentImageURL}" class="img-thumbnail mt-1" style="max-height: 150px;">
                        </div>
                    `;
                } else {
                    editImagePreview.innerHTML = '';
                }
            }
        });
    }
});

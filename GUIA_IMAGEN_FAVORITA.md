# 📸 Agregar Imagen Favorita al Formulario de Gustos

## 🎯 Objetivo
Agregar un campo para subir una imagen favorita en el formulario de gustos y guardarla en Firebase Storage.

---

## 📋 Pasos para Implementar

### **Paso 1: Habilitar Firebase Storage en Firebase Console**

1. Ve a https://console.firebase.google.com/
2. Selecciona tu proyecto **"cecytoos"**
3. En el menú lateral, busca **"Storage"**
4. Haz clic en **"Comenzar"** o **"Get Started"**
5. Selecciona **"Modo de producción"**
6. Elige la ubicación (usa **us-central1** o la más cercana)
7. Haz clic en **"Listo"**

### **Paso 2: Configurar Reglas de Seguridad de Storage**

1. En Storage, ve a la pestaña **"Reglas"** (Rules)
2. Reemplaza el contenido con estas reglas:

```javascript
rules_version = '2';

service firebase.storage {
  match /b/{bucket}/o {
    // Carpeta de imágenes de gustos
    match /gustos/{userId}/{imageName} {
      // Permitir lectura a todos los usuarios autenticados
      allow read: if request.auth != null;
      
      // Permitir escritura solo al dueño
      allow write: if request.auth != null && 
                      request.auth.uid == userId &&
                      request.resource.size < 5 * 1024 * 1024 && // Máximo 5MB
                      request.resource.contentType.matches('image/.*'); // Solo imágenes
    }
  }
}
```

3. Haz clic en **"Publicar"**

---

## 🔧 Cambios en el Código

### **1. Actualizar dashboard.html**

Agregar campo de imagen en el formulario (después del campo "salidas"):

```html
<div class="mb-3">
    <label for="imagenFavorita" class="form-label">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="me-2" viewBox="0 0 16 16">
            <path d="M6.002 5.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0"/>
            <path d="M2.002 1a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V3a2 2 0 0 0-2-2zm12 1a1 1 0 0 1 1 1v6.5l-3.777-1.947a.5.5 0 0 0-.577.093l-3.71 3.71-2.66-1.772a.5.5 0 0 0-.63.062L1.002 12V3a1 1 0 0 1 1-1z"/>
        </svg>
        Imagen Favorita
    </label>
    <input type="file" class="form-control" id="imagenFavorita" accept="image/*">
    <small class="text-muted">Opcional - Máximo 5MB</small>
    <div id="imagePreview" class="mt-2"></div>
</div>
```

### **2. Actualizar dashboard.js**

Importar Firebase Storage al inicio:

```javascript
import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-storage.js";
```

Inicializar Storage después de Firestore:

```javascript
const storage = getStorage(app);
```

Agregar función para subir imagen:

```javascript
// Función para subir imagen a Storage
async function uploadImage(file, userId) {
    try {
        const timestamp = Date.now();
        const fileName = `${timestamp}_${file.name}`;
        const storageRef = ref(storage, `gustos/${userId}/${fileName}`);
        
        await uploadBytes(storageRef, file);
        const downloadURL = await getDownloadURL(storageRef);
        
        return downloadURL;
    } catch (error) {
        console.error('Error al subir imagen:', error);
        return null;
    }
}
```

Modificar función `saveGustos` para incluir imagen:

```javascript
// Obtener archivo de imagen
const imagenInput = document.getElementById('imagenFavorita');
const imagenFile = imagenInput.files[0];

let imagenURL = '';

// Subir imagen si existe
if (imagenFile) {
    saveBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Subiendo imagen...';
    imagenURL = await uploadImage(imagenFile, auth.currentUser.uid);
    
    if (!imagenURL) {
        showNotification('Error al subir la imagen', 'danger');
        saveBtn.disabled = false;
        return;
    }
}

const gustosData = {
    Pelicula: pelicula,
    cancion: cancion,
    carro: carro,
    comida: comida,
    salidas: salidas,
    imagenFavorita: imagenURL, // Agregar URL de imagen
    userId: auth.currentUser.uid,
    userName: auth.currentUser.displayName || 'Usuario',
    userPhoto: auth.currentUser.photoURL || '',
    userEmail: auth.currentUser.email || ''
};
```

Mostrar imagen en las tarjetas:

```javascript
// Dentro de loadGustos, agregar después de "Salidas":
${gusto.imagenFavorita ? `
    <div class="col-12">
        <div class="p-2 bg-light rounded">
            <small class="text-muted d-flex align-items-center mb-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" class="me-1" viewBox="0 0 16 16">
                    <path d="M6.002 5.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0"/>
                    <path d="M2.002 1a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V3a2 2 0 0 0-2-2zm12 1a1 1 0 0 1 1 1v6.5l-3.777-1.947a.5.5 0 0 0-.577.093l-3.71 3.71-2.66-1.772a.5.5 0 0 0-.63.062L1.002 12V3a1 1 0 0 1 1-1z"/>
                </svg>
                Imagen Favorita
            </small>
            <img src="${gusto.imagenFavorita}" class="img-fluid rounded" alt="Imagen favorita" style="max-height: 200px; object-fit: cover;">
        </div>
    </div>
` : ''}
```

---

## 📊 Estructura de Datos Actualizada

```javascript
{
  id: "auto-generado",
  Pelicula: "El Padrino",
  cancion: "Bohemian Rhapsody",
  carro: "Tesla Model S",
  comida: "Pizza",
  salidas: "Playa",
  imagenFavorita: "https://firebasestorage.googleapis.com/...", // NUEVO
  userId: "uid-del-usuario",
  userName: "Juan Pérez",
  userPhoto: "https://...",
  userEmail: "juan@email.com",
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

---

## ⚠️ Consideraciones Importantes

1. **Tamaño máximo**: 5MB por imagen
2. **Formatos aceptados**: JPG, PNG, GIF, WebP
3. **Almacenamiento**: Firebase Storage tiene límite gratuito de 5GB
4. **Seguridad**: Solo el dueño puede subir imágenes a su carpeta
5. **Opcional**: El campo de imagen es opcional, no es requerido

---

## 🎨 Vista Previa de Imagen

Agregar preview antes de subir:

```javascript
// Event listener para preview de imagen
document.getElementById('imagenFavorita').addEventListener('change', (e) => {
    const file = e.target.files[0];
    const preview = document.getElementById('imagePreview');
    
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            preview.innerHTML = `
                <img src="${e.target.result}" class="img-thumbnail" style="max-height: 150px;">
                <p class="small text-muted mt-1">${file.name} (${(file.size / 1024).toFixed(2)} KB)</p>
            `;
        };
        reader.readAsDataURL(file);
    } else {
        preview.innerHTML = '';
    }
});
```

---

¿Quieres que implemente todo esto automáticamente en tu código? 🚀

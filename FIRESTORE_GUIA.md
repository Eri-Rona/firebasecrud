# 🔥 Guía de Firebase Firestore

## 📋 Configuración Completada

Ya tienes **Firebase Firestore** integrado en tu dashboard. Aquí está lo que se ha configurado:

### ✅ Archivos Modificados

1. **dashboard.js** - Ahora incluye:
   - Importación de Firestore SDK
   - Inicialización de la base de datos
   - Funciones CRUD (Crear, Leer, Actualizar, Eliminar)
   - Guardado automático de información del usuario al iniciar sesión

2. **firestore.rules** - Reglas de seguridad para tu base de datos

---

## 🔐 Paso 1: Actualizar las Reglas de Seguridad en Firebase Console

Las reglas que te dieron al principio bloquean TODAS las lecturas y escrituras. Necesitas actualizarlas:

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Selecciona tu proyecto: **cecytoos**
3. En el menú lateral, ve a **Firestore Database**
4. Haz clic en la pestaña **Reglas** (Rules)
5. Copia y pega el contenido del archivo `firestore.rules` que creé
6. Haz clic en **Publicar** (Publish)

### Reglas Actualizadas:

```javascript
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    
    // Regla para la colección de usuarios
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Regla para otras colecciones
    match /{collection}/{document=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
  }
}
```

**Estas reglas permiten:**
- ✅ Lectura y escritura solo para usuarios autenticados
- ✅ Los usuarios solo pueden modificar sus propios datos en la colección `users`
- ✅ Protección básica contra acceso no autorizado

---

## 📚 Funciones Disponibles

Ahora tienes acceso a estas funciones en tu dashboard:

### 1. **Guardar/Actualizar Datos de Usuario**
```javascript
// Se ejecuta automáticamente cuando el usuario inicia sesión
// Guarda: displayName, email, photoURL, lastLogin
```

### 2. **Crear un Documento**
```javascript
// Ejemplo: Crear una publicación
const postId = await window.firestoreDB.createDocument('posts', {
    title: 'Mi primera publicación',
    content: 'Contenido de la publicación',
    userId: auth.currentUser.uid,
    likes: 0
});
```

### 3. **Leer Documentos**
```javascript
// Ejemplo: Obtener todas las publicaciones
const posts = await window.firestoreDB.getDocuments('posts');
console.log(posts);
```

### 4. **Actualizar un Documento**
```javascript
// Ejemplo: Actualizar una publicación
await window.firestoreDB.updateDocument('posts', postId, {
    title: 'Título actualizado',
    content: 'Contenido actualizado'
});
```

### 5. **Eliminar un Documento**
```javascript
// Ejemplo: Eliminar una publicación
await window.firestoreDB.deleteDocument('posts', postId);
```

---

## 🎯 Ejemplo Práctico: Sistema de Notas

Aquí tienes un ejemplo completo de cómo crear un sistema de notas:

### HTML (Agregar al dashboard.html)

```html
<!-- Agregar dentro de .page-content -->
<div class="container-fluid mt-4">
    <div class="row">
        <div class="col-md-6">
            <div class="card">
                <div class="card-header">
                    <h5>Crear Nueva Nota</h5>
                </div>
                <div class="card-body">
                    <input type="text" id="noteTitle" class="form-control mb-2" placeholder="Título">
                    <textarea id="noteContent" class="form-control mb-2" rows="3" placeholder="Contenido"></textarea>
                    <button id="saveNoteBtn" class="btn btn-primary">Guardar Nota</button>
                </div>
            </div>
        </div>
        <div class="col-md-6">
            <div class="card">
                <div class="card-header">
                    <h5>Mis Notas</h5>
                </div>
                <div class="card-body" id="notesList">
                    <!-- Las notas aparecerán aquí -->
                </div>
            </div>
        </div>
    </div>
</div>
```

### JavaScript (Agregar al dashboard.js)

```javascript
// Función para guardar una nota
async function saveNote() {
    const title = document.getElementById('noteTitle').value;
    const content = document.getElementById('noteContent').value;
    
    if (!title || !content) {
        alert('Por favor completa todos los campos');
        return;
    }
    
    const noteData = {
        title: title,
        content: content,
        userId: auth.currentUser.uid,
        userName: auth.currentUser.displayName
    };
    
    const noteId = await window.firestoreDB.createDocument('notes', noteData);
    
    if (noteId) {
        alert('Nota guardada exitosamente');
        document.getElementById('noteTitle').value = '';
        document.getElementById('noteContent').value = '';
        loadNotes(); // Recargar las notas
    }
}

// Función para cargar todas las notas
async function loadNotes() {
    const notes = await window.firestoreDB.getDocuments('notes');
    const notesList = document.getElementById('notesList');
    
    if (notes.length === 0) {
        notesList.innerHTML = '<p class="text-muted">No hay notas todavía</p>';
        return;
    }
    
    notesList.innerHTML = notes.map(note => `
        <div class="card mb-2">
            <div class="card-body">
                <h6>${note.title}</h6>
                <p>${note.content}</p>
                <small class="text-muted">Por: ${note.userName}</small>
                <button onclick="deleteNote('${note.id}')" class="btn btn-sm btn-danger float-end">
                    Eliminar
                </button>
            </div>
        </div>
    `).join('');
}

// Función para eliminar una nota
async function deleteNote(noteId) {
    if (confirm('¿Estás seguro de eliminar esta nota?')) {
        await window.firestoreDB.deleteDocument('notes', noteId);
        loadNotes();
    }
}

// Event listeners
document.getElementById('saveNoteBtn')?.addEventListener('click', saveNote);

// Cargar notas cuando el usuario inicia sesión
onAuthStateChanged(auth, (user) => {
    if (user) {
        loadNotes();
    }
});
```

---

## 🔍 Verificar que Funciona

1. **Abre la consola del navegador** (F12)
2. Inicia sesión en tu aplicación
3. Deberías ver en la consola:
   - "Usuario autenticado: ..."
   - "Datos del usuario guardados exitosamente"
4. Ve a Firebase Console → Firestore Database
5. Deberías ver una colección llamada `users` con tu información

---

## 🚀 Próximos Pasos

Ahora puedes:

1. ✅ Crear colecciones para tus datos (posts, comentarios, productos, etc.)
2. ✅ Usar las funciones CRUD desde la consola del navegador
3. ✅ Construir interfaces para interactuar con la base de datos
4. ✅ Implementar búsquedas y filtros avanzados

---

## 📖 Recursos Adicionales

- [Documentación de Firestore](https://firebase.google.com/docs/firestore)
- [Guía de Seguridad](https://firebase.google.com/docs/firestore/security/get-started)
- [Consultas en Firestore](https://firebase.google.com/docs/firestore/query-data/queries)

---

## ⚠️ Importante

- Las reglas de seguridad son CRÍTICAS para proteger tus datos
- Nunca uses `allow read, write: if true;` en producción
- Siempre valida los datos antes de guardarlos
- Usa `serverTimestamp()` para fechas precisas

# 📋 Formulario de Gustos - Guía de Uso

## ✅ ¿Qué se ha creado?

He creado un **formulario completo de gustos** que guarda la información en Firebase Firestore en la colección `gustos`.

### Campos del Formulario:
1. 🎬 **Película Favorita**
2. 🎵 **Canción Favorita**
3. 🚗 **Carro Favorito**
4. 🍕 **Comida Favorita**
5. 🏖️ **Tipo de Salidas Favoritas**

---

## 🔥 IMPORTANTE: Actualizar Reglas de Firestore

**Debes actualizar las reglas de seguridad en Firebase Console:**

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Proyecto: **cecytoos**
3. **Firestore Database** → **Reglas**
4. Reemplaza con:

\`\`\`javascript
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    
    // Colección de usuarios
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Colección de gustos
    match /gustos/{gustoId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null && 
                               resource.data.userId == request.auth.uid;
    }
    
    // Otras colecciones
    match /{collection}/{document=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
  }
}
\`\`\`

5. Haz clic en **Publicar**

---

## 🎯 Cómo Funciona

### 1. **Llenar el Formulario**
- Inicia sesión en tu aplicación
- Verás el formulario "Mis Gustos Personales" a la izquierda
- Completa todos los campos
- Haz clic en "Guardar Mis Gustos"

### 2. **Ver Gustos Guardados**
- En el panel derecho verás "Gustos de Todos los Usuarios"
- Se muestran todos los gustos guardados por todos los usuarios
- Cada tarjeta muestra:
  - Foto y nombre del usuario
  - Fecha de creación
  - Todos los campos de gustos
  - Botón de eliminar (solo para tus propios gustos)

### 3. **Eliminar Gustos**
- Solo puedes eliminar tus propios gustos
- Haz clic en el botón de eliminar (ícono de basura)
- Confirma la eliminación

---

## 📊 Estructura de Datos en Firestore

Cada documento en la colección `gustos` tiene esta estructura:

\`\`\`javascript
{
  Pelicula: "El Padrino",
  cancion: "Bohemian Rhapsody",
  carro: "Tesla Model S",
  comida: "Pizza",
  salidas: "Cine",
  userId: "uid-del-usuario",
  userName: "Nombre del Usuario",
  userPhoto: "https://...",
  userEmail: "usuario@email.com",
  createdAt: Timestamp
}
\`\`\`

---

## 🎨 Características

✅ **Formulario con validación** - Todos los campos son requeridos
✅ **Guardado automático** - Los datos se guardan en Firestore
✅ **Visualización en tiempo real** - Ver gustos de todos los usuarios
✅ **Eliminación segura** - Solo puedes eliminar tus propios gustos
✅ **Notificaciones** - Mensajes de éxito/error
✅ **Diseño responsivo** - Funciona en móvil y desktop
✅ **Seguridad XSS** - Protección contra ataques
✅ **Iconos visuales** - Cada campo tiene su ícono

---

## 🧪 Prueba la Aplicación

1. Abre `dashboard.html` en tu navegador
2. Inicia sesión con Google
3. Llena el formulario de gustos
4. Haz clic en "Guardar Mis Gustos"
5. Verifica que aparezca en el panel derecho
6. Ve a Firebase Console → Firestore Database
7. Deberías ver la colección `gustos` con tu documento

---

## 🔧 Funciones JavaScript Disponibles

Todas las funciones están en `dashboard.js`:

- `saveGustos()` - Guardar gustos del usuario
- `loadGustos()` - Cargar todos los gustos
- `deleteGusto(id)` - Eliminar un gusto
- `showNotification(message, type)` - Mostrar notificaciones
- `escapeHtml(text)` - Prevenir XSS

---

## 📝 Notas Importantes

1. **Los campos deben coincidir** con los que viste en Firebase Console:
   - `Pelicula` (con mayúscula inicial)
   - `cancion`, `carro`, `comida`, `salidas` (minúsculas)

2. **Reglas de seguridad**: Sin las reglas actualizadas, no podrás guardar datos

3. **Autenticación requerida**: Solo usuarios autenticados pueden ver y guardar gustos

4. **Eliminación**: Solo puedes eliminar tus propios gustos

---

¡Listo para usar! 🚀

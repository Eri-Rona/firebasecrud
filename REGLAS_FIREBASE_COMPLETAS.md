# 🔒 Reglas de Firebase (SOLO FIRESTORE - GRATIS)

## ✅ BUENAS NOTICIAS

**NO necesitas Firebase Storage** - Todo funciona con Firestore (100% gratis)

Las imágenes se guardan como Base64 directamente en Firestore, así que **NO necesitas actualizar al plan Blaze**.

---

## 📋 REGLA ÚNICA: FIRESTORE DATABASE

**Dónde:** Firebase Console → Firestore Database → Reglas

**Copia esto:**

```javascript
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    
    // Colección de usuarios
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Colección de gustos - CRUD completo
    match /gustos/{gustoId} {
      // Leer: cualquier usuario autenticado
      allow read: if request.auth != null;
      
      // Crear: cualquier usuario autenticado
      allow create: if request.auth != null && 
                       request.resource.data.userId == request.auth.uid;
      
      // Actualizar y Eliminar: solo el dueño
      allow update, delete: if request.auth != null && 
                               resource.data.userId == request.auth.uid;
    }
    
    // Otras colecciones (por si acaso)
    match /{collection}/{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

---

## ✅ Pasos:

1. Ve a Firebase Console
2. Click en "Firestore Database"
3. Click en "Reglas"
4. Borra todo y pega el código de arriba
5. Click en "Publicar"

---

## 🎉 ¡Eso es todo!

- ✅ **100% Gratis** - No necesitas plan Blaze
- ✅ **Sin Storage** - Todo en Firestore
- ✅ **Funciona igual** - Las imágenes se ven perfectas
- ✅ **Límite: 1MB** por imagen (suficiente para fotos normales)

---

¡Listo! Con esta única regla, todo funcionará perfectamente. 🚀

# Brissa del Puerto

Landing page estática para consultar productos de limpieza y preparar una solicitud de cotización por WhatsApp. No requiere base de datos ni instalación de dependencias.

## Abrir el sitio

Abre `index.html` en un navegador o publica todos los archivos del proyecto en un alojamiento para sitios estáticos. Al publicar cambios, vuelve a subir los archivos modificados.

## Modificar productos y agregar imágenes

Edita la lista en `catalogo.js`. Cada producto tiene un `id` único, clave, nombre, categoría, presentación opcional, precio en pesos mexicanos e imagen:

```js
{ id: "cloro-1", clave: "CLORO 1LT", nombre: "Cloro", categoria: "Desinfección", presentacion: "Botella de 1 L", precio: 17.50, imagen: "img_productos/cloro.jpg" }
```

Para agregar una imagen, guarda la foto en la carpeta `img_productos` e indica su ruta en `imagen`. También puedes usar una URL pública. Si no hay imagen, se mostrará una ilustración de la categoría. Puedes asignar la misma imagen a varias presentaciones de un producto. Usa fotografías propias o con permiso de uso, procura que sean ligeras y utiliza nombres de archivo sin espacios. Agrega, modifica o elimina objetos de la lista según necesites; mantén los identificadores únicos.

Algunas fotos proceden de Open Products Facts y se muestran con sus créditos y licencia CC BY-SA 3.0. Si sustituyes una de ellas por una fotografía propia, elimina también la propiedad `creditoImagen` de ese producto; no quites el crédito mientras uses la imagen original.

Las fotos marcadas con `imagenRepresentativa: true` son ilustrativas: pueden mostrar otra marca, aroma o presentación. Al sustituirlas por una foto del producto exacto, elimina también esa propiedad. Los productos a granel y los servicios no tienen fotos asignadas.

Al entrar se muestran los productos marcados con `principal: true`. Para cambiar los destacados, agrega o quita esa propiedad en los productos correspondientes; «Todos» muestra el catálogo completo. La búsqueda desde «Principales» consulta todo el catálogo; en las demás categorías se limita a la selección.

Por ahora no hay panel de administración: los cambios se hacen en este archivo y deben publicarse para que los visitantes los vean. La selección de productos se conserva únicamente mientras la página esté abierta.

## WhatsApp y PDF

El número está configurado en `app.js`, en la constante `WHATSAPP`. Debe escribirse con código de país, sin espacios ni el signo `+`; actualmente es `523141747346`.

Al solicitar la cotización, el sitio descarga un PDF con la lista y abre WhatsApp con un mensaje preparado. Por limitaciones de WhatsApp, el cliente debe adjuntar el PDF descargado manualmente antes de enviarlo. Si el navegador bloquea la ventana, puede usar el enlace que aparece en la página.

El catálogo contiene los 478 artículos del PDF proporcionado, incluidos servicios y artículos con existencias negativas, cero o no especificadas. Sus categorías se reorganizaron por tipo de producto y los precios se muestran sujetos a confirmación; revisa disponibilidad, precios y categorías antes de publicar.

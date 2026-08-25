Capa: Puerto de navegación
Acción que reproduce: Abrir la dirección http://localhost:4201
Mensaje o resultado: El navegador muestra un error de conexión
Hipótesis: La aplicación y el servidor están funcionando correctamente, pero el navegador está haciendo la petición a un puerto distinto (4201) en el que no hay ningún servicio activo.
Corrección mínima: Cambiar la URL en la barra de direcciones del navegador.
Caso original después de corregir: La página de la aplicación vuelve a cargar inmediatamente en el navegador mostrando el contenido.
Caso vecino: El título <h1>Panel de actividades</h1> sigue estando visible y presente en el inspector del DOM.
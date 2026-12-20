# Validar el email en el registro de usuarios

El formulario de registro acepta cualquier texto en el campo de email. Hay que rechazar los que no tengan forma de dirección válida antes de crear el usuario.

## Criterios

- Un email sin `@` o sin dominio se rechaza con un error de validación claro.
- Un email válido sigue funcionando como hasta ahora.
- Hay pruebas de los dos casos.

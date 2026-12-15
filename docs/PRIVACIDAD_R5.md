# Política de privacidad — Sistema de Autenticación R5

Última actualización: 15 de diciembre de 2026.

R5 es un proyecto educativo local de autenticación. Cuando una persona inicia sesión mediante un proveedor OAuth habilitado, el sistema recibe únicamente la identidad básica necesaria para crear o recuperar la cuenta: identificador del proveedor, nombre, correo verificado cuando está disponible y avatar opcional.

Los datos se almacenan en una instancia MySQL local del proyecto. No se venden, publican ni comparten con terceros. Los tokens de acceso del proveedor sólo se utilizan durante el intercambio del callback y no se almacenan como credenciales permanentes. La sesión propia se representa mediante una cookie HttpOnly y una sesión revocable en MySQL.

La persona puede cerrar sesión, solicitar la eliminación de su cuenta y pedir la eliminación de los datos asociados. Para una instalación local, estas solicitudes deben realizarse al responsable del proyecto por el canal indicado en la entrega académica. No se incluyen direcciones personales en esta página.

Esta política describe la instalación educativa local y no constituye una oferta de servicio público. La aplicación no debe habilitarse para producción sin revisar nuevamente esta política, las URLs públicas y los requisitos del proveedor OAuth.

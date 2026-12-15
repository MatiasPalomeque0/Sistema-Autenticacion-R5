# Pruebas de R5

## Pruebas ejecutadas en Fase B

| Prueba | Resultado |
|---|---|
| Validación de registro válido | APROBADA |
| Rechazo de registro incompleto | APROBADA |
| Rechazo de contraseña demasiado larga | APROBADA |
| Normalización de email | APROBADA |
| Validación de login | APROBADA |
| Firma e integridad de state | APROBADA |
| Rechazo de state manipulado | APROBADA |
| Consumo único de state | APROBADA |
| Claims JWT | APROBADA |
| Revocación temporal JWT | APROBADA |
| TypeScript Backend | APROBADA |

Comando utilizado:

```powershell
cd Backend
npm test
npx tsc --noEmit
```

## Evidencia previa conservada

Antes de Fase B se verificaron registro, login, logout, cookie, dashboard, rutas privadas, React Router, navegación con `useState`, responsive y modo claro/oscuro.

## Pruebas todavía pendientes

- Pruebas de escritura sobre una base MySQL aislada.
- Registro E2E completo con persistencia.
- Login E2E autenticado con credenciales ficticias proporcionadas localmente.
- Errores de base de datos simulados mediante un entorno aislado.
- Flujo real Google.
- Flujos reales GitHub, Discord y Meta.
- Pruebas Twitch y X cuando se implementen.

Las pruebas unitarias simuladas no deben presentarse como autenticación OAuth real.

## Fase C

### Backend

Comandos ejecutados:

```powershell
cd Backend
npm test
npx tsc --noEmit
npm run build
```

Resultado:

- Unitarias y OAuth simuladas: 16 aprobadas, 0 fallidas.
- Integración HTTP read-only: 7 aprobadas, 0 fallidas.
- Integración MySQL read-only: 1 aprobada, 0 fallidas.
- Prueba de escritura sobre base aislada: 1 omitida porque no existe `sistema_usuarios_r5_test`.
- TypeScript y build: aprobados.

Las pruebas HTTP verificaron health, cabeceras, rutas privadas, validaciones, login inexistente, callback OAuth incompleto, CORS y rate limiting. No se insertaron ni eliminaron datos.

### Frontend y E2E

```powershell
cd Frontend
npm run build
npm run lint
npm run test:e2e
```

Resultado Playwright:

- 12 casos descubiertos.
- 10 aprobados.
- 0 fallidos en la ejecución final.
- 2 omitidos explícitamente.

Contando Backend y Frontend: 37 casos definidos, 34 aprobados, 0 fallidos y 3 omitidos por restricciones de datos o credenciales locales.

Los casos aprobados cubren landing, React Router, navegación `useState`, validaciones accesibles, modo claro/oscuro, persistencia del tema, consola y responsive en 320, 375, 768, 1024 y 1440 píxeles.

Se omitieron:

1. Registro completo, porque requeriría escribir en una base de pruebas aislada.
2. Login persistente, dashboard y logout, porque requiere proporcionar localmente `R5_E2E_EMAIL` y `R5_E2E_PASSWORD` de la cuenta ficticia existente.

Para ejecutar el segundo caso sin compartir credenciales:

```powershell
$env:R5_E2E_EMAIL = 'correo-ficticio-local'
$env:R5_E2E_PASSWORD = Read-Host 'Contraseña de prueba'
cd Frontend
npm run test:e2e -- e2e/session.spec.ts
Remove-Item Env:R5_E2E_EMAIL,Env:R5_E2E_PASSWORD
```

La variable de contraseña solo debe existir localmente durante la ejecución.

### Dependencias

La auditoría de producción finalizó sin vulnerabilidades:

- Backend: 0 vulnerabilidades.
- Frontend: 0 vulnerabilidades.

Se actualizó únicamente la dependencia transitiva `proxy-addr` de `2.0.7` a `2.0.8` mediante `npm audit fix`.

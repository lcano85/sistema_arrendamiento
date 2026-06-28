# Sistema de Control de Contratos de Arrendamiento

Backend API REST construida con **NestJS + PostgreSQL + TypeORM**.

## Stack

- NestJS 10 (modular, DDD)
- PostgreSQL + TypeORM (sincronización automática en dev)
- JWT para autenticación (solo administrador)
- Swagger/OpenAPI para documentación
- Nodemailer (notificaciones por email)
- Twilio (notificaciones por WhatsApp)
- Node Schedule / @nestjs/schedule (tareas automáticas diarias)

---

## Módulos

| Módulo | Descripción |
|---|---|
| **Auth** | Login, perfil y cambio de contraseña del administrador |
| **Inquilinos** | CRUD, foto, DNI front/back, datos personales y dirección |
| **Lotes** | CRUD, mapa, linderos, historial de precios de alquiler |
| **Contratos** | Generación digital, cláusulas, activación, garantía, mora, historial |
| **Servicios** | Cargos de agua/luz/desagüe, mora automática, configuración de alertas |
| **Notificaciones** | Email + WhatsApp automático, logs, ejecución manual |

---

## Configuración

1. Copiar `.env.example` a `.env` y completar los valores:

```bash
cp .env.example .env
```

2. Crear la base de datos PostgreSQL:

```sql
CREATE DATABASE rental_contracts;
```

3. Instalar dependencias:

```bash
npm install
```

4. Iniciar en desarrollo:

```bash
npm run start:dev
```

---

## Acceso

- API: `http://localhost:3000/api/v1`
- Swagger: `http://localhost:3000/api/docs`
- Credenciales por defecto: `admin@rental.com` / `Admin1234!`

---

## Flujo típico

1. **Login** → `POST /api/v1/auth/login` → obtener token Bearer
2. **Crear lotes** → `POST /api/v1/lots`
3. **Crear inquilino** → `POST /api/v1/tenants` + subir DNI
4. **Crear contrato** → `POST /api/v1/contracts` (estado: borrador)
5. **Agregar cláusulas** → `POST /api/v1/contracts/:id/clauses`
6. **Activar contrato** → `PATCH /api/v1/contracts/:id/activate`
7. **Generar PDF** → `GET /api/v1/contracts/:id/generate-pdf`
8. **Registrar cargos** → `POST /api/v1/services/charges`
9. **Configurar alertas** → `POST /api/v1/services/alert-configs`
10. Las notificaciones se ejecutan **automáticamente cada día a las 8am**

---

## Plantillas de notificación

Las plantillas soportan las siguientes variables:

| Variable | Descripción |
|---|---|
| `{{nombre}}` | Nombre completo del inquilino |
| `{{servicio}}` | Tipo de servicio (agua, luz, etc.) |
| `{{monto}}` | Monto total a pagar |
| `{{fecha}}` | Fecha de vencimiento |
| `{{periodo}}` | Período (ej: 2024-01) |
| `{{mora}}` | Monto de mora aplicado |

---

## Mora y Garantía

- La mora se aplica automáticamente al vencer el período de gracia definido en el contrato.
- Si el saldo de garantía cubre la deuda, se descuenta automáticamente.
- El saldo de garantía se consulta en el detalle del contrato (`depositBalance`).

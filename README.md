# VOLIA Control | Operaciones para insumos médicos

Caso de portafolio sobre cómo un equipo pequeño puede seguir una cotización, revisar sus documentos y conectar ese trabajo con inventario y cobros. El repositorio documenta un sistema hecho para VOLIA S.A.S.; la vista pública es un recorrido del modo local, no acceso al entorno operativo del cliente.

[Explorar la vista pública](https://nexodipa.github.io/volia-control/) · [Guía de uso](GUIA_USUARIO.md) · [Política de seguridad](SECURITY.md) · [English overview](#english-overview)

**Para probarlo:** abre «Nueva cotización», añade un artículo ficticio y revisa el subtotal, los descuentos y el PDF antes de compartirlo. La vista pública no es para guardar ni subir datos reales. Evita usar nombres, expedientes, facturas u otros documentos de pacientes o clientes.

## Decisiones de diseño

- **Cotizador:** centraliza precios y condiciones y exporta a PDF, Word o CSV. La revisión final queda en manos del equipo.
- **OCR:** la lectura se ejecuta en el navegador; los valores detectados se revisan contra el documento original. Esto no significa que todos los módulos operen sin servidor.
- **Dos entornos:** la vista pública puede usar almacenamiento local. El despliegue operativo tiene configuración separada, con Cloudflare Workers, D1 y control de acceso. El respaldo local no sincroniza dispositivos y el PIN local no cifra los registros.

## English overview

VOLIA Control is an operations case study for a medical-supplies team. It brings quotes, document checks, inventory and collections into one workspace. Try the [public local-mode preview](https://nexodipa.github.io/volia-control/) using fictional inputs only. It is separate from the authenticated operational deployment, and OCR outputs still require human review.

---

## Módulos

| Módulo | Función |
|---|---|
| Inicio | Prioridades, alertas, indicadores y accesos rápidos |
| Auditor inteligente | OCR local y controles de fechas, códigos, valores y firmas |
| Cotizador | Ofertas comerciales, descuento, IVA, rentabilidad y PDF/Word/CSV |
| Catálogo maestro | Productos, marcas, procedencias, costos y precios reutilizables |
| Cirugías y cobros | Expedientes, checklist documental, abonos, vencimientos y estados |
| Finanzas | Caja, cuentas por cobrar/pagar, presupuesto e indicadores tributarios |
| Inventario | Stock físico, reservas, lotes, costos y caducidades |
| Estadísticas | Entradas, ventas, cirugías, pérdidas y productos con mayor movimiento |
| Documentos | Cartas, actas, informes y solicitudes con archivo local |
| Historial | Registro de las operaciones importantes |
| Guía de uso | Procedimientos explicados paso a paso y descargables |

## Requisitos

- Node.js 22.13 o posterior.
- npm 10 o posterior.
- Navegador actualizado: Chrome, Edge, Brave o Firefox.

## Instalación para desarrollo

```bash
git clone https://github.com/nexodipa/volia-control.git
cd volia-control
npm ci
npm run dev
```

Abra la dirección indicada en la terminal, normalmente `http://localhost:5173`.

## Validación

```bash
npm run lint
npm test
```

Las pruebas verifican la compilación, fecha empresarial de Quito, seguridad de CSV, reglas de inventario y reconstrucción de valores del auditor.

## Información y respaldos

En modo local, los registros dependen del almacenamiento del navegador. Descargue una copia de respaldo fuera del navegador antes de borrar datos o cambiar de equipo. Esto significa:

1. Cada navegador y computadora conserva su propia base local.
2. Borrar los datos del navegador elimina los registros si no existe respaldo.
3. El archivo de respaldo debe descargarse al final de cada jornada.
4. Para trasladar información, restaure el respaldo en la computadora de destino.
5. El PIN evita accesos casuales, pero no reemplaza el cifrado del disco ni una cuenta individual.

No suba respaldos, fotografías, facturas, historias clínicas ni datos reales de pacientes al repositorio.

## Estructura principal

```text
app/            Interfaz principal y estilos
components/     Módulos funcionales
lib/            Reglas, exportaciones, OCR y almacenamiento
public/         Logo, iconos, manifiesto y modelo OCR
tests/          Pruebas automatizadas
worker/         Entrada de despliegue
```

## Documentación

- [Guía para usuarios](GUIA_USUARIO.md)
- [Política de seguridad](SECURITY.md)
- [Contribución y mantenimiento](CONTRIBUTING.md)

## Límites actuales

Los registros operativos compartidos se guardan en el servidor (Cloudflare D1) con acceso autenticado mediante Cloudflare Access y permisos por rol. Los datos locales del navegador (`localStorage`) se usan para preferencias y respaldos. El sistema no reemplaza el cifrado de disco ni una política formal de retención de datos.

## Propiedad

Copyright © 2026 VOLIA S.A.S. Todos los derechos reservados. Consulte `LICENSE` antes de copiar, modificar o redistribuir el sistema.

const pool = require('../db');

const redondear = (n) => Math.round(n * 100) / 100;

function hoy() {
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mes}-${dia}`;
}

async function ocupacion(req, res) {
  const fecha = req.query.fecha || hoy();

  const [habitaciones] = await pool.query(
    `SELECT h.id, h.numero, h.piso, t.nombre AS tipo,
            x.reservacion_id, x.huesped, x.fecha_entrada, x.fecha_salida
     FROM habitaciones h
     JOIN tipos_habitacion t ON t.id = h.tipo_habitacion_id
     LEFT JOIN (
       SELECT d.habitacion_id, r.id AS reservacion_id,
              CONCAT(hu.nombre, ' ', hu.apellido) AS huesped,
              r.fecha_entrada, r.fecha_salida
       FROM reservacion_detalle d
       JOIN reservaciones r ON r.id = d.reservacion_id
       JOIN huespedes hu ON hu.id = r.huesped_id
       WHERE r.estado = 'activa'
         AND r.fecha_entrada <= ?
         AND r.fecha_salida > ?
     ) x ON x.habitacion_id = h.id
     ORDER BY h.numero`,
    [fecha, fecha]);

  const detalle = habitaciones.map((h) => ({
    habitacion_id: h.id,
    numero: h.numero,
    piso: h.piso,
    tipo: h.tipo,
    ocupada: h.reservacion_id !== null,
    reservacion_id: h.reservacion_id,
    huesped: h.huesped,
    fecha_entrada: h.fecha_entrada,
    fecha_salida: h.fecha_salida,
  }));

  const total = detalle.length;
  const ocupadas = detalle.filter((h) => h.ocupada).length;
  res.json({
    fecha,
    resumen: {
      total_habitaciones: total,
      ocupadas,
      libres: total - ocupadas,
      porcentaje_ocupacion: total === 0 ? 0 : redondear((ocupadas / total) * 100),
    },
    habitaciones: detalle,
  });
}


async function ingresos(req, res) {
  const { fecha_desde, fecha_hasta } = req.query;

  const [[resumen]] = await pool.query(
    `SELECT COUNT(*) AS reservaciones, COALESCE(SUM(total), 0) AS ingresos_totales
     FROM reservaciones
     WHERE estado <> 'cancelada' AND fecha_entrada BETWEEN ? AND ?`,
    [fecha_desde, fecha_hasta]);

  const [porTipo] = await pool.query(
    `SELECT t.nombre AS tipo,
            COUNT(*) AS habitaciones_reservadas,
            SUM(d.noches) AS noches_vendidas,
            SUM(d.subtotal) AS ingresos
     FROM reservacion_detalle d
     JOIN reservaciones r ON r.id = d.reservacion_id
     JOIN habitaciones h ON h.id = d.habitacion_id
     JOIN tipos_habitacion t ON t.id = h.tipo_habitacion_id
     WHERE r.estado <> 'cancelada' AND r.fecha_entrada BETWEEN ? AND ?
     GROUP BY t.id, t.nombre
     ORDER BY ingresos DESC`,
    [fecha_desde, fecha_hasta]);

  res.json({
    fecha_desde,
    fecha_hasta,
    reservaciones: resumen.reservaciones,
    ingresos_totales: Number(resumen.ingresos_totales),
    por_tipo: porTipo.map((f) => ({
      tipo: f.tipo,
      habitaciones_reservadas: f.habitaciones_reservadas,
      noches_vendidas: Number(f.noches_vendidas),
      ingresos: Number(f.ingresos),
    })),
  });
}

async function huespedes(req, res) {
  const limite = Math.min(Math.max(parseInt(req.query.limite) || 10, 1), 100);

  const [filas] = await pool.query(
    `SELECT hu.id, CONCAT(hu.nombre, ' ', hu.apellido) AS huesped, hu.dni,
            COUNT(r.id) AS reservaciones,
            COALESCE(SUM(r.total), 0) AS total_gastado,
            MAX(r.fecha_entrada) AS ultima_visita
     FROM huespedes hu
     JOIN reservaciones r ON r.huesped_id = hu.id AND r.estado <> 'cancelada'
     GROUP BY hu.id
     ORDER BY total_gastado DESC, reservaciones DESC
     LIMIT ?`,
    [limite]);

  res.json({
    datos: filas.map((f) => ({ ...f, total_gastado: Number(f.total_gastado) })),
  });
}

module.exports = { ocupacion, ingresos, huespedes };

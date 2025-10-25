export default class Ingreso {
  constructor(descripcion, monto, fuente = "General", fecha = new Date()) {
    this.id = Date.now() + Math.floor(Math.random() * 1000);
    this.descripcion = descripcion;
    this.monto = parseFloat(monto);
    this.fuente = fuente;
    this.fecha = fecha.toISOString();
  }

  getMonto() {
    return this.monto;
  }

  getFuente() {
    return this.fuente;
  }
}
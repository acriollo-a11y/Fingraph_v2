export default class Gasto {
  constructor(descripcion, monto, categoria = "General", fecha = new Date()) {
    this.id = Date.now() + Math.floor(Math.random() * 1000);
    this.descripcion = descripcion;
    this.monto = parseFloat(monto);
    this.categoria = categoria;
    this.fecha = fecha.toISOString();
  }

  getMonto() {
    return this.monto;
  }

  getCategoria() {
    return this.categoria;
  }
}
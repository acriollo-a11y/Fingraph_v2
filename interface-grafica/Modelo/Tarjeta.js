export default class Tarjeta {
  constructor(numero, titular, vencimiento) {
    this.id = Date.now() + Math.floor(Math.random() * 1000);
    this.numero = this.formatearNumero(numero);
    this.titular = titular;
    this.vencimiento = vencimiento;
    this.activa = true;
  }

  formatearNumero(numero) {
    return numero.replace(/(\d{4})/g, '$1 ').trim();
  }

  obtenerUltimosDigitos() {
    return this.numero.slice(-4);
  }

  desactivar() {
    this.activa = false;
  }

  activar() {
    this.activa = true;
  }
}
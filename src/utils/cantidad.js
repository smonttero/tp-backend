export const redondearA = (numero, decimales) =>
  Math.round(numero * 10 ** decimales) / 10 ** decimales;

// Lo que se vende por kg admite gramos (3 decimales); el resto, solo enteros
export const esCantidadValida = (numero, unit) =>
  Number.isFinite(numero) &&
  numero === (unit === "kg" ? redondearA(numero, 3) : Math.trunc(numero));

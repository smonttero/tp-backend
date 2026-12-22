// Crea un administrador, o le da ese rol a un usuario que ya existe.
// Uso: npm run crear-admin
import readline from "node:readline";
import { Writable } from "node:stream";
import mongoose from "mongoose";
import { conectarDB } from "../src/config/db.js";
import { User } from "../src/models/userModel.js";

let ocultar = false;

// Deja de mostrar lo que se escribe mientras se pide la contraseña
const salida = new Writable({
  write(chunk, encoding, callback) {
    if (!ocultar) process.stdout.write(chunk, encoding);
    callback();
  },
});

const rl = readline.createInterface({
  input: process.stdin,
  output: salida,
  terminal: process.stdin.isTTY === true,
});
const lineas = rl[Symbol.asyncIterator]();

const preguntar = async (texto, { secreto = false } = {}) => {
  process.stdout.write(texto);
  ocultar = secreto;
  const { value, done } = await lineas.next();
  ocultar = false;
  if (secreto) process.stdout.write("\n");
  if (done) throw new Error("Se canceló la carga");
  return value;
};

const crearAdmin = async () => {
  const email = (await preguntar("Email: ")).trim().toLowerCase();
  let usuario = await User.findOne({ email });

  if (usuario) {
    // Puede haberlo registrado otra persona: por eso se pide una contraseña nueva
    const respuesta = await preguntar(
      `Ya existe "${usuario.name}" con ese email. ¿Hacerlo admin y cambiarle la contraseña? (s/n): `
    );
    if (respuesta.trim().toLowerCase() !== "s") {
      console.log("No se modificó nada");
      return;
    }
  } else {
    usuario = new User({ email, name: await preguntar("Nombre: ") });
  }

  usuario.password = await preguntar("Contraseña: ", { secreto: true });
  usuario.role = "admin";
  usuario.isActive = true;
  await usuario.save();

  console.log(`Listo: ${usuario.email} es administrador`);
};

await conectarDB();

try {
  await crearAdmin();
} catch (error) {
  const mensajes = Object.values(error.errors ?? {}).map((e) => e.message);
  console.error(`No se pudo crear: ${mensajes.join(", ") || error.message}`);
  process.exitCode = 1;
} finally {
  rl.close();
  await mongoose.disconnect();
}

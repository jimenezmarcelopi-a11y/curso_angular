import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = dirname(fileURLToPath(import.meta.url));
const database = join(root, 'db.json');
const port = 3000;

async function leer() {
  return JSON.parse(await readFile(database, 'utf8'));
}

async function guardar(datos) {
  await writeFile(database, `${JSON.stringify(datos, null, 2)}\n`);
}

function enviar(respuesta, estado, datos) {
  respuesta.writeHead(estado, { 'content-type': 'application/json; charset=utf-8' });
  respuesta.end(datos === undefined ? '' : JSON.stringify(datos));
}

async function cuerpo(peticion) {
  let texto = '';
  for await (const fragmento of peticion) texto += fragmento;
  return texto === '' ? {} : JSON.parse(texto);
}

const servidor = createServer(async (peticion, respuesta) => {
  try {
    const url = new URL(peticion.url ?? '/', `http://localhost:${port}`);
    if (!url.pathname.startsWith('/actividades')) {
      enviar(respuesta, 404, { error: 'Not found' });
      return;
    }

    const partes = url.pathname.split('/').filter(Boolean);
    const datos = await leer();
    const actividades = datos.actividades;
    const id = partes.length === 2 ? Number(partes[1]) : null;

    if (peticion.method === 'GET' && id === null) {
      const termino = url.searchParams.get('q')?.toLocaleLowerCase('es') ?? '';
      enviar(respuesta, 200, termino === '' ? actividades : actividades.filter((actividad) => actividad.task_title.toLocaleLowerCase('es').includes(termino)));
      return;
    }

    if (peticion.method === 'POST' && id === null) {
      const entrada = await cuerpo(peticion);
      const nuevo = { ...entrada, id: Math.max(0, ...actividades.map((actividad) => actividad.id)) + 1 };
      actividades.push(nuevo);
      await guardar(datos);
      enviar(respuesta, 201, nuevo);
      return;
    }

    const indice = actividades.findIndex((actividad) => actividad.id === id);
    if (indice < 0) {
      enviar(respuesta, 404, { error: 'Not found' });
      return;
    }

    if (peticion.method === 'PUT') {
      actividades[indice] = { ...(await cuerpo(peticion)), id };
      await guardar(datos);
      enviar(respuesta, 200, actividades[indice]);
      return;
    }

    if (peticion.method === 'DELETE') {
      actividades.splice(indice, 1);
      await guardar(datos);
      enviar(respuesta, 204);
      return;
    }

    enviar(respuesta, 405, { error: 'Method not allowed' });
  } catch (error) {
    enviar(respuesta, 500, { error: error instanceof Error ? error.message : 'Server error' });
  }
});

servidor.listen(port, () => console.log(`API escuchando en http://localhost:${port}/actividades`));

# ScorchCore Protocol · Propuesta de portada 2D

**Propuesta inactiva.** Esta carpeta conserva una alternativa para [scorchcore.xyz](https://scorchcore.xyz) basada en la versión [634f4be](https://github.com/camilocrypto/ScorchCore/commit/634f4beb7c21fed66bafbeac951dd1100768b340). La aplicación Next.js conserva sus rutas y contratos. La configuración de esta rama excluye `proposal/protocol-2d` de los despliegues automáticos.

## Ver la propuesta en tu equipo

Necesitas Python 3.9 o posterior y el archivo privado `ScorchCore-Protocol-2D.zip`. Guárdalo en Descargas, fuera del repositorio, sin descomprimirlo. Desde la raíz de esta rama ejecuta lo siguiente.

```sh
python3 docs/proposals/protocol-2d/preview.py
```

Abre la dirección local que aparece en la terminal. Si guardaste el ZIP en otro lugar, agrega la ruta al final del comando, entre comillas. Usa **Ctrl+C** para salir. Puedes añadir `--check` para comprobar el paquete sin iniciar el servidor.

## Qué probar

- En **CoreMiners**, elige una de las nueve clases Petit y toca el nombre de uno de sus siete personajes para ver su animación 2D.
- Cambia entre inglés y español. La selección se conserva.
- En **Try the forge**, simula una transmutación. Usa **View outcomes** para volver al catálogo con el resultado seleccionado.
- Los enlaces externos a Survivor y al protocolo abren los sitios reales en otra pestaña.

## Arte privado

El paquete contiene 63 sprites y 12 imágenes auxiliares. La vista previa lee el ZIP en memoria y escucha exclusivamente en `127.0.0.1`. Funciona sin credenciales, wallet ni conexión a servicios externos. Mantén el paquete y sus imágenes fuera de Git y de `public/`. La carpeta `site/` contiene solo la parte pública de la propuesta.

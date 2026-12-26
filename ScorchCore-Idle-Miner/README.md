# ScorchCore Idle Miner

Juego web independiente para celular y escritorio, con 63 CoreMiners y saldo de IDL simulado. Las partidas nuevas se guardan en el navegador. Este proyecto no importa ni modifica la partida del prototipo combinado.

## Inicio local

1. Comprueba que las carpetas privadas **petit** y **motion** estén junto a index.html. Si faltan, copia ambas desde la carpeta de este juego en el paquete privado ScorchCore-Juegos.zip. No las publiques en repositorios públicos.
2. Desde esta carpeta ejecuta `python3 -m http.server 8000`.
3. Abre http://localhost:8000 y selecciona un puesto libre para asignar un personaje.
La producción de las tres minas se acumula durante un máximo de ocho horas de ausencia. Recoge IDL para subir de nivel.
En la versión pública se muestran las iniciales de los CoreMiners en la escena si faltan los sprites privados.

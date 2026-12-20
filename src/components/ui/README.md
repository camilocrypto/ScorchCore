# 🎨 UI Components

Componentes de interfaz reutilizables para ScorchCore.

## Componentes a Crear

- [ ] **Button.tsx** - Botón con variantes
- [ ] **Card.tsx** - Tarjeta para mostrar información
- [ ] **Modal.tsx** - Modal/Dialog
- [ ] **Input.tsx** - Input con validación
- [ ] **Tooltip.tsx** - Tooltip informativo
- [ ] **Loading.tsx** - Spinner de carga
- [ ] **Badge.tsx** - Badge para estados
- [ ] **Progress.tsx** - Barra de progreso
- [ ] **Tabs.tsx** - Pestañas
- [ ] **Toast.tsx** - Notificaciones

## Energía ascendente de ScorchCore

`ScorchEnergy` lleva las luces de Gachapon Petit a la web. Dos luces doradas por cada violeta ascienden con una leve deriva lateral. El destello blanco y el halo de color pierden fuerza al cruzar el centro para dejar la geoda y los títulos en primer plano.

- En una escena con `position: relative`, coloca `<ScorchEnergy />` entre el fondo y el contenido. Mantén los controles por encima.
- Usa `<ScorchEnergy className="opacity-55" />` en escenas con texto y `<ScorchEnergy sticky className="opacity-80" />` durante recorridos largos. El modo sticky necesita un contenedor sin recorte de desplazamiento.
- La capa se adapta al tamaño de la escena, respeta la preferencia de reducir movimiento y se pausa fuera de pantalla. Solo hace falta una instancia por escena.

La portada, el recorrido de la forja y Transmute comparten la paleta y el movimiento de `scorchEnergyField.ts`. Para retirar el efecto de una escena basta con quitar su componente.

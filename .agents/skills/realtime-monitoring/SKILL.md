---
name: realtime-monitoring
description: Arquitetura de telemetria em tempo real para CarvoTrack, cobrindo WebSockets / Socket.IO, monitoramento contínuo de temperatura e progresso de carbonização.
---

# Realtime Monitoring Skill — CarvoTrack

## 1. Arquitetura de Eventos

A telemetria de sensores industriais e atualizações de forno utilizam canais WebSocket / Socket.IO com fallback:

### Eventos Principais:
1. `furnace:temperature_updated`:
   - Payload: `{ furnaceId: string, tempCelsius: number, timestamp: string }`
2. `batch:progress_updated`:
   - Payload: `{ batchId: string, stage: 'drying' | 'carbonization' | 'cooling' | 'finished', progressPercentage: number }`
3. `alert:triggered`:
   - Payload: `{ id: string, severity: 'warning' | 'critical', furnaceId: string, message: string }`

## 2. Comportamento no Frontend

- Indicador "Ao vivo" ativo e pulsando suavemente enquanto a conexão WebSocket estiver aberta.
- Transição imediata para indicador "Reconectando..." ou "Offline" com tentativa de reconexão exponencial caso caia.
- Microanimações suaves nas transições numéricas de temperatura para evitar saltos visuais agressivos.

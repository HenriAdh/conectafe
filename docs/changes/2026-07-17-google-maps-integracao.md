# Google Maps — geocoding e mapas nas páginas de evento e igreja

**Data**: 2026-07-17
**Branch/PR**: feat/google-maps

## O que foi feito

- Serviço de geocoding (address → lat/lng) usando Google Maps Geocoding API
- Components Google Maps: MapsProvider (carrega API JS), Map (pin único), EventsMap (múltiplos pins)
- Mapa em evento detail, igreja detail, e listagem de eventos
- Colunas latitude/longitude adicionadas ao modelo Church
- Geocoding automático ao criar/editar igreja ou evento

## Por quê

Feature de mapas para usuários verem a localização de eventos e igrejas no mapa.

## O que mudou tecnicamente

- Schema: Church ganhou campos `latitude Float?` e `longitude Float?`
- Migrations: `20260718012338_add_church_lat_lng`
- Services: `geocoding.service.ts` (novo), `event.service.ts` (auto-geocode), `church.service.ts` (auto-geocode + updateChurch)
- Componentes: `maps-provider.tsx`, `map.tsx`, `events-map.tsx`
- Páginas: events/[id] (mapa), churches/[id] (mapa), events (mapa com pins)
- Dependência: `@types/google.maps` adicionada
- AGENTS.md: regra "PR sempre para develop" adicionada na seção 8

## Como foi testado

- Unitário: `geocoding.service.test.ts` (4 casos — sucesso, zero_results, erro rede, sem chave)
- Testes existentes atualizados: `church.service.test.ts` (mock geocoding), `event.service.test.ts` (mock geocoding + assertions)
- Build: `next build` compila com sucesso

## Impacto e riscos conhecidos

Nenhum risco conhecido. Geocoding é opcional (quando chave não configurada, retorna null). Migration aditiva (nova coluna nullable no Church).

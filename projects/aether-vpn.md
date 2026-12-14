# Aether VPN

> Собственный VPN / zero-trust проект: daemon, desktop GUI и web UI. Исходники private.

## Demo
- **Live URL:** нет публичного URL в витрине  
- **Исходники:** private (`paskal635-maker/aether-vpn`) — walkthrough / invite по запросу

## Стек (названия)
Rust · Tauri · React · Docker · Prometheus · Grafana · WireGuard

## UI (описание без исходников)
- Desktop-окно на Tauri: статус daemon и локальный health  
- Web UI: вход, статус соединения, выгрузка клиентского конфига  
- Observability-контур на Prometheus / Grafana как часть ops-поверхности

## Роль автора
Systems / security: Rust-сервис, desktop/web UI, Docker/systemd scripts, мониторинг.

## AI-практика (одна фраза)
Системный pet-проект рядом с AI-first fullstack: скорость итераций с проверкой security-границ, без заявлений про коммерческий VPN-сервис.

## Честность
- Публичного demo URL **нет**.  
- Репо остаётся **private** (сеть, ключи, архитектура транспорта не для витрины).  
- SLA, failover и «production-grade» из внутреннего README **не заявляем** как прод-факты — это цели и локальный контур.  
- Коммерческих пользователей и uptime **нет**.

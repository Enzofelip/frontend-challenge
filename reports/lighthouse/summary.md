# Lighthouse — resumo

Gerado em 2026-10-15T00:34:45.230Z · 3 execuções por página e perfil · valores = mediana.
Metas: Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 90 (⚠️ = abaixo da meta).

| Perfil | Página | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT | Relatório (run mediana) |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| mobile | `/` | 89 ⚠️ | 97 | 96 | 92 | 3472 ms | 0.000 | 10 ms | [html](mobile/-2026_10_15_00_32_48.report.html) |
| mobile | `/nfts/nft-001` | 89 ⚠️ | 100 | 96 | 92 | 3468 ms | 0.000 | 9 ms | [html](mobile/nfts_nft_001-2026_10_15_00_33_31.report.html) |
| desktop | `/` | 100 | 97 | 96 | 92 | 744 ms | 0.000 | 0 ms | [html](desktop/-2026_10_15_00_33_43.report.html) |
| desktop | `/nfts/nft-001` | 100 | 100 | 96 | 92 | 772 ms | 0.000 | 0 ms | [html](desktop/nfts_nft_001-2026_10_15_00_34_36.report.html) |

## Ambiente

- Lighthouse: 12.6.1 (via @lhci/cli)
- Navegador: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/156.0.0.0 Safari/537.36
- Node: v25.5.0 · SO: Darwin 25.0.0 arm64 · CPU: Apple M5
- Build: `pnpm build` servido por `vite preview`, mocks MSW ativos, cenário `default`
- Perfil mobile: formFactor=mobile, throttling=simulate {"rttMs":150,"throughputKbps":1638.4,"requestLatencyMs":562.5,"downloadThroughputKbps":1474.5600000000002,"uploadThroughputKbps":675,"cpuSlowdownMultiplier":4}, benchmarkIndex=4213.5
- Perfil desktop: formFactor=desktop, throttling=simulate {"rttMs":40,"throughputKbps":10240,"requestLatencyMs":0,"downloadThroughputKbps":0,"uploadThroughputKbps":0,"cpuSlowdownMultiplier":1}, benchmarkIndex=4416.5

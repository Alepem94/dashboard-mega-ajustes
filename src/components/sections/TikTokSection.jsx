import { useMemo, useState } from 'react'
import { Music2, Users, Eye, Heart, TrendingUp, Megaphone, Play } from 'lucide-react'
import { KPICard, KPICardSkeleton } from '../ui/KPICard'
import { SectionHeader, EmptyState } from '../ui/SectionHeader'
import { ChartCard, TrendLineChart, DistributionDonut } from '../ui/Charts'
import { ObservacionesCard } from '../ui/ObservacionesCard'
import { TopPostsSection } from '../ui/PostCard'
import { DataTable } from '../ui/DataTable'
import { CampaignToggle } from '../ui/CampaignToggle'
import { Tabs } from '../ui/Tabs'
import { safeNumber, formatNumber, formatCurrency } from '../../utils/format'
import {
  filterCampaignsByBucket, aggregateCampaignMetrics, tipoCampanaToBucket,
} from '../../utils/campaigns'

const ACCENT = '#22d3ee'

export function TikTokSection({
  data, campanas = [], topPosts = [], observaciones, historical = [], loading,
  bucket = 'mensual', setBucket, availableBuckets = [],
  proyecciones = [], selectedMonth,
}) {
  const [tab, setTab] = useState('resumen')
  const relevantCampaigns = useMemo(
    () => (campanas || []).filter(c => (c._platform || c.plataforma) === 'tiktok'),
    [campanas]
  )
  const bucketCampaigns  = useMemo(() => filterCampaignsByBucket(relevantCampaigns, bucket), [relevantCampaigns, bucket])

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <KPICardSkeleton key={i} />)}
        </div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="space-y-6">
        <SectionHeader icon={Music2} title="TikTok" subtitle="Sin datos para este mes" accentColor={ACCENT} />
        <EmptyState icon={Music2} title="Sin datos disponibles" message="No hay información registrada para TikTok en el mes seleccionado." />
      </div>
    )
  }

  // KPI derivation per bucket — generalized (AON = total - todos los extras)
  const sumFromCampaigns = (cs, key) => cs.reduce((a, c) => a + safeNumber(c[key]), 0)
  const nonMensualCampaigns = relevantCampaigns.filter(c => (c._bucket || 'mensual') !== 'mensual')

  let kpiInteracciones, kpiInversion, kpiViews, kpiPublicaciones
  if (bucket === 'mensual') {
    const extraInt = sumFromCampaigns(nonMensualCampaigns, 'resultado')
    const extraInv = sumFromCampaigns(nonMensualCampaigns, 'inversion')
    kpiInteracciones = Math.max(0, safeNumber(data.interacciones) - extraInt)
    kpiInversion     = Math.max(0, safeNumber(data.inversion)     - extraInv)
    kpiViews         = safeNumber(data.views)
    kpiPublicaciones = safeNumber(data.publicaciones)
  } else {
    const agg = aggregateCampaignMetrics(bucketCampaigns)
    kpiInteracciones = agg.resultado
    kpiInversion     = agg.inversion
    kpiViews         = safeNumber(data.views)
    kpiPublicaciones = bucketCampaigns.length
  }

  const engagement = (safeNumber(data.engagement_rate) * 100).toFixed(2)

  const trendData = (historical || [])
    .filter(r => r.mes)
    .sort((a, b) => String(a.mes).localeCompare(String(b.mes)))
    .slice(-6)
    .map(r => ({ mes: r.mes, Seguidores: safeNumber(r.seguidores), Views: safeNumber(r.views), Interacciones: safeNumber(r.interacciones) }))

  const paidByBucket = useMemo(() => {
    const map = new Map()
    for (const c of (relevantCampaigns || [])) {
      const b = c._bucket || tipoCampanaToBucket(c.tipo_campana || '')
      map.set(b, (map.get(b) || 0) + safeNumber(c.inversion))
    }
    const labels = new Map((availableBuckets || []).map(b => [b.key, b.label]))
    const palette = [ACCENT, '#f59e0b', '#a78bfa', '#22c55e', '#f43f5e', '#ec4899']
    return Array.from(map.entries())
      .filter(([, v]) => v > 0)
      .map(([key, value], i) => ({
        name: labels.get(key) || key,
        value,
        color: key === 'mensual' ? ACCENT : palette[(i + 1) % palette.length],
        _key: key,
      }))
  }, [availableBuckets, relevantCampaigns])

  const investmentProjectionRows = useMemo(() => {
    if (!selectedMonth) return []
    return (proyecciones || [])
      .filter(r => r.mes === selectedMonth)
      .filter(r => String(r.plataforma || '').toLowerCase() === 'tiktok')
      .filter(r => /inv|inver|presu|spend|budget/i.test(String(r.metrica || '')))
  }, [proyecciones, selectedMonth])

  const projectionByBucket = useMemo(() => {
    const map = new Map()
    for (const r of investmentProjectionRows) {
      const key = tipoCampanaToBucket(r.tipo_campana || 'AON')
      const prev = map.get(key) || { meta: 0, real: 0 }
      map.set(key, {
        meta: prev.meta + safeNumber(r.meta ?? r.proyeccion),
        real: prev.real + safeNumber(r.real),
      })
    }
    return map
  }, [investmentProjectionRows])

  return (
    <div className="space-y-6">
      <SectionHeader icon={Music2} title="TikTok" subtitle="Métricas de video corto" accentColor={ACCENT} />

      <div className="flex items-center justify-between gap-3 flex-wrap">
        <CampaignToggle buckets={availableBuckets} selected={bucket} onChange={setBucket} accentColor={ACCENT} />
        <Tabs
          value={tab}
          onChange={setTab}
          accentColor={ACCENT}
          tabs={[
            { value: 'resumen', label: 'Resumen' },
            { value: 'paid', label: 'Medios pagados' },
          ]}
        />
      </div>

      {tab === 'resumen' ? (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KPICard title="Seguidores" value={safeNumber(data.seguidores)} icon={Users} accentColor={ACCENT} delay={0} />
            <KPICard title="Views" value={kpiViews} icon={Play} accentColor="#ec4899" delay={1} />
            <KPICard title="Views 6s+" value={safeNumber(data.views_6s)} icon={Eye} accentColor="#a78bfa" delay={2} />
            <KPICard title="Interacciones" value={kpiInteracciones} icon={Heart} accentColor="#f43f5e" delay={3} />
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KPICard title="Engagement" value={engagement} suffix="%" icon={TrendingUp} accentColor="#22c55e" formatter={v => v} delay={4} />
            <KPICard title="Nuevos Seguidores" value={safeNumber(data.nuevos_seguidores)} icon={Users} accentColor={ACCENT} delay={5} />
            <KPICard title={bucket === 'mensual' ? 'Publicaciones' : 'Campañas'} value={kpiPublicaciones} icon={Megaphone} accentColor="#a78bfa" delay={6} />
            <KPICard title="Inversión" value={kpiInversion} icon={Megaphone} accentColor="#f59e0b" formatter={v => formatCurrency(v)} delay={7} />
          </div>

          {trendData.length > 1 && (
            <ChartCard title="Tendencia Histórica" subtitle="Últimos 6 meses">
              {({ scale, expanded }) => (
                <TrendLineChart
                  data={trendData}
                  scale={scale}
                  expanded={expanded}
                  lines={[
                    { key: 'Seguidores',    name: 'Seguidores',    color: ACCENT },
                    { key: 'Views',         name: 'Views',         color: '#ec4899' },
                    { key: 'Interacciones', name: 'Interacciones', color: '#f43f5e' },
                  ]}
                />
              )}
            </ChartCard>
          )}

          <TopPostsSection posts={topPosts} platform="tiktok" />
          {observaciones && <ObservacionesCard observacion={observaciones} accentColor={ACCENT} />}
        </>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {paidByBucket.length > 0 && (
              <ChartCard title="Inversión por esfuerzo" subtitle="AON vs esfuerzos adicionales" allowLogScale={false}>
                {({ expanded }) => (
                  <DistributionDonut
                    data={paidByBucket}
                    centerLabel="Total"
                    centerValue={formatCurrency(paidByBucket.reduce((s, d) => s + d.value, 0))}
                    expanded={expanded}
                  />
                )}
              </ChartCard>
            )}

            <ChartCard
              title="Presupuesto vs inversión (mes)"
              subtitle="Cuando exista proyección para TikTok"
              className={paidByBucket.length > 0 ? 'lg:col-span-2' : 'lg:col-span-3'}
              allowLogScale={false}
              expandable={false}
            >
              {investmentProjectionRows.length === 0 ? (
                <div className="h-40 flex items-center justify-center text-white/40 text-sm">
                  Sin proyecciones de inversión para este mes
                </div>
              ) : (
                <DataTable
                  columns={[
                    { key: '_bucket', label: 'Esfuerzo', bold: true,
                      render: (_, r) => availableBuckets.find(b => b.key === r._bucket)?.label || r._bucket },
                    { key: 'meta', label: 'Presupuesto', align: 'right', render: v => formatCurrency(v) },
                    { key: 'real', label: 'Inversión', align: 'right', render: v => formatCurrency(v) },
                    { key: '_var', label: 'Variación', align: 'right',
                      render: (_, r) => {
                        const meta = safeNumber(r.meta); const real = safeNumber(r.real)
                        if (!meta) return <span className="text-white/30">—</span>
                        const pct = ((real / meta) - 1) * 100
                        const col = pct >= 0 ? 'text-red-300' : 'text-emerald-300'
                        return <span className={col}>{pct >= 0 ? '+' : ''}{pct.toFixed(1)}%</span>
                      }
                    },
                  ]}
                  data={Array.from(projectionByBucket.entries()).map(([k, v]) => ({ _bucket: k, meta: v.meta, real: v.real }))}
                />
              )}
            </ChartCard>
          </div>

          {availableBuckets.map((b) => {
            const rows = relevantCampaigns.filter(c => (c._bucket || tipoCampanaToBucket(c.tipo_campana || '')) === b.key)
            if (rows.length === 0) return null
            return (
              <ChartCard
                key={b.key}
                title={`Detalle de campañas · ${b.label}`}
                subtitle={`${rows.length} fila${rows.length === 1 ? '' : 's'}`}
                allowLogScale={false}
              >
                <DataTable
                  columns={[
                    { key: '_objective', label: 'Objetivo', bold: true },
                    { key: 'resultado',  label: 'Resultado',  align: 'right', render: v => formatNumber(v) },
                    { key: 'meta',       label: 'Meta',       align: 'right', render: v => formatNumber(v) },
                    {
                      key: 'variacion_pct', label: 'Variación', align: 'right',
                      render: (_, r) => {
                        const meta = safeNumber(r.meta); const res = safeNumber(r.resultado)
                        if (!meta) return '-'
                        const pct = ((res / meta) - 1) * 100
                        const col = pct >= 0 ? 'text-emerald-300' : 'text-red-300'
                        return <span className={col}>{pct >= 0 ? '+' : ''}{pct.toFixed(1)}%</span>
                      }
                    },
                    { key: 'inversion',  label: 'Inversión',  align: 'right', render: v => formatCurrency(v) },
                  ]}
                  data={rows}
                />
              </ChartCard>
            )
          })}
        </>
      )}
    </div>
  )
}

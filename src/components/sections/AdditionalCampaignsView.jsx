import { useMemo, useState, useEffect } from 'react'
import { Megaphone, Calendar, DollarSign, Target, TrendingUp } from 'lucide-react'
import { SectionHeader, EmptyState } from '../ui/SectionHeader'
import { ChartCard, TrendLineChart, DistributionDonut } from '../ui/Charts'
import { DataTable } from '../ui/DataTable'
import { safeNumber, formatCurrency, formatNumber, formatMonthLong } from '../../utils/format'
import { detectAvailableBuckets, tipoCampanaToBucket, bucketToLabel } from '../../utils/campaigns'

function investmentMetricRows(rows = []) {
  return rows.filter(r => /inv|inver|presu|spend|budget/i.test(String(r.metrica || '')))
}

export function AdditionalCampaignsView({
  campanasAllMonths = [],
  proyeccionesAllMonths = [],
  selectedMonth,
  theme,
}) {
  const buckets = useMemo(() => {
    const all = detectAvailableBuckets(campanasAllMonths || [])
    return all.filter(b => b.key !== 'mensual')
  }, [campanasAllMonths])

  const [selectedBucket, setSelectedBucket] = useState(null)

  useEffect(() => {
    if (!selectedBucket && buckets.length > 0) setSelectedBucket(buckets[0].key)
  }, [buckets, selectedBucket])

  const campaignRows = useMemo(() => {
    if (!selectedBucket) return []
    return (campanasAllMonths || []).filter(c => (c._bucket || tipoCampanaToBucket(c.tipo_campana)) === selectedBucket)
  }, [campanasAllMonths, selectedBucket])

  const months = useMemo(() => {
    const set = new Set()
    for (const r of campaignRows) if (r.mes) set.add(r.mes)
    return Array.from(set).sort()
  }, [campaignRows])

  const totalInversion = useMemo(
    () => campaignRows.reduce((s, r) => s + safeNumber(r.inversion), 0),
    [campaignRows]
  )
  const totalResultado = useMemo(
    () => campaignRows.reduce((s, r) => s + safeNumber(r.resultado), 0),
    [campaignRows]
  )
  const totalMeta = useMemo(
    () => campaignRows.reduce((s, r) => s + safeNumber(r.meta), 0),
    [campaignRows]
  )

  const perMonthSeries = useMemo(() => {
    return months.map(m => {
      const rs = campaignRows.filter(r => r.mes === m)
      return {
        mes: m,
        Inversión: rs.reduce((s, r) => s + safeNumber(r.inversion), 0),
        Resultado: rs.reduce((s, r) => s + safeNumber(r.resultado), 0),
        Meta: rs.reduce((s, r) => s + safeNumber(r.meta), 0),
      }
    })
  }, [campaignRows, months])

  const platformMix = useMemo(() => {
    const by = new Map()
    for (const r of campaignRows) {
      const p = String(r._platform || r.plataforma || '—').toLowerCase()
      by.set(p, (by.get(p) || 0) + safeNumber(r.inversion))
    }
    const colors = { facebook: '#3b82f6', instagram: '#ec4899', tiktok: '#22d3ee', google: '#f59e0b' }
    return Array.from(by.entries())
      .filter(([, v]) => v > 0)
      .map(([name, value]) => ({ name, value, color: colors[name] || theme?.primary || '#fff' }))
  }, [campaignRows, theme?.primary])

  const projectionMonth = useMemo(() => {
    if (!selectedBucket || !selectedMonth) return null
    const rows = (proyeccionesAllMonths || [])
      .filter(r => r.mes === selectedMonth)
      .filter(r => tipoCampanaToBucket(r.tipo_campana || '') === selectedBucket)
    const invRows = investmentMetricRows(rows)
    if (!invRows.length) return null
    const meta = invRows.reduce((s, r) => s + safeNumber(r.meta ?? r.proyeccion), 0)
    const real = invRows.reduce((s, r) => s + safeNumber(r.real), 0)
    return { meta, real }
  }, [proyeccionesAllMonths, selectedBucket, selectedMonth])

  const bucketLabel = useMemo(() => {
    if (!selectedBucket) return 'Campaña adicional'
    const found = buckets.find(b => b.key === selectedBucket)
    return found?.label || bucketToLabel(selectedBucket, selectedBucket)
  }, [buckets, selectedBucket])

  if (!buckets.length) {
    return (
      <div className="space-y-6">
        <SectionHeader icon={Megaphone} title="Campañas adicionales" subtitle="Vista exclusiva por esfuerzo" accentColor={theme?.primary} />
        <EmptyState
          icon={Megaphone}
          title="No hay campañas adicionales"
          message="Agrega filas en la hoja 'Campañas' con tipo_campana distinto de AON (ej. Mundial, Pal Norte, etc.)."
        />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        icon={Megaphone}
        title="Campañas adicionales"
        subtitle="Selecciona un esfuerzo para ver solo su performance"
        accentColor={theme?.primary}
      />

      <div className="glass-card rounded-2xl p-4 flex flex-col md:flex-row md:items-center gap-3">
        <div className="flex items-center gap-2 text-white/70 text-sm font-medium">
          <Calendar className="w-4 h-4" />
          <span>Campaña</span>
        </div>
        <select
          value={selectedBucket || ''}
          onChange={(e) => setSelectedBucket(e.target.value)}
          className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-white/25 flex-1"
        >
          {buckets.map(b => <option key={b.key} value={b.key}>{b.label}</option>)}
        </select>
        <div className="text-xs text-white/45 md:text-right">
          Mes del reporte: <span className="text-white/75 font-semibold">{formatMonthLong(selectedMonth) || '—'}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiMini title="Inversión total" value={formatCurrency(totalInversion)} icon={DollarSign} />
        <KpiMini title="Resultado total" value={formatNumber(totalResultado)} icon={TrendingUp} />
        <KpiMini title="Meta total" value={formatNumber(totalMeta)} icon={Target} />
        <KpiMini
          title="Vs proyección (mes)"
          value={projectionMonth ? formatNumber(projectionMonth.real - projectionMonth.meta) : '—'}
          icon={Target}
          tone={projectionMonth ? (projectionMonth.real - projectionMonth.meta >= 0 ? 'good' : 'bad') : 'muted'}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {platformMix.length > 0 && (
          <ChartCard title="Mix de inversión por plataforma" subtitle={bucketLabel} allowLogScale={false}>
            {({ expanded }) => (
              <DistributionDonut
                data={platformMix}
                centerLabel="Total"
                centerValue={formatCurrency(totalInversion)}
                expanded={expanded}
              />
            )}
          </ChartCard>
        )}
        <ChartCard title="Serie histórica" subtitle="Inversión, meta y resultado por mes" className={platformMix.length > 0 ? 'lg:col-span-2' : 'lg:col-span-3'}>
          {({ scale, expanded }) => (
            <TrendLineChart
              data={perMonthSeries}
              scale={scale}
              expanded={expanded}
              lines={[
                { key: 'Resultado', name: 'Resultado', color: theme?.primary || '#fff' },
                { key: 'Meta', name: 'Meta', color: '#facc15' },
                { key: 'Inversión', name: 'Inversión', color: '#f59e0b' },
              ]}
            />
          )}
        </ChartCard>
      </div>

      <ChartCard title="Detalle de campañas" subtitle={`${campaignRows.length} filas (todas las plataformas)`} allowLogScale={false}>
        <DataTable
          columns={[
            { key: 'mes', label: 'Mes', bold: true, render: v => formatMonthLong(v) },
            { key: '_platform', label: 'Plataforma', render: (_, r) => r._platform || r.plataforma || '—' },
            { key: '_objective', label: 'Objetivo', render: (_, r) => r._objective || r.objetivo_detectado || r.objetivo || '—' },
            { key: 'resultado', label: 'Resultado', align: 'right', render: v => formatNumber(v) },
            { key: 'meta', label: 'Meta', align: 'right', render: v => formatNumber(v) },
            { key: 'inversion', label: 'Inversión', align: 'right', render: v => formatCurrency(v) },
          ]}
          data={campaignRows.slice().sort((a, b) => String(a.mes).localeCompare(String(b.mes)))}
        />
      </ChartCard>
    </div>
  )
}

function KpiMini({ title, value, icon: Icon, tone = 'muted' }) {
  const color = tone === 'good' ? 'text-emerald-300' : tone === 'bad' ? 'text-red-300' : 'text-white'
  return (
    <div className="glass-card rounded-2xl p-4">
      <div className="flex items-center gap-2 text-xs text-white/55 font-semibold uppercase tracking-wider">
        <Icon className="w-4 h-4 text-white/45" />
        <span>{title}</span>
      </div>
      <div className={`mt-2 text-2xl font-bold font-display ${color}`}>{value}</div>
    </div>
  )
}


import { useEffect, useState } from 'react'
import './App.css'

type RegionKey =
  | 'NorthAmerica'
  | 'Europe'
  | 'Asia'
  | 'MiddleEast'
  | 'LatinAmerica'
  | 'Africa'

interface Product {
  id: string
  country: string
  region: RegionKey
  product: string
  localPrice: number
  localCurrency: string
  unit: string
  changePct1D: number
  priceUsd: number
  usdUnit: string
}

interface RegionSummary {
  key: RegionKey
  label: string
  avgMove1D: number
  countries: string[]
  topMover?: { id: string; name: string; changePct1D: number }
}

interface TickerItem {
  id: string
  text: string
  region: string
}

type ViewMode = 'map' | 'table'

const PRODUCT_TYPES = [
  'Crude',
  'Gasoline',
  'Diesel',
  'Kerosene',
  'Propane',
  'LPG',
  'Heating Oil',
  'Natural Gas',
  'Jet Fuel',
  'Other',
] as const

function fmtNum(n: number, decimals = 2): string {
  if (Math.abs(n) >= 1000) {
    return n.toLocaleString(undefined, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })
  }
  return n.toFixed(decimals)
}

function matchesProductFilter(productName: string, filter: string): boolean {
  const lower = productName.toLowerCase()
  switch (filter) {
    case 'Crude':
      return lower.includes('crude') || lower.includes('wti') || lower.includes('brent') || lower.includes('wcs') || lower.includes('dubai')
    case 'Gasoline':
      return lower.includes('gasoline') || lower.includes('petrol') || lower.includes('rbob') || lower.includes('magna') || lower.includes('pms') || lower.includes('ulp')
    case 'Diesel':
      return lower.includes('diesel') || lower.includes('ulsd') || lower.includes('gasoil') || lower.includes('ago')
    case 'Kerosene':
      return lower.includes('kerosene') || lower.includes('dpk') || lower.includes('kero')
    case 'Propane':
      return lower.includes('propane')
    case 'LPG':
      return lower.includes('lpg') || lower.includes('lp gas')
    case 'Heating Oil':
      return lower.includes('heating oil')
    case 'Natural Gas':
      return lower.includes('natural gas') || lower.includes('lng') || lower.includes('lng') || lower.includes('jkm')
    case 'Jet Fuel':
      return lower.includes('jet')
    default:
      return (
        !lower.includes('crude') &&
        !lower.includes('gasoline') &&
        !lower.includes('petrol') &&
        !lower.includes('diesel') &&
        !lower.includes('kerosene') &&
        !lower.includes('propane') &&
        !lower.includes('lpg') &&
        !lower.includes('heating oil') &&
        !lower.includes('natural gas') &&
        !lower.includes('jet')
      )
  }
}

function App() {
  const [products, setProducts] = useState<Product[]>([])
  const [regions, setRegions] = useState<RegionSummary[]>([])
  const [ticker, setTicker] = useState<TickerItem[]>([])

  const [viewMode, setViewMode] = useState<ViewMode>('table')
  const [selectedRegion, setSelectedRegion] = useState<RegionKey | 'All'>('All')
  const [selectedCountry, setSelectedCountry] = useState<string>('All')
  const [selectedProductTypes, setSelectedProductTypes] = useState<string[]>([])
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    Promise.all([
      fetch('/api/products').then((r) => r.json()),
      fetch('/api/regions').then((r) => r.json()),
      fetch('/api/ticker').then((r) => r.json()),
    ])
      .then(([prods, regs, tick]) => {
        setProducts(prods)
        setRegions(regs)
        setTicker(tick)
      })
      .catch((err) => console.error('API fetch failed:', err))
  }, [])

  const countriesInRegion =
    selectedRegion === 'All'
      ? [...new Set(products.map((p) => p.country))].sort()
      : [...new Set(products.filter((p) => p.region === selectedRegion).map((p) => p.country))].sort()

  const filteredProducts = products.filter((p) => {
    if (selectedRegion !== 'All' && p.region !== selectedRegion) return false
    if (selectedCountry !== 'All' && p.country !== selectedCountry) return false
    if (
      selectedProductTypes.length > 0 &&
      !selectedProductTypes.some((t) => matchesProductFilter(p.product, t))
    )
      return false
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      if (
        !p.product.toLowerCase().includes(q) &&
        !p.country.toLowerCase().includes(q) &&
        !p.id.toLowerCase().includes(q)
      )
        return false
    }
    return true
  })

  const toggleProductType = (type: string) => {
    setSelectedProductTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type],
    )
  }

  const currentRegion = regions.find((r) => r.key === selectedRegion)

  return (
    <div className="app-root">
      {/* ---- TOP BAR ---- */}
      <header className="top-bar">
        <div className="top-left">
          <div className="app-title">Energy Commodities Dashboard</div>
          <div className="view-toggle">
            <button
              className={viewMode === 'map' ? 'active' : ''}
              onClick={() => setViewMode('map')}
            >
              Map
            </button>
            <button
              className={viewMode === 'table' ? 'active' : ''}
              onClick={() => setViewMode('table')}
            >
              Table
            </button>
          </div>
        </div>
        <div className="top-center">
          <div className="stat-pill">
            <span className="stat-label">Products tracked</span>
            <span className="stat-value">{products.length}</span>
          </div>
          <div className="stat-pill">
            <span className="stat-label">Countries</span>
            <span className="stat-value">
              {new Set(products.map((p) => p.country)).size}
            </span>
          </div>
          <div className="stat-pill">
            <span className="stat-label">Showing</span>
            <span className="stat-value">{filteredProducts.length}</span>
          </div>
        </div>
        <div className="top-right">
          <input
            className="search-input"
            placeholder="Search product, country..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </header>

      <div className="layout">
        {/* ---- LEFT PANEL ---- */}
        <aside className="side-panel left">
          <section className="panel-section">
            <h2>Regions</h2>
            <ul className="region-list">
              <li>
                <button
                  className={selectedRegion === 'All' ? 'region active' : 'region'}
                  onClick={() => {
                    setSelectedRegion('All')
                    setSelectedCountry('All')
                  }}
                >
                  <span>All regions</span>
                  <span className="badge">{products.length}</span>
                </button>
              </li>
              {regions.map((r) => (
                <li key={r.key}>
                  <button
                    className={selectedRegion === r.key ? 'region active' : 'region'}
                    onClick={() => {
                      setSelectedRegion(r.key)
                      setSelectedCountry('All')
                    }}
                  >
                    <span>{r.label}</span>
                    <span
                      className={
                        r.avgMove1D >= 0 ? 'delta positive' : 'delta negative'
                      }
                    >
                      {r.avgMove1D >= 0 ? '+' : ''}
                      {r.avgMove1D.toFixed(2)}%
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className="panel-section">
            <h2>Country</h2>
            <select
              className="country-select"
              value={selectedCountry}
              onChange={(e) => setSelectedCountry(e.target.value)}
            >
              <option value="All">All countries</option>
              {countriesInRegion.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </section>

          <section className="panel-section">
            <h2>Product type</h2>
            <div className="chip-row">
              {PRODUCT_TYPES.map((type) => (
                <button
                  key={type}
                  className={
                    selectedProductTypes.includes(type) ? 'chip chip-active' : 'chip'
                  }
                  onClick={() => toggleProductType(type)}
                >
                  {type}
                </button>
              ))}
            </div>
          </section>
        </aside>

        {/* ---- MAIN PANEL ---- */}
        <main className="main-panel">
          {viewMode === 'table' ? (
            <section className="table-panel">
              <div className="panel-header">
                <h2>
                  Global prices
                  {selectedRegion !== 'All' && ` – ${currentRegion?.label ?? selectedRegion}`}
                  {selectedCountry !== 'All' && ` – ${selectedCountry}`}
                </h2>
              </div>
              <div className="table-wrap">
                <table className="price-table">
                  <thead>
                    <tr>
                      <th>Country</th>
                      <th>Product</th>
                      <th className="num">Local price</th>
                      <th className="num">USD equiv. (US units)</th>
                      <th className="num">1D chg</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((p) => (
                      <tr key={p.id}>
                        <td className="country-cell">{p.country}</td>
                        <td>{p.product}</td>
                        <td className="num">
                          <span className="price-local">
                            {fmtNum(p.localPrice)}{' '}
                            <span className="currency-tag">
                              {p.localCurrency}
                            </span>
                          </span>
                          <span className="unit-tag">{p.unit}</span>
                        </td>
                        <td className="num">
                          {p.localCurrency === 'USD' && p.unit === p.usdUnit ? (
                            <span className="price-usd">—</span>
                          ) : (
                            <span className="price-usd">
                              ${fmtNum(p.priceUsd, 4)}
                              <span className="unit-tag">{p.usdUnit}</span>
                            </span>
                          )}
                        </td>
                        <td
                          className={`num ${
                            p.changePct1D > 0
                              ? 'delta positive'
                              : p.changePct1D < 0
                                ? 'delta negative'
                                : 'delta flat'
                          }`}
                        >
                          {p.changePct1D > 0 ? '+' : ''}
                          {p.changePct1D.toFixed(1)}%
                        </td>
                      </tr>
                    ))}
                    {filteredProducts.length === 0 && (
                      <tr>
                        <td colSpan={5} className="empty-state">
                          No products match the current filters.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          ) : (
            <section className="map-panel">
              <div className="panel-header">
                <h2>Global heatmap</h2>
              </div>
              <div className="map-placeholder">
                <p>
                  Interactive map view — coming soon.
                </p>
                <p className="map-subtext">
                  Regions will be colored by average % move. Click a region to filter
                  the price table.
                </p>
              </div>
            </section>
          )}
        </main>

        {/* ---- RIGHT PANEL ---- */}
        <aside className="side-panel right">
          {currentRegion ? (
            <section className="panel-section">
              <h2>{currentRegion.label}</h2>
              <p className="region-summary">
                Avg 1D move:{' '}
                <span
                  className={
                    currentRegion.avgMove1D >= 0
                      ? 'delta positive'
                      : 'delta negative'
                  }
                >
                  {currentRegion.avgMove1D >= 0 ? '+' : ''}
                  {currentRegion.avgMove1D.toFixed(2)}%
                </span>
              </p>
              {currentRegion.topMover && (
                <p className="region-summary">
                  Top mover: <strong>{currentRegion.topMover.name}</strong>{' '}
                  <span
                    className={
                      currentRegion.topMover.changePct1D >= 0
                        ? 'delta positive'
                        : 'delta negative'
                    }
                  >
                    {currentRegion.topMover.changePct1D >= 0 ? '+' : ''}
                    {currentRegion.topMover.changePct1D.toFixed(1)}%
                  </span>
                </p>
              )}
              <h3>Countries</h3>
              <div className="chip-row">
                {currentRegion.countries?.map((c: string) => (
                  <button
                    key={c}
                    className={
                      selectedCountry === c ? 'chip chip-active' : 'chip'
                    }
                    onClick={() =>
                      setSelectedCountry(selectedCountry === c ? 'All' : c)
                    }
                  >
                    {c}
                  </button>
                ))}
              </div>
            </section>
          ) : (
            <section className="panel-section">
              <h2>Overview</h2>
              <p className="region-summary">
                Select a region to see details and quickly filter by country.
              </p>
            </section>
          )}

          <section className="panel-section">
            <h2>Top movers</h2>
            <ul className="mover-list">
              {[...products]
                .sort(
                  (a, b) => Math.abs(b.changePct1D) - Math.abs(a.changePct1D),
                )
                .slice(0, 6)
                .map((p) => (
                  <li key={p.id} className="mover-item">
                    <div className="mover-name">
                      {p.product} – {p.country}
                    </div>
                    <div className="mover-meta">
                      <span className="price-local">
                        {fmtNum(p.localPrice)} {p.localCurrency}
                        {p.unit}
                      </span>
                      <span
                        className={
                          p.changePct1D >= 0
                            ? 'delta positive'
                            : 'delta negative'
                        }
                      >
                        {p.changePct1D >= 0 ? '+' : ''}
                        {p.changePct1D.toFixed(1)}%
                      </span>
                    </div>
                  </li>
                ))}
            </ul>
          </section>
        </aside>
      </div>

      {/* ---- TICKER BAR ---- */}
      <footer className="ticker-bar">
        <div className="ticker-label">Biggest moves</div>
        <div className="ticker-items">
          {ticker.map((item) => (
            <span key={item.id} className="ticker-item">
              {item.text}
            </span>
          ))}
        </div>
      </footer>
    </div>
  )
}

export default App

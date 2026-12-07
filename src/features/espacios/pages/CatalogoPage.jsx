import { useState } from 'react'
import CategoriasAdmin from '../components/CategoriasAdmin'
import ElementosAdmin from '../components/ElementosAdmin'
import ImportarUnidades from '../components/ImportarUnidades'
import UnidadesLista from '../components/UnidadesLista'
import '../styles/espacios.css'

export default function CatalogoPage({ token, onLogout }) {
  const [tab, setTab] = useState('categorias')
  const [recargaUnidades, setRecargaUnidades] = useState(0)

  return (
    <section className="catalogo-page">
      <header className="gestion-espacios__intro">
        <p className="page-eyebrow">Inventario</p>
        <h2>Catálogo de inventario</h2>
        <p>Gestiona las categorías y elementos del catálogo, e importa y consulta las unidades físicas del inventario.</p>
      </header>

      <div className="catalogo-tabs">
        <button
          type="button"
          className={`catalogo-tab${tab === 'categorias' ? ' catalogo-tab--active' : ''}`}
          onClick={() => setTab('categorias')}
        >
          Categorías
        </button>
        <button
          type="button"
          className={`catalogo-tab${tab === 'elementos' ? ' catalogo-tab--active' : ''}`}
          onClick={() => setTab('elementos')}
        >
          Elementos
        </button>
        <button
          type="button"
          className={`catalogo-tab${tab === 'unidades' ? ' catalogo-tab--active' : ''}`}
          onClick={() => setTab('unidades')}
        >
          Unidades
        </button>
      </div>

      {tab === 'categorias' && <CategoriasAdmin token={token} />}
      {tab === 'elementos' && <ElementosAdmin token={token} />}
      {tab === 'unidades' && (
        <div className="catalogo-unidades">
          <ImportarUnidades
            token={token}
            onLogout={onLogout}
            onApplied={() => setRecargaUnidades((v) => v + 1)}
          />
          <UnidadesLista token={token} onLogout={onLogout} recarga={recargaUnidades} />
        </div>
      )}
    </section>
  )
}
